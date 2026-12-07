/**
 * The shared level-up learn schedule and its coverage of the region bands
 * (creatures-progression draft §3.7; design document §10 v0.51; REVIEW.md N5).
 *
 * The band table itself, `bandFor`, `levelAt` and `rollLevel` are frozen in
 * `src/contracts/bands.ts`; this module builds on them. Every form's learnset is laid onto
 * `LEARN_LEVELS` (by the learnset generator, with hand overrides), so a schedule that puts
 * at least `MIN_LEARN_SLOTS_PER_BAND` slots in every band, the global championship band
 * (k = 8) included, guarantees that level-learned movesets reach every band.
 */
import { BAND_TABLE, type LevelBand } from '../../../contracts/bands';

/**
 * The 34 learn slots: the draft's 32 (gaps growing by about one per slot, 4 → 27) plus
 * 430 and 460 for the global championship band 380–460 (REVIEW.md N5).
 */
export const LEARN_LEVELS: readonly number[] = Object.freeze([
  1, 1, 1, 5, 9, 13, 18, 23, 29, 35, 42, 50, 58, 67, 77, 88, 100, 113, 127, 142, 158, 175, 193, 212, 232, 253,
  275, 298, 322, 347, 373, 400, 430, 460,
]);

/** The fewest level-up moves every form must learn inside every band (design document §10 v0.51). */
export const MIN_LEARN_SLOTS_PER_BAND = 2;

/** True when a level lies inside a band, both ends included. */
export function inBand(band: LevelBand, level: number): boolean {
  return level >= band.lo && level <= band.hi;
}

/** How many of `levels` fall inside `band` (repeated levels count once each). */
export function countInBand(band: LevelBand, levels: readonly number[]): number {
  let n = 0;
  for (const level of levels) if (inBand(band, level)) n++;
  return n;
}

/** Slots of `levels` in each band of the table, indexed by k (0..8). */
export function slotsPerBand(levels: readonly number[] = LEARN_LEVELS): number[] {
  return BAND_TABLE.map((band) => countInBand(band, levels));
}

/** The k of every band holding fewer than `min` of `levels`. */
export function underCoveredBands(
  levels: readonly number[],
  min: number = MIN_LEARN_SLOTS_PER_BAND,
): number[] {
  return slotsPerBand(levels).flatMap((n, k) => (n < min ? [k] : []));
}
