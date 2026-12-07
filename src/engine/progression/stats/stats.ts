/**
 * Raw stats and the level curve (creatures-progression draft §3.2; design document §9 v0.11).
 *
 * The effective level E(L) = K·L / (K + L) flattens the gain per level. A non-HP stat is
 * ⌊B·E/50⌋ + 5 and HP is ⌊B·E/50 + E⌋ + 10. Both are computed in integers
 * (B·E/50 = B·K·L / (50·(K + L))), so no floating-point rounding can drift between machines
 * and exact values such as HP 410 at level 200 never come out as 409.
 *
 * There is no per-individual variation (R04): two Kindrels of one form and level have the
 * same raw stats. Expertise, talents and battle stages apply on top, elsewhere.
 */
import { type BaseStats, STAT_KEYS, type StatKey } from '../../../contracts/form';
import { LEVEL_CAP } from '../../../contracts/kindrel';

/** The curve constant K in E(L) = K·L / (K + L); the one knob the pacing simulator tunes. */
export const EFFECTIVE_LEVEL_K = 400;
/** The level cap: the contract's (src/contracts/kindrel.ts); re-exported for existing callers. */
export { LEVEL_CAP } from '../../../contracts/kindrel';
/** Added to every non-HP stat. */
export const STAT_FLOOR = 5;
/** Added to HP. */
export const HP_FLOOR = 10;

/** Raw stats of one Kindrel at one level, before battle stages and Expertise. */
export type Stats = Readonly<Record<StatKey, number>>;

function assertLevel(level: number): void {
  if (!Number.isInteger(level) || level < 1 || level > LEVEL_CAP)
    throw new RangeError(`level must be an integer in 1..${LEVEL_CAP}, got ${level}`);
}

function assertBase(base: number): void {
  if (!Number.isInteger(base) || base < 0)
    throw new RangeError(`base stat must be a non-negative integer, got ${base}`);
}

/**
 * The effective level E(L) = K·L / (K + L), as a number: for damage terms and display.
 * Stats do not use this float; they use the exact integer forms below.
 */
export function effectiveLevel(level: number): number {
  assertLevel(level);
  return (EFFECTIVE_LEVEL_K * level) / (EFFECTIVE_LEVEL_K + level);
}

/** A non-HP stat: ⌊B·E(L)/50⌋ + 5. */
export function statAt(base: number, level: number): number {
  assertLevel(level);
  assertBase(base);
  const K = EFFECTIVE_LEVEL_K;
  return Math.floor((base * K * level) / (50 * (K + level))) + STAT_FLOOR;
}

/** HP: ⌊B·E(L)/50 + E(L)⌋ + 10. */
export function hpAt(base: number, level: number): number {
  assertLevel(level);
  assertBase(base);
  const K = EFFECTIVE_LEVEL_K;
  return Math.floor(((base + 50) * K * level) / (50 * (K + level))) + HP_FLOOR;
}

/** All six raw stats of a form's base stats at a level. */
export function statsAt(base: BaseStats, level: number): Stats {
  const out = {} as Record<StatKey, number>;
  for (const key of STAT_KEYS) out[key] = key === 'hp' ? hpAt(base[key], level) : statAt(base[key], level);
  return Object.freeze(out);
}

/** The sum of a form's six base stats (stamina is not a stat, C7). */
export function baseTotal(base: BaseStats): number {
  let total = 0;
  for (const key of STAT_KEYS) total += base[key];
  return total;
}
