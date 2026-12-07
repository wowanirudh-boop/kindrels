/**
 * The move catalog's effect check. The battle effect registry (track T7, unified by T13) is
 * the one list of effect kinds and their parameters; the catalog validates against it.
 */
import type { EffectSpec } from '../../../contracts/move';
import { DEFAULT_EFFECTS } from '../../battle/effects/kinds';

/** Side conditions that are entry hazards (the "hazard" tag must agree with them). */
export const HAZARD_SIDE_CONDITIONS: readonly string[] = ['shards', 'caltrops'];

/** True when the spec lays an entry hazard. */
export function isHazardSpec(spec: EffectSpec): boolean {
  return spec.kind === 'sideCondition' && HAZARD_SIDE_CONDITIONS.includes(spec.condition as string);
}

/** Problems with one move effect spec; empty when the registry accepts it on a move. */
export function effectSpecProblems(spec: EffectSpec): string[] {
  return DEFAULT_EFFECTS.problems(spec, 'move');
}
