/**
 * The evolution graph (design document §12; creatures-progression draft §3.1, §3.5).
 * Edges point to known forms in the same family, the graph has no cycle, a child is one
 * stage above its parent, a form is final exactly when it has no edge, every form but the
 * family root has a parent, and the family's form list matches its forms.
 */
import type { ContentDb } from '../../../contracts/content';
import type { FormDef } from '../../../contracts/form';
import type { FormId } from '../../../contracts/ids';
import type { CatalogIssue } from './issues';

type GraphView = Pick<ContentDb, 'forms' | 'families'>;

/** Each form's parents (the forms with an edge to it). */
export function parentsOf(forms: ReadonlyMap<FormId, FormDef>): Map<FormId, FormId[]> {
  const out = new Map<FormId, FormId[]>();
  for (const form of forms.values())
    for (const edge of form.evolutions) {
      const list = out.get(edge.to) ?? [];
      list.push(form.id);
      out.set(edge.to, list);
    }
  return out;
}

/** Every cycle of the graph, each as its forms in edge order, reported once. */
export function evolutionCycles(forms: ReadonlyMap<FormId, FormDef>): FormId[][] {
  const WHITE = 0;
  const GREY = 1;
  const BLACK = 2;
  const colour = new Map<FormId, number>();
  const stack: FormId[] = [];
  const cycles: FormId[][] = [];
  const visit = (id: FormId): void => {
    colour.set(id, GREY);
    stack.push(id);
    for (const edge of forms.get(id)?.evolutions ?? []) {
      if (!forms.has(edge.to)) continue;
      const c = colour.get(edge.to) ?? WHITE;
      if (c === GREY) cycles.push(stack.slice(stack.indexOf(edge.to)));
      else if (c === WHITE) visit(edge.to);
    }
    stack.pop();
    colour.set(id, BLACK);
  };
  for (const id of [...forms.keys()].sort()) if ((colour.get(id) ?? WHITE) === WHITE) visit(id);
  return cycles;
}

/** The most stages below a form (0 for a form with no edge); cycles count as 0. */
export function stagesBelow(
  forms: ReadonlyMap<FormId, FormDef>,
  id: FormId,
  seen = new Set<FormId>(),
): number {
  if (seen.has(id)) return 0;
  seen.add(id);
  let best = 0;
  for (const edge of forms.get(id)?.evolutions ?? [])
    if (forms.has(edge.to)) best = Math.max(best, 1 + stagesBelow(forms, edge.to, seen));
  seen.delete(id);
  return best;
}

export function validateEvolutionGraph(db: GraphView, threeStageProgression = true): CatalogIssue[] {
  const issues: CatalogIssue[] = [];
  const parents = parentsOf(db.forms);

  for (const form of db.forms.values()) {
    for (const edge of form.evolutions) {
      const child = db.forms.get(edge.to);
      if (!child) {
        issues.push({
          code: 'unknown-evolution-target',
          formId: form.id,
          message: `${form.id} evolves into unknown form ${edge.to}`,
        });
        continue;
      }
      if (child.stage !== form.stage + 1)
        issues.push({
          code: 'stage-mismatch',
          formId: child.id,
          message: `${child.id} is stage ${child.stage} but evolves from stage-${form.stage} ${form.id}`,
        });
      if (child.familyId !== form.familyId)
        issues.push({
          code: 'family-mismatch',
          formId: child.id,
          message: `${form.id} (${form.familyId}) evolves into ${child.id} of another family (${child.familyId})`,
        });
      else if (threeStageProgression && Boolean(child.legendary) !== Boolean(form.legendary))
        issues.push({
          code: 'legendary-lineage-mismatch',
          formId: child.id,
          message: `${child.id} and its parent ${form.id} must agree on legendary lineage`,
        });
    }
    if (form.final !== (form.evolutions.length === 0))
      issues.push({
        code: 'final-mismatch',
        formId: form.id,
        message: `${form.id} is ${form.final ? 'final but has' : 'not final but has no'} evolution edges`,
      });
    else if (threeStageProgression && form.final !== (form.stage === 3))
      issues.push({
        code: 'final-mismatch',
        formId: form.id,
        message: `${form.id} is stage ${form.stage}; only stage-3 forms can be final`,
      });
    if (threeStageProgression && form.obtain.includes('legendary') && (!form.legendary || !form.final))
      issues.push({
        code: 'legendary-obtain-mismatch',
        formId: form.id,
        message: `${form.id} names a special legendary encounter, which is reserved for legendary finals`,
      });
    if (!parents.has(form.id) && form.stage !== 1)
      issues.push({
        code: 'orphan-form',
        formId: form.id,
        message: `stage-${form.stage} ${form.id} has no parent`,
      });
    const family = db.families.get(form.familyId);
    if (!family)
      issues.push({
        code: 'family-mismatch',
        formId: form.id,
        message: `${form.id} names unknown family ${form.familyId}`,
      });
    else if (!family.forms.includes(form.id))
      issues.push({
        code: 'family-mismatch',
        formId: form.id,
        message: `family ${family.id} does not list ${form.id}`,
      });
    else if (form.stage === 1 && form.id !== family.root)
      issues.push({
        code: 'orphan-form',
        formId: form.id,
        message: `${form.id} is a second stage-1 form in family ${family.id}, rooted at ${family.root}`,
      });
  }

  for (const family of db.families.values()) {
    const root = db.forms.get(family.root);
    if (!root || root.familyId !== family.id || root.stage !== 1 || parents.has(root.id))
      issues.push({
        code: 'root-mismatch',
        message: `family ${family.id}: root ${family.root} must be a stage-1 form of the family with no parent`,
      });
    for (const id of family.forms) {
      const form = db.forms.get(id);
      if (!form || form.familyId !== family.id)
        issues.push({
          code: 'family-mismatch',
          message: `family ${family.id} lists ${id}, which is not its form`,
        });
    }
  }

  for (const cycle of evolutionCycles(db.forms))
    issues.push({
      code: 'evolution-cycle',
      ...(cycle[0] ? { formId: cycle[0] } : {}),
      message: `evolution cycle: ${[...cycle, cycle[0]].join(' → ')}`,
    });
  return issues;
}
