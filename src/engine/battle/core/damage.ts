/**
 * The damage formula (combat draft §3.3 with REVIEW N1's level term):
 *
 *   levelFactor = E(L) / 3
 *   A = atk × stageMul(atkStage) × (1 + expertiseA)
 *   D = def × stageMul(defStage) × (1 + expertiseD)
 *   base = power × (A / D) × levelFactor / 50 + 2
 *   damage = ⌊base × spread × weather × terrain × crit × roll / 100 × STAB × typeEff
 *             × burnOrFrostbite × screens × hook⌋, at least 1 unless typeEff is 0.
 *
 * IEEE doubles throughout, one floor at the end, no transcendental functions, and the
 * multiplications always in this order, so results are identical in every runtime.
 */
import type { TypeId } from '../../../contracts/ids';
import type { MoveCategory } from '../../../contracts/move';
import { effectiveLevel } from '../../progression/stats';
import {
  CRIT_MUL,
  DAMAGE_BASE_ADD,
  DAMAGE_BASE_DIVISOR,
  LEVEL_FACTOR_DIVISOR,
  ROLL_MAX,
  ROLL_MIN,
  STAB_MUL,
  STAGE_LIMIT,
} from './constants';

/** The level term of the damage formula. */
export function levelFactor(level: number): number {
  return effectiveLevel(level) / LEVEL_FACTOR_DIVISOR;
}

/** Stat stage multiplier: (2+n)/2 for n ≥ 0, else 2/(2−n); stages clamp to ±6. */
export function stageMul(stage: number): number {
  const n = Math.max(-STAGE_LIMIT, Math.min(STAGE_LIMIT, stage));
  return n >= 0 ? (2 + n) / 2 : 2 / (2 - n);
}

/** Expertise fractions clamp to [0, 0.30] on input (§3.4). */
export const EXPERTISE_CAP = 0.3;

/**
 * The expertise a Kindrel has against a set of types: the value for a single type, the mean
 * for two (§3.4; §11). Clamped to [0, 0.30].
 */
export function expertiseAgainst(
  expertise: Partial<Record<TypeId, number>>,
  types: readonly TypeId[],
): number {
  if (types.length === 0) return 0;
  let sum = 0;
  for (const t of types) sum += Math.max(0, Math.min(EXPERTISE_CAP, expertise[t] ?? 0));
  return sum / types.length;
}

/** Everything one hit needs; the multipliers the core does not own yet default to 1. */
export interface DamageInput {
  power: number;
  category: Exclude<MoveCategory, 'status'>;
  attackerLevel: number;
  /** The attacker's raw atk (physical) or spa (special). */
  attack: number;
  /** The defender's raw def (physical) or spd (special). */
  defence: number;
  attackStage?: number;
  defenceStage?: number;
  expertiseA?: number;
  expertiseD?: number;
  stab: boolean;
  /** The type effectiveness product (0, ¼, ½, 1, 2, 4). */
  effectiveness: number;
  crit: boolean;
  /** Integer in [85, 100]. */
  roll: number;
  /** Burn (physical) or frostbite (special) on the attacker: ×0.5, else 1. */
  statusMul?: number;
  spread?: number;
  weather?: number;
  terrain?: number;
  screens?: number;
  /** Talent, item and Call modifiers, already multiplied together (T7). */
  hook?: number;
}

/** The unfloored base: power × (A/D) × levelFactor / 50 + 2. */
export function damageBase(i: DamageInput): number {
  let atkStage = i.attackStage ?? 0;
  let defStage = i.defenceStage ?? 0;
  // A critical hit ignores the attacker's drops and the defender's boosts.
  if (i.crit) {
    atkStage = Math.max(0, atkStage);
    defStage = Math.min(0, defStage);
  }
  const a = i.attack * stageMul(atkStage) * (1 + (i.expertiseA ?? 0));
  const d = i.defence * stageMul(defStage) * (1 + (i.expertiseD ?? 0));
  return (i.power * (a / d) * levelFactor(i.attackerLevel)) / DAMAGE_BASE_DIVISOR + DAMAGE_BASE_ADD;
}

/** One hit's damage. */
export function computeDamage(i: DamageInput): number {
  if (i.effectiveness === 0) return 0;
  const raw =
    ((damageBase(i) *
      (i.spread ?? 1) *
      (i.weather ?? 1) *
      (i.terrain ?? 1) *
      (i.crit ? CRIT_MUL : 1) *
      i.roll) /
      100) *
    (i.stab ? STAB_MUL : 1) *
    i.effectiveness *
    (i.statusMul ?? 1) *
    (i.screens ?? 1) *
    (i.hook ?? 1);
  return Math.max(1, Math.floor(raw));
}

/** The lowest and highest damage over the roll range. */
export function damageRange(i: Omit<DamageInput, 'roll'>): { min: number; max: number } {
  return {
    min: computeDamage({ ...i, roll: ROLL_MIN }),
    max: computeDamage({ ...i, roll: ROLL_MAX }),
  };
}
