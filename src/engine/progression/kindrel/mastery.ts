/**
 * Move mastery points and ranks (creatures-progression draft §3.7; design document §14
 * v0.32). Ranks are derived from points and never stored.
 */

/** Cumulative points for ranks 1–5: about 80 equal-level uses reach rank 5. */
export const MASTERY_RANK_POINTS = Object.freeze([8, 20, 36, 56, 80] as const);
export type MasteryRank = 0 | 1 | 2 | 3 | 4 | 5;
/** From this level ratio a use earns min(1.5, r); below it, r⁴ (negligible). */
export const MASTERY_FULL_RATIO = 0.75;
export const MASTERY_MAX_PER_USE = 1.5;
/** Mastery points are kept to hundredths. */
export const MASTERY_STEPS_PER_POINT = 100;
/** Assumed: each combo use earns one point (the draft gives no combo rate). */
export const COMBO_MASTERY_PER_USE = 1;

export function masteryRank(points: number): MasteryRank {
  let rank = 0;
  for (const need of MASTERY_RANK_POINTS) if (points >= need) rank++;
  return rank as MasteryRank;
}

/** Points for one meaningful use against a target at `ratio` = target level / own level. */
export function masteryPerUse(ratio: number): number {
  if (!(ratio >= 0)) throw new RangeError(`level ratio must be a non-negative number, got ${ratio}`);
  return ratio >= MASTERY_FULL_RATIO ? Math.min(MASTERY_MAX_PER_USE, ratio) : ratio ** 4;
}

export function roundMastery(points: number): number {
  return Math.round(points * MASTERY_STEPS_PER_POINT) / MASTERY_STEPS_PER_POINT;
}
