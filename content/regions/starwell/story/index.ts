/**
 * Starwell's story (track S5): the scenes, where they play, the region's story gate and
 * objectives, its minor speakers and the trainer ids its battles name. The story data that
 * gathers every region's story reads `STARWELL_STORY`.
 */
import { STARWELL_CORE_FLAGS, STARWELL_OBJECTIVES, STARWELL_SCENE_HOOKS, STARWELL_STORY_GATE } from './hooks';
import { STARWELL_SPEAKERS } from './speakers';
import { STARWELL_SCENES, STARWELL_TRAINERS } from './spine';

export * from './hooks';
export { speakerName } from './names';
export { STARWELL_FLAVOUR } from './rivals';
export { STARWELL_SPEAKERS } from './speakers';
export * from './spine';
export * from './world';

export const STARWELL_STORY = {
  regionId: 'starwell',
  scenes: STARWELL_SCENES,
  gate: STARWELL_STORY_GATE,
  coreFlags: STARWELL_CORE_FLAGS,
  objectives: STARWELL_OBJECTIVES,
  sceneHooks: STARWELL_SCENE_HOOKS,
  speakers: STARWELL_SPEAKERS,
  trainers: Object.values(STARWELL_TRAINERS),
} as const;
