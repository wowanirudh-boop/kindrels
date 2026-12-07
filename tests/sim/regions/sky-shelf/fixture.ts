/**
 * Shared facts for the Sky Shelf region tests (track T24): the catalog as the plan binds it,
 * form and family facts from the content registry, and the region's areas with the trainers
 * laid over them as NPCs.
 */
import { CONTENT } from '../../../../content/index';
import { SKY_SHELF_CATALOG } from '../../../../content/regions/sky-shelf/habitats/sky-shelf';
import { SKY_SHELF_REGION } from '../../../../content/regions/sky-shelf/region';
import {
  SKY_SHELF_TRAINER_PLACEMENTS,
  type TrainerPlacement,
} from '../../../../content/regions/sky-shelf/trainers';
import type { AreaSource } from '../../../../src/contracts/area';
import type { FamilyDef, FormDef } from '../../../../src/contracts/form';
import type { AreaId, FamilyId, FormId, RegionId } from '../../../../src/contracts/ids';
import type { RegionDef } from '../../../../src/contracts/world';
import { type CompiledArea, compileArea } from '../../../../src/engine/world/format';
import { planCatalogs, slotForms } from '../../../../tools/family-data/catalog';
import { loadBriefs, loadPlan } from '../../../../tools/family-data/main';
import { allAreas } from '../../world/allAreas';

export const REGION_ID: RegionId = 'sky-shelf';

/** The region catalogs as the plan binds them (slot → real form ids). */
export function planCatalogsById() {
  const plan = loadPlan() as Parameters<typeof planCatalogs>[0];
  const { forms } = slotForms(plan, loadBriefs());
  return new Map(planCatalogs(plan, forms).map((c) => [c.regionId, c]));
}

export const CATALOG_FORMS: ReadonlySet<FormId> = new Set([
  ...SKY_SHELF_CATALOG.exclusive,
  ...SKY_SHELF_CATALOG.shared,
]);

export function form(id: FormId | string): FormDef {
  const f = CONTENT.forms.get(id as FormId);
  if (!f) throw new Error(`unknown form ${id}`);
  return f;
}
export function family(id: FamilyId | string): FamilyDef {
  const f = CONTENT.families.get(id as FamilyId);
  if (!f) throw new Error(`unknown family ${id}`);
  return f;
}
export const stageCount = (fam: FamilyDef) => Math.max(...fam.forms.map((id) => form(id).stage));

/** Families with at least one form in the Sky Shelf catalog. */
export const CATALOG_FAMILIES: ReadonlySet<FamilyId> = new Set(
  [...CATALOG_FORMS].map((id) => form(id).familyId),
);

const areaModules = import.meta.glob<{ AREA: AreaSource }>(
  '../../../../content/regions/sky-shelf/world/*.area.ts',
  { eager: true },
);

/** The region's area sources by id. */
export const AREA_SOURCES: ReadonlyMap<string, AreaSource> = new Map(
  Object.values(areaModules).map((m) => [m.AREA.id, m.AREA]),
);

/** The hub and every region's areas, with Sky Shelf's trainers standing as NPCs. */
export function areasWithTrainers(placements: readonly TrainerPlacement[] = SKY_SHELF_TRAINER_PLACEMENTS): {
  areas: Map<AreaId, CompiledArea>;
  issues: string[];
} {
  const areas = new Map(allAreas());
  const issues: string[] = [];
  for (const [id, src] of AREA_SOURCES) {
    const extra = placements.flatMap((p) =>
      p.areaId === id && 'x' in p
        ? [{ kind: 'npc' as const, id: String(p.trainerId), x: p.x, y: p.y, facing: p.facing }]
        : [],
    );
    if (extra.length === 0) continue;
    const { area, issues: compileIssues } = compileArea({
      ...src,
      objects: [...(src.objects ?? []), ...extra],
    });
    issues.push(...compileIssues.map((i) => `${id}: ${JSON.stringify(i)}`));
    if (area) areas.set(id as AreaId, area);
  }
  return { areas, issues };
}

export const REGION: RegionDef = SKY_SHELF_REGION;
