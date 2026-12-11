/**
 * The battle view: plays one battle from a `BattleSetup` (made by the launcher) against the
 * foe's agent, with the player choosing through the command panel. It owns the driver, the
 * display state, the HUD, the field scene, the animator and the panel, and returns the
 * engine's `BattleResult`.
 */
import type Phaser from 'phaser';
import type {
  BattleAgent,
  BattleData,
  BattleEvent,
  BattleResult,
  BattleSetup,
  PublicKindrelView,
  SideId,
  SideSetup,
  SideView,
} from '../../contracts/battle';
import type { CallId, FormId, ItemId, KindrelUid, MoveId, TypeId } from '../../contracts/ids';
import type { Unsubscribe } from '../../contracts/input';
import type { ItemDef } from '../../contracts/item';
import type { Viewport } from '../../contracts/ui';
import type { BattleFeatureOptions } from '../../engine/battle/features';
import { ComboMemory } from '../../engine/battle/view';
import { createRng } from '../../engine/rng';
import { getInput } from '../../platform/input';
import { getViewport } from '../../platform/viewport';
import { gameAudio } from '../audio';
import type { GrowthEntry } from '../slice/growth';
import { h } from '../ui/kit/dom';
import { createKit, type Kit } from '../ui/kit/kit';
import { toast } from '../ui/kit/overlays';
import { takeSpoken } from '../ui/spoken';
import { Animator } from './anim';
import { CommandPanel, type EndChoice, type HintSetting, matchupKey } from './commands';
import type { DescribeContext } from './describe';
import { BattleDriver, type Step } from './driver';
import { playGrowth } from './growth';
import { BattleHud } from './hud';
import { PLAYER_CONTROLLER } from './launcher';
import { type BattleLayout, battleLayout } from './layout';
import { NOTE_MS, showBattleNote } from './notes';
import { catchChance, foeTarget, runOdds } from './odds';
import type { OptionContext } from './options';
import { portraitTrainers } from './portrait';
import { TrainerPortraits } from './portraitArt';
import { BATTLE_SCENE_KEY, type BattleBackdropId, BattleScene, type Motion } from './scene';
import { BattleDisplay, Roster } from './state';
import { bt } from './strings';
import { TurnBuilder } from './turn';

export interface BattleViewOptions {
  setup: BattleSetup;
  data: BattleData;
  features: BattleFeatureOptions;
  /** A fresh foe agent (the driver replays, so it needs a new one each time). */
  foe: () => BattleAgent;
  /** A cooperative battle's partner agent (side 0's other controller). */
  ally?: () => BattleAgent;
  items: ReadonlyMap<ItemId, ItemDef>;
  nameOfForm(id: FormId): string;
  trainerName: string;
  /**
   * What the world said just before this battle (track BATTLE-INTRO): the opening line is left
   * out when it would repeat one of them. Default: the world dialogue's notes (`../ui/spoken`),
   * taken (and cleared) when the view is made.
   */
  said?: readonly string[];
  motion: Motion;
  /** 1 = normal; 0 skips waits (tests). */
  speed: number;
  hints: HintSetting;
  /** Matchups already learned before this battle (shared and added to), for `learned` hints. */
  learned?: Set<string>;
  /** XP into the current level (0–1) of the player's Kindrels, by uid (the plates' XP bar). */
  xp?: ReadonlyMap<string, number>;
  confirmCommit: boolean;
  /** The end panel's choices (default: the fixture's replay choices). */
  endChoices?: 'fixture' | 'continue';
  /**
   * Growth to show when the battle ends, before the result card (track UX-W2): the XP bar
   * filling, level-ups and moves learned. Called once with the result.
   */
  growth?: (result: BattleResult) => readonly GrowthEntry[];
  /** Ask the switch offer when the foe trainer sends in its next Kindrel (v0.64; default on). */
  switchOffer?: boolean;
  /**
   * A catch ends without the result card and the level-up panel (FIX-DIALOGUE; speedrun canopy:
   * four pop-ups in a row after a catch): the caller shows one summary with the growth
   * (`BattleOutcome.grown`). The XP bars still fill over the field.
   */
  catchSummary?: boolean;
  /** A practice catch (track FIX-GUIDANCE): the panel's highlight keeps the foe catchable. */
  practice?: boolean;
  /**
   * A term's first-use line, once per save (track FIX-GUIDANCE, `../slice/glossary`): returns the
   * line and marks it seen, or null when it has shown before. Without it no term notes show.
   */
  firstUse?: (term: string) => string | null;
  /** Override painted backdrop (`null` keeps the flat Canvas 2D fallback field for fixture checks). */
  backdrop?: BattleBackdropId | null;
}

/** Terms explained as a battle starts, in order; at most `START_TERMS` show per battle. */
const START_TERM_ORDER = ['lead', 'stamina', 'calls', 'cp'] as const;
const START_TERMS = 2;
/** At most this many term notes on screen at once; a term not shown waits for a later battle. */
const MAX_TERM_NOTES = 2;

export interface BattleOutcome {
  result: BattleResult;
  choice: EndChoice;
  /** The Kindrels that grew, when a catch left the growth to the caller (`catchSummary`). */
  grown?: readonly GrowthEntry[];
}

export class BattleView {
  readonly kit: Kit;
  readonly hud: BattleHud;
  readonly panel: CommandPanel;
  readonly display: BattleDisplay;
  readonly roster: Roster;
  readonly driver: BattleDriver;
  scene!: BattleScene;
  layout!: BattleLayout;
  /** The trainer busts of the intro (none in a wild battle). */
  portraits: TrainerPortraits | null = null;
  private readonly root: HTMLElement;
  private animator!: Animator;
  private readonly bag: Partial<Record<ItemId, number>>;
  private itemsUsed = 0;
  private readonly comboMemory = new ComboMemory();
  private readonly learned: Set<string>;
  private lastMoveType: TypeId | null = null;
  private unsubs: Unsubscribe[] = [];
  /** Every event played, in order. */
  readonly events: BattleEvent[] = [];
  result: BattleResult | null = null;
  /** What the world said just before this battle (`BattleViewOptions.said`). */
  private readonly said: readonly string[];

  constructor(
    private readonly game: Phaser.Game,
    readonly o: BattleViewOptions,
  ) {
    this.learned = o.learned ?? new Set<string>();
    this.said = o.said ?? takeSpoken();
    this.root = h('div', { class: 'kb-root' });
    document.body.append(this.root);
    this.kit = createKit(this.root, getInput(), getViewport());
    this.kit.setLook({ motion: o.motion });
    this.roster = new Roster(o.setup, o.nameOfForm);
    this.display = new BattleDisplay(this.roster);
    this.bag = { ...(o.setup.sides[0].items ?? {}) };
    this.driver = new BattleDriver(o.setup, o.data, {
      createRng,
      features: o.features,
      foe: o.foe,
      ...(o.ally ? { ally: o.ally } : {}),
      playerId: PLAYER_CONTROLLER,
      switchOffer: o.switchOffer ?? true,
    });
    this.hud = new BattleHud(this.kit, {
      pickTarget: (ref) => this.panel.pickTarget(ref),
      moveName: (id) => this.moveName(id),
      sheetClosed: () => this.panel.refocus(),
    });
    this.hud.trainerBattle = o.setup.sides[1].trainerId !== undefined;
    if (o.xp) {
      const xp = o.xp;
      this.hud.xpOf = (uid) => xp.get(uid);
    }
    this.panel = new CommandPanel({
      kit: this.kit,
      hud: this.hud,
      scene: () => this.scene,
      data: o.data,
      confirmCommit: o.confirmCommit,
      hints: o.hints,
      learned: this.learned,
      nameOf: (uid) => this.roster.name(uid),
      ...(o.endChoices ? { endChoices: o.endChoices } : {}),
      // Honest odds (track FIX-GUIDANCE): capture from the formula, Run from the engine's rule.
      ...(o.features.capture
        ? {
            catchChance: (orbId: ItemId, foe: PublicKindrelView) => {
              const target = foeTarget(o.setup, foe.uid);
              return target ? catchChance(o.features, target, foe, orbId) : null;
            },
          }
        : {}),
      runOdds: (view: SideView) => runOdds(view, this.runFails()),
      term: (id: string) => this.term(id),
      ...(o.practice ? { practice: true } : {}),
    });
  }

  private moveName(id: MoveId): string {
    return this.o.data.moves.get(id)?.name ?? id;
  }

  private describeContext(): DescribeContext {
    const { data } = this.o;
    return {
      nameOf: (uid: KindrelUid) => this.roster.name(uid),
      moveName: (id) => this.moveName(id),
      movesOf: (uid: KindrelUid) => this.roster.get(uid)?.k.moves.map((m) => m.moveId) ?? [],
      comboName: (id) => data.combos.get(id as never)?.name ?? this.comboNameOwned(id),
      callName: (id) => data.calls.get(id as never)?.name ?? id,
      itemName: (id) => this.o.items.get(id)?.name ?? id,
      wild: this.o.setup.sides[1].trainerId === undefined,
      trainerName: this.o.trainerName,
      said: this.said,
    };
  }

  private comboNameOwned(id: string): string {
    for (const s of this.o.setup.sides)
      for (const k of s.roster) for (const c of k.combos) if (c.comboId === id) return c.name;
    return id;
  }

  /** Picks the best-matching painted battle backdrop from battle kind, weather, and region cues. */
  private backdropForSetup(): BattleBackdropId {
    const s = this.o.setup;
    if (s.kind === 'championship') return 'championship';
    if (s.kind === 'hall') return 'hall';
    const w = s.environment?.weather;
    if (w === 'snow') return 'snow';
    const tid = (s.sides[1].trainerId ?? '').toLowerCase();
    const tname = (this.o.trainerName ?? '').toLowerCase();
    const terrain = (s.environment?.terrain ?? '').toLowerCase();
    const hint = `${tid} ${tname} ${terrain}`;
    if (
      hint.includes('sky-shelf') ||
      hint.includes('sky') ||
      hint.includes('cloud') ||
      hint.includes('aether') ||
      w === 'wind'
    )
      return 'sky';
    if (
      hint.includes('starwell') ||
      hint.includes('desert') ||
      hint.includes('dune') ||
      hint.includes('canyon') ||
      hint.includes('mesa') ||
      w === 'sandstorm' ||
      w === 'heat'
    )
      return 'desert';
    if (hint.includes('fjord') || hint.includes('glacier') || hint.includes('frost')) return 'snow';
    if (
      hint.includes('tidewater') ||
      hint.includes('coast') ||
      hint.includes('harbour') ||
      hint.includes('salt')
    )
      return 'coast';
    if (hint.includes('canopy') || hint.includes('forest') || hint.includes('grove') || hint.includes('wood'))
      return 'forest';
    if (
      hint.includes('iron-capital') ||
      hint.includes('cave') ||
      hint.includes('cellar') ||
      hint.includes('mine')
    )
      return 'cave';
    if (hint.includes('terrace') || hint.includes('cliff') || hint.includes('mountain')) return 'mountain';
    return 'plains';
  }

  /** Starts the field scene and lays everything out. */
  private async mount(): Promise<void> {
    const game = this.game;
    for (const s of game.scene.getScenes(true))
      if (s.scene.key !== BATTLE_SCENE_KEY) game.scene.stop(s.scene.key);
    if (!game.scene.getScene(BATTLE_SCENE_KEY)) game.scene.add(BATTLE_SCENE_KEY, BattleScene, false);
    const scene = game.scene.getScene(BATTLE_SCENE_KEY) as BattleScene;
    await new Promise<void>((resolve) => {
      scene.events.once('create', () => resolve());
      game.scene.start(BATTLE_SCENE_KEY);
    });
    this.scene = scene;
    scene.setMotion(this.o.motion);
    scene.setBackdrop(this.o.backdrop !== undefined ? this.o.backdrop : this.backdropForSetup());
    const trainers = portraitTrainers(this.o.setup);
    const portraits =
      trainers.length > 0
        ? new TrainerPortraits({ scene, motion: this.o.motion, speed: () => this.o.speed }, trainers)
        : null;
    this.portraits = portraits;
    const lay = (v: Viewport) => {
      this.layout = battleLayout(v, this.o.setup.format);
      this.hud.setLayout(this.layout);
      scene.setLayout(this.layout, v);
      portraits?.setLayout(this.layout, v);
    };
    lay(this.kit.viewport.get());
    this.unsubs.push(this.kit.viewport.onChange(lay));
    this.panel.attach();
    this.animator = new Animator({
      scene,
      hud: this.hud,
      display: this.display,
      data: this.o.data,
      describe: this.describeContext(),
      held: (a) => this.kit.input.held(a),
      speed: () => this.o.speed,
      ...(portraits ? { portraits } : {}),
    });
    // The busts' looks come from the trainer data, loaded on demand; the intro waits for them.
    await portraits?.ready;
  }

  /** Term notes shown in this battle (track FIX-GUIDANCE). */
  private readonly termNotes: HTMLElement[] = [];

  /** Shows a term's first-use note when it has not shown before and there is room. */
  private term(id: string): boolean {
    const live = this.termNotes.filter((el) => el.isConnected);
    if (!this.o.firstUse || live.length >= MAX_TERM_NOTES) return false;
    const line = this.o.firstUse(id);
    if (!line) return false;
    this.termNotes.push(showBattleNote(line, { kind: 'term', term: id, ms: NOTE_MS }));
    return true;
  }

  /** The terms a battle opens with: the lead, stamina, then Calls and CP (not in a practice catch). */
  private startTerms(): void {
    if (this.o.practice) return;
    let shown = 0;
    for (const id of START_TERM_ORDER) {
      if (shown >= START_TERMS) break;
      if (this.term(id)) shown++;
    }
  }

  /** The player's failed Run tries so far (each raises the next try's chance; `runRun`). */
  private runFails(): number {
    return this.events.filter((e) => e.kind === 'run' && e.side === 0 && !e.escaped).length;
  }

  /** Bookkeeping the view needs from events: the bag, combo recovery and learned matchups. */
  private observe(events: readonly BattleEvent[]): void {
    this.comboMemory.observe(events);
    for (const e of events) {
      this.events.push(e);
      if (e.kind === 'item' && e.side === 0) {
        const id = e.itemId as ItemId;
        this.bag[id] = Math.max(0, (this.bag[id] ?? 0) - 1);
        this.itemsUsed++;
      } else if (e.kind === 'capture' && e.side === 0) {
        const id = e.orbId as ItemId;
        this.bag[id] = Math.max(0, (this.bag[id] ?? 0) - 1);
      } else if (e.kind === 'move') {
        this.lastMoveType = this.o.data.moves.get(e.moveId as MoveId)?.type ?? null;
      } else if (e.kind === 'damage' && this.lastMoveType) {
        const t = this.roster.get((e.target as { uid: KindrelUid }).uid);
        if (t) this.learned.add(matchupKey(this.lastMoveType, t.k.types));
      }
    }
  }

  private optionContext(): OptionContext {
    return {
      data: this.o.data,
      rules: this.o.setup.rules,
      items: this.o.items,
      bag: this.bag,
      itemsUsed: this.itemsUsed,
      comboMemory: this.comboMemory,
      nameOf: (uid) => this.roster.name(uid),
      enhancedCalls: playerEnhancedCalls(this.o.setup.sides[0]),
    };
  }

  /** Plays the battle to its end and the player's choice on the end panel. */
  async run(): Promise<BattleOutcome> {
    await this.mount();
    gameAudio().battleStart(this.o.setup.kind);
    this.startTerms();
    let step: Step = this.driver.start();
    for (;;) {
      this.panel.idle();
      this.observe(step.events);
      await this.animator.play(step.events);
      const p = step.prompt;
      if (p.kind === 'end') {
        this.portraits?.clear();
        this.result = p.result;
        gameAudio().battleEnd(p.result.winner === 0, p.result.kind);
        const growth = this.o.growth?.(p.result) ?? [];
        const quiet = this.o.catchSummary === true && p.result.captured !== undefined;
        const deps = { kit: this.kit, frame: this.hud.frame, speed: this.o.speed };
        const grown = growth.length ? await playGrowth(deps, growth, { panel: !quiet }) : [];
        if (quiet) return { result: p.result, choice: 'continue', grown };
        // Owner decision v0.81: live battles return straight to the overworld after Run or Victory
        // once the final battle message / XP growth finishes (no extra Continue summary card).
        if (this.o.endChoices === 'continue' && (p.result.endReason === 'run' || p.result.winner === 0)) {
          return { result: p.result, choice: 'continue', grown };
        }
        const choice = await this.panel.askEnd(p.result);
        return { result: p.result, choice };
      }
      this.display.sync(p.view);
      this.hud.render(this.display.state);
      if (p.kind === 'replace') {
        const picks = await this.panel.askReplace(p.view, p.req);
        step = this.answer(() => this.driver.answerReplace(picks)) ?? { events: [], prompt: p };
        continue;
      }
      if (p.kind === 'offer') {
        const inc = p.req.incoming;
        const text = bt('offer.prompt', {
          trainer: this.o.trainerName || bt('side.foeName'),
          name: this.roster.name(inc.uid),
          level: inc.level,
          types: inc.types.map((t) => t.charAt(0).toUpperCase() + t.slice(1)).join('/'),
        });
        const pick = await this.panel.askOffer(p.view, text);
        step = this.answer(() => this.driver.answerOffer(pick)) ?? { events: [], prompt: p };
        continue;
      }
      const builder = new TurnBuilder(p.view, p.req, this.optionContext());
      const cmd = await this.panel.askTurn(builder);
      const next = this.answer(() => this.driver.answerTurn(cmd));
      step = next ?? { events: [], prompt: p };
    }
  }

  private answer(fn: () => Step): Step | null {
    try {
      return fn();
    } catch (e) {
      toast(this.kit, String((e as Error).message ?? e), 'warn');
      return null;
    }
  }

  /** The side a uid is on. */
  sideOf(uid: KindrelUid): SideId | undefined {
    return this.roster.get(uid)?.side;
  }

  dispose(): void {
    for (const el of this.termNotes) el.remove();
    gameAudio().battleLeave();
    for (const u of this.unsubs) u();
    this.unsubs = [];
    this.portraits?.clear();
    this.panel.detach();
    this.hud.destroy();
    this.kit.dispose();
    this.root.remove();
    this.game.scene.stop(BATTLE_SCENE_KEY);
  }
}

/** The Calls the player side's classes enhance (track CLASS): each class's list, else its changes. */
function playerEnhancedCalls(side: SideSetup): CallId[] {
  const out: CallId[] = [];
  for (const c of [side.trainerClass, side.secondaryClass])
    for (const id of c ? (c.enhancedCalls ?? (Object.keys(c.callMods) as CallId[])) : [])
      if (!out.includes(id)) out.push(id);
  return out;
}
