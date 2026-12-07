/**
 * The objective line (story draft D2: the MVP's "Next:" table). The first row in table order
 * whose scope matches, whose `when` holds and whose `done` does not, is the objective.
 */
import type { AreaId, RegionId } from '../../contracts/ids';
import { evalFlagExpr, type FlagView } from './flagExpr';
import type { ObjectiveDef } from './types';

export interface Objective {
  id: string;
  text: string;
  at: AreaId | null;
}

export function isObjectiveActive(o: ObjectiveDef, flags: FlagView, where: RegionId | 'hub'): boolean {
  if (o.scope !== undefined && o.scope !== where) return false;
  return evalFlagExpr(o.when, flags) && !evalFlagExpr(o.done, flags);
}

export function nextObjective(
  objectives: readonly ObjectiveDef[],
  flags: FlagView,
  where: RegionId | 'hub',
): Objective | null {
  const o = objectives.find((x) => isObjectiveActive(x, flags, where));
  return o ? { id: o.id, text: o.text, at: o.at } : null;
}
