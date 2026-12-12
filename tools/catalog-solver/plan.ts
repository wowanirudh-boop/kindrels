/** The catalog plan's data format (content/catalog/plan.json). */
import type { RegionId, TypeId } from '../../src/contracts/ids';
import type { StageRole } from './rules';

export type FamilyShape = 'three' | 'two' | 'single' | 'multi' | 'legendary';

export interface PlanForm {
  /** Placeholder form slot id, replaced by a real FormId when the family's brief exists. */
  slot: string;
  stage: 1 | 2 | 3;
  role: StageRole;
  /** The slot this form evolves from. */
  from?: string;
  types: [TypeId] | [TypeId, TypeId];
  /** A regional branch form: an extra final of a shared family, exclusive to this region. */
  regionalBranch?: RegionId;
}

export interface PlanFamily {
  /** Placeholder family slot id. */
  slot: string;
  kind: 'exclusive' | 'shared';
  shape: FamilyShape;
  /** The region whose production track draws the family. */
  home: RegionId;
  /** Regions the family's (non-branch) forms are in; one for exclusive families. */
  regions: RegionId[];
  forms: PlanForm[];
  /** The real family bound to this slot, once its brief is approved. */
  family: string | null;
}

export interface PlanCatalog {
  regionId: RegionId;
  exclusive: string[];
  shared: string[];
}

export interface CatalogPlan {
  format: 1;
  /** The solver seed that produced the plan. */
  seed: number;
  legendaryCount: number;
  families: PlanFamily[];
  catalogs: PlanCatalog[];
}

/** Every form of the plan with its family. */
export function planForms(plan: CatalogPlan): { form: PlanForm; family: PlanFamily }[] {
  return plan.families.flatMap((family) => family.forms.map((form) => ({ form, family })));
}

/** The regions a form appears in: its family's, or its branch region. */
export function formRegions(form: PlanForm, family: PlanFamily): RegionId[] {
  return form.regionalBranch ? [form.regionalBranch] : family.regions;
}

/** Whether a form is exclusive (its family is, or it is a regional branch). */
export function isExclusive(form: PlanForm, family: PlanFamily): boolean {
  return family.kind === 'exclusive' || form.regionalBranch !== undefined;
}

/** Region catalogs derived from family membership (exclusive and shared slots, plan order). */
export function deriveCatalogs(families: readonly PlanFamily[], regions: readonly RegionId[]): PlanCatalog[] {
  return regions.map((regionId) => {
    const exclusive: string[] = [];
    const shared: string[] = [];
    for (const family of families)
      for (const form of family.forms) {
        if (!formRegions(form, family).includes(regionId)) continue;
        (isExclusive(form, family) ? exclusive : shared).push(form.slot);
      }
    return { regionId, exclusive, shared };
  });
}

// The original solver allocates the 800 established slots. New stages inherit
// their family's regions and first type pair without displacing an old slot.
export function expandStages(plan: CatalogPlan, published: CatalogPlan): CatalogPlan {
  const known = new Map(published.families.map((f) => [f.slot, f]));
  for (const f of plan.families) {
    const current = known.get(f.slot);
    if (!current) continue;
    const old = new Set(f.forms.map((x) => x.slot));
    const ids = current.forms.filter((x) => !old.has(x.slot)).map((x) => x.slot);
    const root = f.forms[0];
    if (!root || !ids.length) continue;
    const single = f.forms.length === 1;
    const mid = ids.at(-1) as string;
    const added: PlanForm[] = ids.map((slot, i) =>
      single && i === 0
        ? { slot, stage: 1, role: 'stage1', types: root.types }
        : { slot, stage: 2, role: 'middle', types: root.types, from: single ? ids[0] : root.slot },
    );
    for (const x of f.forms.slice(single ? 0 : 1)) {
      x.stage = 3;
      x.from = mid;
      x.role = f.shape === 'legendary' ? 'legendary' : 'final';
    }
    f.forms.splice(single ? 0 : 1, 0, ...added);
    if (f.shape === 'single' || f.shape === 'two') f.shape = 'three';
    for (const c of plan.catalogs)
      for (const group of [c.exclusive, c.shared]) if (group.includes(root.slot)) group.push(...ids);
  }
  return plan;
}
