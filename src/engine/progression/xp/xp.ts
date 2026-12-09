/**
 * The XP curve and XP rewards (creatures-progression draft §3.3; design document §9 v0.12,
 * v0.51; REVIEW.md N6).
 *
 * need(L) = 3·baseXP(L)·max(1, L/400), with baseXP(L) = 20 + 2L, the reward for one average
 * equal-level win: below level 400 a level takes three such wins, above it the climb slows
 * linearly. Above 400 the product is not an integer; it is rounded half up once per level,
 * so every value is an integer and the same on every machine.
 *
 * The reward to one recipient is round(baseXP(L_k) × yield × trainer × M × share), with
 * r = L_foe / L_k and M = min(2.5, r^2.4) × G(d). The reward is scaled to the recipient's own
 * level, so M alone expresses "relative". All factors are taken as exact integer ratios
 * except M, which is quantised once to millionths.
 *
 * G(d) is the over-levelling stall (owner decision v0.70, "1+2"; design document §9): with
 * d = L_k − L_foe and the level step s(L_k) = max(2, round(L_k / 20)), a foe up to one step
 * below the recipient gives the plain r^2.4 reward; past that every further step quarters it,
 * G = 4^−(d − s)/s. The step grows with level, so the stall bites at the same relative gap in
 * every band. A foe at or above the recipient's level is unaffected (G = 1), so XP still grows
 * against stronger foes, and the bench share keeps working on each member's own level.
 *
 * Under it all is a floor (owner decision v0.70, "50%"):
 * M is never below 50% of the equal-level reward,
 * so grinding weaker foes stays a viable path at about half the at-level rate.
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
/** XP factor for a foe owned by a trainer (v0.70 integrator tuning: 1.5 → 1.25). */
export const TRAINER_XP_FACTOR = 1.25;
/** The level step: at least this many levels... */
export const OVERLEVEL_STEP_MIN = 2;
/** ...or 1/20 of the recipient's level (5%), rounded half up, whichever is larger. */
export const OVERLEVEL_STEP_DIVISOR = 20;
/**
 * Share of XP for an active participant (v0.70 integrator tuning: 1 → 0.6, so a focused ace does
 * not run away from the band under the 50% floor)...
 */
export const ACTIVE_XP_SHARE = 0.6;
/**
 * ...except in the first region's first leg (k = 0, up to the first crest; the span of the
 * first-leg ease), where an under-levelled first-time player keeps the full share.
 */
export const FIRST_LEG_ACTIVE_XP_SHARE = 1;

/** The active participant's share: full in the first region's first leg, else `ACTIVE_XP_SHARE`. */
export function activeXpShare(firstLeg: boolean): number {
  return firstLeg ? FIRST_LEG_ACTIVE_XP_SHARE : ACTIVE_XP_SHARE;
}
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

/**
 * The level step at a recipient level: max(2, round(L / 20)), halves up: the grace of the
 * over-levelling stall, the distance over which it quarters the reward, and the hall grade's unit.
 */
export function levelStep(level: number): number {
  assertLevel(level);
  return Math.max(
    OVERLEVEL_STEP_MIN,
    Math.floor((level + OVERLEVEL_STEP_DIVISOR / 2) / OVERLEVEL_STEP_DIVISOR),
  );
}

/**
 * The floor under M (owner decision v0.70, "50%"): however weak the foe, a win is worth at least
 * half the equal-level reward, so grinding stays a viable, slower path.
 */
export const OVERLEVEL_XP_FLOOR = 0.5;
const OVERLEVEL_XP_FLOOR_MICRO = Math.round(OVERLEVEL_XP_FLOOR * 1_000_000);

/** Each level step past the first divides the reward by this (G = 4^−(d − s)/s). */
export const OVERLEVEL_STALL_BASE = 4;

/** G(d): 1 within one level step below the recipient, then quartered for every further step. */
export function overLevelFactor(recipientLevel: number, foeLevel: number): number {
  assertLevel(recipientLevel);
  assertLevel(foeLevel);
  const step = levelStep(recipientLevel);
  const d = recipientLevel - foeLevel;
  return d <= step ? 1 : OVERLEVEL_STALL_BASE ** (-(d - step) / step);
}

/** M = max(floor, min(2.5, r^2.4) × G(d)) for r = foeLevel / recipientLevel, in millionths. */
export function relativeXpMicro(recipientLevel: number, foeLevel: number): number {
  assertLevel(recipientLevel);
  assertLevel(foeLevel);
  const m = Math.min(RELATIVE_XP_CAP, (foeLevel / recipientLevel) ** RELATIVE_XP_EXPONENT);
  return Math.max(
    OVERLEVEL_XP_FLOOR_MICRO,
    Math.round(m * overLevelFactor(recipientLevel, foeLevel) * MICRO),
  );
}

/** M as a number, for display and pacing tools. */
export function relativeXp(recipientLevel: number, foeLevel: number): number {
  return relativeXpMicro(recipientLevel, foeLevel) / MICRO;
}

/**
 * A hall master's battle pays XP as if the master fielded at most this many Kindrels (track
 * NO-GRIND, after owner decision v0.72 grew masters to 3, 3, 6, 6, 8, 8 in each region): the
 * battle's total is scaled by N / defeated when more fell, so a larger team is a harder test,
 * not a bigger XP payout. Six is the largest leader team before v0.71, so only the eight-member
 * masters pay less (×0.75).
 */
export const HALL_MASTER_XP_MEMBERS = 6;

/** A hall-master battle's XP for one recipient: `total` scaled to `HALL_MASTER_XP_MEMBERS` foes. */
export function hallMasterXp(total: number, defeated: number, members = HALL_MASTER_XP_MEMBERS): number {
  if (!Number.isInteger(total) || total < 0)
    throw new RangeError(`XP total must be a non-negative integer, got ${total}`);
  if (defeated <= members) return total;
  return Math.floor((2 * total * members + defeated) / (2 * defeated));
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

/** round(baseXP(L_k) × yield × trainer × M × share), halves up, in exact integer arithmetic. */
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
