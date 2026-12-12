/**
 * What an agent can work out from its `SideView` alone (C13): fighters with known or
 * estimated stats, and the outcome distribution of one hit. Foe stats are not in the view;
 * `ViewPriors.stats` estimates them (by default every base stat 80, the catalog's median).
 * Foe talents and items are unknown and left out; own talents are left out too, so previews
 * are estimates, never the engine's exact numbers.
 */
import type {
  BattleData,
  OwnKindrelView,
  PublicKindrelView,
  SideId,
  SideView,
  SlotIndex,
  SlotRef,
  StageStat,
} from '../../../contracts/battle';
import type { StatKey } from '../../../contracts/form';
import type { FormId, MoveId, TypeId } from '../../../contracts/ids';
import type { EquippedMove, MoveDef } from '../../../contracts/move';
import { abilityMultiplier } from '../../progression/ability';
import { statsAt } from '../../progression/stats';
import {
  CRIT_CHANCE,
  EXHAUSTED_SPEED_MUL,
  PARALYSIS_SPEED_MUL,
  ROLL_MAX,
  ROLL_MIN,
  STAGE_LIMIT,
} from '../core/constants';
import { computeDamage, expertiseAgainst, stageMul } from '../core/damage';
import { DEFAULT_EFFECTS } from '../effects/kinds';
import type { EffectRegistry } from '../effects/registry';
import { SIDE_CONDITIONS, type SideConditionId, screenMul } from '../field/sideConditions';
import { isGrounded, terrainDamageMul } from '../field/terrain';
import { FOG_ACCURACY, WEATHER_FROM_FIELD, weatherDamageMul, weatherDefenceMul } from '../field/weather';
import { effectiveness } from '../types/effectiveness';

/** What an agent assumes about what it cannot see. */
export interface ViewPriors {
  /** Raw stats of a form at a level (default: every base stat 80). */
  stats?(formId: FormId, level: number, types: readonly TypeId[]): Readonly<Record<StatKey, number>>;
  /** Moves a form may know at a level, for sampling hidden moves (default: none). */
  moves?(formId: FormId, level: number): readonly MoveId[];
  registry?: EffectRegistry;
}

/** The assumed base stat for unseen forms. */
export const PRIOR_BASE_STAT = 80;

export function priorStats(
  priors: ViewPriors | undefined,
  formId: FormId,
  level: number,
  types: readonly TypeId[],
) {
  if (priors?.stats) return priors.stats(formId, level, types);
  const b = PRIOR_BASE_STAT;
  return statsAt({ hp: b, atk: b, def: b, spa: b, spd: b, spe: b }, level);
}

/** A Kindrel as an agent models it. */
export interface Fighter {
  ref: SlotRef;
  own: boolean;
  view: PublicKindrelView;
  level: number;
  types: readonly TypeId[];
  stats: Readonly<Record<StatKey, number>>;
  hp: number;
  maxHp: number;
  stamina: number;
  stages: Partial<Record<StageStat, number>>;
  /** Expertise against a set of types (own: exact; foe: the shown bonus). */
  expertiseVs(types: readonly TypeId[]): number;
  /** Equipped moves when known (own Kindrels); foes: revealed moves only. */
  moves: EquippedMove[];
}

function ownFighter(v: OwnKindrelView, ref: SlotRef): Fighter {
  const k = v.kindrel;
  return {
    ref,
    own: true,
    view: v,
    level: k.level,
    types: k.types,
    stats: k.stats,
    hp: k.hp,
    maxHp: k.stats.hp,
    stamina: k.stamina,
    stages: v.stages,
    expertiseVs: (types) => expertiseAgainst(k.expertise, types),
    moves: k.moves,
  };
}

function foeFighter(v: PublicKindrelView, ref: SlotRef, priors: ViewPriors | undefined): Fighter {
  const stats = priorStats(priors, v.formId, v.level, v.types);
  const hp = v.hpPct <= 0 ? 0 : Math.max(1, Math.round((v.hpPct * stats.hp) / 100));
  return {
    ref,
    own: false,
    view: v,
    level: v.level,
    types: v.types,
    stats,
    hp,
    maxHp: stats.hp,
    stamina: Math.round(v.staminaPct),
    stages: v.stages,
    expertiseVs: () => v.expertiseBonus,
    moves: v.revealedMoves.map((moveId) => ({ moveId })),
  };
}

/** The fighter in a slot, from the viewer's perspective, or null when the slot is empty. */
export function fighterAt(view: SideView, ref: SlotRef, priors?: ViewPriors): Fighter | null {
  if (ref.side === view.side) {
    const v = view.own.active[ref.slot];
    return v ? ownFighter(v, ref) : null;
  }
  const v = view.foe.active[ref.slot];
  return v ? foeFighter(v, ref, priors) : null;
}

/** Every able fighter on the field, side 0 first. */
export function fighters(view: SideView, priors?: ViewPriors): Fighter[] {
  const out: Fighter[] = [];
  for (const side of [0, 1] as const) {
    const n = side === view.side ? view.own.active.length : view.foe.active.length;
    for (let slot = 0; slot < n; slot++) {
      const f = fighterAt(view, { side, slot: slot as SlotIndex }, priors);
      if (f && f.hp > 0) out.push(f);
    }
  }
  return out;
}

/** Effective Speed as far as the view shows it (no talents, no field multipliers). */
export function viewSpeed(f: Fighter): number {
  let s = f.stats.spe * stageMul(f.stages.spe ?? 0);
  if (f.view.status === 'paralysis') s *= PARALYSIS_SPEED_MUL;
  if (f.view.exhausted || f.stamina <= 0) s *= EXHAUSTED_SPEED_MUL;
  return s;
}

/** A discrete damage distribution: damage → probability. */
export type Dist = Map<number, number>;

function add(d: Dist, v: number, p: number): void {
  if (p > 0) d.set(v, (d.get(v) ?? 0) + p);
}

export interface HitOptions {
  /** Power multiplier (combo components ×0.7). */
  powerMul?: number;
  /** Spread ×0.75. */
  spread?: number;
}

/** The chance this move hits, from accuracy, stages and fog. */
export function hitChance(
  view: SideView,
  user: Fighter,
  target: Fighter,
  move: MoveDef,
  em?: EquippedMove,
): number {
  if (move.accuracy === null) return 1;
  const w = WEATHER_FROM_FIELD[view.field.weather];
  if (w === 'storm' && move.type === 'electric') return 1;
  const n = Math.max(
    -STAGE_LIMIT,
    Math.min(STAGE_LIMIT, (user.stages.accuracy ?? 0) - (target.stages.evasion ?? 0)),
  );
  let p = ((move.accuracy + (em?.accuracyAdd ?? 0)) / 100) * (n >= 0 ? (3 + n) / 3 : 3 / (3 - n));
  if (w === 'fog') p *= FOG_ACCURACY[0] / FOG_ACCURACY[1];
  return Math.max(0, Math.min(1, p));
}

function critStage(move: MoveDef, registry: EffectRegistry): number {
  let s = 0;
  for (const spec of move.effects) {
    const fn = registry.has(spec.kind) ? registry.get(spec.kind).moveHooks?.critStage : undefined;
    if (fn) s += fn(spec);
  }
  return Math.min(CRIT_CHANCE.length - 1, s);
}

type DamageBase = Omit<Parameters<typeof computeDamage>[0], 'crit' | 'roll'>;

/** What one hit needs before the roll and the crit: null when it can do no damage. */
function hitBase(
  view: SideView,
  data: BattleData,
  user: Fighter,
  target: Fighter,
  move: MoveDef,
  em: EquippedMove | undefined,
  o: HitOptions,
  registry: EffectRegistry,
): { base: DamageBase; p: number; c: number } | null {
  if (move.category === 'status' || move.power <= 0) return null;
  const eff = effectiveness(data.typeChart, move.type, target.types, target.view.ability);
  const p = hitChance(view, user, target, move, em);
  if (eff === 0 || p === 0) return null;
  const physical = move.category === 'physical';
  const w = WEATHER_FROM_FIELD[view.field.weather];
  const conds = view.field.sideConditions[target.ref.side as SideId] ?? {};
  let screens = 1;
  for (const id of Object.keys(conds))
    if (SIDE_CONDITIONS[id as SideConditionId]?.screen === move.category) screens *= screenMul(view.format);
  const status = user.view.status;
  const [cn, cd] = CRIT_CHANCE[critStage(move, registry)] as readonly [number, number];
  const base: DamageBase = {
    power: move.power * (em?.powerMul ?? 1) * (o.powerMul ?? 1),
    category: move.category,
    attackerLevel: user.level,
    attack: physical ? user.stats.atk : user.stats.spa,
    defence:
      (physical ? target.stats.def : target.stats.spd) * weatherDefenceMul(w, target.types, move.category),
    attackStage: (physical ? user.stages.atk : user.stages.spa) ?? 0,
    defenceStage: (physical ? target.stages.def : target.stages.spd) ?? 0,
    expertiseA: user.expertiseVs(target.types),
    expertiseD: target.expertiseVs(user.types),
    stab: user.types.includes(move.type),
    effectiveness: eff,
    statusMul: (physical && status === 'burn') || (!physical && status === 'frostbite') ? 0.5 : 1,
    spread: o.spread ?? 1,
    weather: weatherDamageMul(w, move.type),
    terrain: terrainDamageMul(
      view.field.terrain,
      move.type,
      isGrounded(user.types, user.view.ability === 'Levitate'),
      isGrounded(target.types, target.view.ability === 'Levitate'),
    ),
    screens,
    hook:
      abilityMultiplier(user, target, move.type, physical, eff) *
      (target.view.ability === 'Glacial Vault' &&
      !target.view.abilityUsed &&
      target.hp === target.maxHp &&
      eff > 1
        ? 0.75
        : 1),
  };
  return { base, p, c: cn / cd };
}

/**
 * One hit's damage distribution (a miss is 0). Rolls are uniform, crits use the move's crit
 * stage; no randomness is drawn.
 */
export function hitDist(
  view: SideView,
  data: BattleData,
  user: Fighter,
  target: Fighter,
  move: MoveDef,
  em: EquippedMove | undefined,
  o: HitOptions = {},
  registry: EffectRegistry = DEFAULT_EFFECTS,
): Dist {
  const d: Dist = new Map();
  const h = hitBase(view, data, user, target, move, em, o, registry);
  if (!h) {
    d.set(0, 1);
    return d;
  }
  const { base, p, c } = h;
  const rolls = ROLL_MAX - ROLL_MIN + 1;
  add(d, 0, 1 - p);
  for (const crit of [false, true]) {
    const pc = crit ? c : 1 - c;
    if (pc === 0) continue;
    for (let roll = ROLL_MIN; roll <= ROLL_MAX; roll++)
      add(d, computeDamage({ ...base, crit, roll }), (p * pc) / rolls);
  }
  return d;
}

/**
 * A fast estimate of one hit's expected damage: the middle roll, weighted by hit and crit
 * chance. Within a point or so of `expected(hitDist(...))`; for agents that only rank moves.
 */
export function hitMean(
  view: SideView,
  data: BattleData,
  user: Fighter,
  target: Fighter,
  move: MoveDef,
  em: EquippedMove | undefined,
  o: HitOptions = {},
  registry: EffectRegistry = DEFAULT_EFFECTS,
): number {
  const h = hitBase(view, data, user, target, move, em, o, registry);
  if (!h) return 0;
  const roll = Math.round((ROLL_MIN + ROLL_MAX) / 2);
  const plain = computeDamage({ ...h.base, crit: false, roll });
  const crit = h.c > 0 ? computeDamage({ ...h.base, crit: true, roll }) : 0;
  return h.p * ((1 - h.c) * plain + h.c * crit);
}

/** Sum of two independent distributions, capped at `cap` (values above count as `cap`). */
export function convolve(a: Dist, b: Dist, cap: number): Dist {
  const out: Dist = new Map();
  for (const [x, px] of a) for (const [y, py] of b) add(out, Math.min(cap, x + y), px * py);
  return out;
}

/** With probability `q` the hits happen; otherwise nothing. */
export function maybe(d: Dist, q: number): Dist {
  if (q >= 1) return d;
  const out: Dist = new Map();
  add(out, 0, 1 - q);
  for (const [v, p] of d) add(out, v, p * q);
  return out;
}

export function expected(d: Dist): number {
  let e = 0;
  for (const [v, p] of d) e += v * p;
  return e;
}

export function atLeast(d: Dist, v: number): number {
  let s = 0;
  for (const [x, p] of d) if (x >= v) s += p;
  return s;
}
