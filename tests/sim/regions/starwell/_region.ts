/**
 * Shared fixtures for the Starwell region checks (track T24): the compiled areas, the catalog,
 * the trainer data by id, and the facts the validators read (form stages, catalog membership,
 * the stage an NPC fields).
 */
import { CONTENT } from '../../../../content/index';
import { STARWELL_CATALOG } from '../../../../content/regions/starwell/habitats/catalog';
import {
  STARWELL_AREA_PROGRESS,
  STARWELL_HALL_DEFS,
  STARWELL_HALL_ORDER,
  STARWELL_PLACEMENTS,
  STARWELL_TRAINERS,
  trainerIdOf,
} from '../../../../content/regions/starwell/trainers';
import type { AreaSource } from '../../../../src/contracts/area';
import type { FormDef } from '../../../../src/contracts/form';
import type { AreaId, FormId, TrainerId } from '../../../../src/contracts/ids';
import type { TeamMemberTemplate, TrainerDef } from '../../../../src/contracts/trainer';
import { npcStage } from '../../../../src/engine/scaling';
import { type CompiledArea, compileAreaOrThrow } from '../../../../src/engine/world/format';

const modules = import.meta.glob<{ AREA: AreaSource }>(
  ['../../../../content/regions/starwell/world/*.area.ts', '../../../../content/hub/world/*.area.ts'],
  { eager: true },
);

export const SOURCES: ReadonlyMap<AreaId, AreaSource> = new Map(
  Object.values(modules).map((m) => [m.AREA.id as AreaId, m.AREA]),
);

export function compileAll(sources: ReadonlyMap<AreaId, AreaSource> = SOURCES): Map<AreaId, CompiledArea> {
  return new Map([...sources].map(([id, src]) => [id, compileAreaOrThrow(src)]));
}

export const CATALOG_FORMS: ReadonlySet<FormId> = new Set([
  ...STARWELL_CATALOG.exclusive,
  ...STARWELL_CATALOG.shared,
]);

export const TRAINERS: ReadonlyMap<TrainerId, TrainerDef> = new Map(STARWELL_TRAINERS.map((t) => [t.id, t]));

export function form(id: FormId): FormDef {
  const f = CONTENT.forms.get(id);
  if (!f) throw new Error(`unknown form ${id}`);
  return f;
}

export function familyForms(familyId: string): FormDef[] {
  const fam = CONTENT.families.get(familyId as never);
  if (!fam) throw new Error(`unknown family ${familyId}`);
  return fam.forms.map(form);
}

/** The forms a member can field at its story position: its override, or every branch at its stage. */
export function possibleForms(t: TrainerDef, m: TeamMemberTemplate, stageBias = 0): FormDef[] {
  if (m.formOverride !== undefined) return [form(m.formOverride)];
  const forms = familyForms(m.familyId);
  const n = Math.max(...forms.map((f) => f.stage));
  const stage = npcStage(n, t.storyPos, t.role, stageBias);
  const best = Math.max(...forms.filter((f) => f.stage <= stage).map((f) => f.stage));
  return forms.filter((f) => f.stage === best);
}

/** The stage story position gives a member (before any override). */
export function storyStage(t: TrainerDef, m: TeamMemberTemplate): number {
  const n = Math.max(...familyForms(m.familyId).map((f) => f.stage));
  return npcStage(n, t.storyPos, t.role);
}

/** Each placed trainer's area. */
export const AREA_OF: ReadonlyMap<TrainerId, string> = new Map(
  STARWELL_PLACEMENTS.map((p) => [trainerIdOf(p.trainer), p.area]),
);

/** Story order of every hall and its master. */
export const HALLS_IN_ORDER = STARWELL_HALL_ORDER.map((h) => {
  const def = STARWELL_HALL_DEFS.find((d) => d.areaId === h.area);
  if (!def) throw new Error(`no hall def for ${h.area}`);
  const master = TRAINERS.get(def.hallMasterId);
  if (!master) throw new Error(`no master for ${def.id}`);
  return { ...h, def, master };
});

/** The next hall master after a story position, if any. */
export function nextMaster(storyPos: number): TrainerDef | undefined {
  return HALLS_IN_ORDER.find((h) => h.story > storyPos)?.master;
}

export const FIELD_AREAS = Object.keys(STARWELL_AREA_PROGRESS) as (keyof typeof STARWELL_AREA_PROGRESS)[];
