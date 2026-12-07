/**
 * Region level bands (design document §10; REVIEW.md C16 and N4). FROZEN: the table and
 * the arithmetic are pinned by tests/contracts/bands.test.ts.
 *
 * k is the number of completed regional expeditions when a region is first entered
 * (0–7); k = 8 is the global championship. A region stores both k and its band at first
 * entry, so retuning this table never moves a region already entered.
 *
 * Positions inside a band are integers in per mille (0 = band minimum, 1000 = maximum),
 * so no floating-point rounding can drift between machines.
 */
import type { RegionId } from './ids';
import type { Rng } from './rng';

export interface LevelBand {
  readonly lo: number;
  readonly hi: number;
}

/** A position inside a band, an integer from 0 to 1000. */
export type PerMille = number;

/** A placement range inside a band, e.g. a route's [40, 120]. */
export type RelLevel = readonly [PerMille, PerMille];

/** Design document §10, plus the global championship at k = 8. */
export const BAND_TABLE: readonly LevelBand[] = Object.freeze(
  [
    { lo: 1, hi: 40 },
    { lo: 30, hi: 75 },
    { lo: 65, hi: 115 },
    { lo: 100, hi: 160 },
    { lo: 145, hi: 210 },
    { lo: 195, hi: 265 },
    { lo: 250, hi: 325 },
    { lo: 310, hi: 390 },
    { lo: 380, hi: 460 },
  ].map((b) => Object.freeze(b)),
);

/** The largest k: every region completed, the global championship. */
export const MAX_COMPLETED_REGIONS = 8;

function assertPerMille(p: number, what: string): void {
  if (!Number.isInteger(p) || p < 0 || p > 1000)
    throw new RangeError(`${what} must be an integer per mille in 0..1000, got ${p}`);
}

/** The band for k completed regions. */
export function bandFor(k: number): LevelBand {
  const band = Number.isInteger(k) ? BAND_TABLE[k] : undefined;
  if (!band) throw new RangeError(`completed region count must be an integer in 0..8, got ${k}`);
  return band;
}

/** The level at a per-mille position in a band: lo + round(pMille × (hi − lo) / 1000), halves up. */
export function levelAt(band: LevelBand, pMille: PerMille): number {
  assertPerMille(pMille, 'pMille');
  return band.lo + Math.floor((pMille * (band.hi - band.lo) + 500) / 1000);
}

/** A level drawn uniformly by position from [p0, p1] (one draw from `rng`). */
export function rollLevel(band: LevelBand, rel: RelLevel, rng: Rng): number {
  const [p0, p1] = rel;
  assertPerMille(p0, 'p0');
  assertPerMille(p1, 'p1');
  if (p0 > p1) throw new RangeError(`relLevel [${p0}, ${p1}] is reversed`);
  return levelAt(band, rng.int(p0, p1));
}

/** A region's expedition status; at most one region is `active` at a time. */
export const REGION_STATUSES = ['locked', 'available', 'active', 'complete'] as const;
export type RegionStatus = (typeof REGION_STATUSES)[number];

/** What `completedRegionCount` reads; the world save slice (`WorldState`) satisfies it. */
export interface RegionCompletionView {
  readonly regions: Readonly<Partial<Record<RegionId, { readonly status: RegionStatus }>>>;
}

/**
 * The one count of completed regional expeditions (k), replacing the drafts'
 * expedition count, completed regions and completed-at-entry variants.
 */
export function completedRegionCount(world: RegionCompletionView): number {
  let k = 0;
  for (const r of Object.values(world.regions)) if (r?.status === 'complete') k++;
  return k;
}
