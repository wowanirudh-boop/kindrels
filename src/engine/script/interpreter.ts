/**
 * The event-script interpreter (world-regions draft §3.8): an async interpreter for `EventCmd`
 * lists against an `EventRuntime`.
 *
 * Commands (arguments in braces; `?` optional):
 *   say { speaker?, lines | text }            choose { speaker?, lines?, options, branches?, var? }
 *   battle { trainer, kind?, format?, win?, lose? }   wildBattle { form, level?, relLevel?, win?, lose?, caught?, fled? }
 *   give { item, count? }                     take { item, count?, else? }
 *   setFlag { flag, value? }   clearFlag { flag }   var { name | flag, set?, add? }
 *   if { when, then, else? }
 *   moveActor { actor, path }   face { actor, dir }   camera { actor? | x?, y? | reset?, ms? }
 *   fade { to: 'out' | 'in', ms? }   wait { ms }   emote { actor, emote }
 *   music { track | null }   sfx { id }   warp { area, x, y, facing? }   setRespawn { area }
 *   heal {}   shop { shop }   cutscene { id }
 *   quest { quest, start? | stage? | advance? }   emit { event, data? }
 * plus namespaced commands (`<ns>.<name>`) that other areas register.
 *
 * A battle lost with no `lose` list aborts the script (no forced losses). Scripts run one at a
 * time; a script started while another runs waits its turn. A save requested while any script
 * runs or waits is deferred until the last one ends (no save mid-script).
 *
 * The interpreter owns the script state: the `flags` slice (flags, region-namespaced variables,
 * event counters) and quest progress. Triggers and quests are checked after every change.
 */
import type { RelLevel } from '../../contracts/bands';
import { BATTLE_FORMATS, BATTLE_KINDS, type BattleFormat, type BattleKind } from '../../contracts/battle';
import { CONTENT_ID_PATTERN, type FlagId, type QuestId, type RegionId } from '../../contracts/ids';
import type { EventCmd } from '../../contracts/story';
import type { FlagState } from '../../contracts/world';
import { type CompiledArea, DIRECTIONS, type Direction } from '../world/format';
import { evalScriptExpr, eventCountFlag, numberOf, scopedVar } from './expr';
import { advanceQuests, type QuestDef, type QuestProgress } from './quests';
import type { EventRuntime } from './runtime';
import { type Actor, type TriggerDef, TriggerIndex, triggerDoneFlag } from './triggers';

export const CORE_COMMANDS = [
  'say',
  'choose',
  'battle',
  'wildBattle',
  'give',
  'take',
  'setFlag',
  'clearFlag',
  'var',
  'if',
  'moveActor',
  'face',
  'camera',
  'fade',
  'wait',
  'emote',
  'music',
  'sfx',
  'warp',
  'setRespawn',
  'heal',
  'shop',
  'cutscene',
  'quest',
  'emit',
] as const;
export type CoreCommand = (typeof CORE_COMMANDS)[number];

/** Default durations (ms) of presentation commands that give none. */
export const DEFAULT_FADE_MS = 300;
export const DEFAULT_CAMERA_MS = 400;

export class ScriptError extends Error {
  constructor(
    readonly cmd: EventCmd,
    message: string,
  ) {
    super(`${cmd.cmd}: ${message}`);
    this.name = 'ScriptError';
  }
}

export interface ScriptScope {
  region: RegionId | 'hub';
  /** Where the script came from (a trigger id), for errors and logs. */
  source?: string;
}

export type ScriptOutcome = 'done' | 'aborted';

/** What a namespaced command handler may use. */
export interface CommandApi {
  readonly runtime: EventRuntime;
  readonly scope: ScriptScope;
  readonly flags: Readonly<FlagState>;
  setFlag(flag: FlagId, value: boolean | number | undefined): void;
  emit(event: string, data?: unknown): void;
  /** Runs a nested command list in the same script. */
  run(list: readonly EventCmd[]): Promise<ScriptOutcome>;
}

/** A namespaced command. Returning (or resolving with) 'abort' stops the script; anything else goes on. */
export type CommandHandler = (cmd: EventCmd, api: CommandApi) => unknown;

export interface ScriptEngineListeners {
  questStage?(e: { questId: QuestId; stage: number }): void;
  scriptStart?(scope: ScriptScope): void;
  scriptEnd?(scope: ScriptScope, outcome: ScriptOutcome): void;
}

export interface ScriptEngineOptions {
  runtime: EventRuntime;
  /** The `flags` slice data; mutated in place. */
  flags: FlagState;
  /** Quest progress (`WorldState.quests`); mutated in place. */
  quests: QuestProgress;
  questDefs?: readonly QuestDef[];
  triggers?: readonly TriggerDef[];
  /** Performs a save; called at once, or when the last running script ends. */
  save?: () => void | Promise<void>;
  listeners?: ScriptEngineListeners;
}

type Step = 'ok' | 'abort';

// Argument readers: content errors surface as ScriptErrors naming the command.
function str(c: EventCmd, key: string): string {
  const v = c[key];
  if (typeof v !== 'string' || v === '') throw new ScriptError(c, `"${key}" must be a non-empty string`);
  return v;
}
function optStr(c: EventCmd, key: string): string | undefined {
  const v = c[key];
  if (v === undefined) return undefined;
  if (typeof v !== 'string') throw new ScriptError(c, `"${key}" must be a string`);
  return v;
}
function id(c: EventCmd, key: string): string {
  const v = str(c, key);
  if (!CONTENT_ID_PATTERN.test(v)) throw new ScriptError(c, `"${key}" must be a content id, got "${v}"`);
  return v;
}
function int(c: EventCmd, key: string, dflt?: number): number {
  const v = c[key] ?? dflt;
  if (!Number.isSafeInteger(v)) throw new ScriptError(c, `"${key}" must be an integer`);
  return v as number;
}
function optNum(c: EventCmd, key: string): number | undefined {
  const v = c[key];
  if (v === undefined) return undefined;
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new ScriptError(c, `"${key}" must be a number`);
  return v;
}
function list(c: EventCmd, key: string): readonly EventCmd[] | undefined {
  const v = c[key];
  if (v === undefined) return undefined;
  if (!Array.isArray(v)) throw new ScriptError(c, `"${key}" must be a command list`);
  return v as EventCmd[];
}
function strings(c: EventCmd, key: string): string[] {
  const v = c[key];
  if (!Array.isArray(v) || v.some((s) => typeof s !== 'string'))
    throw new ScriptError(c, `"${key}" must be a list of strings`);
  return v as string[];
}
function dir(c: EventCmd, key: string): Direction {
  const v = c[key];
  if (!(DIRECTIONS as readonly unknown[]).includes(v))
    throw new ScriptError(c, `"${key}" must be a direction`);
  return v as Direction;
}

/** Lines of a `say` or `choose`: `lines`, or `text` as one line. */
function linesOf(c: EventCmd): string[] {
  if (c.lines !== undefined) return strings(c, 'lines');
  const t = optStr(c, 'text');
  return t === undefined ? [] : [t];
}

export class ScriptEngine {
  private readonly runtime: EventRuntime;
  private readonly flags: FlagState;
  private readonly quests: QuestProgress;
  private readonly questDefs: readonly QuestDef[];
  private readonly triggers: TriggerIndex;
  private readonly handlers = new Map<string, CommandHandler>();
  private readonly listeners: ScriptEngineListeners;
  private readonly saveFn: (() => void | Promise<void>) | undefined;
  /** Scripts running or waiting. */
  private pending = 0;
  private tail: Promise<unknown> = Promise.resolve();
  private saveWanted = false;
  /** Scripts run so far, for tests and the debug overlay. */
  readonly log: { source: string | undefined; outcome: ScriptOutcome }[] = [];

  constructor(opts: ScriptEngineOptions) {
    this.runtime = opts.runtime;
    this.flags = opts.flags;
    this.quests = opts.quests;
    this.questDefs = opts.questDefs ?? [];
    this.triggers = new TriggerIndex(opts.triggers ?? [], opts.flags);
    this.listeners = opts.listeners ?? {};
    this.saveFn = opts.save;
  }

  /** True while a script runs or waits to run. */
  get running(): boolean {
    return this.pending > 0;
  }

  get state(): { readonly flags: Readonly<FlagState>; readonly quests: Readonly<QuestProgress> } {
    return { flags: this.flags, quests: this.quests };
  }

  /** Registers a namespaced command, e.g. `story.clue`. */
  registerCommand(name: string, handler: CommandHandler): void {
    if (!/^[a-z][a-zA-Z0-9]*\.[a-z][a-zA-Z0-9]*$/.test(name))
      throw new Error(`a registered command is namespaced as "<ns>.<name>", got "${name}"`);
    if (this.handlers.has(name)) throw new Error(`command "${name}" is registered twice`);
    this.handlers.set(name, handler);
  }

  /**
   * Asks for a save. With no script running it happens now ('now'); otherwise it runs when
   * the last script ends ('deferred'). Several deferred requests make one save.
   */
  requestSave(): 'now' | 'deferred' {
    if (this.running) {
      this.saveWanted = true;
      return 'deferred';
    }
    void this.saveFn?.();
    return 'now';
  }

  /** Runs a script (after any that are running or waiting). */
  run(script: readonly EventCmd[], scope: ScriptScope): Promise<ScriptOutcome> {
    this.pending++;
    const p = this.tail.then(() => this.runNow(script, scope));
    this.tail = p.then(
      () => this.finishOne(),
      () => this.finishOne(),
    );
    return p;
  }

  /** Resolves when no script runs or waits. */
  async idle(): Promise<void> {
    while (this.running) await this.tail;
  }

  private async finishOne(): Promise<void> {
    this.pending--;
    if (this.pending === 0 && this.saveWanted) {
      this.saveWanted = false;
      await this.saveFn?.();
    }
  }

  private async runNow(script: readonly EventCmd[], scope: ScriptScope): Promise<ScriptOutcome> {
    this.listeners.scriptStart?.(scope);
    let outcome: ScriptOutcome = 'aborted';
    try {
      outcome = (await this.exec(script, scope)) === 'abort' ? 'aborted' : 'done';
    } finally {
      this.log.push({ source: scope.source, outcome });
      this.listeners.scriptEnd?.(scope, outcome);
    }
    return outcome;
  }

  // ---- Triggers --------------------------------------------------------------------------

  private fire(found: readonly TriggerDef[]): number {
    for (const t of found) {
      if (t.once) this.flags[triggerDoneFlag(t.id)] = true;
      void this.run(t.script, { region: t.region, source: t.id });
    }
    return found.length;
  }

  /** The player confirmed while facing an object; returns how many scripts started. */
  interact(areaId: string, target: string): number {
    return this.fire(this.triggers.interact(areaId, target, this.flags));
  }

  enterTile(areaId: string, x: number, y: number): number {
    return this.fire(this.triggers.enterTile(areaId, x, y, this.flags));
  }

  enterArea(areaId: string): number {
    return this.fire(this.triggers.enterArea(areaId, this.flags));
  }

  sight(
    area: CompiledArea,
    player: { x: number; y: number },
    actorAt: (id: string) => Actor | undefined,
    blocked?: (x: number, y: number) => boolean,
  ): number {
    return this.fire(this.triggers.sight(area, player, actorAt, this.flags, blocked));
  }

  /** Emits an event: counts it, tells the runtime, advances quests and fires event triggers. */
  emit(event: string, data?: unknown): void {
    if (!CONTENT_ID_PATTERN.test(event)) throw new Error(`event names are content ids, got "${event}"`);
    const key = eventCountFlag(event);
    const count = numberOf(this.flags[key]) + 1;
    this.flags[key] = count;
    this.runtime.emit?.(event, data);
    this.changed();
    this.fire(this.triggers.event(event, count, this.flags));
  }

  /** Sets a flag from outside a script (a pickup, a battle result) and reacts to it. */
  setFlag(flag: FlagId, value: boolean | number | undefined): void {
    this.writeFlag(flag, value);
    this.changed();
  }

  private writeFlag(flag: FlagId, value: boolean | number | undefined): void {
    if (!CONTENT_ID_PATTERN.test(flag)) throw new Error(`flag ids are content ids, got "${flag}"`);
    if (value === undefined || value === false) delete this.flags[flag];
    else this.flags[flag] = value;
  }

  /** After any change of flags: advance quests, then fire flag triggers. */
  private changed(): void {
    const { progress, reached } = advanceQuests(this.questDefs, this.quests, this.flags);
    Object.assign(this.quests, progress);
    for (const r of reached) this.listeners.questStage?.(r);
    this.fire(this.triggers.flagsChanged(this.flags));
  }

  // ---- The interpreter -------------------------------------------------------------------

  private async exec(script: readonly EventCmd[], scope: ScriptScope): Promise<Step> {
    for (const c of script) if ((await this.step(c, scope)) === 'abort') return 'abort';
    return 'ok';
  }

  private async branch(l: readonly EventCmd[] | undefined, scope: ScriptScope): Promise<Step> {
    return l ? this.exec(l, scope) : 'ok';
  }

  private api(scope: ScriptScope): CommandApi {
    return {
      runtime: this.runtime,
      scope,
      flags: this.flags,
      setFlag: (f, v) => this.setFlag(f, v),
      emit: (e, d) => this.emit(e, d),
      run: async (l) => ((await this.exec(l, scope)) === 'abort' ? 'aborted' : 'done'),
    };
  }

  private async step(c: EventCmd, scope: ScriptScope): Promise<Step> {
    if (typeof c?.cmd !== 'string') throw new Error(`not a command: ${JSON.stringify(c)}`);
    const rt = this.runtime;
    switch (c.cmd as CoreCommand) {
      case 'say':
        await rt.say(optStr(c, 'speaker'), linesOf(c));
        return 'ok';
      case 'choose': {
        const options = strings(c, 'options');
        if (options.length === 0) throw new ScriptError(c, 'a choice needs options');
        const i = await rt.choose(optStr(c, 'speaker'), linesOf(c), options);
        if (!Number.isInteger(i) || i < 0 || i >= options.length)
          throw new ScriptError(c, `the runtime chose ${i} of ${options.length} options`);
        const v = optStr(c, 'var');
        if (v) {
          this.writeFlag(scopedVar(scope.region, v), i);
          this.changed();
        }
        const branches = c.branches;
        if (branches !== undefined && !Array.isArray(branches))
          throw new ScriptError(c, '"branches" must be a list');
        return this.branch((branches as EventCmd[][] | undefined)?.[i], scope);
      }
      case 'battle': {
        const kind = (c.kind ?? 'trainer') as BattleKind;
        const format = (c.format ?? 'singles') as BattleFormat;
        if (!BATTLE_KINDS.includes(kind) || kind === 'wild')
          throw new ScriptError(c, `bad battle kind "${kind}"`);
        if (!BATTLE_FORMATS.includes(format)) throw new ScriptError(c, `bad format "${format}"`);
        const preset = typeof c.preset === 'string' ? c.preset : undefined;
        const ally = typeof c.ally === 'string' ? c.ally : undefined;
        const out = await rt.battle({
          trainerId: id(c, 'trainer'),
          kind,
          format,
          ...(preset ? { preset } : {}),
          ...(ally ? { allyTrainerId: ally } : {}),
        });
        if (out === 'won') return this.branch(list(c, 'win'), scope);
        const lose = list(c, 'lose');
        return lose ? this.exec(lose, scope) : 'abort';
      }
      case 'wildBattle': {
        const rel = c.relLevel as RelLevel | undefined;
        const level = optNum(c, 'level');
        const out = await rt.wildBattle({
          formId: id(c, 'form'),
          ...(level !== undefined ? { level } : {}),
          ...(rel !== undefined ? { relLevel: rel } : {}),
        });
        if (out === 'lost') {
          const lose = list(c, 'lose');
          return lose ? this.exec(lose, scope) : 'abort';
        }
        const after = out === 'won' ? undefined : list(c, out);
        return this.branch(after ?? list(c, 'win'), scope);
      }
      case 'give':
        await rt.give(id(c, 'item'), int(c, 'count', 1));
        return 'ok';
      case 'take': {
        const ok = await rt.take(id(c, 'item'), int(c, 'count', 1));
        if (ok) return 'ok';
        // Too few: the `else` list runs and the script ends there.
        await this.branch(list(c, 'else'), scope);
        return 'abort';
      }
      case 'setFlag': {
        const v = c.value ?? true;
        if (typeof v !== 'boolean' && !(typeof v === 'number' && Number.isFinite(v)))
          throw new ScriptError(c, '"value" must be a boolean or a number');
        this.writeFlag(id(c, 'flag') as FlagId, v);
        this.changed();
        return 'ok';
      }
      case 'clearFlag':
        this.writeFlag(id(c, 'flag') as FlagId, undefined);
        this.changed();
        return 'ok';
      case 'var': {
        const key = (c.name !== undefined ? scopedVar(scope.region, id(c, 'name')) : id(c, 'flag')) as FlagId;
        const set = optNum(c, 'set');
        const add = optNum(c, 'add');
        if (set === undefined && add === undefined) throw new ScriptError(c, 'needs "set" or "add"');
        let v = set ?? numberOf(this.flags[key]);
        if (add !== undefined) v += add;
        // A zero is kept as 0, not deleted, so counters read naturally.
        this.flags[key] = v;
        this.changed();
        return 'ok';
      }
      case 'if': {
        const when = c.when;
        if (typeof when !== 'string') throw new ScriptError(c, '"when" must be an expression');
        const then = list(c, 'then') ?? [];
        return evalScriptExpr(when, this.flags, scope.region)
          ? this.exec(then, scope)
          : this.branch(list(c, 'else'), scope);
      }
      case 'moveActor': {
        const path = c.path;
        if (!Array.isArray(path) || path.some((d) => !(DIRECTIONS as readonly unknown[]).includes(d)))
          throw new ScriptError(c, '"path" must be a list of directions');
        await rt.moveActor(str(c, 'actor'), path as Direction[]);
        return 'ok';
      }
      case 'face':
        await rt.face(str(c, 'actor'), dir(c, 'dir'));
        return 'ok';
      case 'camera': {
        const ms = int(c, 'ms', DEFAULT_CAMERA_MS);
        const actor = optStr(c, 'actor');
        const x = optNum(c, 'x');
        const y = optNum(c, 'y');
        await rt.camera({
          ms,
          ...(actor !== undefined ? { actor } : {}),
          ...(x !== undefined ? { x } : {}),
          ...(y !== undefined ? { y } : {}),
          ...(c.reset === true ? { reset: true } : {}),
        });
        return 'ok';
      }
      case 'fade': {
        const to = c.to;
        if (to !== 'out' && to !== 'in') throw new ScriptError(c, '"to" must be "out" or "in"');
        await rt.fade(to, int(c, 'ms', DEFAULT_FADE_MS));
        return 'ok';
      }
      case 'wait':
        await rt.wait(int(c, 'ms'));
        return 'ok';
      case 'emote':
        await rt.emote(str(c, 'actor'), str(c, 'emote'));
        return 'ok';
      case 'music': {
        const t = c.track;
        if (t !== null && typeof t !== 'string') throw new ScriptError(c, '"track" must be a string or null');
        rt.music(t);
        return 'ok';
      }
      case 'sfx':
        rt.sfx(str(c, 'id'));
        return 'ok';
      case 'warp': {
        const facing = c.facing === undefined ? undefined : dir(c, 'facing');
        await rt.warp({
          areaId: id(c, 'area'),
          x: int(c, 'x'),
          y: int(c, 'y'),
          ...(facing ? { facing } : {}),
        });
        return 'ok';
      }
      case 'setRespawn':
        rt.setRespawn(id(c, 'area'));
        return 'ok';
      case 'heal':
        await rt.heal();
        return 'ok';
      case 'shop':
        await rt.shop(id(c, 'shop'));
        return 'ok';
      case 'cutscene':
        await rt.cutscene(id(c, 'id'));
        return 'ok';
      case 'quest': {
        const q = id(c, 'quest') as QuestId;
        const cur = this.quests[q];
        let next: number | undefined;
        if (c.stage !== undefined) next = int(c, 'stage');
        else if (c.advance === true) next = (cur ?? -1) + 1;
        else if (c.start === true || c.start === undefined) next = cur ?? 0;
        if (next === undefined || next < 0) throw new ScriptError(c, 'needs start, stage or advance');
        if (next !== cur) {
          this.quests[q] = next;
          this.listeners.questStage?.({ questId: q, stage: next });
        }
        this.changed();
        return 'ok';
      }
      case 'emit':
        this.emit(id(c, 'event'), c.data);
        return 'ok';
      default: {
        const h = this.handlers.get(c.cmd);
        if (!h) throw new ScriptError(c, 'unknown command');
        return (await h(c, this.api(scope))) === 'abort' ? 'abort' : 'ok';
      }
    }
  }
}
