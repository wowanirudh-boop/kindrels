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
