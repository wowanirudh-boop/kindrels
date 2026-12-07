/**
 * NPC evolution stage by story position (trainers-competition draft §3.1, design document §10
 * rule 1). Story position is per mille (0..1000), independent of k.
 *
 *   stage = clamp(1 + floor((s + roleStageBonus) · n) + stageBias, 1, n)
 */
import type { TrainerRole } from '../../contracts/trainer';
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
