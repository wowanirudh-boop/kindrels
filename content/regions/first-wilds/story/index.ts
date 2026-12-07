/**
 * First Wilds' story (track S5; bible §6.1, chapter 8): the scenes, where they play, the
 * region's story gate and objectives, its minor speakers, the rivals' parts and the trainer
 * ids its battles name. The story data that gathers every region's story reads
 * `FIRST_WILDS_STORY`.
 */
import {
  FIRST_WILDS_CORE_FLAGS,
  FIRST_WILDS_OBJECTIVES,
  FIRST_WILDS_SCENE_HOOKS,
  FIRST_WILDS_STORY_GATE,
} from './hooks';
import { FIRST_WILDS_SPEAKERS } from './speakers';
import { FIRST_WILDS_SCENES, FIRST_WILDS_TRAINERS } from './spine';

export * from './hooks';
export { speakerName } from './names';
export * from './rivals';
export { FIRST_WILDS_SPEAKERS } from './speakers';
export * from './spine';
export * from './world';

export const FIRST_WILDS_STORY = {
  regionId: 'first-wilds',
  scenes: FIRST_WILDS_SCENES,
  gate: FIRST_WILDS_STORY_GATE,
  coreFlags: FIRST_WILDS_CORE_FLAGS,
  objectives: FIRST_WILDS_OBJECTIVES,
  sceneHooks: FIRST_WILDS_SCENE_HOOKS,
  speakers: FIRST_WILDS_SPEAKERS,
  trainers: Object.values(FIRST_WILDS_TRAINERS),
} as const;
