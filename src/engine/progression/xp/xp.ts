/**
 * The XP curve and XP rewards (creatures-progression draft §3.3; design document §9 v0.12,
 * v0.51; REVIEW.md N6).
 *
 * need(L) = 3·baseXP(L)·max(1, L/400), with baseXP(L) = 20 + 2L, the reward for one average
 * equal-level win: below level 400 a level takes three such wins, above it the climb slows
 * linearly. Above 400 the product is not an integer; it is rounded half up once per level,
 * so every value is an integer and the same on every machine.
 *
 * The reward to one recipient is round(baseXP(L_k) × yield × trainer × M(r) × share), with
 * r = L_foe / L_k and M(r) = min(2.5, r^2.4). The reward is scaled to the recipient's own
 * level, so M alone expresses "relative". All factors are taken as exact integer ratios
 * except M, which is quantised once to millionths.
 */
import { LEVEL_CAP } from '../stats/stats';

/** Wins of an average equal-level foe per level below `XP_SLOWDOWN_LEVEL`. */
export const WINS_PER_LEVEL = 3;
/** Above this level each level costs proportionally more (L / 400). */
export const XP_SLOWDOWN_LEVEL = 400;
/** The relative-level exponent in M(r) = min(cap, r^2.4) (the §9 example). */
export const RELATIVE_XP_EXPONENT = 2.4;
/** The cap on M(r). */
export const RELATIVE_XP_CAP = 2.5;
/** XP factor for a foe owned by a trainer. */
export const TRAINER_XP_FACTOR = 1.5;
/** Share of XP for an active participant. */
export const ACTIVE_XP_SHARE = 1;
/** Share of XP for a party member that did not take part (v0.12). Stored Kindrels get none. */
export const BENCH_XP_SHARE = 0.3;

/** Integer level check for the XP functions. */
function assertLevel(level: number, max = LEVEL_CAP): void {
  if (!Number.isInteger(level) || level < 1 || level > max)
    throw new RangeError(`level must be an integer in 1..${max}, got ${level}`);
}

/** The reward for one average equal-level wild win at level L: 20 + 2L. */
export function baseXp(level: number): number {
  assertLevel(level);
  return 20 + 2 * level;
}

/**
 * XP needed to go from level L to L + 1 (1 ≤ L < 1000): 3·(20 + 2L)·max(1, L/400),
 * rounded half up above level 400.
 */
export function xpToNext(level: number): number {
  assertLevel(level, LEVEL_CAP - 1);
  const flat = WINS_PER_LEVEL * baseXp(level);
  if (level <= XP_SLOWDOWN_LEVEL) return flat;
  return Math.floor((flat * level + XP_SLOWDOWN_LEVEL / 2) / XP_SLOWDOWN_LEVEL);
}

let totals: number[] | undefined;

/** Total XP from level 1 to reach level L (0 at level 1). */
export function totalXpTo(level: number): number {
  assertLevel(level);
  if (!totals) {
    totals = [0, 0];
    for (let l = 1; l < LEVEL_CAP; l++) totals.push((totals[l] as number) + xpToNext(l));
  }
  return totals[level] as number;
}

/** A Kindrel's place on the curve: its level and XP into that level (Kindrel.xpInLevel). */
export interface XpPosition {
  level: number;
  xpInLevel: number;
}

/**
 * Adds XP to a position and carries level-ups. At the cap, extra XP is dropped and
 * `xpInLevel` stays 0.
 */
export function addXp(from: XpPosition, gain: number): XpPosition & { levelsGained: number } {
  assertLevel(from.level);
  if (!Number.isInteger(gain) || gain < 0)
    throw new RangeError(`XP gain must be a non-negative integer, got ${gain}`);
  if (!Number.isInteger(from.xpInLevel) || from.xpInLevel < 0)
    throw new RangeError(`xpInLevel must be a non-negative integer, got ${from.xpInLevel}`);
  let level = from.level;
  let xp = from.xpInLevel + gain;
  while (level < LEVEL_CAP && xp >= xpToNext(level)) {
    xp -= xpToNext(level);
    level++;
  }
  if (level === LEVEL_CAP) xp = 0;
  return { level, xpInLevel: xp, levelsGained: level - from.level };
}

const MICRO = 1_000_000;

/** M(r) = min(2.5, r^2.4) for r = foeLevel / recipientLevel, in millionths. */
export function relativeXpMicro(recipientLevel: number, foeLevel: number): number {
  assertLevel(recipientLevel);
  assertLevel(foeLevel);
  const m = Math.min(RELATIVE_XP_CAP, (foeLevel / recipientLevel) ** RELATIVE_XP_EXPONENT);
  return Math.round(m * MICRO);
}

/** M(r) as a number, for display and pacing tools. */
export function relativeXp(recipientLevel: number, foeLevel: number): number {
  return relativeXpMicro(recipientLevel, foeLevel) / MICRO;
}

/** One XP reward to one recipient. */
export interface XpRewardInput {
  recipientLevel: number;
  foeLevel: number;
  /** The foe form's `xpYield` (0.8, 1.0, 1.25 or 1.5). */
  foeYield: number;
  /** True for a foe owned by a trainer. */
  trainerOwned: boolean;
  /** `ACTIVE_XP_SHARE`, `BENCH_XP_SHARE`, or 0 for storage. */
  share: number;
}

/** A factor given to three decimals, as an integer number of thousandths. */
function milli(x: number, what: string): bigint {
  const m = Math.round(x * 1000);
  if (!Number.isFinite(x) || x < 0 || Math.abs(m - x * 1000) > 1e-6)
    throw new RangeError(`${what} must be a non-negative factor with at most three decimals, got ${x}`);
  return BigInt(m);
}

/** round(baseXP(L_k) × yield × trainer × M(r) × share), halves up, in exact integer arithmetic. */
export function xpReward(input: XpRewardInput): number {
  const base = BigInt(baseXp(input.recipientLevel));
  const m = BigInt(relativeXpMicro(input.recipientLevel, input.foeLevel));
  const num =
    base *
    milli(input.foeYield, 'foeYield') *
    milli(input.trainerOwned ? TRAINER_XP_FACTOR : 1, 'trainer factor') *
    milli(input.share, 'share') *
    m;
  const den = 1000n * 1000n * 1000n * BigInt(MICRO);
  return Number((num + den / 2n) / den);
}
