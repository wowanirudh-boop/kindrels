/**
 * A small fixture world for NPC team tests: seven families (one, two and three stages, one
 * branching), the synthetic move catalog, the content talent paths, Calls and type chart.
 */

import { ELEMENT_TREES } from '../../../content/archetypes/elements';
import { CONTENT } from '../../../content/index';
import type { FamilyDef, FormDef, FormStage, LearnEntry } from '../../../src/contracts/form';
import {
  type ArchetypeId,
  archetypeId,
  type FamilyId,
  familyId,
  formId,
  type MoveId,
  moveId,
  type TypeId,
  trainerId,
} from '../../../src/contracts/ids';
import type { ArchetypeDef } from '../../../src/contracts/talent';
import type { TeamMemberTemplate, TrainerDef, TrainerRole } from '../../../src/contracts/trainer';
import { fxCatalog, fxForm } from '../../../src/engine/progression/learnsets/catalog.fixture';
import type { NpcTeamDb } from '../../../src/engine/trainers';

function learnset(type: TypeId): LearnEntry[] {
  const e = (level: number, id: string): LearnEntry => ({ level, moveId: moveId(id) });
  return [
    e(1, `${type}-attack-1`),
    e(1, `${type}-status-1`),
    e(1, 'normal-attack-1'),
    e(18, `${type}-attack-2`),
    e(35, `${type}-status-2`),
    e(67, 'normal-attack-2'),
    e(100, `${type}-attack-4`),
    e(193, `${type}-attack-5`),
    e(322, `${type}-attack-6`),
    e(400, 'normal-status-4'),
  ];
}

const PATH_IDS = ['flamekeeper', 'stoneguard', 'skydancer'].map(archetypeId) as [
  ArchetypeId,
  ArchetypeId,
  ArchetypeId,
];

function form(id: string, family: string, stage: FormStage, types: TypeId[], final: boolean): FormDef {
  return {
    ...fxForm(id, types),
    familyId: familyId(family),
    stage,
    final,
    talentPaths: PATH_IDS,
    learnset: learnset(types[0] as TypeId),
  };
}

const FORMS: FormDef[] = [
  form('tri-1', 'fx-tri', 1, ['water'], false),
  form('tri-2', 'fx-tri', 2, ['water'], false),
  form('tri-3', 'fx-tri', 3, ['water', 'ice'], true),
  form('duo-1', 'fx-duo', 1, ['fire'], false),
  form('duo-2', 'fx-duo', 2, ['fire'], true),
  form('solo', 'fx-solo', 1, ['grass'], true),
  form('fork-1', 'fx-fork', 1, ['electric'], false),
  form('fork-2a', 'fx-fork', 2, ['electric', 'air'], true),
  form('fork-2b', 'fx-fork', 2, ['electric', 'metal'], true),
  form('stone-1', 'fx-stone', 1, ['rock'], false),
  form('stone-2', 'fx-stone', 2, ['rock'], false),
  form('stone-3', 'fx-stone', 3, ['rock', 'terra'], true),
  form('wisp', 'fx-wisp', 1, ['ghost'], true),
  form('drake-1', 'fx-drake', 1, ['dragon'], false),
  form('drake-2', 'fx-drake', 2, ['dragon', 'air'], true),
];

function families(): Map<FamilyId, FamilyDef> {
  const out = new Map<FamilyId, FamilyDef>();
  for (const f of FORMS) {
    const fam = out.get(f.familyId) ?? {
      id: f.familyId,
      root: f.id,
      forms: [],
      homeRegion: 'tidewater',
      branching: false,
    };
    fam.forms.push(f.id);
    fam.branching =
      fam.forms.length > new Set(fam.forms.map((id) => FORMS.find((x) => x.id === id)?.stage)).size;
    out.set(f.familyId, fam);
  }
  return out;
}

export function fixtureDb(): NpcTeamDb {
  return {
    families: families(),
    forms: new Map(FORMS.map((f) => [f.id, f])),
    moves: fxCatalog(),
    archetypes: new Map(ELEMENT_TREES.entries.map((a: ArchetypeDef) => [a.id, a])),
    calls: CONTENT.calls,
    typeChart: CONTENT.typeChart,
  };
}

export const FAMILY_IDS = ['fx-tri', 'fx-duo', 'fx-solo', 'fx-fork', 'fx-stone', 'fx-wisp', 'fx-drake'];

export const member = (family: string, extra: Partial<TeamMemberTemplate> = {}): TeamMemberTemplate => ({
  familyId: familyId(family),
  ...extra,
});

/** A six-member team with authored moves, talents and held items. */
export function fullTeam(): TeamMemberTemplate[] {
  const auth = (...ids: string[]) => ids.map(moveId);
  return [
    member('fx-tri', {
      moves: auth('water-attack-2', 'ice-attack-1', 'water-status-2'),
      talents: ['flamekeeper-kindle', 'stoneguard-pebble-hide', 'skydancer-updraft'].map((t) => t as never),
      heldItem: 'fx-shell-charm' as never,
    }),
    member('fx-duo', { heldItem: 'fx-ember-ring' as never, talents: ['flamekeeper-kindle' as never] }),
    member('fx-fork', { heldItem: 'fx-shell-charm' as never }),
    member('fx-stone', { talents: ['stoneguard-bedrock' as never, 'stoneguard-pebble-hide' as never] }),
    member('fx-wisp'),
    member('fx-drake'),
  ];
}

let counter = 0;
export function trainer(
  role: TrainerRole,
  members: TeamMemberTemplate[],
  o: Partial<Omit<TrainerDef, 'role'>> = {},
): TrainerDef {
  counter++;
  return {
    id: trainerId(`fx-trainer-${counter}`),
    name: 'Fixture',
    title: 'Fixture',
    role,
    regionId: 'tidewater',
    relLevel: [500, 500],
    storyPos: 500,
    classId: 'warden' as never,
    aiProfile: 'fixture',
    team: { members },
    format: 'singles',
    intro: [],
    defeat: [],
    ...o,
  };
}

export type { MoveId };
export const fid = formId;
