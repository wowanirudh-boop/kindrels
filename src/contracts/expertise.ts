/**
 * Type expertise scale (design document §11 v0.51; REVIEW.md C8 and N8). FROZEN: pinned by
 * tests/contracts/expertise.test.ts.
 *
 * Expertise is stored as points from 0 to 100 per opposing type, on player and NPC
 * Kindrels alike. It is converted to a stat fraction only through `expertiseFraction`:
 * 100 points = +30%. The battle copy carries fractions; the UI shows per cent.
 */
import type { TypeId } from './ids';

export const EXPERTISE_MAX_POINTS = 100;
/** The cap as a fraction: +30% on the eligible stats. */
export const EXPERTISE_MAX_FRACTION = 0.3;

/** Points per opposing type; a missing type means 0. */
export type ExpertisePoints = Partial<Record<TypeId, number>>;

/** Points (clamped to 0..100) to a stat fraction in [0, 0.3]: points × 3 / 1000. */
export function expertiseFraction(points: number): number {
  if (Number.isNaN(points)) throw new RangeError('expertise points must be a number');
  const p = Math.min(EXPERTISE_MAX_POINTS, Math.max(0, points));
  return (p * 3) / 1000;
}
