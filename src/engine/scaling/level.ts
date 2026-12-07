/**
 * NPC levels inside the region band (trainers-competition draft §3.1). The band and `levelAt`
 * are the contract's; this module adds the team spread and the difficulty factor, which is
 * applied only when a team is built and never stored (draft D3, D4).
 */
import { type LevelBand, levelAt, type PerMille } from '../../contracts/bands';
import type { Difficulty } from '../../contracts/trainer';

/** Team spread: member i sits 0.03·i below the ace's position (per mille). */
export const TEAM_SPREAD_PER_MILLE = 30;

/**
 * NPC level factor per difficulty, in per mille, applied at team build. The draft's Casual
 * ×0.95 was removed (REVIEW.md N6, minor resolution m6, logged in DECISIONS.md), so every
 * factor is 1000; the hook stays so the value is one edit away. Hard and Master never raise
 * levels (§20).
 */
export const DIFFICULTY_LEVEL_FACTOR: Readonly<Record<Difficulty, number>> = Object.freeze({
  casual: 1000,
  normal: 1000,
  hard: 1000,
  master: 1000,
});

/** The draft's Casual factor, kept for reference and for the build-only test. */
export const DRAFT_CASUAL_LEVEL_FACTOR = 950;

/** Member `index`'s band position: ace position − spread·index + offset, clamped to 0..1000. */
export function memberPosition(acePos: PerMille, index: number, offset = 0): PerMille {
  if (!Number.isInteger(index) || index < 0) throw new RangeError(`bad team index ${index}`);
  if (!Number.isInteger(offset)) throw new RangeError(`offset must be an integer per mille, got ${offset}`);
  return Math.min(1000, Math.max(0, acePos - TEAM_SPREAD_PER_MILLE * index + offset));
}

/** A level scaled by a per-mille factor, halves up, never below 1. */
export function scaleLevel(level: number, factorPerMille: number): number {
  if (!Number.isInteger(factorPerMille) || factorPerMille <= 0 || factorPerMille > 1000)
    throw new RangeError(`level factor must be an integer per mille in 1..1000, got ${factorPerMille}`);
  return Math.max(1, Math.floor((level * factorPerMille + 500) / 1000));
}

/** The built level of team member `index`. */
export function npcMemberLevel(
  band: LevelBand,
  acePos: PerMille,
  index: number,
  offset: number,
  difficulty: Difficulty,
  factors: Readonly<Record<Difficulty, number>> = DIFFICULTY_LEVEL_FACTOR,
): number {
  return scaleLevel(levelAt(band, memberPosition(acePos, index, offset)), factors[difficulty]);
}
