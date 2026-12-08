/**
 * Iron Capital's story (track S5): the scenes, where they play, the region's story gate and
 * objectives, its minor speakers and the trainer ids its battles name. The story data that
 * gathers every region's story reads `IRON_CAPITAL_STORY`.
 */
import {
  IRON_CAPITAL_CORE_FLAGS,
  IRON_CAPITAL_OBJECTIVES,
  IRON_CAPITAL_SCENE_HOOKS,
  IRON_CAPITAL_STORY_GATE,
} from './hooks';
import { IRON_CAPITAL_SPEAKERS } from './speakers';
import { IRON_CAPITAL_SCENES, IRON_CAPITAL_TRAINERS } from './spine';

export * from './hooks';
export * from './intro';
export { speakerName } from './names';
export { IRON_CAPITAL_RIVALS } from './rivals';
export { IRON_CAPITAL_SPEAKERS } from './speakers';
export * from './spine';
export * from './world';

export const IRON_CAPITAL_STORY = {
  regionId: 'iron-capital',
  scenes: IRON_CAPITAL_SCENES,
  gate: IRON_CAPITAL_STORY_GATE,
  coreFlags: IRON_CAPITAL_CORE_FLAGS,
  objectives: IRON_CAPITAL_OBJECTIVES,
  sceneHooks: IRON_CAPITAL_SCENE_HOOKS,
  speakers: IRON_CAPITAL_SPEAKERS,
  trainers: Object.values(IRON_CAPITAL_TRAINERS),
} as const;
