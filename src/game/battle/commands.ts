/**
 * The command panel (ui-ux §3.4 "Command flow"): a root menu per active Kindrel (Fight, Switch,
 * Bag, Capture and Run where the preset allows, and a separate Call button with the CP pips),
 * the Fight grid (Moves, then Combos), targeting in doubles, the turn summary with Commit, and
 * replacements after a faint.
 *
 * One focus layer covers the whole battle HUD, so the keyboard and the gamepad reach the panel
 * and the plates through the kit's focus manager; every control is also a plain button for
 * touch. Cancel (Esc, B, the Back button) steps back one level; in the summary it edits the last
 * entry. In singles, choosing an action commits it (unless "Confirm before commit" is on); in
 * doubles the turn is committed from the summary. There is no turn timer.
 */
import type {
  BattleData,
  BattleResult,
  PublicKindrelView,
  ReplacementRequest,
  SideView,
  SlotRef,
  TurnCommand,
} from '../../contracts/battle';
import type { ItemId, KindrelUid, MoveId, TypeId } from '../../contracts/ids';
import type { Settings } from '../../contracts/ui';
import { switchBlockFromView } from '../../engine/battle/core';
import { effectiveness } from '../../engine/battle/types';
import { CAPTURE_LOW_HP_SHARE } from '../../engine/progression/capture/odds';
import { ConfirmBurst } from '../ui/kit/burst';
import { pips } from '../ui/kit/display';
import { h } from '../ui/kit/dom';
import type { FocusLayer } from '../ui/kit/focus';
import { domLayer, focusable, focusId } from '../ui/kit/focusDom';
import type { Kit } from '../ui/kit/kit';
import { typeChip } from '../ui/types/chip';
import { TYPE_STYLES } from '../ui/types/typeStyle';
import { combineHints, defaultMoveId, type HintKind } from './hints';
import type { BattleHud } from './hud';
import { catchBand, gentleMoveId, pct, type RunOdds } from './odds';
import { type CommandOption, slotLabel, switchLimitReason, type TargetChoice } from './options';
import type { BattleScene } from './scene';
import { bt } from './strings';
import type { MenuGroup, TurnBuilder } from './turn';

export type HintSetting = Settings['effectivenessHints'];

export interface PanelDeps {
  kit: Kit;
  hud: BattleHud;
  scene(): BattleScene;
  data: BattleData;
  confirmCommit: boolean;
  hints: HintSetting;
  /** Type matchups the player has seen this battle ("attack>def1/def2"), for `learned` hints. */
  learned: ReadonlySet<string>;
  nameOf(uid: KindrelUid, formId: string): string;
  /** The end panel: the fixture's replay choices (default), or one Continue button (the game). */
  endChoices?: 'fixture' | 'continue';
  /**
   * One throw's chance (0–1) of an orb on a foe, from the capture formula (track FIX-GUIDANCE);
   * null when the orb cannot be used on it. Without it the label falls back to HP and status.
   */
  catchChance?(orbId: ItemId, foe: PublicKindrelView): number | null;
  /** The Run button's odds now (track FIX-GUIDANCE); without it Run shows none. */
  runOdds?(view: SideView): RunOdds;
  /**
   * A practice catch (the regional welcome; track FIX-GUIDANCE): the Fight list opens on the
   * move least likely to knock the foe out, and the commands open on Capture once it is weakened.
   */
  practice?: boolean;
  /** A term shows up on the panel (track FIX-GUIDANCE): its first-use note, once per save. */
  term?(id: string): void;
}

type Mode =
  | { m: 'idle' }
  | { m: 'root'; i: number }
  | { m: 'list'; i: number; group: MenuGroup; from: Mode }
  | { m: 'calls'; from: Mode }
  | { m: 'target'; i: number; option: CommandOption; call: boolean; from: Mode }
  | { m: 'summary' }
  | { m: 'replace'; picks: number[] }
  /** The switch offer (v0.64): two choices, or the party picker after "Switch". */
  | { m: 'offer'; picking: boolean }
  | { m: 'end' };

export type EndChoice = 'again' | 'format' | 'continue';

/**
 * The input guard (track FIX1; playtest human-1, issue 13). A player pressing Confirm to hurry the
 * battle text along must not also pick a command with the same burst of presses: when Confirm was
 * pressed while the text played (within `GUARD_ARM_MS` of the commands appearing), Confirm from
 * the keyboard or gamepad does nothing for `GUARD_MS` after the turn's commands (or a replacement
 * pick) appear. Pointer and touch presses are never held back; the end panel is not guarded.
 */
export const GUARD_ARM_MS = 1000;
export const GUARD_MS = 350;

/**
 * Why the root's Bag button is disabled, or undefined (FIX-MENUS; playtests: "None left" in
 * trainer battles read as either "items are banned here" or "you have none"). It says which:
 * items are not allowed in this battle, the player has no healing items, or (from the items) the
 * per-battle limit or that no one can be helped.
 */
export function bagButtonReason(
  policy: string,
  items: readonly Pick<CommandOption, 'count' | 'disabledReason'>[],
): string | undefined {
  if (policy === 'none') return bt('why.noItems');
  if (items.every((o) => (o.count ?? 0) <= 0)) return bt('why.noBattleItems');
  if (items.every((o) => o.disabledReason))
    return items.find((o) => o.disabledReason)?.disabledReason ?? bt('why.noBattleItems');
  return undefined;
}

const matchupKey = (attack: TypeId, def: readonly TypeId[]) => `${attack}>${[...def].sort().join('/')}`;

export class CommandPanel {
  private layer: FocusLayer | null = null;
  private mode: Mode = { m: 'idle' };
  /** Each Kindrel's last chosen Move (by uid): the Fight list opens on it (FIX2). */
  private readonly lastMove = new Map<string, string>();
  private builder: TurnBuilder | null = null;
  private resolveTurn: ((c: TurnCommand) => void) | null = null;
  private replaceCtx: { view: SideView; req: ReplacementRequest; resolve: (p: number[]) => void } | null =
    null;
  private endResolve: ((c: EndChoice) => void) | null = null;
  private offerCtx: { view: SideView; text: string; resolve: (pick: number | null) => void } | null = null;
  /**
   * The switch offer's Confirm burst guard (FIX3b's `ConfirmBurst`): a burst of Confirm presses
   * that hurried the battle text is held back until the player pauses, and the default choice is
   * "Keep going", so Enter-spam never opens the party picker.
   */
  private readonly offerBurst: ConfirmBurst;
  /** The command committed last (tests read it). */
  lastCommand: TurnCommand | null = null;
  /** When Confirm was last pressed while the panel was idle (the battle text playing). */
  private idleConfirmAt = Number.NEGATIVE_INFINITY;
  /** Keyboard and gamepad Confirm is ignored until this time (see `GUARD_MS`). */
  private guardUntil = 0;
  /** When the guard last started (tests read it with `guardUntil`). */
  private guardFrom = 0;
  private offConfirm: (() => void) | null = null;
  private readonly now: () => number;

  constructor(private readonly d: PanelDeps & { now?: () => number }) {
    this.now = d.now ?? (() => performance.now());
    this.offerBurst = new ConfirmBurst(this.now);
  }

  /** Whether keyboard and gamepad Confirm is held back right now (tests). */
  guarded(): boolean {
    return this.now() < this.guardUntil;
  }

  /** The last guard's start and end, on the panel's clock (tests). */
  guardWindow(): { from: number; until: number } {
    return { from: this.guardFrom, until: this.guardUntil };
  }

  /** The current mode's name (tests). */
  modeName(): string {
    return this.mode.m;
  }

  /** Opens the HUD's focus layer. */
  attach(): void {
    if (!this.layer) {
      this.layer = domLayer(this.d.kit.focus, this.d.hud.frame, {
        name: 'battle',
        onCancel: () => this.back(),
        ring: false,
        wrap: false,
        // A sheet over the battle closed: back to the mode's first choice (Fight, Continue), never
        // a stat plate (speedrun-fjord, speedrun-tidewater: Enter on the result opened a Kindrel
        // card).
        onResume: () => this.focusFirst(this.d.hud.commands),
      });
      // Nothing holds the focus until the commands appear (FIX-MENUS; playtests: entering a
      // battle from grass put the focus on a stat box, so the first Enter opened a stat sheet).
      this.focusFirst(this.d.hud.commands);
    }
    // Subscribed after the layer is pushed, so it belongs to the battle's input context.
    this.offConfirm ??= this.d.kit.input.onPress('confirm', () => {
      if (this.mode.m === 'idle') this.idleConfirmAt = this.now();
    });
  }

  detach(): void {
    this.offConfirm?.();
    this.offConfirm = null;
    this.layer?.pop();
    this.layer = null;
  }

  // ---- entry points ------------------------------------------------------------------------

  askTurn(builder: TurnBuilder): Promise<TurnCommand> {
    this.builder = builder;
    return new Promise((resolve) => {
      this.resolveTurn = resolve;
      this.go({ m: 'root', i: 0 });
    });
  }

  askReplace(view: SideView, req: ReplacementRequest): Promise<number[]> {
    return new Promise((resolve) => {
      this.replaceCtx = { view, req, resolve };
      this.go({ m: 'replace', picks: [] });
    });
  }

  /** The switch offer: resolves with the roster index to switch to, or null to keep going. */
  askOffer(view: SideView, text: string): Promise<number | null> {
    return new Promise((resolve) => {
      this.offerCtx = { view, text, resolve };
      this.go({ m: 'offer', picking: false });
    });
  }

  idle(): void {
    this.go({ m: 'idle' });
  }

  askEnd(result: BattleResult): Promise<EndChoice> {
    return new Promise((resolve) => {
      this.endResolve = resolve;
      this.endResult = result;
      this.go({ m: 'end' });
    });
  }
  private endResult: BattleResult | null = null;

  /** A plate or sprite tapped (or a plate activated) while targeting. */
  pickTarget(ref: SlotRef): boolean {
    const mode = this.mode;
    if (mode.m !== 'target' || mode.option.targets.kind !== 'one') return false;
    const choice = mode.option.targets.choices.find(
      (c) => typeof c.ref !== 'number' && c.ref.side === ref.side && c.ref.slot === ref.slot,
    );
    if (!choice) return false;
    this.chooseTarget(mode, choice);
    return true;
  }

  // ---- navigation --------------------------------------------------------------------------

  private go(mode: Mode): void {
    const now = this.now();
    // The turn's commands and a replacement pick are guarded; the end panel is not.
    const guarded = mode.m === 'root' || mode.m === 'replace' || mode.m === 'offer';
    if (this.mode.m === 'idle' && guarded && now - this.idleConfirmAt < GUARD_ARM_MS) {
      this.guardFrom = now;
      this.guardUntil = now + GUARD_MS;
      if (mode.m === 'offer') this.offerBurst.hold();
    }
    this.mode = mode;
    const targets =
      mode.m === 'target' && mode.option.targets.kind === 'one' ? mode.option.targets.choices : [];
    const refs = targets.flatMap((c) => (typeof c.ref === 'number' ? [] : [c.ref]));
    this.d.hud.setTargets(refs);
    this.d.scene().highlight(refs);
    this.d.hud.previewCost(0, 0, null);
    this.render();
  }

  /** Cancel: one level back. */
  back(): void {
    const m = this.mode;
    switch (m.m) {
      case 'root':
        if (m.i > 0) this.go({ m: 'root', i: m.i - 1 });
        return;
      case 'list':
      case 'calls':
      case 'target':
        this.go(m.from);
        return;
      case 'summary': {
        const b = this.builder;
        if (b) this.go({ m: 'root', i: b.size - 1 });
        return;
      }
      case 'replace':
        if (m.picks.length) this.go({ m: 'replace', picks: m.picks.slice(0, -1) });
        return;
      case 'offer':
        if (m.picking) this.go({ m: 'offer', picking: false });
        return;
      default:
        return;
    }
  }

  private afterEntry(): void {
    const b = this.builder as TurnBuilder;
    if (b.size === 1 && !this.d.confirmCommit) {
      this.commit();
      return;
    }
    const next = b.firstOpen();
    this.go(next >= 0 && b.size > 1 ? { m: 'root', i: next } : { m: 'summary' });
  }

  private commit(): void {
    const b = this.builder;
    if (!b?.complete()) return;
    const cmd = b.command();
    this.lastCommand = cmd;
    const resolve = this.resolveTurn;
    this.resolveTurn = null;
    this.go({ m: 'idle' });
    resolve?.(cmd);
  }

  private pickOption(i: number, option: CommandOption, from: Mode): void {
    if (option.disabledReason) return;
    const b = this.builder as TurnBuilder;
    if (option.group === 'move' || option.group === 'combo') {
      const me = b.actor(i);
      if (me) this.lastMove.set(String(me.uid), option.id);
    }
    if (option.group === 'call') {
      if (option.targets.kind === 'one') {
        const only = option.targets.choices.length === 1 ? option.targets.choices[0] : undefined;
        if (only) {
          b.setCall(option, only);
          this.returnFromCall(from);
        } else this.go({ m: 'target', i, option, call: true, from: { m: 'calls', from } });
        return;
      }
      b.setCall(option);
      this.returnFromCall(from);
      return;
    }
    if (option.targets.kind === 'one') {
      const choices = option.targets.choices;
      if (choices.length === 1) {
        b.set(i, option, choices[0]);
        this.afterEntry();
      } else this.go({ m: 'target', i, option, call: false, from });
      return;
    }
    b.set(i, option);
    this.afterEntry();
  }

  private returnFromCall(from: Mode): void {
    const b = this.builder as TurnBuilder;
    // A Withdraw may have cleared the slot being edited.
    if (from.m === 'root' && b.entry(from.i) === null) this.go(from);
    else if (from.m === 'summary' && !b.complete()) this.go({ m: 'root', i: b.firstOpen() });
    else this.go(from);
  }

  private chooseTarget(mode: Extract<Mode, { m: 'target' }>, choice: TargetChoice): void {
    const b = this.builder as TurnBuilder;
    if (mode.call) {
      b.setCall(mode.option, choice);
      const from = mode.from.m === 'calls' ? mode.from.from : mode.from;
      this.returnFromCall(from);
      return;
    }
    b.set(mode.i, mode.option, choice);
    this.afterEntry();
  }

  // ---- rendering ---------------------------------------------------------------------------

  private render(): void {
    const root = this.d.hud.commands;
    const m = this.mode;
    let nodes: HTMLElement[] = [];
    switch (m.m) {
      case 'idle':
        nodes = [];
        break;
      case 'root':
        nodes = this.renderRoot(m.i);
        break;
      case 'list':
        nodes = this.renderList(m);
        break;
      case 'calls':
        nodes = this.renderCalls(m);
        break;
      case 'target':
        nodes = this.renderTarget(m);
        break;
      case 'summary':
        nodes = this.renderSummary();
        break;
      case 'replace':
        nodes = this.renderReplace(m);
        break;
      case 'offer':
        nodes = this.renderOffer(m);
        break;
      case 'end':
        nodes = this.renderEnd();
        break;
    }
    root.replaceChildren(...nodes);
    root.dataset.mode = m.m;
    // The list's group, for the layout of the Bag and Capture cards (FIX3b).
    root.dataset.group = m.m === 'list' ? m.group : '';
    this.d.hud.setMode(m.m);
    // A party picker shows all of a party of eight at once (gap-party8).
    // The battle Bag and the orbs too (FIX-MENUS; playtests: the Bag was clipped in battle).
    this.d.hud.fitCommands(
      (m.m === 'list' && (m.group === 'switch' || m.group === 'bag' || m.group === 'capture')) ||
        // The Call list too (speedrun-fjord, speedrun-tidewater: its second row was cut at 720p).
        m.m === 'calls' ||
        (m.m === 'target' && m.option.group === 'item') ||
        m.m === 'replace' ||
        (m.m === 'offer' && m.picking),
    );
    this.focusFirst(root);
  }

  /**
   * Gives the focus back to the commands after a sheet over the battle closed (FIX3b; playtests:
   * Enter on the result panel opened the foe's details, the Log reopened, focus sat on a plate):
   * the mode's first choice (Fight, Continue), or nothing while the battle text plays.
   */
  refocus(): void {
    if (this.layer && this.d.kit.focus.topLayer()?.name === this.layer.name)
      this.focusFirst(this.d.hud.commands);
  }

  private focusFirst(root: HTMLElement): void {
    const layer = this.layer;
    if (!layer) return;
    const els = [...root.querySelectorAll<HTMLElement>('[data-kr-f]')];
    const first =
      els.find((e) => e.dataset.initial === '1') ??
      els.find((e) => e.getAttribute('aria-disabled') !== 'true' && !e.classList.contains('kb-opt--back')) ??
      els[0];
    const id = first ? focusId(first) : null;
    if (id) {
      layer.focus(id, this.d.kit.input.lastDevice() !== 'touch');
      return;
    }
    // Nothing to choose (the battle text plays): nothing holds the focus, so Confirm pressed to
    // hurry the text cannot open the Log. A direction press still reaches the Log.
    layer.note('');
    const active = document.activeElement;
    if (active instanceof HTMLElement && this.d.hud.frame.contains(active)) active.blur();
  }

  private btn(
    label: string,
    onPress: () => void,
    o: {
      reason?: string;
      cls?: string;
      meta?: (Node | null)[];
      chosen?: boolean;
      id?: string;
      initial?: boolean;
      onFocus?: () => void;
    } = {},
  ): HTMLButtonElement {
    const el = h(
      'button',
      {
        type: 'button',
        class: `kr-btn kb-opt ${o.cls ?? ''} ${o.chosen ? 'kb-opt--chosen' : ''}`,
        'aria-disabled': o.reason ? 'true' : undefined,
        'aria-pressed': o.chosen ? 'true' : undefined,
        dataset: { opt: o.id ?? label, ...(o.initial ? { initial: '1' } : {}) },
      },
      h('span', { class: 'kb-opt__label' }, label),
      o.meta?.some((x) => x) ? h('span', { class: 'kb-opt__meta' }, ...o.meta) : null,
      o.reason ? h('span', { class: 'kr-reason' }, o.reason) : null,
    );
    el.addEventListener('click', () => {
      if (!o.reason) onPress();
    });
    if (o.onFocus) {
      el.addEventListener('focus', o.onFocus);
      el.addEventListener('blur', () => this.d.hud.previewCost(0, 0, null));
    }
    // Keyboard and gamepad Confirm reaches a control through `activate`; pointers click it.
    return focusable(el, {
      nav: (dir) => {
        if (dir !== 'left') return false;
        const my = el.getBoundingClientRect();
        const others = [...this.d.hud.commands.querySelectorAll<HTMLElement>('[data-kr-f]')];
        return !others.some((other) => {
          if (other === el) return false;
          const r = other.getBoundingClientRect();
          return r.width > 0 && r.right <= my.left + 4;
        });
      },
      activate: () => {
        if (this.guarded()) return;
        if (this.mode.m === 'offer' && !this.offerBurst.pass()) return;
        el.click();
      },
    });
  }

  private backBtn(): HTMLButtonElement {
    return this.btn(bt('cmd.back'), () => this.back(), { cls: 'kb-opt--back', id: 'back' });
  }

  private grid(...nodes: (HTMLElement | null)[]): HTMLElement {
    return h('div', { class: 'kb-opts' }, ...nodes);
  }

  /** "▲ Strong" / "▼ Weak" / "✕ No effect" for an attack type against a target's types. */
  private hint(
    type: TypeId | undefined,
    foe: PublicKindrelView | undefined,
  ): { text: string; kind: 'strong' | 'weak' | 'none' | 'even' } | null {
    const def = foe?.types;
    if (!type || !def || this.d.hints === 'off') return null;
    if (this.d.hints === 'learned' && !this.d.learned.has(matchupKey(type, def))) return null;
    const m = effectiveness(this.d.data.typeChart, type, def, foe?.ability);
    if (m === 0) return { text: bt('hint.none'), kind: 'none' };
    if (m > 1) return { text: bt('hint.strong'), kind: 'strong' };
    if (m < 1) return { text: bt('hint.weak'), kind: 'weak' };
    return { text: bt('hint.even'), kind: 'even' };
  }

  /** The focused move's line in the ticker: category, power, accuracy and what it does. */
  private moveLine(o: CommandOption): string | null {
    const move = o.moveId ? this.d.data.moves.get(o.moveId) : undefined;
    if (!move) return null;
    const category = bt(`move.${move.category}` as 'move.physical');
    const accuracy = move.accuracy === null ? bt('move.sure') : `${move.accuracy}%`;
    const head =
      move.category === 'status' || !move.power
        ? bt('move.lineStatus', { category, accuracy })
        : bt('move.line', { category, power: move.power, accuracy });
    return move.description ? `${head}: ${move.description}` : head;
  }

  private optionMeta(o: CommandOption, foes: readonly PublicKindrelView[] = []): (Node | null)[] {
    const move = o.moveId ? this.d.data.moves.get(o.moveId) : undefined;
    const damaging = move ? move.category !== 'status' : o.group === 'combo';
    const hint = damaging ? this.cardHint(o.type, foes) : null;
    const power = move && move.category !== 'status' && move.power ? move.power : null;
    return [
      o.type ? typeChip(o.type, { size: 'full' }) : null,
      hint ? h('span', { class: `kb-opt__hint kb-opt__hint--${hint.kind}` }, hint.text) : null,
      power ? h('span', { class: 'kb-opt__power' }, bt('hint.power', { power })) : null,
      o.cost !== undefined ? h('span', {}, bt('cmd.cost', { cost: o.cost })) : null,
      o.cpCost !== undefined ? h('span', {}, bt('cmd.cpCost', { cost: o.cpCost })) : null,
      // Track CLASS: a Call the player's class enhances says so.
      o.enhanced
        ? h('span', { class: 'kb-opt__class', dataset: { enhanced: '1' } }, bt('cmd.classCall'))
        : null,
      o.count !== undefined ? h('span', {}, bt('cmd.count', { count: o.count })) : null,
      o.priority !== undefined
        ? h('span', {}, bt('cmd.priority', { p: o.priority > 0 ? `+${o.priority}` : `${o.priority}` }))
        : null,
      o.targets.kind === 'none' && o.targets.note ? h('span', {}, o.targets.note) : null,
      o.group === 'capture' ? this.catchHint(o.itemId) : null,
      // Items, orbs, Rest, Strain and Calls explain themselves (UX1); moves use the ticker line.
      !o.moveId && (o.info ?? this.callInfo(o))
        ? h('span', { class: 'kb-opt__info' }, (o.info ?? this.callInfo(o)) as string)
        : null,
    ];
  }

  /**
   * How likely an orb is to hold, from what the player sees (FIX2; playtests: orbs failed at
   * full HP with no feedback): the foe's HP and status, the terms of the capture odds
   * (src/engine/progression/capture/odds.ts) the screen shows. Null with no single live foe.
   */
  private catchHint(orbId?: ItemId): HTMLElement | null {
    const foes = this.builder?.view.foe.active.filter((f) => f && f.hpPct > 0) ?? [];
    const foe = foes.length === 1 ? foes[0] : undefined;
    if (!foe) return null;
    const p = this.catchChanceOf(foe, orbId);
    if (p === null) return null;
    const kind = catchBand(p);
    // "Weaken it more" only while weakening still helps (above the low-HP share).
    const text =
      kind === 'low' && foe.hpPct <= CAPTURE_LOW_HP_SHARE * 100
        ? bt('catch.lowWeak', { pct: pct(p) })
        : bt(`catch.${kind}`, { pct: pct(p) });
    return h(
      'span',
      {
        class: `kb-opt__catch kb-opt__catch--${kind}`,
        dataset: { catch: kind, catchPct: String(pct(p)) },
      },
      text,
    );
  }

  /**
   * One throw's chance on the foe: of `orbId`, or of the best usable orb in the bag (the Capture
   * button), from the capture formula; null when the battle gives no odds.
   */
  private catchChanceOf(foe: PublicKindrelView, orbId?: ItemId): number | null {
    const b = this.builder;
    if (!b || !this.d.catchChance) return null;
    const orbs = orbId
      ? [orbId]
      : b
          .options(0, 'capture')
          .filter((o) => !o.disabledReason && o.itemId)
          .map((o) => o.itemId as ItemId);
    let best: number | null = null;
    for (const id of orbs) {
      const p = this.d.catchChance(id, foe);
      if (p !== null && (best === null || p > best)) best = p;
    }
    return best;
  }

  /** True when the single live foe is at or under half HP (a practice catch's cue to throw). */
  private foeWeakened(): boolean {
    const foes = this.builder?.view.foe.active.filter((f) => f && f.hpPct > 0) ?? [];
    return foes.length === 1 && (foes[0]?.hpPct ?? 100) <= 50;
  }

  /** The Run button's odds line (track FIX-GUIDANCE), or null. */
  private runHint(): HTMLElement | null {
    const b = this.builder;
    if (!b || !this.d.runOdds) return null;
    const r = this.d.runOdds(b.view);
    const sure = r.faster || r.pct >= 100;
    return h(
      'span',
      { class: 'kb-opt__catch', dataset: { run: sure ? '100' : String(r.pct) } },
      sure ? bt('run.faster') : bt('run.odds', { pct: r.pct }),
    );
  }

  /**
   * A bench Kindrel's types, level and HP for the switch list, the replacement pick and the switch
   * offer (FIX-MENUS; playtests: the switch list showed names only).
   */
  private benchMeta(rosterIndex: number | undefined, view?: SideView): (Node | null)[] {
    const v = view ?? this.builder?.view;
    const k = v?.own.bench.find((x) => x.rosterIndex === rosterIndex);
    if (!k) return [];
    const max = k.kindrel.stats.hp;
    const f = max > 0 ? Math.max(0, Math.min(1, k.kindrel.hp / max)) : 0;
    return [
      ...k.types.map((t) => typeChip(t)),
      h('span', {}, bt('plate.level', { level: k.level })),
      h(
        'span',
        { class: 'kb-opt__hp', dataset: { hp: String(k.kindrel.hp) } },
        h(
          'span',
          { class: 'kb-opt__hpbar', 'aria-hidden': 'true' },
          h('span', {
            class: `kb-opt__hpfill kb-opt__hpfill--${f > 0.5 ? 'good' : f > 0.2 ? 'mid' : 'low'}`,
            style: { width: `${Math.round(f * 100)}%` },
          }),
        ),
        bt('switch.hp', { hp: k.kindrel.hp, max }),
      ),
    ];
  }

  /** What a Call does, from its effects (UX1: the Call list had names and costs only). */
  private callInfo(o: CommandOption): string | null {
    if (!o.callId) return null;
    const def = this.d.data.calls.get(o.callId);
    if (!def) return null;
    const parts = def.effects.flatMap((e) => {
      const k = (e as { kind: string }).kind;
      if (k === 'reveal') return [bt('call.reveal')];
      if (k === 'skipAccuracy') return [bt('call.skipAccuracy')];
      if (k === 'restoreStamina')
        return [bt('call.restoreStamina', { amount: Number((e as { amount?: number }).amount ?? 0) })];
      if (k === 'waiveSwitchCost') return [bt('call.waiveSwitchCost')];
      return [];
    });
    return parts.length ? parts.join(' ') : null;
  }

  /** The foe's types when there is exactly one able foe (for hints before a target is chosen). */
  /** The types of every live foe: one in singles, up to two in doubles. */
  private liveFoes(): PublicKindrelView[] {
    const foes = this.builder?.view.foe.active ?? [];
    return foes.filter((f): f is PublicKindrelView => !!f && f.hpPct > 0);
  }

  /**
   * A card's tag against every live foe (PERFBAL, speedrun-g: doubles cards had none). Foes that
   * agree give their verdict; foes that disagree give the best, as "▲ Strong vs one".
   */
  private cardHint(
    type: TypeId | undefined,
    foes: readonly PublicKindrelView[],
  ): { text: string; kind: HintKind } | null {
    if (foes.length === 1) return this.hint(type, foes[0]);
    const c = combineHints(foes.map((def) => this.hint(type, def)?.kind ?? null));
    if (!c) return null;
    if (!c.mixed) return { text: bt(`hint.${c.kind}` as 'hint.strong'), kind: c.kind };
    return { text: bt(`hint.${c.kind}One` as 'hint.strongOne'), kind: c.kind };
  }

  private renderRoot(i: number): HTMLElement[] {
    const b = this.builder as TurnBuilder;
    const me = b.actor(i);
    const name = me ? this.d.nameOf(me.uid, me.formId) : '';
    this.d.hud.prompt(
      b.size > 1
        ? bt('cmd.summaryEntry', { slot: slotLabel(b.slotOf(i)), action: bt('cmd.prompt', { name }) })
        : bt('cmd.prompt', { name }),
    );
    const self: Mode = { m: 'root', i };
    const entry = b.entry(i);
    const switches = b.options(i, 'switch');
    // A bond, a charge or a switch limit (v0.64) names the reason; else no one is left to switch in.
    const limit = switchLimitReason(b.view, b.slotOf(i), b.ctx);
    const switchReason =
      switches.length === 0 || switches.every((o) => o.disabledReason)
        ? (switches.find(
            (o) => o.disabledReason === bt('why.bound') || o.disabledReason === bt('why.charging'),
          )?.disabledReason ??
          (limit && switches.some((o) => o.disabledReason === limit) ? limit : bt('why.noBench')))
        : undefined;
    const items = b.options(i, 'bag');
    const bagReason = bagButtonReason(b.ctx.rules.itemPolicy.kind, items);
    const capture = b.options(i, 'capture');
    const run = b.runOption();
    // First-use notes for what this panel shows (track FIX-GUIDANCE).
    if (switchReason?.includes('settling in')) this.d.term?.('settling');
    if (capture.length) this.d.term?.('capture');
    if (run) this.d.term?.('run');
    const calls = b.callOptions();
    const call = b.call();
    const cp = b.view.own.cp;
    const kind = entry?.option.group;
    const nodes: (HTMLElement | null)[] = [
      this.btn(bt('cmd.fight'), () => this.go({ m: 'list', i, group: 'fight', from: self }), {
        id: 'fight',
        // The turn always opens on Fight (FIX-MENUS: a blind Enter must never land on a disabled
        // Switch or the Log).
        initial: true,
        chosen: kind === 'move' || kind === 'combo' || kind === 'rest' || kind === 'strain',
      }),
      this.btn(bt('cmd.switch'), () => this.go({ m: 'list', i, group: 'switch', from: self }), {
        id: 'switch',
        // A settle-in or switch-cap lock still opens the list, which explains the rule and shows the
        // bench (FIX-MENUS; playtests: "settling in" blocked Switch with no reason on first view).
        ...(switchReason && !(limit && switchReason === limit && switches.length)
          ? { reason: switchReason }
          : switchReason
            ? { meta: [h('span', { class: 'kr-reason', dataset: { limit: '1' } }, switchReason)] }
            : {}),
        chosen: kind === 'switch',
      }),
      this.btn(bt('cmd.bag'), () => this.go({ m: 'list', i, group: 'bag', from: self }), {
        id: 'bag',
        ...(bagReason ? { reason: bagReason } : {}),
        chosen: kind === 'item',
      }),
      capture.length
        ? this.btn(bt('cmd.capture'), () => this.go({ m: 'list', i, group: 'capture', from: self }), {
            id: 'capture',
            ...(capture.every((o) => o.disabledReason)
              ? { reason: bt('why.noOrbs') }
              : { meta: [this.catchHint()] }),
            chosen: kind === 'capture',
            // A practice catch opens on Capture once the foe is weakened (track FIX-GUIDANCE).
            initial: this.d.practice === true && this.foeWeakened(),
          })
        : null,
      run
        ? this.btn(bt('cmd.run'), () => this.pickOption(i, run, self), {
            id: 'run',
            chosen: kind === 'run',
            meta: [this.runHint()],
          })
        : null,
      this.btn(bt('cmd.call'), () => this.go({ m: 'calls', from: self }), {
        id: 'call',
        cls: 'kb-opt--call',
        meta: [
          h('span', { class: 'kb-opt__power', title: bt('help.cp') }, bt('call.points')),
          pips({ kind: 'cp', filled: cp, total: Math.max(cp, b.ctx.rules.cp.max) }),
          call ? h('span', {}, bt('cmd.callChosen', { call: call.option.label })) : null,
        ],
        ...(calls.length === 0 ? { reason: bt('why.noUse') } : {}),
        chosen: !!call,
      }),
      b.size > 1 && i > 0 ? this.backBtn() : null,
      b.size > 1 && b.complete()
        ? this.btn(bt('cmd.summary'), () => this.go({ m: 'summary' }), { id: 'summary' })
        : null,
    ];
    return [this.grid(...nodes)];
  }

  private renderList(m: Extract<Mode, { m: 'list' }>): HTMLElement[] {
    const b = this.builder as TurnBuilder;
    const options = b.options(m.i, m.group);
    const chosen = b.entry(m.i)?.option.id;
    const foeTypes = this.liveFoes();
    const slot = b.slotOf(m.i);
    const prompt = this.d.hud.currentPrompt();
    const switchLimit = m.group === 'switch' ? switchLimitReason(b.view, slot, b.ctx) : undefined;
    const shortReason = (o: CommandOption): string | undefined =>
      switchLimit && o.disabledReason === switchLimit
        ? bt(switchBlockFromView(b.view, slot)?.kind === 'cap' ? 'why.switchCapShort' : 'why.settlingShort')
        : o.disabledReason;
    const make = (o: CommandOption) => {
      // Moves explain themselves in the ticker; items and orbs too (FIX3b), so their card may clamp
      // its description where the panel is short and nothing is lost.
      const line = this.moveLine(o) ?? (o.moveId ? null : (o.info ?? null));
      const el = this.btn(o.label, () => this.pickOption(m.i, o, m), {
        id: o.id,
        meta: o.group === 'switch' ? this.benchMeta(o.rosterIndex) : this.optionMeta(o, foeTypes),
        ...(o.disabledReason ? { reason: shortReason(o) ?? o.disabledReason } : {}),
        chosen: o.id === chosen,
        initial: o.id === first,
        ...(o.cost !== undefined || line
          ? {
              onFocus: () => {
                if (o.cost !== undefined) this.d.hud.previewCost(0, slot, o.cost);
                this.d.hud.prompt(line ?? prompt);
              },
            }
          : {}),
      });
      // Moves and combos wear their type's colour (UX1), as well as the chip.
      if (o.type && (o.group === 'move' || o.group === 'combo')) {
        el.classList.add('kb-opt--typed');
        el.style.setProperty('--kb-type', TYPE_STYLES[o.type].color);
        el.style.setProperty('--kb-type-ink', TYPE_STYLES[o.type].ink);
      }
      if (this.d.practice && m.group === 'fight' && o.id === first && o.group === 'move') {
        el.classList.add('kb-opt--practice');
        el.append(h('span', { class: 'kb-opt__practice' }, bt('cmd.practiceMove')));
      }
      return el;
    };
    const moves = options.filter((o) => o.group === 'move');
    const combos = options.filter((o) => o.group === 'combo');
    const rest = options.filter((o) => o.group !== 'move' && o.group !== 'combo');
    const first =
      chosen ??
      this.defaultMove(m.i, [...moves, ...combos, ...rest.filter((o) => o.group === 'rest')], foeTypes);
    const nodes: (HTMLElement | null)[] = [this.backBtn(), ...moves.map(make)];
    if (m.group === 'switch') {
      const limit = switchLimit;
      if (limit) {
        const rule =
          switchBlockFromView(b.view, slot)?.kind === 'cap' ? bt('help.switchCap') : bt('help.settling');
        nodes.push(
          h(
            'p',
            { class: 'kb-offer kb-switch-note', dataset: { note: 'switch-limit' } },
            `${limit}. ${rule}`,
          ),
        );
      }
    }
    if (combos.length)
      nodes.push(h('div', { class: 'kb-opt--divider' }, bt('cmd.combos')), ...combos.map(make));
    nodes.push(...rest.map(make));
    return [this.grid(...nodes)];
  }

  /**
   * The option the Fight list focuses first (FIX2; playtests: it opened on a status Move such as
   * Stare Down): the Kindrel's last chosen Move if it can still be used, else its strongest usable
   * damaging Move, weighed by the type hint the player can already see. Undefined: the first.
   * The last Move is kept only while its tag against the foes now on the field is not Weak or
   * No effect (PERFBAL, speedrun-g: holding Enter repeated a Weak move into a new foe and lost
   * fights that the tags would have won).
   */
  private defaultMove(
    i: number,
    options: readonly CommandOption[],
    foeTypes: readonly PublicKindrelView[],
  ): string | undefined {
    const me = (this.builder as TurnBuilder).actor(i);
    const last = me ? this.lastMove.get(String(me.uid)) : undefined;
    const candidates = options
      .filter((o) => !o.disabledReason)
      .map((o) => {
        const move = o.moveId ? this.d.data.moves.get(o.moveId) : undefined;
        const power = move && move.category !== 'status' ? move.power : 0;
        const kind = this.cardHint(o.type, foeTypes)?.kind;
        return { id: o.id, power, ...(kind ? { kind } : {}), ...(o.group === 'rest' ? { rest: true } : {}) };
      });
    if (this.d.practice) return this.gentleMove(i, candidates) ?? defaultMoveId(candidates, last);
    return defaultMoveId(candidates, last);
  }

  /**
   * A practice catch's highlight (track FIX-GUIDANCE; speedrun-starwell: following the highlighted
   * best move knocked the practice Kindrel out and failed the tutorial): the damaging Move least
   * likely to knock the foe out, the hardest-hitting of those; undefined when nothing hurts.
   */
  private gentleMove(i: number, candidates: readonly { id: string; power: number }[]): string | undefined {
    const b = this.builder as TurnBuilder;
    const ids = new Set(candidates.filter((c) => c.power > 0).map((c) => c.id));
    const moves = b
      .options(i, 'fight')
      .filter((o) => ids.has(o.id) && o.moveId)
      .map((o) => ({ id: o.id, moveId: o.moveId as MoveId }));
    return gentleMoveId(b.view, b.slotOf(i), moves, this.d.data);
  }

  private renderCalls(m: Extract<Mode, { m: 'calls' }>): HTMLElement[] {
    const b = this.builder as TurnBuilder;
    this.d.term?.('calls');
    this.d.term?.('cp');
    const current = b.call();
    const nodes: (HTMLElement | null)[] = [
      this.backBtn(),
      h('span', { class: 'kb-call-bonus', title: bt('help.callsRule') }, bt('cmd.callBonus')),
      current
        ? this.btn(
            bt('cmd.clearCall'),
            () => {
              b.clearCall();
              this.returnFromCall(m.from);
            },
            { id: 'nocall' },
          )
        : null,
      ...b.callOptions().map((o) =>
        this.btn(o.label, () => this.pickOption(0, o, m.from), {
          id: o.id,
          meta: this.optionMeta(o),
          ...(o.disabledReason ? { reason: o.disabledReason } : {}),
          chosen: current?.option.id === o.id,
        }),
      ),
    ];
    return [this.grid(...nodes)];
  }

  private renderTarget(m: Extract<Mode, { m: 'target' }>): HTMLElement[] {
    const b = this.builder as TurnBuilder;
    this.d.hud.prompt(bt('cmd.chooseTarget'));
    const choices = m.option.targets.kind === 'one' ? m.option.targets.choices : [];
    const move = m.option.moveId ? this.d.data.moves.get(m.option.moveId) : undefined;
    const damaging = move ? move.category !== 'status' : m.option.group === 'combo';
    const rows = choices.map((c) => {
      const ref = typeof c.ref === 'number' ? null : c.ref;
      const foe = ref ? (ref.side === b.view.side ? undefined : b.view.foe.active[ref.slot]) : undefined;
      const hint = damaging && foe ? this.hint(m.option.type, foe) : null;
      // An item's targets are the player's own: say so, with their HP (speedrun-tidewater: a
      // Kindrel sharing the wild one's name read as healing the foe).
      const own =
        m.option.group === 'item'
          ? typeof c.ref === 'number'
            ? b.view.own.bench.find((k) => k.rosterIndex === c.ref)
            : c.ref.side === b.view.side
              ? b.view.own.active[c.ref.slot]
              : undefined
          : undefined;
      return { c, hint, own };
    });
    // A damaging Move's pick starts on the foe its visible hint rates best (FIX2: fewer presses
    // in doubles); ties keep the first.
    const rank = { strong: 3, even: 2, weak: 1, none: 0 } as const;
    const best = damaging
      ? rows.reduce<(typeof rows)[number] | undefined>(
          (a, r) => (r.hint && (!a?.hint || rank[r.hint.kind] > rank[a.hint.kind]) ? r : a),
          undefined,
        )
      : undefined;
    const nodes = [
      this.backBtn(),
      ...rows.map(({ c, hint, own }) =>
        this.btn(c.label, () => this.chooseTarget(m, c), {
          id: `target:${c.key}`,
          initial: best?.c === c,
          meta: own
            ? [
                h('span', { class: 'kb-opt__own' }, bt('target.yours')),
                h('span', {}, bt('plate.level', { level: own.level })),
                h('span', {}, bt('switch.hp', { hp: own.kindrel.hp, max: own.kindrel.stats.hp })),
              ]
            : [hint ? h('span', { class: `kb-opt__hint kb-opt__hint--${hint.kind}` }, hint.text) : null],
        }),
      ),
    ];
    return [this.grid(...nodes)];
  }

  private renderSummary(): HTMLElement[] {
    const b = this.builder as TurnBuilder;
    this.d.hud.prompt(bt('cmd.summary'));
    const nodes: (HTMLElement | null)[] = b.slots.map((_s, i) =>
      this.btn(b.describe(i), () => this.go({ m: 'root', i }), { id: `entry:${i}` }),
    );
    nodes.push(
      this.btn(b.describeCall(), () => this.go({ m: 'calls', from: { m: 'summary' } }), { id: 'entry:call' }),
      this.btn(bt('cmd.commit'), () => this.commit(), {
        id: 'commit',
        cls: 'kr-btn--primary',
        initial: true,
        ...(b.complete() ? {} : { reason: bt('cmd.waiting') }),
      }),
    );
    return [h('div', { class: 'kb-summary' }, ...nodes)];
  }

  private renderReplace(m: Extract<Mode, { m: 'replace' }>): HTMLElement[] {
    const ctx = this.replaceCtx;
    if (!ctx) return [];
    const slot = ctx.req.slots[m.picks.length] ?? 0;
    // One slot to fill (singles, or one faint in doubles) needs no slot letter.
    // Two slots to fill name the Kindrel being replaced, not a slot letter (FIX2).
    const out = ctx.view.own.active[slot];
    this.d.hud.prompt(
      ctx.req.slots.length > 1
        ? bt('cmd.promptReplace', {
            slot: out ? this.d.nameOf(out.uid, out.formId) : slotLabel(slot),
          })
        : bt('cmd.promptReplaceOne'),
    );
    const bench = ctx.view.own.bench;
    const nodes: (HTMLElement | null)[] = [
      m.picks.length ? this.backBtn() : null,
      ...bench.map((k) => {
        const reason =
          k.kindrel.hp <= 0
            ? bt('why.fainted')
            : m.picks.includes(k.rosterIndex)
              ? bt('why.switching')
              : undefined;
        return this.btn(
          this.d.nameOf(k.uid, k.formId),
          () => {
            const picks = [...m.picks, k.rosterIndex];
            if (picks.length >= ctx.req.slots.length) {
              this.replaceCtx = null;
              this.go({ m: 'idle' });
              ctx.resolve(picks);
            } else this.go({ m: 'replace', picks });
          },
          {
            id: `bench:${k.rosterIndex}`,
            meta: this.benchMeta(k.rosterIndex, ctx.view),
            ...(reason ? { reason } : {}),
          },
        );
      }),
    ];
    return [this.grid(...nodes)];
  }

  private renderOffer(m: Extract<Mode, { m: 'offer' }>): HTMLElement[] {
    const ctx = this.offerCtx;
    if (!ctx) return [];
    const done = (pick: number | null) => {
      this.offerCtx = null;
      this.go({ m: 'idle' });
      ctx.resolve(pick);
    };
    if (!m.picking) {
      // The prompt line is one line and cuts long text: the full sentence goes above the choices.
      this.d.hud.prompt(bt('offer.short'));
      return [
        h('p', { class: 'kb-offer' }, ctx.text),
        this.grid(
          this.btn(bt('offer.switch'), () => this.go({ m: 'offer', picking: true }), { id: 'offer:switch' }),
          this.btn(bt('offer.keep'), () => done(null), { id: 'offer:keep', initial: true }),
        ),
      ];
    }
    this.d.hud.prompt(bt('offer.pick'));
    // The offer is free: no settle lock or cap applies, only fainted members are out.
    const bench = ctx.view.own.bench.map((k) =>
      this.btn(this.d.nameOf(k.uid, k.formId), () => done(k.rosterIndex), {
        id: `bench:${k.rosterIndex}`,
        meta: this.benchMeta(k.rosterIndex, ctx.view),
        ...(k.kindrel.hp <= 0 ? { reason: bt('why.fainted') } : {}),
      }),
    );
    return [this.grid(this.backBtn(), ...bench)];
  }

  private renderEnd(): HTMLElement[] {
    const r = this.endResult;
    if (!r) return [];
    const title =
      r.endReason === 'run'
        ? bt('end.title.run')
        : r.endReason === 'capture'
          ? bt('end.title.capture')
          : r.winner === 'draw'
            ? bt('end.title.draw')
            : r.winner === 0
              ? bt('end.title.win')
              : bt('end.title.lose');
    this.d.hud.prompt(title);
    const done = (c: EndChoice) => {
      const resolve = this.endResolve;
      this.endResolve = null;
      resolve?.(c);
    };
    const other = r.format === 'singles' ? 'doubles' : 'singles';
    const summary = h(
      'div',
      { class: 'kb-end' },
      h('p', { class: 'kb-end__title' }, title),
      h('span', {}, bt('end.turns', { count: r.turns })),
    );
    if (this.d.endChoices === 'continue')
      return [
        this.grid(
          summary,
          this.btn(bt('end.continue'), () => done('continue'), {
            id: 'continue',
            cls: 'kr-btn--primary',
            initial: true,
          }),
        ),
      ];
    return [
      this.grid(
        summary,
        this.btn(bt('end.again'), () => done('again'), {
          id: 'again',
          cls: 'kr-btn--primary',
          initial: true,
        }),
        this.btn(bt('end.format', { format: bt(`format.${other}`) }), () => done('format'), { id: 'format' }),
      ),
    ];
  }
}

/** The key of a matchup in the `learned` set. */
export { matchupKey };
