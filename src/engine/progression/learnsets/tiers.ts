/**
 * Move learn tier by level (creatures-progression draft §3.7): tier I from level 1, II from
 * 15, III from 45, IV from 100, V from 180, VI from 280. A learnset slot at a level holds a
 * move of that level's tier or the tier below; every form learns a tier IV or higher move by
 * level 180.
 */
import type { LearnTier } from '../../../contracts/move';

/** The first level of learn tiers I..VI. */
export const LEARN_TIER_FROM_LEVEL: readonly number[] = Object.freeze([1, 15, 45, 100, 180, 280]);

/** How far below the level's tier a slot's move may be. */
export const LEARN_TIER_SLACK = 1;

/** The invariant "≥ 1 move of tier IV or higher by level 180". */
export const HIGH_TIER: LearnTier = 4;
export const HIGH_TIER_BY_LEVEL = 180;

/** The learn tier a level reaches. */
export function learnTierAt(level: number): LearnTier {
  let tier = 0;
  for (const from of LEARN_TIER_FROM_LEVEL) if (level >= from) tier++;
  return Math.max(1, tier) as LearnTier;
}

/** The learn tiers a slot at this level may hold, lowest first. */
export function tierWindow(level: number): { lo: number; hi: number } {
  const hi = learnTierAt(level);
  return { lo: Math.max(1, hi - LEARN_TIER_SLACK), hi };
}

export function inTierWindow(level: number, tier: number): boolean {
  const w = tierWindow(level);
  return tier >= w.lo && tier <= w.hi;
}
