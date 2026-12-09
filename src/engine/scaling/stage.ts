/**
 * NPC evolution stage by story position (trainers-competition draft §3.1, design document §10
 * rule 1). Story position is per mille (0..1000), independent of k.
 *
 *   stage = clamp(1 + floor((s + roleStageBonus) · n) + stageBias, 1, n)
 */
import type { Difficulty, TrainerRole } from '../../contracts/trainer';
import { ROLE_SCALING } from './tables';

function checkPerMille(x: number, what: string): void {
  if (!Number.isInteger(x) || x < 0 || x > 1000)
    throw new RangeError(`${what} must be an integer per mille in 0..1000, got ${x}`);
}

/**
 * The stage (1..n) an NPC fields from a family of `familyStages` stages. `stageBias` is a whole
 * number of stages added after the formula (a faction doctrine's +1, draft D13).
 */
export function npcStage(familyStages: number, storyPos: number, role: TrainerRole, stageBias = 0): number {
  if (!Number.isInteger(familyStages) || familyStages < 1)
    throw new RangeError(`family stage count must be a positive integer, got ${familyStages}`);
  if (!Number.isInteger(stageBias)) throw new RangeError(`stage bias must be an integer, got ${stageBias}`);
  checkPerMille(storyPos, 'story position');
  const s = 1 + Math.floor(((storyPos + ROLE_SCALING[role].stageBonus) * familyStages) / 1000) + stageBias;
  return Math.min(familyStages, Math.max(1, s));
}

/**
 * Owner decision v0.76 (GDD §20, track DIFFICULTY): on Hard and Master trainers field more
 * powerful Kindrels. A member (other than a plan member, which stays as authored) is fielded more
 * evolved than on Normal, as far as its level allows:
 * - Hard: one stage above its Normal stage at most;
 * - Master: the most evolved stage its level allows.
 * Never below the Normal stage, never past the family's last stage. Casual and Normal: none.
 */
export const DIFFICULTY_STAGE_STEP: Readonly<Record<Difficulty, number>> = Object.freeze({
  casual: 0,
  normal: 0,
  hard: 1,
  master: Number.POSITIVE_INFINITY,
});

/**
 * The lowest level at which a stage is allowed on Hard and Master (index = stage). Evolution runs
 * on evolution points, not levels (§12), so the gate is taken from what Normal already fields:
 * 5% of Normal's stage-2 Kindrels are under level 14 and 5% of its stage-3 ones under 22 (every
 * region trainer at its region's k, integ-w38); rounded up to the next five. A Hard or Master
 * Kindrel is thus never more evolved than Normal routinely fields at its level.
 */
export const NPC_STAGE_MIN_LEVEL: readonly number[] = Object.freeze([0, 1, 15, 25]);

/** The most evolved stage (1..n) a level allows (`NPC_STAGE_MIN_LEVEL`; stages past 3 as 3). */
export function stageLevelAllows(level: number, familyStages: number): number {
  let s = 1;
  for (let x = 2; x <= familyStages; x++)
    if (level >= (NPC_STAGE_MIN_LEVEL[Math.min(x, NPC_STAGE_MIN_LEVEL.length - 1)] ?? 0)) s = x;
  return s;
}

/** The stage a member is fielded at on `difficulty`, from its Normal stage and its level. */
export function difficultyStage(
  normalStage: number,
  familyStages: number,
  level: number,
  difficulty: Difficulty,
): number {
  const step = DIFFICULTY_STAGE_STEP[difficulty];
  if (step <= 0) return normalStage;
  const allowed = Math.min(familyStages, stageLevelAllows(level, familyStages), normalStage + step);
  return Math.max(normalStage, allowed);
}
