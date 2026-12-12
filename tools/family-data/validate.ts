/**
 * Validates generated families together with the families already in the content: the
 * evolution graph, stat totals and level learnsets (the catalog validators that do not need
 * a complete catalog), and that every referenced move and archetype exists.
 */
import type { ContentDb } from '../../src/contracts/content';
import type { FamilyData, FamilyDef, FormDef } from '../../src/contracts/form';
import type { FamilyId, FormId } from '../../src/contracts/ids';
import {
  validateEvolutionGraph,
  validateLearnsets,
  validateStatTotals,
} from '../../src/engine/progression/validators';

/** One line per problem; each names the form it concerns. */
export function validateFamilies(
  db: Pick<ContentDb, 'forms' | 'families' | 'moves' | 'archetypes'>,
  fresh: ReadonlyMap<string, FamilyData>,
): string[] {
  const forms = new Map<FormId, FormDef>();
  const families = new Map<FamilyId, FamilyDef>();
  for (const [id, f] of db.forms) if (!fresh.has(f.familyId)) forms.set(id, f);
  for (const [id, f] of db.families) if (!fresh.has(id)) families.set(id, f);
  for (const d of fresh.values()) {
    families.set(d.family.id, d.family);
    for (const f of d.forms) forms.set(f.id, f);
  }
  const view = { forms, families };
  const out = [
    ...validateEvolutionGraph(view),
    ...validateStatTotals(view, true),
    ...validateLearnsets(view),
  ].map((i) => `${i.code}: ${i.message}${i.formId && !i.message.includes(i.formId) ? ` (${i.formId})` : ''}`);
  for (const d of fresh.values())
    for (const f of d.forms) {
      for (const e of f.learnset) if (!db.moves.has(e.moveId)) out.push(`${f.id}: unknown move ${e.moveId}`);
      for (const a of f.talentPaths) if (!db.archetypes.has(a)) out.push(`${f.id}: unknown archetype ${a}`);
    }
  return out;
}
