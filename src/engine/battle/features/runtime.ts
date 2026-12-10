/**
 * The battle features (combat draft §3.9; REVIEW.md C5, C14, P6; track T13): Calls and the CP
 * economy, combos (owner answer M1b: one action, full power, summed cost, the higher priority,
 * no repeat two turns in a row), charge moves, items (gate M1c: `ItemPolicy`), capture,
 * running, more than one action per turn for a boss side, and the guard-an-ally and survive
 * objectives.
 *
 * The core owns the turn loop and calls this runtime at fixed points: when it asks for and
 * validates commands, builds the queue, executes a feature action, scores a hit, regenerates
 * stamina, ends a turn, checks for the end and writes the report. Randomness comes from two
 * streams forked from the battle seed (`capture`, `run`), so features never shift the other
 * streams' draws.
 */
import type {
  BattleAction,
  BattleData,
  BattleResult,
  BattleSetup,
  CallDef,
  KindrelBattleReport,
  ScoutKnowledge,
  SideId,
  SideReport,
  SlotIndex,
  SlotRef,
  TurnCommand,
} from '../../../contracts/battle';
import type { CallId, ComboId, ItemId, KindrelUid, MoveId } from '../../../contracts/ids';
import type { ItemDef } from '../../../contracts/item';
import type {
  ComboDef,
  EffectSpec,
  MoveDef,
  PlayerCombo,
  Target,
  TriggerSpec,
} from '../../../contracts/move';
import type { Rng } from '../../../contracts/rng';
import { attemptCapture } from '../../progression/capture/odds';
import type { CoreEvent, Who } from '../core/events';
import { checkTarget, IllegalCommandError, legalActionsOf, sameAction } from '../core/legal';
import { BRACKET, bracketOf, type CallAction, type QueueEntry } from '../core/order';
import { activeAt, type BattleState, foeOf, isAble, isActive, type KindrelState, maxHp } from '../core/state';
import { legalTargets } from '../doubles/targeting';
import type { EffectEvent } from '../effects/events';
import type { FeatureHost } from '../effects/host';
import type { EffectRegistry } from '../effects/registry';
import type { EffectRuntime } from '../effects/runtime';
import { staminaCostOf, talentMoveSum } from '../effects/talents';
import { callCostFor, callModsOf, classPassive, mergeCallEffects, passiveMax, passiveSum } from './classes';
import { FIELD_TURNS_ADD_KIND, ITEM_USES_ADD_KIND, WITHDRAW_FOLLOW_UP_KIND } from './classKinds';
import {
  comboCharges,
  comboCost,
  comboFullCost,
  comboMoves,
  comboPairAllowed,
  comboPriority,
  comboResolveOrder,
  ownedCombo,
} from './combos';
import { WITHDRAW_KIND } from './kinds';
import type { BattleFeatureOptions } from './options';
import {
  BATTLE_ITEM_KINDS,
  BOSS_SIDE,
  CHARGE_INTERRUPT_COST_DIVISOR,
  CHARGE_TURNS,
  COMBO_REPEAT_LOCK_TURNS,
  CONDITIONAL_COMBO_COST_MUL,
  COOP_COMBO_POWER_MUL,
  MAX_ACTIONS_PER_TURN,
  REACTION_TRIGGERS,
  RUN_BASE_PCT,
  RUN_STEP_PCT,
  SURVIVE_SIDE,
} from './rules';
import { comboModeOf, conditionHolds, type ReactiveTrigger } from './triggers';

/** Events the features add. Plain JSON, public, played in order by the UI. */
export type FeatureEvent =
  | { kind: 'call'; side: SideId; callId: CallId; target: Who | null; cp: number; reaction: boolean }
  /** A charge move, or a combo with one, begins charging; it resolves next turn. */
  | { kind: 'charge'; who: Who; moveId?: MoveId; comboId?: ComboId }
  /** An `interrupt` move or Disrupt broke the charge; the user paid part of the cost. */
  | { kind: 'chargeInterrupted'; who: Who; cause: 'interrupt' | 'disrupt' }
  /** `trigger` is set when a reactive combo fires on it (track T13b). */
  | { kind: 'combo'; who: Who; comboId: ComboId; trigger?: ReactiveTrigger }
  | { kind: 'comboStopped'; who: Who; comboId: ComboId }
  | { kind: 'item'; side: SideId; itemId: ItemId; target: Who }
  | { kind: 'capture'; side: SideId; target: Who; orbId: ItemId; caught: boolean; odds: number }
  | { kind: 'run'; side: SideId; escaped: boolean }
  | { kind: 'brace'; who: Who; mul: number }
  | { kind: 'reveal'; who: Who; moves: boolean; talents: boolean }
  | { kind: 'surcharge'; who: Who; add: number }
  // Track T13b:
  /** A side's CP changed: regeneration, a faint on its side, or paying for a Call. */
  | { kind: 'cp'; side: SideId; delta: number; cp: number; cause: CpCause }
  /** Focus with the Combat Specialist's change: the Kindrel's hits this turn ×mul. */
  | { kind: 'powerBoost'; who: Who; mul: number }
  /** A conditional combo resolves; `met` says whether its condition held. */
  | { kind: 'comboCondition'; who: Who; comboId: ComboId; met: boolean }
  /** Coordinate: two allies' moves formed a known combo; the second move is boosted. */
  | { kind: 'coopCombo'; side: SideId; comboId: ComboId; first: Who; second: Who };

/** Why a side's CP changed. */
export type CpCause = 'regen' | 'faint' | 'call';

/** One validated action: its slot, the Kindrel that performs it, and its index in the slot. */
export interface PlannedAction {
  slot: SlotIndex;
  action: BattleAction;
  actor: KindrelState;
  nth: number;
}

export interface PlannedTurn {
  actions: PlannedAction[];
  call: { def: CallDef; target?: SlotRef; withdraw?: { slot: SlotIndex; rosterIndex: number } } | null;
}

/** What the runtime needs from the core. */
export interface FeaturePort {
  readonly state: BattleState;
  readonly data: BattleData;
  readonly setup: BattleSetup;
  readonly registry: EffectRegistry;
  readonly effects: EffectRuntime;
  emit(e: CoreEvent | EffectEvent | FeatureEvent): void;
  who(ks: KindrelState): Who;
  pay(ks: KindrelState, cost: number): void;
  acted(ks: KindrelState): void;
  /** Resolves one combo component: the move at `powerMul`, no cost, no action check. */
  useComponent(
    ks: KindrelState,
    moveId: MoveId,
    target: SlotRef | undefined,
    comboId: ComboId,
    powerMul: number,
  ): void;
}

/** A charging Kindrel: the action it releases, the turn it began, and whether it broke. */
interface Charge {
  action: BattleAction;
  since: number;
  broken: boolean;
}

interface CoopFirst {
  ks: KindrelState;
  moveId: MoveId;
  /** A cooperative combo was already checked against it this turn. */
  done: boolean;
}

const OWN_TARGETS: readonly Target[] = ['self', 'ally', 'selfOrAlly', 'ownSide'];
const FOE_TARGETS: readonly Target[] = ['foe', 'anyOther', 'allFoes', 'allOthers', 'randomFoe', 'foeSide'];

export class FeatureRuntime implements FeatureHost {
  private readonly rngCapture: Rng;
  private readonly rngRun: Rng;
  private readonly calls: [CallId[], CallId[]] = [[], []];
  private readonly cpSpent: [number, number] = [0, 0];
  private readonly items: [Partial<Record<ItemId, number>>, Partial<Record<ItemId, number>>];
  private readonly itemsUsed: [number, number] = [0, 0];
  private readonly runAttempts: [number, number] = [0, 0];
  private readonly charges = new Map<KindrelUid, Charge>();
  /** Each Kindrel's last combo and the turn it resolved (the repeat rule). */
  private readonly lastCombo = new Map<KindrelUid, { comboId: ComboId; turn: number }>();
  private readonly comboUses = new Map<KindrelUid, Map<ComboId, number>>();
  /** Combos each side has resolved this battle (for `BattleFeatureOptions.comboCap`). */
  private readonly combosResolved: [number, number] = [0, 0];
  private readonly revealedMoves = new Set<KindrelUid>();
  private readonly revealedTalents = new Set<KindrelUid>();
  private readonly surcharges = new Map<KindrelUid, number>();
  private readonly waived = new Set<KindrelUid>();
  private readonly braced = new Map<KindrelUid, number>();
  private readonly coordinated: [number, number] = [0, 0];
  private readonly hitsOn: [Map<KindrelUid, number>, Map<KindrelUid, number>] = [new Map(), new Map()];
  private readonly reactions: [CallDef | null, CallDef | null] = [null, null];
  /** Each side's class passive (primary, then secondary at half strength). */
  private readonly passive: [EffectSpec[], EffectSpec[]];
  /** Reactive combos armed this turn, by Kindrel. */
  private readonly armed = new Map<
    KindrelUid,
    { comboId: ComboId; on: ReactiveTrigger; side: SideId; target: SlotRef | undefined }
  >();
  /** Reactions waiting to resolve once the current action is over. */
  private readonly pending: (() => void)[] = [];
  private reacting = false;
  /** Focus with the Combat Specialist's change: the Kindrel's hits this turn ×mul. */
  private readonly boosted = new Map<KindrelUid, number>();
  /** Coordinate: each side's first move this turn, for a cooperative combo. */
  private readonly coopFirst: [CoopFirst | null, CoopFirst | null] = [null, null];
  /** The cooperative combo the move now resolving completes, if any. */
  private coopActive: ComboId | null = null;
  private ward: KindrelUid | null = null;
  /** The turn an opponent's single-target hit last landed on the ward (the cover rule). */
  private wardHitTurn = -1;
  private captured: BattleResult['captured'];
  /** Capture throws made so far, per side (for `captureThrows`). */
  private readonly throwsMade: [number, number] = [0, 0];

  constructor(
    private readonly port: FeaturePort,
    private readonly options: BattleFeatureOptions,
    root: Rng,
  ) {
    this.rngCapture = root.fork('capture');
    this.rngRun = root.fork('run');
    this.items = [{ ...(port.setup.sides[0].items ?? {}) }, { ...(port.setup.sides[1].items ?? {}) }];
    this.passive = [classPassive(port.setup.sides[0]), classPassive(port.setup.sides[1])];
    const cap = options.comboCap;
    if (cap !== undefined && (!Number.isInteger(cap) || cap < 0))
      throw new RangeError(`the combo cap must be a whole number, got ${cap}`);
  }

  private get state(): BattleState {
    return this.port.state;
  }

  private get rules() {
    return this.port.setup.rules;
  }

  // ---- setup ------------------------------------------------------------------------

  /** Problems with the setup's feature rules (checked before the battle starts). */
  static setupProblems(setup: BattleSetup, activePerSide: number): string[] {
    const out: string[] = [];
    const counts = [setup.rules.actionsPerTurn, setup.sides[0].actionsPerTurn, setup.sides[1].actionsPerTurn];
    for (const n of counts)
      if (n !== undefined && (!Number.isInteger(n) || n < 1 || n > MAX_ACTIONS_PER_TURN))
        out.push(`actionsPerTurn must be an integer in 1..${MAX_ACTIONS_PER_TURN}`);
    const o = setup.rules.objective;
    if (o.kind === 'guardAlly') {
      if (
        (o.side !== 0 && o.side !== 1) ||
        !Number.isInteger(o.slot) ||
        o.slot < 0 ||
        o.slot >= activePerSide
      )
        out.push('guardAlly names a slot the format does not have');
    } else if (o.kind === 'survive') {
      if (!Number.isInteger(o.turns) || o.turns < 1) out.push('survive needs a whole number of turns');
      if (o.side !== undefined && o.side !== 0 && o.side !== 1)
        out.push('survive names a side that does not exist');
    } else if (o.kind !== 'defeatAll') out.push(`unknown objective "${(o as { kind: string }).kind}"`);
    const cp = setup.rules.cp;
    if (
      cp.start < 0 ||
      cp.max < cp.start ||
      cp.regenEveryTurns < 0 ||
      cp.onFaint < 0 ||
      cp.maxCallsPerTurn < 0
    )
      out.push('the CP rules are inconsistent');
    const policy = setup.rules.itemPolicy;
    if (policy.kind === 'capped' && (!Number.isInteger(policy.perBattle) || policy.perBattle < 0))
      out.push('a capped item policy needs a whole perBattle count');
    return out;
  }

  /** After the leads are in: records the Kindrel a guard-an-ally objective protects. */
  start(): void {
    const o = this.rules.objective;
    if (o.kind === 'guardAlly') this.ward = activeAt(this.state, o.side, o.slot)?.k.uid ?? null;
  }

  // ---- requests and commands --------------------------------------------------------

  /** Actions per turn for the side's single active Kindrel (its own count, else the boss rule). */
  actionsPerTurn(side: SideId): number {
    return this.port.setup.sides[side].actionsPerTurn ?? (side === BOSS_SIDE ? this.rules.actionsPerTurn : 1);
  }

  /** The slots a side is asked for: a single active Kindrel acts `actionsPerTurn(side)` times. */
  requestSlots(side: SideId, slots: SlotIndex[]): SlotIndex[] {
    const n = this.actionsPerTurn(side);
    if (n <= 1 || slots.length !== 1) return slots;
    return Array.from({ length: n }, () => slots[0] as SlotIndex);
  }

  private fail(side: SideId, msg: string): never {
    throw new IllegalCommandError(`side ${side}: ${msg} on turn ${this.state.turn}`);
  }

  /** Validates a side's command; throws `IllegalCommandError` when anything in it is illegal. */
  validate(side: SideId, cmd: TurnCommand, requested: readonly SlotIndex[]): PlannedTurn {
    const { state, port } = this;
    const sideState = state.sides[side];
    const call = cmd.call ? this.validateCall(side, cmd.call, requested) : null;
    const incoming = call?.withdraw ? (sideState.roster[call.withdraw.rosterIndex] as KindrelState) : null;
    // Tactician: the Kindrel Withdraw brings in may add one cheap move (a second action for its slot).
    const withdrawSlot = call?.withdraw?.slot;
    const followUpMax = withdrawSlot !== undefined ? this.followUpMax(side) : 0;
    const followSlot =
      withdrawSlot !== undefined && followUpMax > 0 && cmd.actions.length === requested.length + 1
        ? withdrawSlot
        : null;
    const followUp = followSlot !== null;
    const slots: readonly SlotIndex[] = followSlot !== null ? [...requested, followSlot] : requested;
    const followNth = followUp ? requested.filter((x) => x === followSlot).length : -1;

    if (cmd.actions.length !== slots.length)
      this.fail(side, `expected ${requested.length} action(s), got ${cmd.actions.length}`);
    // Actions naming a slot take it; item, capture and run without one fill the remaining slots in order.
    const remaining = [...slots];
    const assigned: { action: BattleAction; slot: SlotIndex }[] = [];
    for (const action of cmd.actions) {
      if (!('slot' in action) || action.slot === undefined) continue;
      const i = remaining.indexOf(action.slot);
      if (i < 0)
        this.fail(
          side,
          requested.length === 1 && action.slot !== 0
            ? 'singles has only slot 0'
            : `no action expected for slot ${action.slot}, or too many for it`,
        );
      remaining.splice(i, 1);
      assigned.push({ action, slot: action.slot });
    }
    for (const action of cmd.actions) {
      if ('slot' in action && action.slot !== undefined) continue;
      const slot = remaining.shift();
      if (slot === undefined) this.fail(side, 'too many actions');
      assigned.push({ action, slot });
    }

    const out: PlannedAction[] = [];
    const nth = new Map<SlotIndex, number>();
    const switches: number[] = call?.withdraw ? [call.withdraw.rosterIndex] : [];
    let itemsThisTurn = 0;
    const orbs: Partial<Record<ItemId, number>> = {};
    let combos = 0;
    for (const { action, slot } of assigned) {
      const k = nth.get(slot) ?? 0;
      nth.set(slot, k + 1);
      const actor =
        incoming && call?.withdraw?.slot === slot ? incoming : (activeAt(state, side, slot) as KindrelState);
      if (!actor || !isAble(actor)) this.fail(side, `slot ${slot} has no able Kindrel`);
      // A charging Kindrel releases its charge: whatever was chosen for it is replaced (its
      // extra actions as a boss rest).
      const charge = this.chargeOf(actor);
      if (charge) {
        const forced: BattleAction = k === 0 ? { ...charge.action, slot } : { kind: 'rest', slot };
        if (forced.kind === 'combo') combos++;
        out.push({ slot, action: forced, actor, nth: k });
        continue;
      }
      const bad = () => this.fail(side, `illegal action ${JSON.stringify(action)}`);
      if (k > 0 && !['move', 'strain', 'rest', 'combo'].includes(action.kind)) bad();
      if (slot === followSlot && k === followNth && !this.followUpLegal(actor, action, followUpMax)) bad();
      switch (action.kind) {
        case 'move':
        case 'strain':
        case 'rest':
        case 'switch': {
          if (actor === incoming && action.kind === 'switch') bad();
          const legal = legalActionsOf(state, actor, port.data, slot, port.registry);
          if (
            !legal.some((l) => sameAction(l, action)) ||
            (!checkTarget(state, actor, action, port.data) &&
              !this.coopAimLegal(side, call, actor, action, assigned))
          )
            bad();
          if (action.kind === 'switch') switches.push(action.rosterIndex);
          break;
        }
        case 'combo': {
          if (!this.comboLegal(actor, action.comboId, action.target) || ++combos > 1) bad();
          break;
        }
        case 'item': {
          if (!this.itemLegal(side, action.itemId, action.target, itemsThisTurn)) bad();
          itemsThisTurn++;
          break;
        }
        case 'capture': {
          orbs[action.orbId] = (orbs[action.orbId] ?? 0) + 1;
          if (!this.captureLegal(side, action.orbId, action.target, orbs[action.orbId] as number)) bad();
          break;
        }
        case 'run':
          if (!this.rules.canRun) bad();
          break;
        default:
          bad();
      }
      out.push({ slot, action, actor, nth: k });
    }
    if (new Set(switches).size !== switches.length) this.fail(side, 'two slots switch to the same Kindrel');
    // Slot order, then each slot's actions in order (as the core always did).
    const order = [...new Set(slots)];
    out.sort((a, b) => order.indexOf(a.slot) - order.indexOf(b.slot) || a.nth - b.nth);
    return { actions: out, call };
  }

  /** The highest stamina cost a Withdraw follow-up move may have for this side (0: none). */
  followUpMax(side: SideId): number {
    return passiveMax(this.passive[side], WITHDRAW_FOLLOW_UP_KIND, 'maxStamina');
  }

  /** A Withdraw follow-up: a move the incoming Kindrel can afford, costing at most `max`. */
  private followUpLegal(actor: KindrelState, action: BattleAction, max: number): boolean {
    if (action.kind !== 'move') return false;
    const em = actor.k.moves.find((m) => m.moveId === action.moveId);
    const def = this.port.data.moves.get(action.moveId);
    return em !== undefined && def !== undefined && staminaCostOf(this.port.registry, actor, def, em) <= max;
  }

  /** Extra weather and terrain turns for what this side sets (the Naturalist's passive). */
  fieldTurnsAdd(side: SideId): number {
    return passiveSum(this.passive[side], FIELD_TURNS_ADD_KIND, 'turns');
  }

  /** What this Call costs the side now (class changes included). */
  callCost(side: SideId, def: CallDef): number {
    const mods = callModsOf(this.port.setup.sides[side], def.id);
    if (mods.length === 0) return def.cpCost;
    return callCostFor(def, mods, this.calls[side].filter((id) => id === def.id).length);
  }

  /** The Call's effects for this side, with its class changes merged in. */
  private callEffects(side: SideId, def: CallDef): EffectSpec[] {
    const mods = callModsOf(this.port.setup.sides[side], def.id);
    return mods.length === 0 ? def.effects : mergeCallEffects(def.effects, mods);
  }

  private validateCall(
    side: SideId,
    call: NonNullable<TurnCommand['call']>,
    requested: readonly SlotIndex[],
  ): PlannedTurn['call'] {
    const { state, port } = this;
    const bad = (why: string) => this.fail(side, `Call "${call.callId}" is not legal (${why})`);
    if (this.rules.cp.maxCallsPerTurn < 1) bad('no Calls in this battle');
    const def = port.data.calls.get(call.callId);
    if (!def || !port.setup.sides[side].callIds.includes(call.callId)) bad('not available to this side');
    const d = def as CallDef;
    if (!d.formats.includes(port.setup.format)) bad(`not usable in ${port.setup.format}`);
    if (state.sides[side].cp < this.callCost(side, d)) bad('not enough CP');
    if (d.timing === 'reaction') {
      if (!d.trigger || !(REACTION_TRIGGERS as readonly string[]).includes(d.trigger.on))
        bad('unknown trigger');
      return { def: d };
    }
    const out: NonNullable<PlannedTurn['call']> = { def: d };
    if (call.target !== undefined) {
      const able = activeAt(state, call.target.side, call.target.slot);
      const wantOwn = OWN_TARGETS.includes(d.target);
      const wantFoe = FOE_TARGETS.includes(d.target);
      if (!able || !isAble(able)) bad('no able target there');
      if ((wantOwn && call.target.side !== side) || (wantFoe && call.target.side === side)) bad('wrong side');
      if (!wantOwn && !wantFoe) bad('this Call takes no target');
      out.target = call.target;
    }
    if (d.effects.some((e) => e.kind === WITHDRAW_KIND)) {
      const w = call.withdraw;
      if (w?.kind !== 'switch' || !requested.includes(w.slot)) bad('Withdraw needs a switch for a slot');
      const sw = w as { slot: SlotIndex; rosterIndex: number };
      const ks = activeAt(state, side, sw.slot) as KindrelState;
      if (this.chargeOf(ks)) bad('a charging Kindrel cannot withdraw');
      if (
        !legalActionsOf(state, ks, port.data, sw.slot, port.registry).some((l) =>
          sameAction(l, w as BattleAction),
        )
      )
        bad('the switch is not legal');
      out.withdraw = { slot: sw.slot, rosterIndex: sw.rosterIndex };
    } else if (call.withdraw) bad('only Withdraw carries a switch');
    return out;
  }

  /**
   * Whether `ks` can start this combo now (and aim it at `target`, if given): owned, an
   * allowed pair, not the combo it used last turn, affordable, not provoked into a status move.
   */
  comboLegal(ks: KindrelState, comboId: ComboId, target: SlotRef | undefined): boolean {
    if (this.combosCapped(ks.side) && this.chargeOf(ks)?.action.kind !== 'combo') return false;
    const combo = ownedCombo(ks, comboId);
    if (!combo || comboModeOf(combo) === 'invalid') return false;
    const moves = comboMoves(this.port.data, combo);
    if (!moves || !comboPairAllowed(this.port.data, combo)) return false;
    if (this.comboLocked(ks) === comboId) return false;
    if (comboModeOf(combo) === 'reactive' && comboCharges(this.port.data, combo)) return false;
    if (ks.volatiles.provoked && moves.some((m) => m.category === 'status')) return false;
    const cost = comboCost(this.port.registry, ks, combo, this.port.data);
    if (cost === null || cost > ks.k.stamina) return false;
    if (target !== undefined) {
      const shapes = moves
        .map((m) => m.target)
        .filter((t) => t === 'foe' || t === 'anyOther' || t === 'selfOrAlly');
      if (shapes.length === 0) return false;
      const legal = legalTargets(this.state, ks, shapes[0] as Target) ?? [];
      if (!legal.some((r) => r.side === target.side && r.slot === target.slot)) return false;
    }
    return true;
  }

  /** True when the side has resolved as many combos as `comboCap` allows (never without a cap). */
  combosCapped(side: SideId): boolean {
    const cap = this.options.comboCap;
    return cap !== undefined && this.combosResolved[side] >= cap;
  }

  /** The combo this Kindrel may not use this turn under the repeat rule (public), if any. */
  comboLocked(ks: KindrelState): ComboId | undefined {
    const last = this.lastCombo.get(ks.k.uid);
    if (!last) return undefined;
    const ago = this.state.turn - last.turn;
    return ago >= 1 && ago <= COMBO_REPEAT_LOCK_TURNS ? last.comboId : undefined;
  }

  /** The charge this Kindrel releases this turn (or is still charging), if any. */
  private chargeOf(ks: KindrelState): Charge | undefined {
    const c = this.charges.get(ks.k.uid);
    if (!c || c.broken) return undefined;
    if (ks.volatiles.windup === undefined) {
      // It left the field and lost the charge with its volatiles.
      this.charges.delete(ks.k.uid);
      return undefined;
    }
    return c;
  }

  /** The action this Kindrel is charging, for its own side's view (its only legal action). */
  chargingAction(ks: KindrelState): BattleAction | undefined {
    return this.chargeOf(ks)?.action;
  }

  private itemDef(itemId: ItemId): ItemDef | undefined {
    return this.options.items?.get(itemId) ?? this.port.data.items?.get(itemId);
  }

  /** Items left under the policy this battle (Infinity when unlimited); the Artificer adds uses to a cap. */
  itemAllowance(side: SideId): number {
    const p = this.rules.itemPolicy;
    if (p.kind === 'none') return 0;
    if (p.kind === 'unlimited') return Number.POSITIVE_INFINITY;
    const extra = passiveSum(this.passive[side], ITEM_USES_ADD_KIND, 'uses');
    return Math.max(0, p.perBattle + extra - this.itemsUsed[side]);
  }

  /** The Kindrel an item names: an active slot or a roster index on the user's side. */
  private itemTarget(side: SideId, target: SlotRef | number): KindrelState | null {
    if (typeof target === 'number') return this.state.sides[side].roster[target] ?? null;
    if (target.side !== side) return null;
    return activeAt(this.state, target.side, target.slot);
  }

  itemLegal(side: SideId, itemId: ItemId, target: SlotRef | number, alreadyThisTurn = 0): boolean {
    const def = this.itemDef(itemId);
    if (!def || !(BATTLE_ITEM_KINDS as readonly string[]).includes(def.kind)) return false;
    if ((this.items[side][itemId] ?? 0) <= alreadyThisTurn) return false;
    if (this.itemAllowance(side) <= alreadyThisTurn) return false;
    const who = this.itemTarget(side, target);
    if (!who) return false;
    const revives = def.effects.some((e) => e.kind === 'revive');
    return revives ? !isAble(who) : isAble(who);
  }

  captureLegal(side: SideId, orbId: ItemId, target: SlotRef, count = 1): boolean {
    if (!this.rules.canCapture || !this.options.capture) return false;
    const limit = this.options.captureThrows;
    if (limit !== undefined && this.throwsMade[side] + count > limit) return false;
    const foe = foeOf(side);
    if (this.port.setup.sides[foe].trainerId !== undefined || target.side !== foe) return false;
    if ((this.items[side][orbId] ?? 0) < count) return false;
    const def = this.itemDef(orbId);
    if (def && def.kind !== 'orb') return false;
    const ks = activeAt(this.state, target.side, target.slot);
    if (!ks || !isAble(ks)) return false;
    return this.options.capture({ side, orbId, target: ks.k }) !== null;
  }

  // ---- the queue --------------------------------------------------------------------

  /** Queue entries for a validated turn: the actions, a command Call, a Withdraw switch. */
  entries(side: SideId, turn: PlannedTurn): QueueEntry[] {
    const { port } = this;
    const out: QueueEntry[] = turn.actions.map((p) => ({
      side,
      slot: p.slot,
      uid: p.actor.k.uid,
      action: p.action,
      bracket: bracketOf(p.action),
      priority: this.priorityOf(p.actor, p.action),
      speed: port.effects.speedOf(p.actor),
    }));
    const call = turn.call;
    if (call?.withdraw) {
      const ks = activeAt(this.state, side, call.withdraw.slot) as KindrelState;
      out.push({
        side,
        slot: call.withdraw.slot,
        uid: ks.k.uid,
        action: { kind: 'switch', slot: call.withdraw.slot, rosterIndex: call.withdraw.rosterIndex },
        bracket: BRACKET.switch,
        priority: 0,
        speed: port.effects.speedOf(ks),
        via: call.def.id,
      });
    } else if (call && call.def.timing === 'command') {
      const lead = this.fastest(side);
      out.push({
        side,
        slot: 0,
        uid: lead?.k.uid ?? ('' as KindrelUid),
        action: { kind: 'call', callId: call.def.id, ...(call.target ? { target: call.target } : {}) },
        bracket: BRACKET.call,
        priority: 0,
        speed: lead ? port.effects.speedOf(lead) : 0,
      });
    } else if (call) this.reactions[side] = call.def;
    return out;
  }

  private priorityOf(ks: KindrelState, action: BattleAction): number {
    const { data, registry } = this.port;
    if (action.kind === 'move') {
      const def = data.moves.get(action.moveId) as MoveDef;
      return def.priority + (ks.k.talents.length ? talentMoveSum(registry, ks, def, 'modifyPriority') : 0);
    }
    if (action.kind === 'combo')
      return comboPriority(registry, ks, ownedCombo(ks, action.comboId) as PlayerCombo, data);
    return 0;
  }

  private fastest(side: SideId): KindrelState | null {
    let best: KindrelState | null = null;
    let speed = -1;
    for (let slot = 0; slot < this.state.sides[side].active.length; slot++) {
      const ks = activeAt(this.state, side, slot as SlotIndex);
      if (!ks || !isAble(ks)) continue;
      const s = this.port.effects.speedOf(ks);
      if (s > speed) {
        best = ks;
        speed = s;
      }
    }
    return best;
  }

  /** Once the queue is built: reactive combos arm in secret. */
  beginTurn(queue: readonly QueueEntry[]): void {
    for (const e of queue) {
      if (e.action.kind !== 'combo') continue;
      const ks = activeAt(this.state, e.side, e.slot);
      if (!ks || ks.k.uid !== e.uid) continue;
      const combo = ownedCombo(ks, e.action.comboId) as PlayerCombo;
      if (comboModeOf(combo) === 'reactive')
        this.armed.set(ks.k.uid, {
          comboId: combo.comboId,
          on: combo.trigger?.on as ReactiveTrigger,
          side: e.side,
          target: e.action.target,
        });
    }
  }

  // ---- charge moves -----------------------------------------------------------------

  /** True when this move or combo action charges for a turn before it resolves. */
  private isChargeAction(ks: KindrelState, action: BattleAction): boolean {
    if (action.kind === 'move')
      return this.port.data.moves.get(action.moveId)?.tags.includes('charge') ?? false;
    if (action.kind !== 'combo') return false;
    const combo = ownedCombo(ks, action.comboId);
    return combo !== undefined && comboCharges(this.port.data, combo);
  }

  /**
   * Charge moves (tag `charge`; a combo with one charges the same way). The first time the
   * action runs, the Kindrel charges in public for `CHARGE_TURNS` and nothing else happens;
   * the turn after, its command is replaced by the same action, which resolves (returns
   * false: go on). Returns true when this run only charged, or its charge had broken.
   */
  chargeStep(ks: KindrelState, action: BattleAction): boolean {
    const uid = ks.k.uid;
    const c = this.charges.get(uid);
    if (c && c.since < this.state.turn) {
      // Broken: the queued release does nothing.
      if (c.broken) {
        this.charges.delete(uid);
        return true;
      }
      if (ks.volatiles.windup !== undefined) {
        // Still charging, or released now.
        if (this.state.turn - c.since < CHARGE_TURNS) return true;
        this.charges.delete(uid);
        delete ks.volatiles.windup;
        return false;
      }
      // It left the field since and lost the charge with its volatiles.
      this.charges.delete(uid);
    }
    if (!this.isChargeAction(ks, action)) return false;
    if (!this.port.effects.canAct(ks)) return true;
    this.port.acted(ks);
    this.charges.set(uid, { action: { ...action }, since: this.state.turn, broken: false });
    // Removed on release or break; the count only bounds it.
    ks.volatiles.windup = { turnsLeft: CHARGE_TURNS + 1, since: this.state.turn, by: uid };
    this.port.emit({
      kind: 'charge',
      who: this.port.who(ks),
      ...(action.kind === 'move' ? { moveId: action.moveId } : {}),
      ...(action.kind === 'combo' ? { comboId: action.comboId } : {}),
    });
    this.trigger('foeCharge', ks, null);
    return true;
  }

  /** What the charged action would cost now (a combo at its plain price). */
  private chargeCost(ks: KindrelState, action: BattleAction): number {
    const { registry, data } = this.port;
    if (action.kind === 'combo') {
      const combo = ownedCombo(ks, action.comboId);
      return combo ? (comboCost(registry, ks, combo, data) ?? 0) : 0;
    }
    if (action.kind !== 'move') return 0;
    const def = data.moves.get(action.moveId);
    const em = ks.k.moves.find((m) => m.moveId === action.moveId);
    return def && em ? staminaCostOf(registry, ks, def, em) : 0;
  }

  /** Breaks a charge: the action is lost and its user pays part of its cost now. */
  private interrupt(ks: KindrelState, cause: 'interrupt' | 'disrupt'): void {
    const c = this.charges.get(ks.k.uid);
    if (!c || c.broken || !isAble(ks) || ks.volatiles.windup === undefined) return;
    delete ks.volatiles.windup;
    // A release already queued this turn does nothing; the entry goes at the end of the turn.
    c.broken = true;
    this.port.emit({ kind: 'chargeInterrupted', who: this.port.who(ks), cause });
    const cost = this.chargeCost(ks, c.action);
    this.port.pay(ks, Math.min(ks.k.stamina, Math.ceil(cost / CHARGE_INTERRUPT_COST_DIVISOR)));
  }

  // ---- triggers and reactions ---------------------------------------------------------

  /**
   * A trigger happened: `subject` began charging (`foeCharge`), was hit by `by` (`hit`, and
   * `allyHit` for its ally), or switched in (`foeSwitchIn`). Matching reaction Calls and
   * reactive combos queue up and resolve in `flushReactions`, after the current action. A
   * reaction never triggers another.
   */
  private trigger(
    on: 'foeCharge' | 'hit' | 'foeSwitchIn',
    subject: KindrelState,
    by: KindrelState | null,
  ): void {
    if (this.reacting || this.state.end !== null) return;
    // The side that reacts, and the Kindrel a reaction is aimed at.
    const side = on === 'hit' ? subject.side : foeOf(subject.side);
    const aimed = on === 'hit' ? by : subject;
    if (!aimed) return;
    const call = this.reactions[side];
    if (call?.trigger && (call.trigger.on === on || (on === 'hit' && call.trigger.on === 'allyHit'))) {
      this.reactions[side] = null;
      const target = on === 'hit' && OWN_TARGETS.includes(call.target) ? subject : aimed;
      this.pending.push(() => this.resolveCall(side, call, target, true));
    }
    for (const [uid, arm] of this.armed) {
      const ks = this.state.sides[side].roster.find((x) => x.k.uid === uid);
      if (!ks) continue;
      const fits =
        arm.on === on
          ? on !== 'hit' || ks === subject
          : on === 'hit' && arm.on === 'allyHit' && ks !== subject;
      if (!fits) continue;
      this.armed.delete(uid);
      this.pending.push(() => this.fireCombo(ks, arm.comboId, arm.on, aimed));
    }
  }

  /** Resolves queued reactions; true when any ran. */
  flushReactions(): boolean {
    if (this.reacting || this.pending.length === 0) return false;
    this.reacting = true;
    try {
      while (this.pending.length > 0) {
        const next = this.pending.shift() as () => void;
        if (this.state.end === null) next();
      }
    } finally {
      this.reacting = false;
    }
    return true;
  }

  /** After a Kindrel switches in by choice: a foe's reaction may answer it. */
  onSwitchIn(ks: KindrelState): void {
    this.trigger('foeSwitchIn', ks, null);
  }

  /**
   * The action refund for a reactive combo whose trigger never came this turn (owner decision
   * P7, track T25b): once every queued action is over, the next such combo resolves as a plain
   * combo, at its full price (the reactive discount pays only for reacting) and on the target
   * it was given, else the first foe. Its Kindrel must still be in, able to act and able to pay;
   * otherwise nothing happens, as before. Returns false when none is left.
   */
  resolveUnfired(): boolean {
    for (const [uid, arm] of this.armed) {
      this.armed.delete(uid);
      const ks = this.state.sides[arm.side].roster.find((x) => x.k.uid === uid);
      if (!ks || !isAble(ks) || !isActive(this.state, ks) || this.state.end !== null) continue;
      const combo = ownedCombo(ks, arm.comboId);
      if (!combo) continue;
      const who = this.port.who(ks);
      const cost = (comboFullCost(this.port.registry, ks, combo, this.port.data) ?? 0) + this.surchargeOf(ks);
      if (!this.port.effects.canAct(ks) || cost > ks.k.stamina) {
        this.port.emit({ kind: 'comboStopped', who, comboId: arm.comboId });
        return true;
      }
      this.port.emit({ kind: 'combo', who, comboId: arm.comboId });
      this.resolveCombo(ks, combo, cost, arm.target);
      return true;
    }
    return false;
  }

  /** A reactive combo fires on its trigger, aimed at the Kindrel that set it off. */
  private fireCombo(ks: KindrelState, comboId: ComboId, on: ReactiveTrigger, aimed: KindrelState): void {
    if (!isAble(ks) || !isActive(this.state, ks)) return;
    const combo = ownedCombo(ks, comboId);
    if (!combo) return;
    const who = this.port.who(ks);
    if (!this.port.effects.canAct(ks)) {
      this.port.emit({ kind: 'comboStopped', who, comboId });
      return;
    }
    const cost = (comboCost(this.port.registry, ks, combo, this.port.data) ?? 0) + this.surchargeOf(ks);
    if (cost > ks.k.stamina) {
      this.port.emit({ kind: 'comboStopped', who, comboId });
      return;
    }
    this.port.emit({ kind: 'combo', who, comboId, trigger: on });
    const target =
      isAble(aimed) && isActive(this.state, aimed)
        ? { side: aimed.side, slot: this.port.who(aimed).slot }
        : undefined;
    this.resolveCombo(ks, combo, cost, target);
  }

  // ---- execution --------------------------------------------------------------------

  /** A command Call in the Call bracket. */
  runCall(e: QueueEntry): void {
    const a = e.action as CallAction;
    const def = this.port.data.calls.get(a.callId) as CallDef;
    this.resolveCall(e.side, def, this.callTarget(e.side, def, a.target), false);
  }

  /** Withdraw's switch: the Call is paid when its switch runs. */
  paidWithdraw(side: SideId, callId: CallId, who: KindrelState, incoming: KindrelUid): void {
    const def = this.port.data.calls.get(callId) as CallDef;
    const cost = this.spend(side, def);
    this.waived.add(incoming);
    this.port.emit({
      kind: 'call',
      side,
      callId,
      target: this.port.who(who),
      cp: this.state.sides[side].cp,
      reaction: false,
    });
    this.cpEvent(side, -cost, 'call');
  }

  private callTarget(side: SideId, def: CallDef, chosen: SlotRef | undefined): KindrelState | null {
    if (chosen) {
      const ks = activeAt(this.state, chosen.side, chosen.slot);
      if (ks && isAble(ks)) return ks;
    }
    const targetSide = FOE_TARGETS.includes(def.target) ? foeOf(side) : side;
    for (let slot = 0; slot < this.state.sides[targetSide].active.length; slot++) {
      const ks = activeAt(this.state, targetSide, slot as SlotIndex);
      if (ks && isAble(ks)) return ks;
    }
    return null;
  }

  /** Pays for a Call (its cost for this side now) and returns what it cost. */
  private spend(side: SideId, def: CallDef): number {
    const cost = this.callCost(side, def);
    this.state.sides[side].cp -= cost;
    this.cpSpent[side] += cost;
    this.calls[side].push(def.id);
    return cost;
  }

  private cpEvent(side: SideId, delta: number, cause: CpCause): void {
    if (delta !== 0) this.port.emit({ kind: 'cp', side, delta, cp: this.state.sides[side].cp, cause });
  }

  private gainCp(side: SideId, amount: number, cause: CpCause): void {
    const s = this.state.sides[side];
    const before = s.cp;
    s.cp = Math.min(this.rules.cp.max, s.cp + amount);
    this.cpEvent(side, s.cp - before, cause);
  }

  private resolveCall(side: SideId, def: CallDef, target: KindrelState | null, reaction: boolean): void {
    const { port } = this;
    const user = target && target.side === side ? target : this.fastest(side);
    if (!user) return;
    const cost = this.spend(side, def);
    port.emit({
      kind: 'call',
      side,
      callId: def.id,
      target: target ? port.who(target) : null,
      cp: this.state.sides[side].cp,
      reaction,
    });
    this.cpEvent(side, -cost, 'call');
    this.applyEffects(this.callEffects(side, def), user, target, 'call');
  }

  private applyEffects(
    effects: readonly EffectSpec[],
    user: KindrelState,
    target: KindrelState | null,
    _src: string,
  ) {
    const { registry, effects: host } = this.port;
    const ordered = effects
      .map((spec, seq) => ({ spec, seq, order: registry.get(spec.kind).order }))
      .sort((a, b) => a.order - b.order || a.seq - b.seq);
    for (const { spec } of ordered) {
      const def = registry.get(spec.kind);
      def.apply?.(
        {
          host,
          user,
          target: def.once ? null : target,
          targetSide: target?.side ?? null,
          move: null,
          damage: 0,
        },
        spec,
      );
    }
  }

  /**
   * A combo action: one action in which both components resolve at full power (a charge
   * component first charges for a turn: `chargeStep`). A reactive combo's own action does
   * nothing: it fires on its trigger (`fireCombo`) or not at all.
   */
  runCombo(ks: KindrelState, comboId: ComboId, target: SlotRef | undefined): void {
    const combo = ownedCombo(ks, comboId) as PlayerCombo;
    const mode = comboModeOf(combo);
    if (mode === 'reactive') return;
    const action: BattleAction = {
      kind: 'combo',
      slot: this.port.who(ks).slot,
      comboId,
      ...(target ? { target } : {}),
    };
    if (this.chargeStep(ks, action)) return;
    if (!this.port.effects.canAct(ks)) {
      this.port.emit({ kind: 'comboStopped', who: this.port.who(ks), comboId });
      return;
    }
    let cost = comboCost(this.port.registry, ks, combo, this.port.data) ?? 0;
    let met = false;
    if (mode === 'conditional') {
      met = conditionHolds(combo.trigger as TriggerSpec, this.state, ks, this.comboTarget(ks, target));
      if (met) cost = Math.round(cost * CONDITIONAL_COMBO_COST_MUL);
    }
    cost += this.surchargeOf(ks);
    if (cost > ks.k.stamina) {
      this.port.emit({ kind: 'comboStopped', who: this.port.who(ks), comboId });
      return;
    }
    this.port.emit({ kind: 'combo', who: this.port.who(ks), comboId });
    if (mode === 'conditional')
      this.port.emit({ kind: 'comboCondition', who: this.port.who(ks), comboId, met });
    this.resolveCombo(ks, combo, cost, target);
  }

  /** Pays, records and resolves a combo's components (support first), then the recipe's effects. */
  private resolveCombo(
    ks: KindrelState,
    combo: PlayerCombo,
    cost: number,
    target: SlotRef | undefined,
  ): void {
    const comboId = combo.comboId;
    this.port.acted(ks);
    this.port.pay(ks, cost);
    ks.guardChain = 0;
    this.combosResolved[ks.side]++;
    const uses = this.comboUses.get(ks.k.uid) ?? new Map<ComboId, number>();
    uses.set(comboId, (uses.get(comboId) ?? 0) + 1);
    this.comboUses.set(ks.k.uid, uses);
    this.lastCombo.set(ks.k.uid, { comboId, turn: this.state.turn });
    const order = comboResolveOrder(this.port.data, combo) ?? [];
    for (const def of order) {
      if (!isAble(ks) || this.state.end !== null) return;
      this.port.useComponent(ks, def.id, target, comboId, 1);
    }
    this.comboEffects(ks, this.port.data.combos.get(comboId), this.comboTarget(ks, target));
  }

  /** The Kindrel a combo's effects land on: its chosen target if still standing, else the first foe. */
  private comboTarget(ks: KindrelState, target: SlotRef | undefined): KindrelState | null {
    if (target) {
      const t = activeAt(this.state, target.side, target.slot);
      if (t && isAble(t)) return t;
    }
    const foe = foeOf(ks.side);
    for (let slot = 0; slot < this.state.sides[foe].active.length; slot++) {
      const t = activeAt(this.state, foe, slot as SlotIndex);
      if (t && isAble(t)) return t;
    }
    return null;
  }

  /** A catalog recipe's own effects (`ComboDef.effects`), after its components. */
  private comboEffects(ks: KindrelState, def: ComboDef | undefined, target: KindrelState | null): void {
    if (!def?.effects?.length || this.state.end !== null) return;
    this.applyEffects(def.effects, ks, target, 'combo');
  }

  // ---- cooperative combos (Coordinate, doubles) ---------------------------------------

  /**
   * Before a move resolves: with Coordinate up, the side's first move this turn is remembered;
   * when the other ally's move completes a known combo with it, the second move hits
   * ×`COOP_COMBO_POWER_MUL` (returned) and the combo's effects follow (`coopDone`).
   */
  coopMul(ks: KindrelState, moveId: MoveId): number {
    const side = ks.side;
    if (this.coordinated[side] <= 0) return 1;
    const first = this.coopFirst[side];
    if (!first) {
      this.coopFirst[side] = { ks, moveId, done: false };
      return 1;
    }
    if (first.done || first.ks === ks) return 1;
    first.done = true;
    const comboId = this.coopComboOf(first.ks, first.moveId, ks, moveId);
    if (comboId === null) return 1;
    this.coopActive = comboId;
    this.port.emit({
      kind: 'coopCombo',
      side,
      comboId,
      first: this.port.who(first.ks),
      second: this.port.who(ks),
    });
    return COOP_COMBO_POWER_MUL;
  }

  /** After the second move of a cooperative combo: the recipe's effects. */
  coopDone(ks: KindrelState, target: KindrelState | null): void {
    const comboId = this.coopActive;
    if (comboId === null) return;
    this.coopActive = null;
    const t = target && isAble(target) ? target : this.comboTarget(ks, undefined);
    this.comboEffects(ks, this.port.data.combos.get(comboId), t);
  }

  /**
   * A known combo made of `a` and `b` in either order (owner decision, GDD v0.59): a catalog
   * recipe, else one either ally owns. The order they resolve in no longer matters.
   */
  private coopComboOf(x: KindrelState, a: MoveId, y: KindrelState, b: MoveId): ComboId | null {
    const pair = (c: readonly MoveId[]) => (c[0] === a && c[1] === b) || (c[0] === b && c[1] === a);
    for (const c of this.port.data.combos.values()) if (pair(c.components)) return c.id;
    for (const owner of [x, y]) for (const c of owner.k.combos) if (pair(c.components)) return c.comboId;
    return null;
  }

  /**
   * Coordinate (GDD v0.59): a self-target status move may name the ally as its target when it
   * and the ally's move this turn make a cooperative combo (either order). Its effects then go
   * to the ally (the core reads a `self` move with an own-side target as `selfOrAlly`).
   */
  private coopAimLegal(
    side: SideId,
    call: PlannedTurn['call'],
    actor: KindrelState,
    action: BattleAction,
    assigned: readonly { action: BattleAction; slot: SlotIndex }[],
  ): boolean {
    if (!call?.def.effects.some((e) => e.kind === 'coordinate')) return false;
    if (action.kind !== 'move' || action.target === undefined || action.target.side !== side) return false;
    const def = this.port.data.moves.get(action.moveId);
    if (def?.category !== 'status' || def.target !== 'self') return false;
    const ally = activeAt(this.state, side, action.target.slot);
    if (!ally || !isAble(ally) || ally === actor) return false;
    const partner = assigned.find((x) => x.slot === action.target?.slot && x.action.kind === 'move')?.action;
    if (partner?.kind !== 'move') return false;
    return this.coopComboOf(actor, action.moveId, ally, partner.moveId) !== null;
  }

  runItem(user: KindrelState, itemId: ItemId, target: SlotRef | number): void {
    const side = user.side;
    const def = this.itemDef(itemId) as ItemDef;
    const who = this.itemTarget(side, target) as KindrelState;
    this.items[side][itemId] = (this.items[side][itemId] ?? 0) - 1;
    this.itemsUsed[side]++;
    this.port.acted(user);
    this.port.emit({ kind: 'item', side, itemId, target: this.port.who(who) });
    this.applyEffects(def.effects, who, who, 'item');
  }

  runCapture(user: KindrelState, orbId: ItemId, target: SlotRef): void {
    const side = user.side;
    this.items[side][orbId] = (this.items[side][orbId] ?? 0) - 1;
    this.throwsMade[side]++;
    this.port.acted(user);
    const foe = activeAt(this.state, target.side, target.slot);
    if (!foe || !isAble(foe)) return;
    const fixed = this.options.capture?.({ side, orbId, target: foe.k });
    if (!fixed) return;
    const k = foe.k;
    const { captured, odds } = attemptCapture(
      {
        ...fixed,
        classBonus: fixed.classBonus + Math.max(0, this.options.captureBonus ?? 0),
        hp: k.hp,
        maxHp: maxHp(foe),
        stamina: k.stamina,
        staminaMax: k.staminaMax,
        status: k.status,
        foeLevel: k.level,
      },
      this.rngCapture,
    );
    this.port.emit({ kind: 'capture', side, target: this.port.who(foe), orbId, caught: captured, odds });
    if (captured) {
      this.captured = { formId: k.formId, level: k.level, orbId };
      this.state.end = { winner: side, reason: 'capture' };
    }
  }

  runRun(user: KindrelState): void {
    const side = user.side;
    this.port.acted(user);
    const mine = this.fastest(side);
    const theirs = this.fastest(foeOf(side));
    const faster =
      !theirs || (mine !== null && this.port.effects.speedOf(mine) >= this.port.effects.speedOf(theirs));
    const pct = RUN_BASE_PCT + RUN_STEP_PCT * this.runAttempts[side];
    this.runAttempts[side]++;
    const escaped = faster || pct >= 100 || this.rngRun.chance(pct, 100);
    this.port.emit({ kind: 'run', side, escaped });
    if (escaped) this.state.end = { winner: 'draw', reason: 'run' };
  }

  // ---- hits, stamina and the end of a turn ------------------------------------------

  /** The HP `ks` cannot drop below: 1 on the spared side (a practice catch), else 0. */
  hpFloor(ks: KindrelState): number {
    return this.options.spareSide === ks.side ? 1 : 0;
  }

  /** True when the user's moves skip accuracy this turn (Focus). */
  focused(ks: KindrelState): boolean {
    return ks.volatiles.focused !== undefined;
  }

  /** Brace, Coordinate and a boosted Focus: a multiplier for one hit (1 in a battle without them). */
  damageMul(user: KindrelState, target: KindrelState): number {
    let mul = this.braced.get(target.k.uid) ?? 1;
    const boost = this.boosted.get(user.k.uid);
    if (boost !== undefined) mul *= boost;
    const bonus = this.coordinated[user.side];
    // A cooperative combo replaces the second-hit fallback.
    if (bonus > 0 && this.coopActive === null) {
      const hits = this.hitsOn[user.side];
      const n = (hits.get(target.k.uid) ?? 0) + 1;
      hits.set(target.k.uid, n);
      if (n === 2) mul *= 1 + bonus;
    }
    return mul;
  }

  /**
   * After a hit lands and the target still stands: an `interrupt` move breaks its charge, and
   * a hit from a foe may set off its side's reactions.
   */
  onHit(target: KindrelState, move: MoveDef | null, by?: KindrelState): void {
    if (by && by.side !== target.side && (this.armed.size > 0 || this.reactions[target.side] !== null))
      this.trigger('hit', target, by);
    if (move?.tags.includes('interrupt') && this.charges.has(target.k.uid))
      this.interrupt(target, 'interrupt');
  }

  /** CP for the side whose Kindrel was knocked out. */
  onFaint(ks: KindrelState): void {
    const cp = this.rules.cp;
    if (cp.onFaint > 0) this.gainCp(ks.side, cp.onFaint, 'faint');
    this.charges.delete(ks.k.uid);
    this.armed.delete(ks.k.uid);
  }

  /** End of turn: CP regeneration, per-turn Call effects lapse, the survive objective. */
  endOfTurn(): void {
    const { state } = this;
    const cp = this.rules.cp;
    if (cp.regenEveryTurns > 0 && state.turn % cp.regenEveryTurns === 0)
      for (const s of [0, 1] as const) this.gainCp(s, 1, 'regen');
    this.braced.clear();
    this.coordinated[0] = 0;
    this.coordinated[1] = 0;
    this.hitsOn[0].clear();
    this.hitsOn[1].clear();
    this.reactions[0] = null;
    this.reactions[1] = null;
    this.surcharges.clear();
    this.waived.clear();
    for (const [uid, c] of this.charges) if (c.broken) this.charges.delete(uid);
    this.armed.clear();
    this.boosted.clear();
    this.coopFirst[0] = null;
    this.coopFirst[1] = null;
    this.coopActive = null;
    const o = this.rules.objective;
    if (state.end === null && o.kind === 'survive' && state.turn >= o.turns) {
      const side = o.side ?? SURVIVE_SIDE;
      if (state.sides[side].roster.some(isAble)) state.end = { winner: side, reason: 'objective' };
    }
  }

  /**
   * The guard objective's cover rule: the partner that takes a single-target hit aimed at the
   * ward by an opponent when one already landed on the ward this turn or last turn; null
   * otherwise. So opponents can focus the ward with at most one such hit every other turn.
   */
  wardCover(user: KindrelState, aimed: KindrelState): KindrelState | null {
    const o = this.rules.objective;
    if (o.kind !== 'guardAlly' || !o.cover || aimed.k.uid !== this.ward || user.side === o.side) return null;
    // At most one single-target hit on the ward every other turn (this turn or the last).
    const t = this.state.turn;
    if (this.wardHitTurn !== t && this.wardHitTurn !== t - 1) return null;
    const partner = activeAt(this.state, o.side, o.slot === 0 ? 1 : 0);
    return partner && isAble(partner) ? partner : null;
  }

  /** Records an opponent's single-target hit landing on the ward (the cover rule). */
  wardHit(user: KindrelState, target: KindrelState): void {
    const o = this.rules.objective;
    if (o.kind === 'guardAlly' && target.k.uid === this.ward && user.side !== o.side)
      this.wardHitTurn = this.state.turn;
  }

  /** The guard-an-ally loss: the protected Kindrel fainted. */
  objectiveEnd(): BattleState['end'] {
    const o = this.rules.objective;
    if (o.kind !== 'guardAlly' || this.ward === null) return null;
    const ward = this.state.sides[o.side].roster.find((ks) => ks.k.uid === this.ward);
    return ward && !isAble(ward) ? { winner: foeOf(o.side), reason: 'objective' } : null;
  }

  // ---- FeatureHost (Call effect kinds) ----------------------------------------------

  reveal(target: KindrelState, moves: boolean, talents: boolean): void {
    const uid = target.k.uid;
    if ((!moves || this.revealedMoves.has(uid)) && (!talents || this.revealedTalents.has(uid))) return;
    if (moves) this.revealedMoves.add(uid);
    if (talents) this.revealedTalents.add(uid);
    this.port.emit({ kind: 'reveal', who: this.port.who(target), moves, talents });
  }

  surcharge(target: KindrelState, add: number): void {
    this.surcharges.set(target.k.uid, (this.surcharges.get(target.k.uid) ?? 0) + add);
    this.port.emit({ kind: 'surcharge', who: this.port.who(target), add });
  }

  /** Disrupt's extra stamina cost on this Kindrel's action this turn (0 without one). */
  surchargeOf(ks: KindrelState): number {
    return this.surcharges.get(ks.k.uid) ?? 0;
  }

  /** True when this Kindrel came in through Withdraw this turn (it keeps its regeneration). */
  switchWaived(ks: KindrelState): boolean {
    return this.waived.has(ks.k.uid);
  }

  brace(target: KindrelState, mul: number): void {
    this.braced.set(target.k.uid, mul);
    this.port.emit({ kind: 'brace', who: this.port.who(target), mul });
  }

  disrupt(target: KindrelState): void {
    this.interrupt(target, 'disrupt');
  }

  coordinate(side: SideId, bonus: number): void {
    this.coordinated[side] = bonus;
  }

  powerBoost(target: KindrelState, mul: number): void {
    this.boosted.set(target.k.uid, (this.boosted.get(target.k.uid) ?? 1) * mul);
    this.port.emit({ kind: 'powerBoost', who: this.port.who(target), mul });
  }

  // ---- views and the report ---------------------------------------------------------

  /** What Analyse revealed of this Kindrel. */
  revealedOf(uid: KindrelUid): { moves: boolean; talents: boolean } {
    return { moves: this.revealedMoves.has(uid), talents: this.revealedTalents.has(uid) };
  }

  knowledgeOf(side: SideId): ScoutKnowledge | undefined {
    return this.options.knowledge?.[side];
  }

  /** Items the side has left (counts), for the launcher and the UI. */
  itemsLeft(side: SideId): Partial<Record<ItemId, number>> {
    return { ...this.items[side] };
  }

  /** What each of the side's Calls costs it now. */
  callCosts(side: SideId): { callId: CallId; cp: number }[] {
    const out: { callId: CallId; cp: number }[] = [];
    for (const id of this.port.setup.sides[side].callIds) {
      const def = this.port.data.calls.get(id);
      if (def) out.push({ callId: id, cp: this.callCost(side, def) });
    }
    return out;
  }

  comboUsesOf(uid: KindrelUid): KindrelBattleReport['comboUses'] {
    return [...(this.comboUses.get(uid) ?? new Map()).entries()].map(([comboId, count]) => ({
      comboId,
      count,
    }));
  }

  sideReport(side: SideId, switches: number): SideReport {
    return { callsUsed: [...this.calls[side]], cpSpent: this.cpSpent[side], switches };
  }

  capturedInfo(): BattleResult['captured'] {
    return this.captured;
  }
}
