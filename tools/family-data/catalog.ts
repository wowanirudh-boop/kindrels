/**
 * The whole catalog as the plan binds it: each slot's family (`content/catalog/plan.json`,
 * `family`) resolved to real form ids, so the catalog validators and the plan checks run on the
 * registered forms. A tool: the game has no region catalog content yet.
 */
import type { FamilyBrief } from '../../content/art/plans/types';
import type { FormDef } from '../../src/contracts/form';
import type { FormId, RegionId } from '../../src/contracts/ids';
import type { RegionCatalog } from '../../src/contracts/world';
import { checkPlan, type PlanIssue, planStats } from '../catalog-solver/check';
import type { CatalogPlan as SolverPlan } from '../catalog-solver/plan';
import { expandStages } from '../catalog-solver/plan';
import { catalogRules } from '../catalog-solver/rules';
import { solveCatalog } from '../catalog-solver/solver';
import { type CatalogPlan, matchSlot } from './build';

/** Slot form id → real form id, for every bound slot; problems for unbound or mismatched slots. */
export function slotForms(
  plan: CatalogPlan,
  briefs: ReadonlyMap<string, FamilyBrief>,
): { forms: Map<string, FormId>; problems: string[] } {
  const forms = new Map<string, FormId>();
  const problems: string[] = [];
  const seen = new Map<string, string>();
  for (const slot of plan.families) {
    if (!slot.family) {
      problems.push(`${slot.slot}: no family`);
      continue;
    }
    const twice = seen.get(slot.family);
    if (twice) problems.push(`${slot.family}: bound to ${twice} and ${slot.slot}`);
    seen.set(slot.family, slot.slot);
    const brief = briefs.get(slot.family);
    const match = brief ? matchSlot(brief, slot) : null;
    if (!match) {
      problems.push(`${slot.slot}: ${slot.family} ${brief ? 'does not match the slot' : 'has no brief'}`);
      continue;
    }
    for (const [formId, f] of match) forms.set(f.slot, formId);
  }
  return { forms, problems };
}

/** The region catalogs of the plan, in real form ids. */
export function planCatalogs(
  plan: CatalogPlan & { catalogs: { regionId: RegionId; exclusive: string[]; shared: string[] }[] },
  forms: ReadonlyMap<string, FormId>,
): RegionCatalog[] {
  const real = (ids: readonly string[]) => ids.map((s) => forms.get(s) ?? (s as FormId));
  return plan.catalogs.map((c) => ({
    regionId: c.regionId,
    exclusive: real(c.exclusive),
    shared: real(c.shared),
  }));
}

/** The plan with every bound form's types and role taken from the registered form. */
export function realPlan(
  plan: SolverPlan,
  forms: ReadonlyMap<string, FormId>,
  db: ReadonlyMap<FormId, FormDef>,
) {
  return {
    ...plan,
    families: plan.families.map((fam) => ({
      ...fam,
      forms: fam.forms.map((f) => {
        const def = db.get(forms.get(f.slot) as FormId);
        if (!def) return f;
        const role =
          def.legendary && def.final
            ? 'legendary'
            : fam.shape === 'single'
              ? 'single'
              : def.stage === 1
                ? 'stage1'
                : def.final
                  ? 'final'
                  : 'middle';
        return { ...f, role, types: [...def.types] as typeof f.types };
      }),
    })),
  } as SolverPlan;
}

/** The plan rules (totals, stage mix, type floors and caps per region) over the real forms. */
export function checkRealPlan(
  plan: SolverPlan,
  forms: ReadonlyMap<string, FormId>,
  db: ReadonlyMap<FormId, FormDef>,
): { issues: PlanIssue[]; stats: ReturnType<typeof planStats> } {
  const real = realPlan(plan, forms, db);
  const rules = catalogRules(plan.legendaryCount);
  const base = solveCatalog(rules, { seed: plan.seed });
  const issues = checkPlan(base, rules);
  const expected = expandStages(base, plan);
  for (const [i, f] of real.families.entries()) {
    const slots = expected.families[i]?.forms;
    if (
      f.forms.length !== slots?.length ||
      f.forms.some((x, j) => {
        const wanted = slots[j];
        return (
          !wanted ||
          wanted.slot !== x.slot ||
          wanted.stage !== x.stage ||
          wanted.role !== x.role ||
          wanted.from !== x.from ||
          [...wanted.types].sort().join('/') !== [...x.types].sort().join('/')
        );
      })
    )
      issues.push({ rule: 'stages', message: `${f.slot} does not match the expanded allocation` });
  }
  return { issues, stats: planStats(real, rules) };
}
