/**
 * Terrace's story (track S5): the scenes, where they play, the region's story gate and
 * objectives, its minor speakers and the trainer ids its battles name. The story data that
 * gathers every region's story reads `TERRACE_STORY`.
 */
import { TERRACE_CORE_FLAGS, TERRACE_OBJECTIVES, TERRACE_SCENE_HOOKS, TERRACE_STORY_GATE } from './hooks';
import { TERRACE_SPEAKERS } from './speakers';
import { TERRACE_SCENES, TERRACE_TRAINERS } from './spine';

export * from './hooks';
export * from './intro';
export { speakerName } from './names';
export { TERRACE_FLAVOUR } from './rivals';
export { TERRACE_SPEAKERS } from './speakers';
export * from './spine';
export * from './world';

export const TERRACE_STORY = {
  regionId: 'terrace',
  scenes: TERRACE_SCENES,
  gate: TERRACE_STORY_GATE,
  coreFlags: TERRACE_CORE_FLAGS,
  objectives: TERRACE_OBJECTIVES,
  sceneHooks: TERRACE_SCENE_HOOKS,
  speakers: TERRACE_SPEAKERS,
  trainers: Object.values(TERRACE_TRAINERS),
} as const;
