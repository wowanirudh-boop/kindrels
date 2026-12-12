/**
 * The effect runtime: statuses, volatiles, weather, terrain, side conditions and talent
 * hooks, applied to the core's state. The core calls it at fixed points (before an action,
 * on a hit, on entry and exit, at the end of the turn); it never reorders the core's queue.
 *
 * Randomness: every draw here comes from the battle's `effect` stream, so effects never
 * shift the hit, crit, roll or order streams.
 */
import type { BattleData, BattleFormat, SideId, StageStat, TerrainId } from '../../../contracts/battle';
import type { TypeId } from '../../../contracts/ids';
import type { EffectSpec, MoveCategory, MoveDef } from '../../../contracts/move';
import type { Rng } from '../../../contracts/rng';
import type { MajorStatusId, VolatileStatusId } from '../../../contracts/statuses';
import { ROLL_MAX, ROLL_MIN, STAGE_LIMIT } from '../core/constants';
import { computeDamage } from '../core/damage';
import type { CoreEvent, Who } from '../core/events';
import { effectiveSpeed } from '../core/order';
import { recoversFromExhaustion } from '../core/stamina';
import { activeKindrels, type BattleState, isAble, type KindrelState, maxHp, slotOf } from '../core/state';
import {
  caltropsDamage,
  FOLLOWING_WIND_SPEED_MUL,
  SIDE_CONDITIONS,
  type SideConditionId,
  screenMul,
  shardsDamage,
} from '../field/sideConditions';
import { addCondition, currentTerrain, currentWeather, hasCondition } from '../field/state';
import {
  isGrounded,
  OVERGROWTH_HEAL_DIVISOR,
  TERRAIN_OVERRIDE_TURNS,
  terrainBlocksPriority,
  terrainBlocksStatus,
  terrainDamageMul,
  terrainHeals,
  terrainSpeedMul,
} from '../field/terrain';
import {
  type BattleWeather,
  FOG_ACCURACY,
  SANDSTORM_CHIP_DIVISOR,
  takesSandChip,
  WEATHER_OVERRIDE_TURNS,
  weatherDamageMul,
  weatherDefenceMul,
  weatherNeverMisses,
  weatherSpeedMul,
} from '../field/weather';
import { effectiveness } from '../types/effectiveness';
import type { BlockCause, EffectDamageCause, EffectEvent } from './events';
import { type EffectHost, type FeatureHost, NO_FEATURES } from './host';
import { type EffectRegistry, type Handler, type HookName, orderHandlers } from './registry';
import {
  BOUND_DIVISOR,
  CONFUSION_HIT,
  CONFUSION_POWER,
  fractionOf,
  PARALYSIS_STOP,
  SLEEP_TURNS,
  STATUS_DAMAGE_DIVISOR,
  statusImmuneByType,
  VENOM_DIVISOR,
  volatileTurns,
} from './statuses';
import { talentHandlers } from './talents';

/** What the runtime needs from the core. */
export interface CorePort {
  readonly state: BattleState;
  readonly data: BattleData;
  readonly format: BattleFormat;
  /** Battle features for Call effect kinds (track T13); absent means none. */
  readonly features?: FeatureHost;
  emit(e: CoreEvent | EffectEvent): void;
  faint(ks: KindrelState, by: KindrelState | null): void;
}

/** The field and talent multipliers for one hit. */
export interface HitMods {
  weather: number;
  terrain: number;
  screens: number;
  hook: number;
  /** Multiplier on the defender's defence stat (sandstorm, snow, talents). */
  defenceMul: number;
  /** Multiplier on the attacker's attacking stat (talents). */
  attackMul: number;
}

/** A target a move landed on, and the damage it took. */
export interface LandedHit {
  target: KindrelState;
  damage: number;
}

/** End-of-turn handler orders (§3.1 phase 5). */
export const RESIDUAL_ORDER = {
  weather: 10,
  terrain: 20,
  /** End-of-turn healing from talents and held items (track T13b). */
  talentHeal: 25,
  status: 30,
  bound: 31,
  sideTimers: 40,
} as const;

export class EffectRuntime implements EffectHost {
  constructor(
    private readonly port: CorePort,
    readonly registry: EffectRegistry,
    private readonly rng: Rng,
  ) {}

  get state(): BattleState {
    return this.port.state;
  }

  get format(): BattleFormat {
    return this.port.format;
  }

  get features(): FeatureHost {
    return this.port.features ?? NO_FEATURES;
  }

  /** HP `ks` can lose: down to 0, or to 1 on a spared side (track FIX-PROGRESS). */
  private room(ks: KindrelState): number {
    return Math.max(0, ks.k.hp - (this.features.hpFloor?.(ks) ?? 0));
  }

  private who(ks: KindrelState): Who {
    return { side: ks.side, slot: slotOf(this.state, ks), uid: ks.k.uid };
  }

  private emit(e: CoreEvent | EffectEvent): void {
    this.port.emit(e);
  }

  roll(pct: number): boolean {
    return pct >= 100 || this.rng.chance(Math.max(0, pct), 100);
  }

  int(lo: number, hi: number): number {
    return lo >= hi ? lo : this.rng.int(lo, hi);
  }

  // ---- battle start -------------------------------------------------------------------

  /** Rolls sleep turns for Kindrels that start the battle asleep, in roster order. */
  start(hazards: readonly EffectSpec[] | undefined): void {
    for (const side of this.state.sides)
      for (const ks of side.roster)
        if (isAble(ks) && ks.k.status === 'sleep')
          ks.sleepTurns = this.rng.int(SLEEP_TURNS[0], SLEEP_TURNS[1]);
    // Environment hazards lie on both sides from the start.
    for (const spec of hazards ?? [])
      if (spec.kind === 'sideCondition')
        for (const side of [0, 1] as const) this.addSideCondition(side, spec.condition as SideConditionId);
  }

  // ---- passive hooks ------------------------------------------------------------------

  /** One Kindrel's talent handlers for a hook, in handler order. */
  talentHandlers<K extends HookName>(ks: KindrelState, hook: K) {
    return talentHandlers(this.registry, ks, hook);
  }

  isAirborne(ks: KindrelState): boolean {
    return (
      ks.k.ability === 'Levitate' || this.talentHandlers(ks, 'airborne').some(({ spec, fn }) => fn(spec))
    );
  }

  isGrounded(ks: KindrelState): boolean {
    return isGrounded(ks.k.types, this.isAirborne(ks));
  }

  /** Weather × terrain × Following Wind × talents. */
  speedMul(ks: KindrelState): number {
    const f = this.state.field;
    let mul = weatherSpeedMul(currentWeather(f), ks.k.types);
    mul *= terrainSpeedMul(currentTerrain(f), ks.k.types, this.isGrounded(ks));
    if (hasCondition(f, ks.side, 'followingWind')) mul *= FOLLOWING_WIND_SPEED_MUL;
    const hs = this.talentHandlers(ks, 'modifySpeed');
    if (hs.length > 0) {
      const env = { weather: currentWeather(f), terrain: currentTerrain(f) };
      for (const { spec, fn } of hs) mul *= fn(spec, ks, env);
    }
    return mul;
  }

  speedOf(ks: KindrelState): number {
    return effectiveSpeed(ks, this.speedMul(ks));
  }

  // ---- before an action ---------------------------------------------------------------

  /**
   * Whether a move or Strain goes ahead: sleep, flinch, paralysis (1 in 4) and confusion
   * (1 in 3 to hit itself), in that order. Rest and switching are never stopped.
   */
  canAct(ks: KindrelState): boolean {
    const who = this.who(ks);
    if (ks.k.status === 'sleep') {
      this.emit({ kind: 'asleep', who });
      return false;
    }
    if (ks.volatiles.flinch) {
      this.emit({ kind: 'flinched', who });
      return false;
    }
    if (ks.k.status === 'paralysis' && this.rng.chance(PARALYSIS_STOP[0], PARALYSIS_STOP[1])) {
      this.emit({ kind: 'paralysisStop', who });
      return false;
    }
    if (ks.volatiles.confused && this.rng.chance(CONFUSION_HIT[0], CONFUSION_HIT[1])) {
      const dmg = computeDamage({
        power: CONFUSION_POWER,
        category: 'physical',
        attackerLevel: ks.k.level,
        attack: ks.k.stats.atk,
        defence: ks.k.stats.def,
        attackStage: ks.stages.atk,
        defenceStage: ks.stages.def,
        stab: false,
        effectiveness: 1,
        crit: false,
        roll: this.rng.int(ROLL_MIN, ROLL_MAX),
      });
      const amount = Math.min(dmg, this.room(ks));
      ks.k.hp -= amount;
      this.emit({ kind: 'confusedHit', who, amount, hp: ks.k.hp });
      if (ks.k.hp === 0) this.port.faint(ks, null);
      return false;
    }
    return true;
  }

  // ---- hits ---------------------------------------------------------------------------

  /**
   * Why a move cannot touch this target, or null: the target is guarding, or Mindfield stops
   * a priority move aimed at a grounded foe.
   */
  blockOf(user: KindrelState, target: KindrelState, move: MoveDef | null): BlockCause | null {
    if (target === user) return null;
    if (target.volatiles.guarding) return 'guarding';
    if (
      move &&
      target.side !== user.side &&
      terrainBlocksPriority(currentTerrain(this.state.field), move.priority, this.isGrounded(target))
    )
      return 'terrain';
    return null;
  }

  /** True when the weather lets this move skip its accuracy roll. */
  neverMisses(moveType: TypeId | null): boolean {
    return weatherNeverMisses(currentWeather(this.state.field), moveType);
  }

  /** The weather's accuracy fraction (Fog 9/10). */
  accuracyFactor(): readonly [number, number] {
    return currentWeather(this.state.field) === 'fog' ? FOG_ACCURACY : [1, 1];
  }

  hitMods(
    user: KindrelState,
    target: KindrelState,
    moveType: TypeId | null,
    category: Exclude<MoveCategory, 'status'>,
  ): HitMods {
    const f = this.state.field;
    const w = currentWeather(f);
    let screens = 1;
    for (const [id, c] of Object.entries(f.sides[target.side]))
      if (c && SIDE_CONDITIONS[id as SideConditionId].screen === category) screens *= screenMul(this.format);
    let hook = 1;
    const t = currentTerrain(f);
    const ctx = { user, target, moveType, category, weather: w, terrain: t };
    for (const { spec, fn } of this.talentHandlers(user, 'modifyDamage')) hook *= fn(spec, ctx);
    for (const { spec, fn } of this.talentHandlers(target, 'modifyDamageTaken')) hook *= fn(spec, ctx);
    let attackMul = 1;
    for (const { spec, fn } of this.talentHandlers(user, 'modifyAttackStat')) attackMul *= fn(spec, ctx);
    let defenceMul = weatherDefenceMul(w, target.k.types, category);
    for (const { spec, fn } of this.talentHandlers(target, 'modifyDefenceStat')) defenceMul *= fn(spec, ctx);
    return {
      weather: weatherDamageMul(w, moveType),
      terrain: terrainDamageMul(t, moveType, this.isGrounded(user), this.isGrounded(target)),
      screens,
      hook,
      defenceMul,
      attackMul,
    };
  }

  /**
   * A move's effects after it resolves: per-target effects for each target it landed on
   * that is still able, then once-per-use effects (self effects, drain, recoil, field and
   * side effects) when it landed at all or targets no Kindrel. Kind order, then list order.
   */
  applyMoveEffects(
    user: KindrelState,
    move: MoveDef,
    effects: readonly EffectSpec[],
    landed: readonly LandedHit[],
    targetSide: SideId | null,
    hitsNoKindrel: boolean,
  ): void {
    const ordered = orderHandlers(
      effects.map((spec, seq) => ({
        order: this.registry.get(spec.kind).order,
        speed: 0,
        side: user.side,
        slot: 0,
        seq,
        value: spec,
      })),
    ).map((h) => h.value);
    const isOnce = (s: EffectSpec) => this.registry.get(s.kind).once === true || s.self === true;
    for (const hit of landed) {
      if (!isAble(hit.target)) continue;
      for (const spec of ordered) {
        if (isOnce(spec)) continue;
        this.registry
          .get(spec.kind)
          .apply?.({ host: this, user, target: hit.target, targetSide, move, damage: hit.damage }, spec);
      }
    }
    if (landed.length === 0 && !hitsNoKindrel) return;
    const total = landed.reduce((n, h) => n + h.damage, 0);
    for (const spec of ordered) {
      if (!isOnce(spec)) continue;
      if (!isAble(user) && spec.self === true) continue;
      this.registry
        .get(spec.kind)
        .apply?.({ host: this, user, target: null, targetSide, move, damage: total }, spec);
    }
  }

  // ---- EffectHost ---------------------------------------------------------------------

  inflictStatus(target: KindrelState, status: MajorStatusId, source: KindrelState | null): boolean {
    if (!isAble(target)) return false;
    const who = this.who(target);
    const fail = (reason: 'immune' | 'already' | 'terrain' | 'sleepLimit' | 'talent') => {
      this.emit({ kind: 'statusFail', who, status, reason });
      return false;
    };
    if (target.k.status !== null) return fail('already');
    if (statusImmuneByType(status, target.k.types)) return fail('immune');
    if (this.talentHandlers(target, 'blockStatus').some(({ spec, fn }) => fn(spec, status)))
      return fail('talent');
    if (terrainBlocksStatus(currentTerrain(this.state.field), status, this.isGrounded(target)))
      return fail('terrain');
    const byFoe = source !== null && source.side !== target.side;
    if (
      status === 'sleep' &&
      byFoe &&
      this.state.sides[target.side].roster.some((k) => isAble(k) && k.sleepByFoe)
    )
      return fail('sleepLimit');
    target.k.status = status;
    target.statusTurn = this.state.turn;
    target.venomTurns = 0;
    target.sleepByFoe = status === 'sleep' && byFoe;
    if (status === 'sleep') target.sleepTurns = this.rng.int(SLEEP_TURNS[0], SLEEP_TURNS[1]);
    this.emit({ kind: 'status', who, status });
    return true;
  }

  addVolatile(target: KindrelState, status: VolatileStatusId, source: KindrelState): boolean {
    if (!isAble(target)) return false;
    const who = this.who(target);
    // Flinch only works on a Kindrel that has not acted yet this turn.
    if (target.volatiles[status] || (status === 'flinch' && target.actedTurn === this.state.turn)) {
      this.emit({ kind: 'volatileFail', who, status });
      return false;
    }
    const range = volatileTurns(status);
    target.volatiles[status] = {
      turnsLeft: range ? this.rng.int(range[0], range[1]) : null,
      since: this.state.turn,
      by: source.k.uid,
    };
    this.emit({ kind: 'volatile', who, status });
    return true;
  }

  changeStage(target: KindrelState, stat: StageStat, by: number): void {
    if (!isAble(target)) return;
    const before = target.stages[stat];
    const after = Math.max(-STAGE_LIMIT, Math.min(STAGE_LIMIT, before + by));
    target.stages[stat] = after;
    this.emit({ kind: 'stages', who: this.who(target), stat, by: after - before, stage: after });
  }

  heal(target: KindrelState, amount: number): void {
    if (!isAble(target)) return;
    const gained = Math.min(amount, maxHp(target) - target.k.hp);
    if (gained <= 0) return;
    target.k.hp += gained;
    this.emit({ kind: 'heal', who: this.who(target), amount: gained, hp: target.k.hp });
  }

  recoil(user: KindrelState, amount: number): void {
    if (!isAble(user)) return;
    const lost = Math.min(amount, this.room(user));
    user.k.hp -= lost;
    this.emit({ kind: 'recoil', who: this.who(user), amount: lost, hp: user.k.hp });
    if (user.k.hp === 0) this.port.faint(user, null);
  }

  cure(target: KindrelState): void {
    const status = target.k.status;
    if (!isAble(target) || status === null) return;
    target.k.status = null;
    target.sleepTurns = 0;
    target.sleepByFoe = false;
    target.venomTurns = 0;
    this.emit({ kind: 'cure', who: this.who(target), status });
  }

  /** Turns a weather or terrain set by `by` lasts: the base plus its side's class bonus. */
  private fieldTurns(base: number, by: KindrelState | undefined): number {
    return by ? base + (this.features.fieldTurnsAdd?.(by.side) ?? 0) : base;
  }

  setWeather(weather: BattleWeather, by?: KindrelState): void {
    const turns = this.fieldTurns(WEATHER_OVERRIDE_TURNS, by);
    this.state.field.weatherOverride = { id: weather, turnsLeft: turns };
    this.emit({ kind: 'weather', weather, turns });
  }

  setTerrain(terrain: TerrainId, by?: KindrelState): void {
    const turns = this.fieldTurns(TERRAIN_OVERRIDE_TURNS, by);
    this.state.field.terrainOverride = { id: terrain, turnsLeft: turns };
    this.emit({ kind: 'terrain', terrain, turns });
  }

  clearVolatiles(target: KindrelState, ids: readonly VolatileStatusId[]): void {
    if (!isAble(target)) return;
    for (const id of ids) {
      if (!target.volatiles[id]) continue;
      delete target.volatiles[id];
      this.emit({ kind: 'volatileEnd', who: this.who(target), status: id });
    }
  }

  /**
   * After a foe's contact move hits `holder`: the attacker loses the fraction of its max HP
   * the holder's talents give (track T13b). No draw.
   */
  contactDamage(holder: KindrelState, attacker: KindrelState): void {
    if (!isAble(attacker) || attacker.side === holder.side) return;
    let total = 0;
    for (const { spec, fn } of this.talentHandlers(holder, 'contactDamage')) {
      const [n, d] = fn(spec);
      total += fractionOf(maxHp(attacker), n, d);
    }
    if (total > 0) this.residual(attacker, total, 'contact');
  }

  addSideCondition(side: SideId, id: SideConditionId): void {
    if (addCondition(this.state.field, side, id)) {
      const layers = this.state.field.sides[side][id]?.layers ?? 1;
      this.emit({ kind: 'sideCondition', side, condition: id, layers });
    } else this.emit({ kind: 'sideConditionFail', side, condition: id });
  }

  guardAlly(user: KindrelState): void {
    if (!isAble(user)) return;
    user.guardingAlly = true;
    this.emit({ kind: 'guardAlly', who: this.who(user) });
  }

  changeStamina(target: KindrelState, amount: number): void {
    if (!isAble(target)) return;
    const k = target.k;
    const next = Math.max(0, Math.min(k.staminaMax, k.stamina + amount));
    const delta = next - k.stamina;
    if (delta === 0) return;
    k.stamina = next;
    this.emit({ kind: 'staminaChange', who: this.who(target), amount: delta, stamina: next });
    if (next === 0 && !target.exhausted) {
      target.exhausted = true;
      this.emit({ kind: 'exhausted', who: this.who(target) });
    } else if (target.exhausted && recoversFromExhaustion(next)) {
      target.exhausted = false;
      this.emit({ kind: 'recovered', who: this.who(target) });
    }
  }

  revive(target: KindrelState, amount: number): void {
    if (isAble(target)) return;
    target.k.hp = Math.max(1, Math.min(maxHp(target), amount));
    target.k.status = null;
    target.sleepTurns = 0;
    target.sleepByFoe = false;
    this.emit({ kind: 'revive', who: this.who(target), hp: target.k.hp });
  }

  // ---- entering and leaving -----------------------------------------------------------

  /** Entry hazards on the Kindrel's side. */
  onEnter(ks: KindrelState): void {
    // The Warden's field perk (owner decision v0.68): no entry-hazard damage.
    if (hazardGuarded(ks)) return;
    const conds = this.state.field.sides[ks.side];
    if (conds.shards) {
      const eff = effectiveness(this.port.data.typeChart, 'rock', ks.k.types);
      this.residual(ks, shardsDamage(maxHp(ks), eff), 'shards');
    }
    if (conds.caltrops && isAble(ks) && this.isGrounded(ks))
      this.residual(ks, caltropsDamage(maxHp(ks), conds.caltrops.layers), 'caltrops');
  }

  /** Leaving the field (switching out or fainting) clears volatiles and releases binds. */
  onLeave(ks: KindrelState): void {
    ks.volatiles = {};
    ks.venomTurns = 0;
    ks.guardingAlly = false;
    for (const other of activeKindrels(this.state))
      if (other.volatiles.bound?.by === ks.k.uid) {
        delete other.volatiles.bound;
        this.emit({ kind: 'volatileEnd', who: this.who(other), status: 'bound' });
      }
  }

  private residual(ks: KindrelState, amount: number, cause: EffectDamageCause): void {
    if (amount <= 0 || !isAble(ks)) return;
    const lost = Math.min(amount, this.room(ks));
    ks.k.hp -= lost;
    this.emit({ kind: 'effectDamage', who: this.who(ks), amount: lost, hp: ks.k.hp, cause });
    if (ks.k.hp === 0) this.port.faint(ks, null);
  }

  private statusDamage(ks: KindrelState, status: MajorStatusId | 'bound', amount: number): void {
    if (!isAble(ks)) return;
    const lost = Math.min(amount, this.room(ks));
    ks.k.hp -= lost;
    this.emit({ kind: 'statusDamage', who: this.who(ks), status, amount: lost, hp: ks.k.hp });
    if (ks.k.hp === 0) this.port.faint(ks, null);
  }

  // ---- end of turn --------------------------------------------------------------------

  /**
   * The residual handlers of phase 5 steps 1–4: weather, terrain, status damage, side
   * condition timers. Ordered by `RESIDUAL_ORDER`, then effective Speed, then side, slot.
   */
  residualHandlers(): Handler<() => void>[] {
    const f = this.state.field;
    const hs: Handler<() => void>[] = [];
    const w = currentWeather(f);
    const t = currentTerrain(f);
    for (const ks of activeKindrels(this.state)) {
      const at = { speed: this.speedOf(ks), side: ks.side, slot: slotOf(this.state, ks), seq: 0 };
      if (takesSandChip(w, ks.k.types) && !hazardGuarded(ks))
        hs.push({
          ...at,
          order: RESIDUAL_ORDER.weather,
          value: () => this.residual(ks, fractionOf(maxHp(ks), 1, SANDSTORM_CHIP_DIVISOR), 'weather'),
        });
      if (terrainHeals(t, this.isGrounded(ks)))
        hs.push({
          ...at,
          order: RESIDUAL_ORDER.terrain,
          value: () => this.heal(ks, fractionOf(maxHp(ks), 1, OVERGROWTH_HEAL_DIVISOR)),
        });
      const heals = this.talentHandlers(ks, 'residualHeal');
      if (heals.length > 0)
        hs.push({
          ...at,
          order: RESIDUAL_ORDER.talentHeal,
          value: () => {
            let amount = 0;
            for (const { spec, fn } of heals) {
              const [n, d] = fn(spec);
              amount += fractionOf(maxHp(ks), n, d);
            }
            this.heal(ks, amount);
          },
        });
      hs.push({ ...at, order: RESIDUAL_ORDER.status, value: () => this.statusTick(ks) });
      if (ks.volatiles.bound)
        hs.push({
          ...at,
          order: RESIDUAL_ORDER.bound,
          value: () => {
            if (ks.volatiles.bound) this.statusDamage(ks, 'bound', fractionOf(maxHp(ks), 1, BOUND_DIVISOR));
          },
        });
    }
    for (const side of [0, 1] as const)
      hs.push({
        order: RESIDUAL_ORDER.sideTimers,
        speed: 0,
        side,
        slot: 0,
        seq: 0,
        value: () => this.sideTimers(side),
      });
    return orderHandlers(hs);
  }

  /** Runs the residual handlers. */
  residuals(): void {
    for (const h of this.residualHandlers()) h.value();
  }

  private statusTick(ks: KindrelState): void {
    const s = ks.k.status;
    if (!isAble(ks) || s === null) return;
    const div = STATUS_DAMAGE_DIVISOR[s];
    if (div !== undefined) this.statusDamage(ks, s, fractionOf(maxHp(ks), 1, div));
    else if (s === 'venom') {
      ks.venomTurns++;
      this.statusDamage(ks, s, fractionOf(maxHp(ks), ks.venomTurns, VENOM_DIVISOR));
    }
  }

  private sideTimers(side: SideId): void {
    const conds = this.state.field.sides[side];
    for (const id of Object.keys(conds).sort() as SideConditionId[]) {
      const c = conds[id];
      if (!c || c.turnsLeft === null) continue;
      c.turnsLeft--;
      if (c.turnsLeft <= 0) {
        delete conds[id];
        this.emit({ kind: 'sideConditionEnd', side, condition: id });
      }
    }
  }

  /**
   * Phase 5 step 6: weather and terrain overrides, volatile and sleep timers. Field timers
   * count the turn they were set; a Kindrel's timers start on the next turn.
   */
  durationTicks(): void {
    const f = this.state.field;
    if (f.weatherOverride && --f.weatherOverride.turnsLeft <= 0) {
      f.weatherOverride = null;
      this.emit({ kind: 'weather', weather: f.ambientWeather, turns: null });
    }
    if (f.terrainOverride && --f.terrainOverride.turnsLeft <= 0) {
      f.terrainOverride = null;
      this.emit({ kind: 'terrain', terrain: f.ambientTerrain, turns: null });
    }
    const turn = this.state.turn;
    for (const ks of activeKindrels(this.state)) {
      ks.guardingAlly = false;
      for (const id of Object.keys(ks.volatiles).sort() as VolatileStatusId[]) {
        const v = ks.volatiles[id];
        if (!v) continue;
        if (v.turnsLeft === null) {
          delete ks.volatiles[id];
          if (id !== 'flinch') this.emit({ kind: 'volatileEnd', who: this.who(ks), status: id });
          continue;
        }
        if (v.since === turn) continue;
        if (--v.turnsLeft <= 0) {
          delete ks.volatiles[id];
          this.emit({ kind: 'volatileEnd', who: this.who(ks), status: id });
        }
      }
      if (ks.k.status === 'sleep' && ks.statusTurn !== turn && --ks.sleepTurns <= 0) {
        ks.k.status = null;
        ks.sleepTurns = 0;
        ks.sleepByFoe = false;
        this.emit({ kind: 'wake', who: this.who(ks) });
      }
    }
  }
}

/** The Warden's field perk effect kind (registered in ../features/classKinds). */
export const HAZARD_GUARD_KIND = 'hazardGuard';

/** True when the Kindrel's side has the Warden's hazard guard (owner decision v0.68). */
function hazardGuarded(ks: KindrelState): boolean {
  return ks.classFx?.some((e) => e.kind === HAZARD_GUARD_KIND) ?? false;
}
