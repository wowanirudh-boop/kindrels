/**
 * Type expertise accrual and the matchup bonus (design document §11 v0.14, v0.19, v0.51;
 * creatures-progression draft §3.6; REVIEW.md C8, N8).
 *
 * Points run from 0 to 100 per opposing type and convert to a stat fraction only through
 * the contract's `expertiseFraction` (100 points = +30%). One pair (A damaged B and B
 * damaged A, once per battle per opposing individual) adds, for each of B's types:
 *
 *   Δp = 4 × g(r) × (1 − 0.6·p/100) × (A fainted and lost ? 0.5 : 1) × (first meeting ? 2 : 1)
 *
 * with r = B's level / A's level and g(r) = 0 below 0.5, (r − 0.5)/0.5 up to 1, and
 * min(2, 1 + 2(r − 1)) above 1. Points are clamped to 100 and rounded to hundredths, so n
 * equal-level pairs give p ≈ 166.7(1 − 0.976ⁿ): 4 after one, 64.1 after 20, the cap at 38.
 */
import type { DamagePair } from '../../../contracts/battle';
import { EXPERTISE_MAX_POINTS, type ExpertisePoints, expertiseFraction } from '../../../contracts/expertise';
import type { TypeId } from '../../../contracts/ids';

/** Points from one equal-level pair at 0 points. */
export const EXPERTISE_GAIN_BASE = 4;
/** The taper: at p points a gain is multiplied by (1 − TAPER·p/100). */
export const EXPERTISE_TAPER = 0.6;
/** A Kindrel that fainted on the losing side earns this share of the gain. */
export const EXPERTISE_FAINTED_LOSS_FACTOR = 0.5;
/** The first time a Kindrel meets a form, the gain is multiplied by this. */
export const EXPERTISE_FIRST_MEETING_FACTOR = 2;
/** Below this level ratio a pair teaches nothing. */
export const EXPERTISE_MIN_RATIO = 0.5;
/** The ratio factor g(r) is capped here (reached at r = 1.5). */
export const EXPERTISE_MAX_RATIO_FACTOR = 2;
/**
 * Stored points are rounded to this many steps per point (hundredths). Rounding to tenths,
 * as the draft suggested, drifts to 64.0 after 20 pairs instead of N8's 64.1.
 */
export const EXPERTISE_STEPS_PER_POINT = 100;

/** g(r): the level-ratio factor of a gain. */
export function expertiseRatioFactor(ratio: number): number {
  if (!(ratio >= 0)) throw new RangeError(`level ratio must be a non-negative number, got ${ratio}`);
  if (ratio < EXPERTISE_MIN_RATIO) return 0;
  if (ratio <= 1) return (ratio - EXPERTISE_MIN_RATIO) / (1 - EXPERTISE_MIN_RATIO);
  return Math.min(EXPERTISE_MAX_RATIO_FACTOR, 1 + 2 * (ratio - 1));
}

/** Rounds points to the stored precision and clamps them to 0..100. */
export function roundExpertise(points: number): number {
  const p = Math.min(EXPERTISE_MAX_POINTS, Math.max(0, points));
  return Math.round(p * EXPERTISE_STEPS_PER_POINT) / EXPERTISE_STEPS_PER_POINT;
}

/** The circumstances of one pair, from the gaining Kindrel's side. */
export interface PairCircumstances {
  /** The foe's level divided by the Kindrel's own level. */
  ratio: number;
  /** The Kindrel fainted and its side lost. */
  faintedAndLost: boolean;
  /** The Kindrel had never met the foe's form before. */
  firstMeeting: boolean;
}

/** The points against one type after one pair, from `points` before it. */
export function expertiseAfterPair(points: number, c: PairCircumstances): number {
  const p = Math.min(EXPERTISE_MAX_POINTS, Math.max(0, points));
  const gain =
    EXPERTISE_GAIN_BASE *
    expertiseRatioFactor(c.ratio) *
    (1 - (EXPERTISE_TAPER * p) / EXPERTISE_MAX_POINTS) *
    (c.faintedAndLost ? EXPERTISE_FAINTED_LOSS_FACTOR : 1) *
    (c.firstMeeting ? EXPERTISE_FIRST_MEETING_FACTOR : 1);
  return roundExpertise(p + gain);
}

/** True when a pair counts: both sides damaged each other. */
export function pairCounts(pair: Pick<DamagePair, 'dealt' | 'taken'>): boolean {
  return pair.dealt > 0 && pair.taken > 0;
}

/** The distinct types of a foe, in order. */
function distinct(types: readonly TypeId[]): TypeId[] {
  return [...new Set(types)];
}

/**
 * Applies one pair to an expertise record: every distinct type of the foe gains. Returns a
 * new record; the input is not changed. A pair that does not count returns a copy.
 */
export function accrueExpertise(
  expertise: ExpertisePoints,
  pair: Pick<DamagePair, 'dealt' | 'taken' | 'foeTypes'>,
  c: PairCircumstances,
): ExpertisePoints {
  const out: ExpertisePoints = { ...expertise };
  if (!pairCounts(pair)) return out;
  for (const t of distinct(pair.foeTypes)) {
    const next = expertiseAfterPair(out[t] ?? 0, c);
    if (next !== (out[t] ?? 0) || t in out) out[t] = next;
  }
  return out;
}

/**
 * The matchup bonus against a foe, as a fraction in [0, 0.3]: the mean of the fractions of
 * the foe's distinct types (v0.15 without the species part, v0.51).
 */
export function expertiseBonus(expertise: ExpertisePoints, foeTypes: readonly TypeId[]): number {
  const types = distinct(foeTypes);
  if (types.length === 0) return 0;
  let sum = 0;
  for (const t of types) sum += expertiseFraction(expertise[t] ?? 0);
  return sum / types.length;
}

/** Every stored type's points as a fraction, for the battle copy. Zero points are left out. */
export function expertiseFractions(expertise: ExpertisePoints): Partial<Record<TypeId, number>> {
  const out: Partial<Record<TypeId, number>> = {};
  for (const [t, p] of Object.entries(expertise) as [TypeId, number][]) {
    const f = expertiseFraction(p);
    if (f > 0) out[t] = f;
  }
  return out;
}

/**
 * Seeds an NPC's expertise (contract `SeedNpcExpertise`): each given type is raised to at
 * least `points`, capped at 100; other types and higher values are kept.
 */
export function seedExpertisePoints(
  expertise: ExpertisePoints,
  types: readonly TypeId[],
  points: number,
): ExpertisePoints {
  const out: ExpertisePoints = { ...expertise };
  const p = roundExpertise(points);
  for (const t of distinct(types)) out[t] = Math.max(out[t] ?? 0, p);
  return out;
}
