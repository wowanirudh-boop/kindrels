/**
 * The battle features (combat draft §3.9; REVIEW.md C5, C14, P6; track T13): Calls and the CP
 * economy, combos (gate M1b: windup), items (gate M1c: `ItemPolicy`), capture, running, more
 * than one action per turn for a boss side, and the guard-an-ally and survive objectives.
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
import type { EffectSpec, MoveDef, PlayerCombo, Target } from '../../../contracts/move';
import type { Rng } from '../../../contracts/rng';
import { attemptCapture } from '../../progression/capture/odds';
import type { CoreEvent, Who } from '../core/events';
import { checkTarget, IllegalCommandError, legalActionsOf, sameAction } from '../core/legal';
import { BRACKET, bracketOf, type CallAction, type QueueEntry } from '../core/order';
import { activeAt, type BattleState, foeOf, isAble, type KindrelState, maxHp } from '../core/state';
import { legalTargets } from '../doubles/targeting';
import type { EffectEvent } from '../effects/events';
import type { FeatureHost } from '../effects/host';
import type { EffectRegistry } from '../effects/registry';
import type { EffectRuntime } from '../effects/runtime';
import { talentMoveSum } from '../effects/talents';
import { comboCost, comboMoves, comboPowerMul, comboPriority, ownedCombo } from './combos';
import { WITHDRAW_KIND } from './kinds';
import type { BattleFeatureOptions } from './options';
import {
  BATTLE_ITEM_KINDS,
  BOSS_SIDE,
  COMBO_INTERRUPT_COST_DIVISOR,
  COMBO_RECOVERY_TURNS,
  MAX_ACTIONS_PER_TURN,
  REACTION_TRIGGERS,
  RUN_BASE_PCT,
  RUN_STEP_PCT,
  SURVIVE_SIDE,
} from './rules';

/** Events the features add. Plain JSON, public, played in order by the UI. */
export type FeatureEvent =
  | { kind: 'call'; side: SideId; callId: CallId; target: Who | null; cp: number; reaction: boolean }
  | { kind: 'windup'; who: Who; comboId: ComboId }
  | { kind: 'combo'; who: Who; comboId: ComboId }
  | { kind: 'comboInterrupted'; who: Who; comboId: ComboId; cause: 'interrupt' | 'crit' | 'disrupt' }
  | { kind: 'comboStopped'; who: Who; comboId: ComboId }
  | { kind: 'item'; side: SideId; itemId: ItemId; target: Who }
  | { kind: 'capture'; side: SideId; target: Who; orbId: ItemId; caught: boolean; odds: number }
  | { kind: 'run'; side: SideId; escaped: boolean }
  | { kind: 'brace'; who: Who; mul: number }
  | { kind: 'reveal'; who: Who; moves: boolean; talents: boolean }
  | { kind: 'surcharge'; who: Who; add: number };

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

interface Windup {
  comboId: ComboId;
  cost: number;
  cancelled: boolean;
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
  private readonly windups = new Map<KindrelUid, Windup>();
  private readonly recovery = new Map<KindrelUid, number>();
  private readonly comboUses = new Map<KindrelUid, Map<ComboId, number>>();
  private readonly revealedMoves = new Set<KindrelUid>();
  private readonly revealedTalents = new Set<KindrelUid>();
  private readonly surcharges = new Map<KindrelUid, number>();
  private readonly waived = new Set<KindrelUid>();
  private readonly braced = new Map<KindrelUid, number>();
  private readonly coordinated: [number, number] = [0, 0];
  private readonly hitsOn: [Map<KindrelUid, number>, Map<KindrelUid, number>] = [new Map(), new Map()];
  private readonly reactions: [CallDef | null, CallDef | null] = [null, null];
  private ward: KindrelUid | null = null;
  private captured: BattleResult['captured'];

  constructor(
    private readonly port: FeaturePort,
    private readonly options: BattleFeatureOptions,
    root: Rng,
  ) {
    this.rngCapture = root.fork('capture');
    this.rngRun = root.fork('run');
    this.items = [{ ...(port.setup.sides[0].items ?? {}) }, { ...(port.setup.sides[1].items ?? {}) }];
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
    const n = setup.rules.actionsPerTurn;
    if (!Number.isInteger(n) || n < 1 || n > MAX_ACTIONS_PER_TURN)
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

  /** The slots a side is asked for: a single active boss Kindrel acts `actionsPerTurn` times. */
  requestSlots(side: SideId, slots: SlotIndex[]): SlotIndex[] {
    const n = this.rules.actionsPerTurn;
    if (side !== BOSS_SIDE || n <= 1 || slots.length !== 1) return slots;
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

    if (cmd.actions.length !== requested.length)
      this.fail(side, `expected ${requested.length} action(s), got ${cmd.actions.length}`);
    // Actions naming a slot take it; item, capture and run fill the remaining slots in order.
    const remaining = [...requested];
    const assigned: { action: BattleAction; slot: SlotIndex }[] = [];
    for (const action of cmd.actions) {
      if (!('slot' in action)) continue;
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
      if ('slot' in action) continue;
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
      const bad = () => this.fail(side, `illegal action ${JSON.stringify(action)}`);
      if (k > 0 && !['move', 'strain', 'rest', 'combo'].includes(action.kind)) bad();
      switch (action.kind) {
        case 'move':
        case 'strain':
        case 'rest':
        case 'switch': {
          if (actor === incoming && action.kind === 'switch') bad();
          const legal = legalActionsOf(state, actor, port.data, slot, port.registry);
          if (!legal.some((l) => sameAction(l, action)) || !checkTarget(state, actor, action, port.data))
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
    const order = [...new Set(requested)];
    out.sort((a, b) => order.indexOf(a.slot) - order.indexOf(b.slot) || a.nth - b.nth);
    return { actions: out, call };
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
    if (state.sides[side].cp < d.cpCost) bad('not enough CP');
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

  /** Whether `ks` can start this combo now (and aim it at `target`, if given). */
  comboLegal(ks: KindrelState, comboId: ComboId, target: SlotRef | undefined): boolean {
    const combo = ownedCombo(ks, comboId);
    if (!combo) return false;
    const moves = comboMoves(this.port.data, combo);
    if (!moves) return false;
    if (this.inRecovery(ks)) return false;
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

  private inRecovery(ks: KindrelState): boolean {
    const until = this.recovery.get(ks.k.uid);
    return until !== undefined && this.state.turn <= until;
  }

  private itemDef(itemId: ItemId): ItemDef | undefined {
    return this.options.items?.get(itemId);
  }

  /** Items left under the policy this battle (Infinity when unlimited). */
  itemAllowance(side: SideId): number {
    const p = this.rules.itemPolicy;
    if (p.kind === 'none') return 0;
    if (p.kind === 'unlimited') return Number.POSITIVE_INFINITY;
    return Math.max(0, p.perBattle - this.itemsUsed[side]);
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

  /** Once the queue is built: combos enter their public windup, and reaction Calls may fire. */
  beginTurn(queue: readonly QueueEntry[]): void {
    for (const e of queue) {
      if (e.action.kind !== 'combo') continue;
      const ks = activeAt(this.state, e.side, e.slot);
      if (!ks || ks.k.uid !== e.uid) continue;
      const combo = ownedCombo(ks, e.action.comboId) as PlayerCombo;
      const cost = comboCost(this.port.registry, ks, combo, this.port.data) as number;
      this.windups.set(ks.k.uid, { comboId: combo.comboId, cost, cancelled: false });
      ks.volatiles.windup = { turnsLeft: null, since: this.state.turn, by: ks.k.uid };
      this.port.emit({ kind: 'windup', who: this.port.who(ks), comboId: combo.comboId });
      const foe = foeOf(ks.side);
      const reaction = this.reactions[foe];
      if (reaction?.trigger?.on === 'foeWindup') {
        this.reactions[foe] = null;
        this.resolveCall(foe, reaction, ks, true);
      }
    }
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
    this.spend(side, def);
    this.waived.add(incoming);
    this.port.emit({
      kind: 'call',
      side,
      callId,
      target: this.port.who(who),
      cp: this.state.sides[side].cp,
      reaction: false,
    });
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

  private spend(side: SideId, def: CallDef): void {
    this.state.sides[side].cp -= def.cpCost;
    this.cpSpent[side] += def.cpCost;
    this.calls[side].push(def.id);
  }

  private resolveCall(side: SideId, def: CallDef, target: KindrelState | null, reaction: boolean): void {
    const { port } = this;
    const user = target && target.side === side ? target : this.fastest(side);
    if (!user) return;
    this.spend(side, def);
    port.emit({
      kind: 'call',
      side,
      callId: def.id,
      target: target ? port.who(target) : null,
      cp: this.state.sides[side].cp,
      reaction,
    });
    this.applyEffects(def.effects, user, target, 'call');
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

  /** A combo action: fails if its windup was cancelled; otherwise both components resolve. */
  runCombo(ks: KindrelState, comboId: ComboId, target: SlotRef | undefined): void {
    const w = this.windups.get(ks.k.uid);
    this.windups.delete(ks.k.uid);
    if (!w || w.cancelled) return;
    const combo = ownedCombo(ks, comboId) as PlayerCombo;
    delete ks.volatiles.windup;
    if (!this.port.effects.canAct(ks)) {
      this.port.emit({ kind: 'comboStopped', who: this.port.who(ks), comboId });
      return;
    }
    const cost = w.cost + this.surchargeOf(ks);
    if (cost > ks.k.stamina) {
      this.port.emit({ kind: 'comboStopped', who: this.port.who(ks), comboId });
      return;
    }
    this.port.emit({ kind: 'combo', who: this.port.who(ks), comboId });
    this.port.acted(ks);
    this.port.pay(ks, cost);
    ks.guardChain = 0;
    const uses = this.comboUses.get(ks.k.uid) ?? new Map<ComboId, number>();
    uses.set(comboId, (uses.get(comboId) ?? 0) + 1);
    this.comboUses.set(ks.k.uid, uses);
    this.recovery.set(ks.k.uid, this.state.turn + COMBO_RECOVERY_TURNS);
    const mul = comboPowerMul(this.port.data, combo);
    for (const moveId of combo.components) {
      if (!isAble(ks) || this.state.end !== null) return;
      this.port.useComponent(ks, moveId, target, comboId, mul);
    }
  }

  /** Cancels a pending windup: the combo fails and half its cost is paid now. */
  private interrupt(ks: KindrelState, cause: 'interrupt' | 'crit' | 'disrupt'): void {
    const w = this.windups.get(ks.k.uid);
    if (!w || w.cancelled || !isAble(ks)) return;
    w.cancelled = true;
    delete ks.volatiles.windup;
    this.port.emit({ kind: 'comboInterrupted', who: this.port.who(ks), comboId: w.comboId, cause });
    this.port.pay(ks, Math.min(ks.k.stamina, Math.ceil(w.cost / COMBO_INTERRUPT_COST_DIVISOR)));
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
    this.port.acted(user);
    const foe = activeAt(this.state, target.side, target.slot);
    if (!foe || !isAble(foe)) return;
    const fixed = this.options.capture?.({ side, orbId, target: foe.k });
    if (!fixed) return;
    const k = foe.k;
    const { captured, odds } = attemptCapture(
      {
        ...fixed,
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
      !theirs || (mine !== null && this.port.effects.speedOf(mine) > this.port.effects.speedOf(theirs));
    const pct = RUN_BASE_PCT + RUN_STEP_PCT * this.runAttempts[side];
    this.runAttempts[side]++;
    const escaped = faster || pct >= 100 || this.rngRun.chance(pct, 100);
    this.port.emit({ kind: 'run', side, escaped });
    if (escaped) this.state.end = { winner: 'draw', reason: 'run' };
  }

  // ---- hits, stamina and the end of a turn ------------------------------------------

  /** True when the user's moves skip accuracy this turn (Focus). */
  focused(ks: KindrelState): boolean {
    return ks.volatiles.focused !== undefined;
  }

  /** Brace and Coordinate: a multiplier for one hit (1 in a battle without them). */
  damageMul(user: KindrelState, target: KindrelState): number {
    let mul = this.braced.get(target.k.uid) ?? 1;
    const bonus = this.coordinated[user.side];
    if (bonus > 0) {
      const hits = this.hitsOn[user.side];
      const n = (hits.get(target.k.uid) ?? 0) + 1;
      hits.set(target.k.uid, n);
      if (n === 2) mul *= 1 + bonus;
    }
    return mul;
  }

  /** After a hit lands: an `interrupt` move or a critical hit breaks the target's windup. */
  onHit(target: KindrelState, move: MoveDef | null, crit: boolean): void {
    if (!this.windups.has(target.k.uid)) return;
    if (move?.tags.includes('interrupt')) this.interrupt(target, 'interrupt');
    else if (crit) this.interrupt(target, 'crit');
  }

  /** The regeneration case after a combo: none in the recovery turn. */
  regenBlocked(ks: KindrelState): boolean {
    const until = this.recovery.get(ks.k.uid);
    return until !== undefined && until === this.state.turn;
  }

  /** CP for the side whose Kindrel was knocked out. */
  onFaint(ks: KindrelState): void {
    const cp = this.rules.cp;
    const side = this.state.sides[ks.side];
    if (cp.onFaint > 0) side.cp = Math.min(cp.max, side.cp + cp.onFaint);
    this.windups.delete(ks.k.uid);
  }

  /** End of turn: CP regeneration, per-turn Call effects lapse, the survive objective. */
  endOfTurn(): void {
    const { state } = this;
    const cp = this.rules.cp;
    if (cp.regenEveryTurns > 0 && state.turn % cp.regenEveryTurns === 0)
      for (const s of state.sides) s.cp = Math.min(cp.max, s.cp + 1);
    this.braced.clear();
    this.coordinated[0] = 0;
    this.coordinated[1] = 0;
    this.hitsOn[0].clear();
    this.hitsOn[1].clear();
    this.reactions[0] = null;
    this.reactions[1] = null;
    this.surcharges.clear();
    this.waived.clear();
    this.windups.clear();
    const o = this.rules.objective;
    if (state.end === null && o.kind === 'survive' && state.turn >= o.turns) {
      if (state.sides[SURVIVE_SIDE].roster.some(isAble))
        state.end = { winner: SURVIVE_SIDE, reason: 'objective' };
    }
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
