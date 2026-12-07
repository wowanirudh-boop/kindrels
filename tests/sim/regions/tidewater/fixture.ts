/**
 * Shared facts for the Tidewater region tests (track T24): the region's catalog as the plan
 * binds it, the brief climates of every form, the compiled areas, and helpers that resolve the
 * form an NPC team member fields.
 */
import { CONTENT } from '../../../../content/index';
import { TIDEWATER_HABITATS } from '../../../../content/regions/tidewater/habitats/tidewater';
import { TIDEWATER_REGION } from '../../../../content/regions/tidewater/region';
import { TIDEWATER_HALL_IDS } from '../../../../content/regions/tidewater/trainers';
import type { AreaSource } from '../../../../src/contracts/area';
import type { FamilyData, FormDef } from '../../../../src/contracts/form';
import type { AreaId, FamilyId, FormId, RegionId } from '../../../../src/contracts/ids';
import type { TeamMemberTemplate, TrainerDef } from '../../../../src/contracts/trainer';
import type { Climate, RegionCatalog, RegionDef } from '../../../../src/contracts/world';
import { npcStage } from '../../../../src/engine/scaling';
import { type CompiledArea, compileArea } from '../../../../src/engine/world/format';
import { planCatalogs, slotForms } from '../../../../tools/family-data/catalog';
import { loadBriefs, loadPlan } from '../../../../tools/family-data/main';

const plan = loadPlan() as Parameters<typeof planCatalogs>[0];
const bound = slotForms(plan, loadBriefs());
const catalogs = planCatalogs(plan, bound.forms);

/** Every region's catalog, in real form ids. */
export const CATALOGS: ReadonlyMap<RegionId, RegionCatalog> = new Map(catalogs.map((c) => [c.regionId, c]));

/** The Tidewater catalog. */
export const CATALOG: RegionCatalog = CATALOGS.get('tidewater') as RegionCatalog;
/** Every Tidewater catalog form id. */
export const CATALOG_FORMS: ReadonlySet<FormId> = new Set([...CATALOG.exclusive, ...CATALOG.shared]);

/** Families with at least one form in a catalog. */
export function familiesOf(c: RegionCatalog): Set<FamilyId> {
  const out = new Set<FamilyId>();
  for (const id of [...c.exclusive, ...c.shared]) {
    const f = CONTENT.forms.get(id);
    if (f) out.add(f.familyId);
  }
  return out;
}

export const CATALOG_FAMILIES: ReadonlySet<FamilyId> = familiesOf(CATALOG);

export const form = (id: FormId | string): FormDef => {
  const f = CONTENT.forms.get(id as FormId);
  if (!f) throw new Error(`unknown form ${id}`);
  return f;
};

export function familyForms(familyId: FamilyId | string): FormDef[] {
  const fam = CONTENT.families.get(familyId as FamilyId);
  if (!fam) throw new Error(`unknown family ${familyId}`);
  return fam.forms.map(form);
}

export const stageCount = (familyId: FamilyId | string): number =>
  Math.max(...familyForms(familyId).map((f) => f.stage));

/**
 * The forms a member may field: its override, else every form at the highest stage at or below
 * the story position's stage (the engine draws one when there are branches).
 */
export function memberPool(t: TrainerDef, m: TeamMemberTemplate, stageBias = 0): FormDef[] {
  if (m.formOverride !== undefined) return [form(m.formOverride)];
  const stage = npcStage(stageCount(m.familyId), t.storyPos, t.role, stageBias);
  const forms = familyForms(m.familyId);
  const best = Math.max(...forms.filter((f) => f.stage <= stage).map((f) => f.stage));
  return forms.filter((f) => f.stage === best);
}

/** The climates each form's brief names (FamilyData.habitats). */
const dataModules = import.meta.glob<{ FAMILY: { entries: readonly FamilyData[] } }>(
  '../../../../content/families/*/data.ts',
  { eager: true },
);
export const FORM_CLIMATES: ReadonlyMap<FormId, readonly Climate[]> = new Map(
  Object.values(dataModules).flatMap((m) =>
    (m.FAMILY.entries[0]?.habitats ?? []).map((h) => [h.formId, h.climates] as const),
  ),
);

/** The compiled Tidewater areas, with the hub (the region gate leads there). */
const areaModules = import.meta.glob<{ AREA: AreaSource }>(
  ['../../../../content/regions/tidewater/world/*.area.ts', '../../../../content/hub/world/*.area.ts'],
  { eager: true },
);
export const AREAS: ReadonlyMap<AreaId, CompiledArea> = new Map(
  Object.values(areaModules).map((m) => {
    const { area } = compileArea(m.AREA);
    if (!area) throw new Error(`${m.AREA.id} does not compile`);
    return [area.meta.id as AreaId, area] as const;
  }),
);

/** The region as it should be once its halls are listed. */
export const REGION: RegionDef = { ...TIDEWATER_REGION, hallIds: [...TIDEWATER_HALL_IDS] };

export { CONTENT, TIDEWATER_HABITATS };
