/**
 * Shared facts for the First Wilds region checks (track T24): the region's real catalog as
 * the catalog plan binds it, the compiled areas, and the content database.
 */
import { CONTENT } from '../../../../content/index';
import type { AreaSource } from '../../../../src/contracts/area';
import type { FormDef } from '../../../../src/contracts/form';
import type { AreaId, FamilyId, FormId, RegionId } from '../../../../src/contracts/ids';
import type { RegionCatalog } from '../../../../src/contracts/world';
import { type CompiledArea, compileArea } from '../../../../src/engine/world/format';
import { planCatalogs, slotForms } from '../../../../tools/family-data/catalog';
import { loadBriefs, loadPlan } from '../../../../tools/family-data/main';

export const REGION_ID: RegionId = 'first-wilds';

/** Every region's catalog in real form ids. */
export function allCatalogs(): ReadonlyMap<RegionId, RegionCatalog> {
  const plan = loadPlan() as Parameters<typeof planCatalogs>[0];
  const { forms } = slotForms(plan, loadBriefs());
  return new Map(planCatalogs(plan, forms).map((c) => [c.regionId, c]));
}

export const CATALOGS = allCatalogs();

export function catalogForms(regionId: RegionId): Set<FormId> {
  const c = CATALOGS.get(regionId);
  if (!c) throw new Error(`no catalog for ${regionId}`);
  return new Set([...c.exclusive, ...c.shared]);
}

/** The First Wilds catalog: 200 forms. */
export const CATALOG = catalogForms(REGION_ID);

export function form(id: FormId | string): FormDef {
  const f = CONTENT.forms.get(id as FormId);
  if (!f) throw new Error(`unknown form ${id}`);
  return f;
}

/** Families with at least one form in the region's catalog. */
export function catalogFamilies(regionId: RegionId): Set<FamilyId> {
  return new Set([...catalogForms(regionId)].map((id) => form(id).familyId));
}

export const FAMILIES = catalogFamilies(REGION_ID);

/** Number of stages in a family. */
export function stageCount(familyId: FamilyId): number {
  const fam = CONTENT.families.get(familyId);
  if (!fam) throw new Error(`unknown family ${familyId}`);
  return Math.max(...fam.forms.map((id) => form(id).stage));
}

const modules = import.meta.glob<{ AREA: AreaSource }>(
  ['../../../../content/regions/first-wilds/world/*.area.ts', '../../../../content/hub/world/*.area.ts'],
  { eager: true },
);

export function compileAreas(): Map<AreaId, CompiledArea> {
  const out = new Map<AreaId, CompiledArea>();
  for (const [path, mod] of Object.entries(modules)) {
    const { area, issues } = compileArea(mod.AREA);
    if (issues.length > 0) throw new Error(`${path}: ${issues.map((i) => i.message).join('; ')}`);
    if (area) out.set(area.meta.id as AreaId, area);
  }
  return out;
}
