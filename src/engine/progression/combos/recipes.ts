/** Validation of predefined (tier 1) combo recipes against the move catalog. */

import { CONTENT_ID_PATTERN } from '../../../contracts/ids';
import type { ComboDef, MoveDef } from '../../../contracts/move';
import { BASIC_COMBO_MAX_LEARN_TIER, COMBO_NAME_MAX, comboPairProblem } from './rules';

export interface ComboRecipeIssue {
  comboId: string;
  message: string;
}

export function comboRecipeIssues(
  combos: Iterable<ComboDef>,
  moves: ReadonlyMap<string, MoveDef>,
): ComboRecipeIssue[] {
  const out: ComboRecipeIssue[] = [];
  const names = new Map<string, string>();
  const pairs = new Map<string, string>();
  for (const c of combos) {
    const bad = (message: string) => out.push({ comboId: c.id, message: `combo "${c.id}": ${message}` });
    if (!CONTENT_ID_PATTERN.test(c.id)) bad('id is not lower-case kebab case');
    if (!c.name?.trim() || c.name.length > COMBO_NAME_MAX) bad(`name must be 1–${COMBO_NAME_MAX} characters`);
    const key = c.name.trim().toLowerCase();
    if (names.has(key)) bad(`name is also used by "${names.get(key)}"`);
    else names.set(key, c.id);
    if (c.resolution !== 'sequential') bad('predefined recipes are sequential');
    if (c.condition !== undefined) bad('predefined recipes have no condition');
    // Owner answer M1b: both components resolve at full power, so a recipe sets no multiplier.
    if (c.powerMul !== undefined && c.powerMul !== 1) bad('components resolve at full power (no powerMul)');
    const [a, b] = c.components;
    if (a === b) bad('both components are the same move');
    const pair = `${a}+${b}`;
    if (pairs.has(pair)) bad(`same components as "${pairs.get(pair)}"`);
    else pairs.set(pair, c.id);
    const ma = moves.get(a);
    const mb = moves.get(b);
    if (!ma || !mb) {
      bad(`unknown component ${!ma ? a : b}`);
      continue;
    }
    for (const m of [ma, mb])
      if (m.learnTier > BASIC_COMBO_MAX_LEARN_TIER)
        bad(`${m.id} is learn tier ${m.learnTier}; recipes use tier ≤ ${BASIC_COMBO_MAX_LEARN_TIER}`);
    const problem = a === b ? null : comboPairProblem(ma, mb);
    if (problem) bad(problem);
  }
  return out;
}
