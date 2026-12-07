/**
 * The pilot forms with their real talent assignments (`content/archetypes/pilot.ts`) and the 24
 * content trees, plus the evolution edges of the pilot families, for the talent tests.
 */
import { PILOT_TALENTS } from '../../../content/archetypes/pilot';
import { CONTENT } from '../../../content/index';
import type { ContentDb } from '../../../src/contracts/content';
import type { EvolutionEdge, FormDef, FormStage } from '../../../src/contracts/form';
import {
  type ArchetypeId,
  type FormId,
  formId,
  type KindrelUid,
  type TypeId,
  trainerId,
} from '../../../src/contracts/ids';
import type { Kindrel } from '../../../src/contracts/kindrel';
import type { TalentNodeDef } from '../../../src/contracts/talent';
import { createKindrel } from '../../../src/engine/progression/kindrel';
import { fxForm } from '../../../src/engine/progression/learnsets/catalog.fixture';

/** [form, family, stage, types, evolves to] for the 30 pilot forms. */
const PILOT: [string, string, FormStage, TypeId[], string[]][] = [
  ['brimbub', 'brimbub', 1, ['fire', 'poison'], ['brimboil']],
  ['brimboil', 'brimbub', 2, ['fire', 'poison'], []],
  ['curlguard', 'curlguard', 1, ['fighting', 'metal'], ['platefist']],
  ['platefist', 'curlguard', 2, ['fighting', 'metal'], []],
  ['dripseed', 'dripseed', 1, ['grass'], ['stiltsprout']],
  ['stiltsprout', 'dripseed', 2, ['grass', 'water'], ['mangrovern']],
  ['mangrovern', 'dripseed', 3, ['grass', 'water'], []],
  ['echolet', 'echolet', 1, ['normal'], ['choirwing', 'hushfang']],
  ['choirwing', 'echolet', 2, ['psychic'], []],
  ['hushfang', 'echolet', 2, ['dark'], []],
  ['kiteray', 'kiteray', 1, ['dragon'], ['raydrake']],
  ['raydrake', 'kiteray', 2, ['dragon', 'air'], ['vaultmanta']],
  ['vaultmanta', 'kiteray', 3, ['dragon', 'air'], []],
  ['narwee', 'narwee', 1, ['water', 'ice'], ['spirewhal']],
  ['spirewhal', 'narwee', 2, ['water', 'ice'], []],
  ['nutgrub', 'nutgrub', 1, ['bug'], ['seedroller']],
  ['seedroller', 'nutgrub', 2, ['bug', 'grass'], ['grovescarab']],
  ['grovescarab', 'nutgrub', 3, ['bug', 'grass'], []],
  ['puffwick', 'puffwick', 1, ['water'], ['beaconbill']],
  ['beaconbill', 'puffwick', 2, ['water', 'light'], []],
  ['raggard', 'raggard', 1, ['ghost'], ['pennantom']],
  ['pennantom', 'raggard', 2, ['ghost', 'air'], []],
  ['sandsift', 'sandsift', 1, ['terra'], ['duneloop']],
  ['duneloop', 'sandsift', 2, ['terra'], ['starcoil']],
  ['starcoil', 'sandsift', 3, ['terra', 'astra'], []],
  ['slateling', 'slateling', 1, ['normal'], ['ledgehorn']],
  ['ledgehorn', 'slateling', 2, ['normal', 'rock'], ['tierback']],
  ['tierback', 'slateling', 3, ['normal', 'rock'], []],
  ['zapsand', 'zapsand', 1, ['rock', 'electric'], ['glasstorm']],
  ['glasstorm', 'zapsand', 2, ['rock', 'electric'], []],
];

export const PILOT_FORM_IDS = PILOT.map(([id]) => id);

function pilotForm([id, family, stage, types, to]: (typeof PILOT)[number]): FormDef {
  const t = PILOT_TALENTS[id];
  if (!t) throw new Error(`no pilot talents for ${id}`);
  const evolutions: EvolutionEdge[] = to.map((x) => ({ to: formId(x), ep: 100, conditions: [] }));
  return {
    ...fxForm(id, types, [], to.length === 0),
    familyId: family as never,
    stage,
    talentPaths: t.talentPaths as unknown as readonly [ArchetypeId, ArchetypeId, ArchetypeId],
    talentExtras: t.talentExtras as unknown as TalentNodeDef[],
    evolutions,
  };
}

/** A database with the pilot forms and the content trees (no moves: evolution keeps an empty library). */
export function pilotDb(): ContentDb {
  return {
    ...CONTENT,
    forms: new Map(PILOT.map((p) => [formId(p[0]), pilotForm(p)])),
  };
}

export const fid = (s: string): FormId => formId(s);

let n = 0;
/** A fresh pilot Kindrel at a level, with no talents. */
export function pilotKindrel(db: ContentDb, form: string, level: number): Kindrel {
  n++;
  return createKindrel(
    {
      uid: `t14-${n}` as KindrelUid,
      formId: formId(form),
      level,
      capture: {
        method: 'beam',
        regionId: 'tidewater',
        gameDay: 1,
        realTime: 0,
        level,
        formId: formId(form),
        originalTrainer: trainerId('player'),
      },
    },
    db,
  );
}
