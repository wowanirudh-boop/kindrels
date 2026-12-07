/**
 * Shared fixtures for the Iron Capital region tests (track T24): the compiled areas, the
 * plan's catalog in real form ids, the briefs' climates per form, and a content database
 * for building NPC teams.
 */
import { CONTENT } from '../../../../content/index';
import { IRON_CAPITAL_REGION } from '../../../../content/regions/iron-capital/region';
import type { AreaSource } from '../../../../src/contracts/area';
import type { FamilyData } from '../../../../src/contracts/form';
import type { AreaId, FormId } from '../../../../src/contracts/ids';
import type { Climate, RegionCatalog } from '../../../../src/contracts/world';
import { type CompiledArea, compileArea } from '../../../../src/engine/world/format';
import { planCatalogs, slotForms } from '../../../../tools/family-data/catalog';
import { loadBriefs, loadPlan } from '../../../../tools/family-data/main';
import { allAreas } from '../../world/allAreas';

export const REGION = IRON_CAPITAL_REGION;

const modules = import.meta.glob<{ AREA: AreaSource }>(
  '../../../../content/regions/iron-capital/world/*.area.ts',
  { eager: true },
);

/** The region's areas, plus the hub campus its gate leads to. */
export function compiledAreas(): Map<AreaId, CompiledArea> {
  const out = new Map<AreaId, CompiledArea>();
  for (const [path, mod] of Object.entries(modules)) {
    const { area, issues } = compileArea(mod.AREA);
    if (!area || issues.length > 0) throw new Error(`${path} does not compile`);
    out.set(area.meta.id as AreaId, area);
  }
  const campus = allAreas().get('campus' as AreaId);
  if (campus) out.set(campus.meta.id as AreaId, campus);
  return out;
}

/** The region's catalog as the plan binds it (`content/catalog/plan.json`). */
export function planCatalog(): RegionCatalog {
  const plan = loadPlan() as Parameters<typeof planCatalogs>[0];
  const { forms } = slotForms(plan, loadBriefs());
  const c = planCatalogs(plan, forms).find((x) => x.regionId === 'iron-capital');
  if (!c) throw new Error('no iron-capital catalog in the plan');
  return c;
}

const familyModules = import.meta.glob<Record<string, unknown>>('../../../../content/families/*/data.ts', {
  eager: true,
});

/** Each form's climates from its family brief (`FamilyData.habitats`). */
export const FORM_CLIMATES: ReadonlyMap<FormId, readonly Climate[]> = (() => {
  const out = new Map<FormId, readonly Climate[]>();
  for (const mod of Object.values(familyModules))
    for (const v of Object.values(mod)) {
      const entries = (v as { entries?: readonly FamilyData[] }).entries ?? [];
      for (const e of entries) for (const h of e.habitats ?? []) out.set(h.formId, h.climates);
    }
  return out;
})();

export const DB = CONTENT;
