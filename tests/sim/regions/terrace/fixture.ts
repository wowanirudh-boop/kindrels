/**
 * Shared facts for the Terrace Highlands trainer and wild-table tests (track T24): the compiled
 * areas, the catalog as the plan binds it, the forms' brief climates, and helpers that resolve
 * the form a team member fields the way `buildNpcTeam` does.
 */
import { CONTENT } from '../../../../content/index';
import { TERRACE_CATALOG } from '../../../../content/regions/terrace/habitats/catalog';
import type { AreaSource } from '../../../../src/contracts/area';
import type { FormDef } from '../../../../src/contracts/form';
import type { AreaId, FamilyId, FormId } from '../../../../src/contracts/ids';
import type { TeamMemberTemplate, TrainerDef } from '../../../../src/contracts/trainer';
import type { Climate } from '../../../../src/contracts/world';
import { npcStage } from '../../../../src/engine/scaling';
import { type CompiledArea, compileArea } from '../../../../src/engine/world/format';

const areaModules = import.meta.glob<{ AREA: AreaSource }>(
  ['../../../../content/regions/terrace/world/*.area.ts', '../../../../content/hub/world/*.area.ts'],
  { eager: true },
);

export function compileTerraceAreas(): Map<AreaId, CompiledArea> {
  const out = new Map<AreaId, CompiledArea>();
  for (const [path, mod] of Object.entries(areaModules)) {
    const { area } = compileArea(mod.AREA);
    if (!area) throw new Error(`area ${path} does not compile`);
    out.set(area.meta.id as AreaId, area);
  }
  return out;
}

export const AREAS = compileTerraceAreas();
export const area = (id: string): CompiledArea => {
  const a = AREAS.get(id as AreaId);
  if (!a) throw new Error(`no area ${id}`);
  return a;
};

export const CATALOG_FORMS: ReadonlySet<FormId> = new Set([
  ...TERRACE_CATALOG.exclusive,
  ...TERRACE_CATALOG.shared,
]);
export const CATALOG_FAMILIES: ReadonlySet<FamilyId> = new Set(
  [...CATALOG_FORMS].map((id) => form(id).familyId),
);

export function form(id: FormId | string): FormDef {
  const f = CONTENT.forms.get(id as FormId);
  if (!f) throw new Error(`unknown form ${id}`);
  return f;
}

export function familyForms(id: FamilyId | string): FormDef[] {
  const fam = CONTENT.families.get(id as FamilyId);
  if (!fam) throw new Error(`unknown family ${id}`);
  return fam.forms.map(form);
}

const familyModules = import.meta.glob<{
  FAMILY?: { entries?: { habitats?: { formId: string; climates: Climate[]; underground: boolean }[] }[] };
}>('../../../../content/families/*/data.ts', { eager: true });

/** The climates each form lives in, from its family brief (`FamilyData.habitats`). */
export const FORM_CLIMATES: ReadonlyMap<FormId, readonly Climate[]> = new Map(
  Object.values(familyModules).flatMap((m) =>
    (m.FAMILY?.entries?.[0]?.habitats ?? []).map((h) => [h.formId as FormId, h.climates] as const),
  ),
);

export interface MemberResolution {
  member: TeamMemberTemplate;
  /** The stage story position gives. */
  stage: number;
  /** The best stage at or below it that the family has (what `memberForm` fields). */
  best: number;
  /** Every form `buildNpcTeam` could field for this member. */
  candidates: FormDef[];
}

/** What a member can field, as `memberForm` decides it (with the doctrine's stage bias, if any). */
export function resolveMember(t: TrainerDef, m: TeamMemberTemplate, stageBias = 0): MemberResolution {
  const forms = familyForms(m.familyId);
  const stages = Math.max(...forms.map((f) => f.stage));
  const stage = npcStage(stages, t.storyPos, t.role, stageBias);
  const best = Math.max(...forms.filter((f) => f.stage <= stage).map((f) => f.stage));
  const candidates =
    m.formOverride !== undefined ? [form(m.formOverride)] : forms.filter((f) => f.stage === best);
  return { member: m, stage, best, candidates };
}
