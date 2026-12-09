/**
 * Fjord's story (track S5): the scenes, where they play, the region's story gate and
 * objectives, its minor speakers and the trainer ids its battles name. The story data that
 * gathers every region's story reads `FJORD_STORY`.
 */
import { FJORD_CORE_FLAGS, FJORD_OBJECTIVES, FJORD_SCENE_HOOKS, FJORD_STORY_GATE } from './hooks';
import { FJORD_SPEAKERS } from './speakers';
import { FJORD_SCENES, FJORD_TRAINERS } from './spine';

export * from './hooks';
export { speakerName } from './names';
export { FJORD_FLAVOUR } from './rivals';
export * from './routes';
export { FJORD_SPEAKERS } from './speakers';
export * from './spine';
export * from './world';

export const FJORD_STORY = {
  regionId: 'fjord',
  scenes: FJORD_SCENES,
  gate: FJORD_STORY_GATE,
  coreFlags: FJORD_CORE_FLAGS,
  objectives: FJORD_OBJECTIVES,
  sceneHooks: FJORD_SCENE_HOOKS,
  speakers: FJORD_SPEAKERS,
  trainers: Object.values(FJORD_TRAINERS),
} as const;
