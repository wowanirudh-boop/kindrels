/**
 * The synchronous battle engine (combat draft §3.1–3.3, §3.7, §3.8, §3.12), singles and
 * doubles. One battle runs from a `BattleSetup` to a `BattleResult`, asking the two agents
 * for sealed commands each turn.
 *
 * Statuses, weather, terrain, side conditions and talent hooks live in the effect runtime
 * (`../effects`, `../field`); targeting in `../doubles`. The core calls them at fixed points.
 *
 * Calls, combos, items, capture, run, more than one action per turn and the objectives are
 * the feature runtime's (`../features`, track T13); the core calls it at fixed points.
 */
import {
  BATTLE_FORMATS,
  type BattleAgent,
  type BattleData,
  type BattleEvent,
  type BattleFormat,
  type BattleResult,
  type BattleSetup,
  type KindrelBattleReport,
  type ReplacementLogEntry,
  type RunBattle,
  type SideId,
  type SideView,
  type SlotIndex,
  type SlotRef,
  type TurnCommand,
} from '../../../contracts/battle';
import type { ComboId, MoveId, TypeId } from '../../../contracts/ids';
import type { EffectSpec, MoveCategory, MoveDef } from '../../../contracts/move';
import type { CreateRng, Rng } from '../../../contracts/rng';
import { abilityMultiplier } from '../../progression/ability';
import { FIELD_TARGETS, GUARD_ALLY_MUL, guardianOf, resolveTargets, SPREAD_MUL } from '../doubles/targeting';
import type { EffectEvent } from '../effects/events';
import { DEFAULT_EFFECTS } from '../effects/kinds';
import { type EffectRegistry, validateBattleData, validateSetupEffects } from '../effects/registry';
import { EffectRuntime, type LandedHit } from '../effects/runtime';
import {
  hasPassives,
  staminaCostOf,
  staminaPoolDelta,
  staminaRegenOf,
  talentAccuracyMul,
  talentMoveSum,
} from '../effects/talents';
import { classPassive } from '../features/classes';
import type { BattleFeatureOptions } from '../features/options';
import { restrictSetup } from '../features/restrictions';
import { type FeatureEvent, FeatureRuntime, type PlannedTurn } from '../features/runtime';
import { initField } from '../field/state';
import { effectiveness } from '../types/effectiveness';
import { Abilities } from './abilities';
import {
  BURN_FROSTBITE_MUL,
  CRIT_CHANCE,
  DEFAULT_TURN_LIMIT,
  ROLL_MAX,
  ROLL_MIN,
  STAGE_LIMIT,
  STRAIN_POWER,
  STRAIN_RECOIL_DIVISOR,
} from './constants';
import { computeDamage, expertiseAgainst } from './damage';
import type { CoreEvent, SwitchReason, Who } from './events';
import { IllegalCommandError } from './legal';
import { orderQueue, type QueueEntry } from './order';
import { type RegenCase, recoversFromExhaustion, regenAmount } from './stamina';
import {
  activeAt,
  type BattleState,
  foeOf,
  isAble,
  type KindrelState,
  maxHp,
  ownsForSlot,
  type SideState,
  slotOf,
  zeroStages,
} from './state';
import { buildSideView, clonePlain } from './view';

/** Active slots per side for each format (§17: no triples). */
export const ACTIVE_PER_SIDE: Readonly<Record<BattleFormat, number>> = Object.freeze({
  singles: 1,
  doubles: 2,
});

export class BattleSetupError extends Error {
  override name = 'BattleSetupError';
}

export interface SimulateOptions {
  /** Builds the root stream from `setup.seed` (the engine's RNG, track T2). */
  createRng: CreateRng;
  /** The order commands are collected in. It never changes the outcome; tests vary it. */
  collectOrder?: readonly [SideId, SideId];
  /** The effect registry (defaults to the built-in kinds). */
  effects?: EffectRegistry;
  /** Items, capture factors and scouting knowledge for the battle features (track T13). */
  features?: BattleFeatureOptions;
  /** The full replay events for the UI, including batches before a suspended decision. */
  onReplayEvents?: (events: readonly BattleEvent[]) => void;
}

export interface Simulation {
  result: BattleResult;
  /** The full event log, in order. */
  events: BattleEvent[];
}

/** Runs one battle to completion and returns the result with its event log. */
export function simulateBattle(
  setup: BattleSetup,
  agents: readonly [BattleAgent, BattleAgent],
  data: BattleData,
  options: SimulateOptions,
): Simulation {
  // A restricted battle's limits apply to both sides before the first turn (§17 v0.35).
  return new CoreBattle(restrictSetup(setup, data), agents, data, options).run();
}

/** Binds an RNG implementation to the `RunBattle` contract. */
export function makeRunBattle(createRng: CreateRng): RunBattle {
  return (setup, agents, data) => simulateBattle(setup, agents, data, { createRng }).result;
}

interface HitSpec {
  power: number;
  type: TypeId | null;
  category: Exclude<MoveCategory, 'status'>;
  accuracy: number | null;
  /** The move, for priority and terrain checks; null for Strain. */
  move: MoveDef | null;
  /** ×0.75 when a spread move has more than one target. */
  spread: number;
  /** Guard Ally's ×0.5, or 1. */
  guard: number;
  /** Combo component power is already in `power`; set to skip accuracy on later strikes. */
  sure?: boolean;
}

type OutEvent = CoreEvent | EffectEvent | FeatureEvent;

class CoreBattle {
  private readonly state: BattleState;
  private readonly events: OutEvent[] = [];
  private readonly commandLog: [TurnCommand, TurnCommand][] = [];
  private readonly replacementLog: ReplacementLogEntry[] = [];
  private readonly streams: { order: Rng; hit: Rng; crit: Rng; roll: Rng; target: Rng };
  private readonly abilities: Abilities;
  private readonly effects: EffectRuntime;
  private readonly features: FeatureRuntime;
  private readonly registry: EffectRegistry;
  private readonly activePerSide: number;
  private readonly aiRng: [Rng, Rng];
  private readonly collectOrder: readonly [SideId, SideId];
  private readonly turnLimit: number;
  private readonly onReplayEvents: SimulateOptions['onReplayEvents'];

  constructor(
    private readonly setup: BattleSetup,
    private readonly agents: readonly [BattleAgent, BattleAgent],
    private readonly data: BattleData,
    options: SimulateOptions,
  ) {
    const registry = options.effects ?? DEFAULT_EFFECTS;
    this.registry = registry;
    validateSetup(setup, data, registry);
    this.activePerSide = ACTIVE_PER_SIDE[setup.format];
    const root = options.createRng(setup.seed);
    this.streams = {
      order: root.fork('order'),
      hit: root.fork('hit'),
      crit: root.fork('crit'),
      roll: root.fork('roll'),
      target: root.fork('target'),
    };
    this.aiRng = [root.fork('ai:0'), root.fork('ai:1')];
    this.collectOrder = options.collectOrder ?? [0, 1];
    this.onReplayEvents = options.onReplayEvents;
    const limit = setup.rules.turnLimit;
    this.turnLimit = Number.isInteger(limit) && limit > 0 ? limit : DEFAULT_TURN_LIMIT;
    this.state = {
      turn: 0,
      sides: [initSide(setup, 0, this.activePerSide), initSide(setup, 1, this.activePerSide)],
      end: null,
      field: initField(setup.environment),
      ...(setup.rules.switchLimits ? { switchLimits: true } : {}),
    };
    const self = this;
    this.effects = new EffectRuntime(
      {
        state: this.state,
        data,
        format: setup.format,
        get features() {
          return self.features;
        },
        emit: (e) => this.emit(e),
        faint: (ks, by) => this.faint(ks, by),
      },
      registry,
      root.fork('effect'),
    );
    this.abilities = new Abilities(this.state, this.effects, (e) => this.emit(e));
    this.features = new FeatureRuntime(
      {
        state: this.state,
        data,
        setup,
        registry,
        effects: this.effects,
        emit: (e) => this.emit(e),
        who: (ks) => this.who(ks),
        pay: (ks, cost) => this.pay(ks, cost),
        acted: (ks) => this.acted(ks),
        useComponent: (ks, moveId, target, comboId, powerMul) =>
          this.useMove(ks, moveId, target, { comboId, powerMul }),
      },
      options.features ?? {},
      root,
    );
    // Talents may move the stamina pool by up to ±20 (§3.2).
    for (const side of this.state.sides)
      for (const ks of side.roster) {
        const delta = staminaPoolDelta(registry, ks);
        if (delta === 0) continue;
        ks.k.staminaMax += delta;
        ks.k.stamina = setup.rules.carryStamina ? Math.min(ks.k.stamina, ks.k.staminaMax) : ks.k.staminaMax;
        ks.exhausted = ks.k.stamina === 0;
      }
  }

  run(): Simulation {
    const { state } = this;
    this.emit({
      kind: 'battleStart',
      seed: this.setup.seed,
      format: this.setup.format,
      battleKind: this.setup.kind,
    });
    this.effects.start(this.setup.environment.hazards);
    for (const side of [0, 1] as const) {
      const leads = state.sides[side].roster.filter(isAble).slice(0, this.activePerSide);
      leads.forEach((lead, slot) => {
        this.sendIn(side, slot as SlotIndex, lead.rosterIndex, 'lead');
      });
    }
    this.features.start();
    // Entry hazards can knock a lead out before the first turn.
    this.checkEnd();
    if (state.end === null) this.replacements();
    const early = state.end as BattleState['end'];
    if (early !== null)
      this.emit({ kind: 'battleEnd', winner: early.winner, reason: early.reason, turns: 0 });
    this.observe(0);

    while (state.end === null) {
      const mark = this.events.length;
      this.playTurn();
      if (state.end === null && state.turn >= this.turnLimit) this.endByHpFraction();
      if (state.end === null) this.replacements();
      const end = state.end as BattleState['end'];
      if (end !== null)
        this.emit({ kind: 'battleEnd', winner: end.winner, reason: end.reason, turns: state.turn });
      this.observe(mark);
    }
    return { result: this.report(), events: this.events };
  }

  // ---- turn ---------------------------------------------------------------------------

  private playTurn(): void {
    const { state } = this;
    state.turn++;
    this.emit({ kind: 'turnStart', turn: state.turn });
    const slots = ([0, 1] as const).map((side) => this.filledSlots(side));
    for (const side of [0, 1] as const)
      for (const slot of slots[side] as SlotIndex[])
        this.markActive(activeAt(state, side, slot) as KindrelState);
    this.facePairs();

    // Sealed commit: both views exist before either agent is asked.
    const views = [this.view(0), this.view(1)] as const;
    const requested = ([0, 1] as const).map((side) =>
      this.features.requestSlots(side, slots[side] as SlotIndex[]),
    );
    const commands: TurnCommand[] = [];
    for (const side of this.collectOrder)
      commands[side] = this.agents[side].chooseTurn(
        views[side],
        { side, turn: state.turn, slots: requested[side] as SlotIndex[] },
        this.aiRng[side],
      );
    const turns = ([0, 1] as const).map((side) =>
      this.features.validate(side, commands[side] as TurnCommand, requested[side] as SlotIndex[]),
    );
    this.commandLog.push([commands[0] as TurnCommand, commands[1] as TurnCommand]);

    const entries: QueueEntry[] = ([0, 1] as const).flatMap((side) =>
      this.features.entries(side, turns[side] as PlannedTurn),
    );
    const queue = orderQueue(entries, this.streams.order);
    this.features.beginTurn(queue);
    for (const entry of queue) {
      this.execute(entry);
      this.checkEnd();
      if (state.end !== null) return;
      // Reactions set off by this action resolve once it is over.
      if (this.features.flushReactions()) {
        this.checkEnd();
        if (state.end !== null) return;
      }
    }
    // Reactive combos whose trigger never came act now (owner decision P7).
    while (this.features.resolveUnfired()) {
      this.checkEnd();
      if (state.end !== null) return;
      if (this.features.flushReactions()) {
        this.checkEnd();
        if (state.end !== null) return;
      }
    }
    this.endOfTurn();
  }

  private execute(e: QueueEntry): void {
    if (e.action.kind === 'call') {
      this.features.runCall(e);
      return;
    }
    const ks = activeAt(this.state, e.side, e.slot);
    if (!ks || ks.k.uid !== e.uid || !isAble(ks)) return;
    const a = e.action;
    switch (a.kind) {
      case 'switch': {
        if (e.via !== undefined)
          this.features.paidWithdraw(
            e.side,
            e.via,
            ks,
            (this.state.sides[e.side].roster[a.rosterIndex] as KindrelState).k.uid,
          );
        ks.guardChain = 0;
        ks.stages = zeroStages();
        this.abilities.trigger(ks, 'leave');
        this.emit({ kind: 'switchOut', who: this.who(ks) });
        this.effects.onLeave(ks);
        this.state.sides[e.side].switches++;
        this.sendIn(e.side, e.slot, a.rosterIndex, 'switch');
        this.facePairs();
        const incoming = activeAt(this.state, e.side, e.slot);
        if (incoming && isAble(incoming)) {
          this.abilities.trigger(ks, 'relay', incoming);
          this.features.onSwitchIn(incoming);
        }
        return;
      }
      case 'rest':
        ks.guardChain = 0;
        ks.restedTurn = this.state.turn;
        this.acted(ks);
        this.emit({ kind: 'rest', who: this.who(ks) });
        this.abilities.trigger(ks, 'rest');
        return;
      case 'strain': {
        if (!this.effects.canAct(ks)) return;
        ks.guardChain = 0;
        this.acted(ks);
        this.emit({ kind: 'strain', who: this.who(ks) });
        const plan = resolveTargets(this.state, ks, 'foe', a.target, this.streams.target);
        const target = plan.targets[0];
        if (target) {
          this.redirected(ks, plan.redirect);
          this.strike(ks, target, false, {
            power: STRAIN_POWER,
            type: null,
            category: 'physical',
            accuracy: null,
            move: null,
          });
        } else this.emit({ kind: 'noTarget', who: this.who(ks) });
        if (!isAble(ks)) return;
        const recoil = Math.min(
          Math.max(0, ks.k.hp - this.features.hpFloor(ks)),
          Math.max(1, Math.floor(maxHp(ks) / STRAIN_RECOIL_DIVISOR)),
        );
        ks.k.hp -= recoil;
        this.emit({ kind: 'recoil', who: this.who(ks), amount: recoil, hp: ks.k.hp });
        if (ks.k.hp === 0) this.faint(ks, null);
        return;
      }
      case 'move':
        // A charge move charges this turn and resolves next turn (track T13c).
        if (this.features.chargeStep(ks, a)) return;
        this.useMove(ks, a.moveId, a.target);
        return;
      case 'combo':
        this.features.runCombo(ks, a.comboId, a.target);
        return;
      case 'item':
        ks.guardChain = 0;
        this.features.runItem(ks, a.itemId, a.target);
        return;
      case 'capture':
        ks.guardChain = 0;
        this.features.runCapture(ks, a.orbId, a.target);
        return;
      case 'run':
        this.features.runRun(ks);
        return;
      default:
        throw new IllegalCommandError(`action ${JSON.stringify(a)} reached execution`);
    }
  }

  /**
   * One move. With `combo` it is a combo component: no cost, no action check and no move-use
   * record (the combo has paid and is counted), and its power is multiplied by the combo's.
   */
  private useMove(
    ks: KindrelState,
    moveId: MoveId,
    chosen: SlotRef | undefined,
    combo?: { comboId: ComboId; powerMul: number },
  ): void {
    const def = this.data.moves.get(moveId);
    const em = ks.k.moves.find((m) => m.moveId === moveId) ?? (combo && def ? { moveId } : undefined);
    if (!em || !def) throw new IllegalCommandError(`unknown move "${moveId}"`);
    const who = this.who(ks);
    if (combo) this.emit({ kind: 'move', who, moveId, combo: combo.comboId });
    else {
      const cost = staminaCostOf(this.registry, ks, def, em) + this.features.surchargeOf(ks);
      // A boss's second action can find its stamina spent by the first.
      if (cost > ks.k.stamina) {
        this.emit({ kind: 'tooTired', who, moveId });
        return;
      }
      if (!this.effects.canAct(ks)) return;
      this.emit({ kind: 'move', who, moveId });
      this.acted(ks);
      this.pay(ks, cost);
      ks.guardChain = def.tags.includes('guard') ? ks.guardChain + 1 : 0;
      if (def.tags.includes('heal')) ks.healUses++;
    }
    // Coordinate in doubles: this move may complete a cooperative combo (track T13b).
    const coop = combo ? 1 : this.features.coopMul(ks, moveId);
    if (!ks.revealedMoves.includes(moveId)) ks.revealedMoves.push(moveId);

    // A self move aimed at the ally was allowed by Coordinate (cooperative combo, GDD v0.59).
    const shape = def.target === 'self' && !combo && chosen?.side === ks.side ? 'selfOrAlly' : def.target;
    const plan = resolveTargets(this.state, ks, shape, chosen, this.streams.target);
    if (!combo)
      this.recordUse(ks, moveId, plan.targets.find((t) => t.side !== ks.side) ?? this.firstFoe(ks.side));
    this.redirected(ks, plan.redirect);
    const variant = em.variantId === undefined ? undefined : def.variants.find((v) => v.id === em.variantId);
    const allyAimed = shape !== def.target && plan.targets[0] !== undefined && plan.targets[0] !== ks;
    const effects: EffectSpec[] = [...def.effects, ...(variant?.effects ?? [])].map((e) =>
      allyAimed && e.self === true ? { ...e, self: false } : e,
    );
    const noKindrel = FIELD_TARGETS.includes(def.target);
    if (plan.targets.length === 0 && !noKindrel) {
      this.emit({ kind: 'noTarget', who });
      return;
    }
    const landed: LandedHit[] = [];
    if (def.category === 'status') {
      for (const target of plan.targets)
        if (
          target === ks ||
          (this.notBlocked(ks, target, def) && this.accuracyHits(ks, target, def.accuracy, def.type))
        )
          landed.push({ target, damage: 0 });
    } else {
      const hits = this.hitRange(def);
      for (const target of plan.targets) {
        const base = def.power * (em.powerMul ?? 1) * coop;
        const spec = {
          power: combo ? base * combo.powerMul : base,
          type: def.type,
          category: def.category,
          accuracy: def.accuracy === null ? null : def.accuracy + (em.accuracyAdd ?? 0),
          move: def,
        };
        const hit = this.strike(ks, target, plan.spread, spec);
        if (!hit) continue;
        // Multi-hit moves: one accuracy roll, then the remaining strikes while both stand.
        const n = hits ? this.effects.int(hits[0], hits[1]) : 1;
        let struck = 1;
        for (; struck < n && isAble(ks) && isAble(hit.target); struck++) {
          const more = this.strike(ks, hit.target, plan.spread, { ...spec, sure: true });
          if (more) hit.damage += more.damage;
        }
        if (hits) this.emit({ kind: 'hits', who, target: this.who(hit.target), count: struck });
        landed.push(hit);
      }
    }
    if (effects.length > 0) this.effects.applyMoveEffects(ks, def, effects, landed, plan.side, noKindrel);
    if (landed.length && def.tags.includes('heal')) this.abilities.trigger(ks, 'healed');
    if (landed.length && def.id === 'hollowing-gaze') this.abilities.trigger(ks, 'gaze');
    if (coop !== 1) this.features.coopDone(ks, landed[0]?.target ?? null);
  }

  /** The [min, max] strikes of a multi-hit move, or null. */
  private hitRange(def: MoveDef): readonly [number, number] | null {
    for (const spec of def.effects) {
      const range = this.registry.has(spec.kind)
        ? this.registry.get(spec.kind).moveHooks?.hits?.(spec)
        : undefined;
      if (range) return range;
    }
    return null;
  }

  /** The move's crit stage: its own effects plus the user's talents (0 for a plain move). */
  private critStage(user: KindrelState, move: MoveDef | null): number {
    let stage = 0;
    for (const spec of move?.effects ?? []) {
      const fn = this.registry.has(spec.kind) ? this.registry.get(spec.kind).moveHooks?.critStage : undefined;
      if (fn) stage += fn(spec);
    }
    if (hasPassives(user)) stage += talentMoveSum(this.registry, user, move, 'modifyCritStage');
    return Math.max(0, Math.min(CRIT_CHANCE.length - 1, stage));
  }

  /** One single-target or spread hit, with Guard Ally applied. Returns what landed, if anything. */
  private strike(
    user: KindrelState,
    aimed: KindrelState,
    spread: boolean,
    spec: Omit<HitSpec, 'spread' | 'guard'>,
  ): LandedHit | null {
    if (!isAble(aimed)) return null;
    let target = aimed;
    let guard = 1;
    const guardian = spread ? null : guardianOf(this.state, aimed, user);
    if (guardian) {
      guardian.guardingAlly = false;
      this.emit({
        kind: 'redirect',
        who: this.who(user),
        from: this.who(aimed),
        to: this.who(guardian),
        cause: 'guardAlly',
      });
      target = guardian;
      guard = GUARD_ALLY_MUL;
    }
    // The guard objective's cover rule: the ward cannot be focused two turns running.
    const cover = guardian || spread ? null : this.features.wardCover(user, aimed);
    if (cover) {
      this.emit({
        kind: 'redirect',
        who: this.who(user),
        from: this.who(aimed),
        to: this.who(cover),
        cause: 'guardAlly',
      });
      target = cover;
    }
    const damage = this.hit(user, target, { ...spec, spread: spread ? SPREAD_MUL : 1, guard });
    if (damage !== null && !spread) this.features.wardHit(user, target);
    return damage === null ? null : { target, damage };
  }

  private redirected(user: KindrelState, r: { from: KindrelState | null; to: KindrelState } | null): void {
    if (r?.from)
      this.emit({
        kind: 'redirect',
        who: this.who(user),
        from: this.who(r.from),
        to: this.who(r.to),
        cause: 'drawFire',
      });
  }

  private notBlocked(user: KindrelState, target: KindrelState, move: MoveDef | null): boolean {
    const cause = this.effects.blockOf(user, target, move);
    if (cause === null) return true;
    if (cause === 'guarding' && user.side !== target.side) this.abilities.trigger(target, 'braced');
    this.emit({ kind: 'blocked', who: this.who(user), target: this.who(target), cause });
    return false;
  }

  /** The accuracy roll (hit stream): accuracy% × stage fraction × weather fraction. */
  private accuracyHits(
    user: KindrelState,
    target: KindrelState,
    accuracy: number | null,
    type: TypeId | null,
    move: MoveDef | null = null,
  ): boolean {
    if (accuracy === null || this.effects.neverMisses(type) || this.features.focused(user)) return true;
    const n = Math.max(-STAGE_LIMIT, Math.min(STAGE_LIMIT, user.stages.accuracy - target.stages.evasion));
    const [wn, wd] = this.effects.accuracyFactor();
    // Hit chance = accuracy% × (3+n)/3 for n ≥ 0, × 3/(3−n) below, as an integer fraction.
    let num = Math.max(0, accuracy) * (n >= 0 ? 3 + n : 3) * wn;
    if (hasPassives(user)) num = Math.floor(num * talentAccuracyMul(this.registry, user, move));
    const den = 100 * (n >= 0 ? 3 : 3 - n) * wd;
    if (this.streams.hit.chance(Math.min(num, den), den)) return true;
    this.emit({ kind: 'miss', who: this.who(user), target: this.who(target) });
    if (user.side !== target.side) this.abilities.trigger(target, 'miss', user);
    return false;
  }

  /** One hit on one target; returns the damage dealt, or null when it did not land. */
  private hit(user: KindrelState, target: KindrelState, spec: HitSpec): number | null {
    const who = this.who(user);
    const tWho = this.who(target);
    if (!this.notBlocked(user, target, spec.move)) return null;
    if (!spec.sure && !this.accuracyHits(user, target, spec.accuracy, spec.type, spec.move)) return null;
    const eff = effectiveness(this.data.typeChart, spec.type, target.k.types, target.k.ability);
    if (eff === 0) {
      if (target.k.ability === 'Levitate' && spec.type === 'terra') this.abilities.announce(target);
      this.emit({ kind: 'immune', who, target: tWho });
      return null;
    }
    const [cn, cd] = CRIT_CHANCE[this.critStage(user, spec.move)] as readonly [number, number];
    // Focus: a focused Kindrel takes no critical hits (the roll is still drawn).
    const crit = this.streams.crit.chance(cn, cd) && !this.features.focused(target);
    const roll = this.streams.roll.int(ROLL_MIN, ROLL_MAX);
    const physical = spec.category === 'physical';
    const status = user.k.status;
    const mods = this.effects.hitMods(user, target, spec.type, spec.category);
    const defence = physical ? target.k.stats.def : target.k.stats.spd;
    const attack = physical ? user.k.stats.atk : user.k.stats.spa;
    const passive = abilityMultiplier(user.k, target.k, spec.type, physical, eff, target.exhausted, (side) =>
      this.abilities.announce(side === 'user' ? user : target),
    );
    const featureMul = this.features.damageMul(user, target) * passive * this.abilities.shield(target, eff);
    const damage = computeDamage({
      power: spec.power,
      category: spec.category,
      attackerLevel: user.k.level,
      attack: mods.attackMul === 1 ? attack : attack * mods.attackMul,
      defence: mods.defenceMul === 1 ? defence : defence * mods.defenceMul,
      attackStage: physical ? user.stages.atk : user.stages.spa,
      defenceStage: physical ? target.stages.def : target.stages.spd,
      expertiseA: expertiseAgainst(user.k.expertise, target.k.types),
      expertiseD: expertiseAgainst(target.k.expertise, user.k.types),
      stab: spec.type !== null && user.k.types.includes(spec.type),
      effectiveness: eff,
      crit,
      roll,
      statusMul:
        (physical && status === 'burn') || (!physical && status === 'frostbite') ? BURN_FROSTBITE_MUL : 1,
      spread: spec.spread,
      weather: mods.weather,
      terrain: mods.terrain,
      screens: mods.screens,
      hook: featureMul === 1 ? mods.hook * spec.guard : mods.hook * spec.guard * featureMul,
    });
    const applied = Math.min(damage, Math.max(0, target.k.hp - this.features.hpFloor(target)));
    target.k.hp -= applied;
    if (user.side !== target.side) {
      this.pair(user, target).dealt += applied;
      this.pair(target, user).taken += applied;
    }
    this.emit({
      kind: 'damage',
      who,
      target: tWho,
      amount: applied,
      hp: target.k.hp,
      effectiveness: eff,
      crit,
    });
    if (applied > 0) this.abilities.hit(user, target, spec.type, physical, eff, spec.move);
    if (target.k.hp === 0) this.faint(target, user);
    else this.features.onHit(target, spec.move, user);
    // Contact retaliation from the target's talents or held item (track T13b).
    if (applied > 0 && spec.move?.tags.includes('contact') && hasPassives(target))
      this.effects.contactDamage(target, user);
    return applied;
  }

  private endOfTurn(): void {
    const { state } = this;
    // Weather, terrain, status damage and side-condition timers.
    this.effects.residuals();
    for (const side of state.sides) {
      for (const ks of side.roster) {
        if (!isAble(ks)) continue;
        if (side.active.includes(ks.rosterIndex)) {
          this.abilities.end(ks);
        }
        // Talents adjust regeneration.
        const base = regenAmount(this.regenCase(side, ks));
        const regen = base > 0 && hasPassives(ks) ? staminaRegenOf(this.registry, ks, base) : base;
        const amount = Math.min(regen, ks.k.staminaMax - ks.k.stamina);
        if (amount > 0) {
          ks.k.stamina += amount;
          this.emit({ kind: 'regen', side: side.side, uid: ks.k.uid, amount, stamina: ks.k.stamina });
        }
        if (ks.exhausted && recoversFromExhaustion(ks.k.stamina)) {
          ks.exhausted = false;
          this.emit({ kind: 'recovered', who: this.who(ks) });
        }
      }
    }
    // Duration ticks, then the faint check; then CP and the survive objective.
    this.effects.durationTicks();
    this.checkEnd();
    this.features.endOfTurn();
    this.emit({ kind: 'turnEnd', turn: state.turn });
  }

  private regenCase(side: SideState, ks: KindrelState): RegenCase {
    if (!isAble(ks)) return 'fainted';
    if (!side.active.includes(ks.rosterIndex)) return 'benched';
    if (ks.switchedInTurn === this.state.turn && !this.features.switchWaived(ks)) return 'switchedIn';
    if (ks.restedTurn === this.state.turn) return 'rested';
    return 'active';
  }

  /** Slots holding an able Kindrel, in order. */
  private filledSlots(side: SideId): SlotIndex[] {
    const out: SlotIndex[] = [];
    for (let slot = 0; slot < this.activePerSide; slot++) {
      const ks = activeAt(this.state, side, slot as SlotIndex);
      if (ks && isAble(ks)) out.push(slot as SlotIndex);
    }
    return out;
  }

  /** Empty slots a side can refill now: the first ones, as many as it has able bench members. */
  private slotsToFill(side: SideId): SlotIndex[] {
    const s = this.state.sides[side];
    const bench = s.roster.filter((ks) => isAble(ks) && !s.active.includes(ks.rosterIndex)).length;
    const empty: SlotIndex[] = [];
    for (let slot = 0; slot < this.activePerSide; slot++)
      if (s.active[slot] === null) empty.push(slot as SlotIndex);
    // A cooperative side: a slot is refilled only from its own trainer's able bench.
    if (s.owners)
      return empty.filter((slot) =>
        s.roster.some(
          (ks) => isAble(ks) && !s.active.includes(ks.rosterIndex) && ownsForSlot(s, slot, ks.rosterIndex),
        ),
      );
    return empty.slice(0, bench);
  }

  /**
   * Simultaneous replacement: every side with empty slots and able bench members chooses at
   * once, from views built before either is asked. Repeats if an entry hazard knocks a
   * newcomer out.
   */
  private replacements(): void {
    const { state } = this;
    for (;;) {
      if (state.end !== null) return;
      const needing = ([0, 1] as const).filter((s) => this.slotsToFill(s).length > 0);
      if (needing.length === 0) return;
      const requests: Partial<Record<SideId, SlotIndex[]>> = {};
      const views: Partial<Record<SideId, SideView>> = {};
      for (const s of needing) {
        requests[s] = this.slotsToFill(s);
        views[s] = this.view(s);
      }
      const picks: Partial<Record<SideId, number[]>> = {};
      for (const s of this.collectOrder) {
        const view = views[s];
        const slots = requests[s];
        if (!view || !slots) continue;
        const chosen = this.agents[s].chooseReplacements(view, { side: s, slots }, this.aiRng[s]);
        const side = state.sides[s];
        const ok =
          chosen.length === slots.length &&
          new Set(chosen).size === chosen.length &&
          chosen.every((i, n) => {
            const ks = side.roster[i];
            // A cooperative side: each trainer replaces only with its own Kindrels.
            const mine = ownsForSlot(side, slots[n] as number, i);
            return ks !== undefined && isAble(ks) && !side.active.includes(i) && mine;
          });
        if (!ok) throw new IllegalCommandError(`side ${s}: illegal replacement ${JSON.stringify(chosen)}`);
        picks[s] = chosen;
      }
      // The switch offer (v0.64): the other side may switch for free before the newcomer lands.
      for (const s of needing) {
        const o = foeOf(s);
        if (!needing.includes(o)) this.switchOffer(o, s, (picks[s] as number[])[0] as number);
      }
      for (const s of needing)
        (requests[s] as SlotIndex[]).forEach((slot, i) => {
          const rosterIndex = (picks[s] as number[])[i] as number;
          this.replacementLog.push({ turn: state.turn, side: s, slot, rosterIndex });
          this.sendIn(s, slot, rosterIndex, 'replacement');
        });
      this.checkEnd();
    }
  }

  /**
   * Asks `side` whether it switches for free before the foe sends in `incomingIndex`
   * (v0.64): singles battles against a trainer, with the offer on, an able Kindrel on the
   * field and another on the bench, and an agent that answers offers. No turn passes; the
   * switch is not voluntary (no cap, no lock) and sets off no reactions.
   */
  private switchOffer(side: SideId, foe: SideId, incomingIndex: number): void {
    const { state, setup } = this;
    const agent = this.agents[side];
    if (!setup.rules.switchOffer || setup.format !== 'singles' || setup.kind === 'wild') return;
    if (!agent.chooseSwitchOffer || state.end !== null) return;
    const ks = activeAt(state, side, 0);
    const own = state.sides[side];
    if (!ks || !isAble(ks)) return;
    if (!own.roster.some((b) => isAble(b) && !own.active.includes(b.rosterIndex))) return;
    const incoming = state.sides[foe].roster[incomingIndex] as KindrelState;
    const pick = agent.chooseSwitchOffer(
      this.view(side),
      {
        side,
        slot: 0,
        incoming: {
          uid: incoming.k.uid,
          formId: incoming.k.formId,
          level: incoming.k.level,
          types: [...incoming.k.types],
        },
      },
      this.aiRng[side],
    );
    if (pick === null) return;
    const to = own.roster[pick];
    if (!to || !isAble(to) || own.active.includes(pick))
      throw new IllegalCommandError(`side ${side}: illegal switch offer pick ${JSON.stringify(pick)}`);
    ks.guardChain = 0;
    ks.stages = zeroStages();
    this.emit({ kind: 'switchOut', who: this.who(ks) });
    this.effects.onLeave(ks);
    this.sendIn(side, 0, pick, 'offer');
  }

  // ---- helpers ------------------------------------------------------------------------

  private sendIn(side: SideId, slot: SlotIndex, rosterIndex: number, reason: SwitchReason): void {
    const ks = this.state.sides[side].roster[rosterIndex] as KindrelState;
    this.state.sides[side].active[slot] = rosterIndex;
    ks.revealed = true;
    // The settle lock starts on every send-in but one from the switch offer (v0.64).
    if (reason === 'offer') delete ks.enteredTurn;
    else ks.enteredTurn = this.state.turn;
    if (reason === 'switch') {
      ks.switchedInTurn = this.state.turn;
      this.markActive(ks);
    }
    this.emit({
      kind: 'switchIn',
      who: this.who(ks),
      rosterIndex,
      hp: ks.k.hp,
      stamina: ks.k.stamina,
      reason,
    });
    this.effects.onEnter(ks);
    if (isAble(ks)) this.abilities.enter(ks, reason);
  }

  private faint(ks: KindrelState, by: KindrelState | null): void {
    this.emit({ kind: 'faint', who: this.who(ks) });
    if (by && by.side !== ks.side) {
      this.abilities.trigger(by, 'ko');
      by.kos++;
      by.koUids.push(ks.k.uid);
    }
    this.features.onFaint(ks);
    ks.stages = zeroStages();
    ks.guardChain = 0;
    this.effects.onLeave(ks);
    const side = this.state.sides[ks.side];
    side.active = side.active.map((i) => (i === ks.rosterIndex ? null : i));
  }

  private pay(ks: KindrelState, cost: number): void {
    ks.k.stamina -= cost;
    this.emit({ kind: 'stamina', who: this.who(ks), cost, stamina: ks.k.stamina });
    if (cost > 0 && ks.k.stamina === 0 && !ks.exhausted) {
      ks.exhausted = true;
      this.emit({ kind: 'exhausted', who: this.who(ks) });
    }
  }

  private checkEnd(): void {
    if (this.state.end !== null) return;
    const objective = this.features.objectiveEnd();
    if (objective) {
      this.state.end = objective;
      return;
    }
    const wiped = this.state.sides.map((s) => !s.roster.some(isAble));
    if (wiped[0] && wiped[1]) this.state.end = { winner: 'draw', reason: 'allFainted' };
    else if (wiped[0]) this.state.end = { winner: 1, reason: 'allFainted' };
    else if (wiped[1]) this.state.end = { winner: 0, reason: 'allFainted' };
  }

  /** D10: the side with the higher remaining HP fraction wins; an exact tie is a draw. */
  private endByHpFraction(): void {
    const [a, b] = this.state.sides.map((s) => {
      let hp = 0;
      let max = 0;
      for (const ks of s.roster) {
        hp += ks.k.hp;
        max += maxHp(ks);
      }
      return { hp, max };
    }) as [{ hp: number; max: number }, { hp: number; max: number }];
    const diff = a.hp * b.max - b.hp * a.max;
    this.state.end = { winner: diff > 0 ? 0 : diff < 0 ? 1 : 'draw', reason: 'turnLimit' };
  }

  private markActive(ks: KindrelState): void {
    if (ks.activeTurn === this.state.turn) return;
    ks.activeTurn = this.state.turn;
    ks.turnsActive++;
  }

  private acted(ks: KindrelState): void {
    if (ks.actedTurn === this.state.turn) return;
    ks.actedTurn = this.state.turn;
    ks.actedTurns++;
  }

  /** Every able Kindrel on the field has faced every able foe on the field this turn. */
  private facePairs(): void {
    const on = (side: SideId) =>
      this.filledSlots(side).map((slot) => activeAt(this.state, side, slot) as KindrelState);
    for (const a of on(0))
      for (const b of on(1))
        for (const [x, y] of [
          [a, b],
          [b, a],
        ] as const) {
          const p = this.pair(x, y);
          if (p.faced !== this.state.turn) {
            p.faced = this.state.turn;
            p.turnsFaced++;
          }
        }
  }

  private firstFoe(side: SideId): KindrelState | null {
    const foe = foeOf(side);
    const slot = this.filledSlots(foe)[0];
    return slot === undefined ? null : activeAt(this.state, foe, slot);
  }

  private pair(ks: KindrelState, foe: KindrelState) {
    let p = ks.pairs.get(foe.k.uid);
    if (!p) {
      p = {
        foeUid: foe.k.uid,
        foeFormId: foe.k.formId,
        foeTypes: [...foe.k.types],
        foeLevel: foe.k.level,
        dealt: 0,
        taken: 0,
        turnsFaced: 0,
        faced: -1,
      };
      ks.pairs.set(foe.k.uid, p);
    }
    return p;
  }

  private recordUse(ks: KindrelState, moveId: MoveId | null, target: KindrelState | null): void {
    if (moveId !== null) ks.moveUses.push({ moveId, targetLevel: target?.k.level ?? ks.k.level });
  }

  private who(ks: KindrelState): Who {
    return { side: ks.side, slot: slotOf(this.state, ks), uid: ks.k.uid };
  }

  private emit(e: OutEvent): void {
    this.events.push(e);
    if (e.kind === 'exhausted') {
      const k = activeAt(this.state, e.who.side, e.who.slot);
      if (k?.k.uid === e.who.uid) this.abilities.trigger(k, 'empty');
    }
  }

  private view(side: SideId): SideView {
    const own = this.setup.sides[side];
    const allowance = this.features.itemAllowance(side);
    return buildSideView(this.state, side, this.data, {
      kind: this.setup.kind,
      format: this.setup.format,
      callIds: own.callIds,
      revealed: (uid) => this.features.revealedOf(uid),
      knowledge: this.features.knowledgeOf(side),
      registry: this.registry,
      callCosts: this.features.callCosts(side),
      itemsLeft: this.features.itemsLeft(side),
      itemUsesLeft: allowance === Number.POSITIVE_INFINITY ? null : allowance,
      actionsPerTurn: [this.features.actionsPerTurn(0), this.features.actionsPerTurn(1)],
      rules: this.setup.rules,
      comboLocked: (ks) => this.features.comboLocked(ks),
      charging: (ks) => this.features.chargingAction(ks),
      combosCapped: this.features.combosCapped(side),
      ...(own.trainerClass ? { trainerClass: own.trainerClass } : {}),
      ...(own.secondaryClass ? { secondaryClass: own.secondaryClass } : {}),
    });
  }

  private observe(from: number): void {
    const slice = this.events.slice(from);
    this.onReplayEvents?.(slice);
    if (!this.agents.some((agent) => agent.observe)) return;
    const visible: BattleEvent[] = [];
    for (const event of slice) {
      switch (event.kind) {
        case 'battleStart':
          visible.push({ kind: event.kind, format: event.format, battleKind: event.battleKind });
          break;
        case 'switchIn':
          visible.push({ kind: event.kind, who: event.who, reason: event.reason });
          break;
        // The observations used for memory, as well as public turn and roster changes.
        case 'turnStart':
        case 'turnEnd':
        case 'battleEnd':
        case 'switchOut':
        case 'faint':
        case 'ability':
        case 'move':
        case 'combo':
        case 'call':
        case 'item':
        case 'reveal':
        case 'weather':
        case 'terrain':
          visible.push(event);
          break;
      }
    }
    for (const agent of this.agents) agent.observe?.(visible.map(clonePlain));
  }

  private report(): BattleResult {
    const { state } = this;
    const perKindrel: KindrelBattleReport[] = [];
    for (const side of state.sides) {
      for (const ks of side.roster) {
        perKindrel.push({
          uid: ks.k.uid,
          side: side.side,
          actedTurns: ks.actedTurns,
          turnsActive: ks.turnsActive,
          pairs: [...ks.pairs.values()].map(({ faced: _faced, ...p }) => p),
          moveUses: ks.moveUses,
          comboUses: this.features.comboUsesOf(ks.k.uid),
          kos: ks.kos,
          koUids: [...ks.koUids],
          fainted: ks.k.hp === 0,
          finalHp: ks.k.hp,
          finalStatus: ks.k.status,
          finalStamina: ks.k.stamina,
        });
      }
    }
    const end = state.end ?? { winner: 'draw' as const, reason: 'turnLimit' as const };
    const captured = this.features.capturedInfo();
    return {
      kind: this.setup.kind,
      format: this.setup.format,
      winner: end.winner,
      endReason: end.reason,
      turns: state.turn,
      seed: this.setup.seed,
      commandLog: this.commandLog,
      replacementLog: this.replacementLog,
      perKindrel,
      perSide: [
        this.features.sideReport(0, state.sides[0].switches),
        this.features.sideReport(1, state.sides[1].switches),
      ],
      ...(captured ? { captured } : {}),
    };
  }
}

function initSide(setup: BattleSetup, side: SideId, activePerSide: number): SideState {
  const carry = setup.rules.carryStamina;
  const classFx = classPassive(setup.sides[side]);
  return {
    side,
    active: Array.from({ length: activePerSide }, () => null),
    switches: 0,
    cp: Math.min(setup.rules.cp.max, setup.rules.cp.start + Math.max(0, setup.sides[side].cpBonus ?? 0)),
    ...(setup.sides[side].owners ? { owners: [...(setup.sides[side].owners as number[])] } : {}),
    roster: setup.sides[side].roster.map((bk, rosterIndex) => {
      const k = structuredClone(bk);
      k.hp = Math.max(0, Math.min(k.stats.hp, k.hp));
      k.stamina = carry ? Math.max(0, Math.min(k.staminaMax, k.stamina)) : k.staminaMax;
      return {
        side,
        rosterIndex,
        k,
        stages: zeroStages(),
        exhausted: k.exhausted || k.stamina === 0,
        guardChain: 0,
        healUses: 0,
        revealedMoves: [],
        revealed: false,
        switchedInTurn: -1,
        restedTurn: -1,
        activeTurn: -1,
        actedTurn: -1,
        actedTurns: 0,
        turnsActive: 0,
        kos: 0,
        koUids: [],
        moveUses: [],
        pairs: new Map(),
        volatiles: {},
        sleepTurns: 0,
        sleepByFoe: false,
        statusTurn: -1,
        venomTurns: 0,
        guardingAlly: false,
        ...(classFx.length > 0 ? { classFx } : {}),
      };
    }),
  };
}

function validateSetup(setup: BattleSetup, data: BattleData, registry: EffectRegistry): void {
  const fail = (m: string) => {
    throw new BattleSetupError(m);
  };
  if (!(BATTLE_FORMATS as readonly string[]).includes(setup.format))
    fail(`format "${setup.format}" is not supported`);
  const perSide = ACTIVE_PER_SIDE[setup.format];
  for (const side of setup.sides)
    if (side.controllers.length < 1 || side.controllers.length > perSide)
      fail(`a side needs 1 to ${perSide} controllers, got ${side.controllers.length}`);
  for (const m of FeatureRuntime.setupProblems(setup, perSide)) fail(m);
  const uids = new Set<string>();
  for (const side of setup.sides) {
    if (side.roster.length === 0) fail('a side has an empty roster');
    if (!side.roster.some((k) => k.hp > 0)) fail('a side has no able Kindrel');
    for (const k of side.roster) {
      if (uids.has(k.uid)) fail(`duplicate uid "${k.uid}"`);
      uids.add(k.uid);
      for (const m of k.moves)
        if (!data.moves.has(m.moveId)) fail(`unknown move "${m.moveId}" on "${k.uid}"`);
      for (const c of k.combos)
        for (const m of c.components)
          if (!data.moves.has(m)) fail(`unknown move "${m}" in combo "${c.comboId}" on "${k.uid}"`);
    }
  }
  const issues = [...validateBattleData(data, registry), ...validateSetupEffects(setup, registry)];
  if (issues.length > 0) fail(`invalid effects:\n  ${issues.join('\n  ')}`);
}
