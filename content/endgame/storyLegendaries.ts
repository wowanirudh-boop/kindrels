/**
 * The story battles of the story-linked legendaries (story bible §1 rule 6; design document §4
 * v0.56; track LEGENDS). Each is a trainer battle with one Kindrel, the legendary itself, so it
 * is fought in the story and can never be captured there (capture is the rare expedition's,
 * `./legendaries.ts`). The scene that plays the battle sets the flag its site requires
 * (`STORY_LEGENDARY_FLAGS`).
 *
 * The Loom's guardian already has its trainer in Canopy's data (`canopy-loom-guardian`); the
 * other three are here, under the ids their scenes name. Levels sit at the story beat: the
 * Elder before Terrace's confrontation, the tomb guardian at Starwell's confrontation, the
 * Firstborn after the First Wilds' last boss.
 */
import { classId, type FamilyId, formId, type TrainerId } from '../../src/contracts/ids';
import type { TrainerDef } from '../../src/contracts/trainer';
import { STORY_LEGENDARY_TRAINERS } from './legendaries';

function ancient(o: {
  id: string;
  name: string;
  regionId: TrainerDef['regionId'];
  rel: [number, number];
  story: number;
  family: string;
  intro: string;
  defeat: string;
}): TrainerDef {
  const def: TrainerDef = {
    id: o.id as TrainerId,
    name: o.name,
    title: 'Ancient',
    role: 'story',
    regionId: o.regionId,
    relLevel: o.rel,
    storyPos: o.story,
    classId: classId('warden'),
    aiProfile: 'defensive',
    team: { members: [{ familyId: o.family as FamilyId, formOverride: formId(o.family) }] },
    format: 'singles',
    intro: [o.intro],
    defeat: [o.defeat],
  };
  return Object.freeze(def);
}

/** The final form each story legendary trainer fields, also the ID of its family. */
export const STORY_LEGENDARY_FAMILIES = Object.freeze({
  elder: 'dewmantle',
  tombGuardian: 'gorgipede',
  loomGuardian: 'mournloom',
  firstborn: 'yorelume',
});

export const STORY_LEGENDARY_TRAINER_DEFS: readonly TrainerDef[] = Object.freeze([
  ancient({
    id: STORY_LEGENDARY_TRAINERS.elder,
    name: 'The Elder',
    regionId: 'terrace',
    rel: [500, 520],
    story: 560,
    family: STORY_LEGENDARY_FAMILIES.elder,
    intro: 'The Elder rises out of the dark, its crystal humming with the rig. It does not know you.',
    defeat: 'The hum fades. The Elder folds back into its moss and breathes slowly again.',
  }),
  ancient({
    id: STORY_LEGENDARY_TRAINERS.tombGuardian,
    name: 'The tomb guardian',
    regionId: 'starwell',
    rel: [600, 620],
    story: 720,
    family: STORY_LEGENDARY_FAMILIES.tombGuardian,
    intro: 'Stone lintels grind apart, segment after segment. The guardian of the tombs rears up.',
    defeat: 'It coils back beneath the dais. The wells are quiet, and so is it.',
  }),
  ancient({
    id: STORY_LEGENDARY_TRAINERS.firstborn,
    name: 'The Firstborn',
    regionId: 'first-wilds',
    rel: [760, 780],
    story: 880,
    family: STORY_LEGENDARY_FAMILIES.firstborn,
    intro: 'The first Kindrel lifts its crowned head from the roots and looks at what you have lived.',
    defeat: 'It lowers its head. Not beaten: satisfied. Change is earned, never given.',
  }),
]);
