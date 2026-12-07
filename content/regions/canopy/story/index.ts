/**
 * Canopy's story (track S5): the scenes, where they play, the region's story gate and
 * objectives, its minor speakers and the trainer ids its battles name. The story data that
 * gathers every region's story reads `CANOPY_STORY`. Wiring the triggers into the playable
 * slice is not this track's (the integrator's).
 */
import { CANOPY_CORE_FLAGS, CANOPY_OBJECTIVES, CANOPY_SCENE_HOOKS, CANOPY_STORY_GATE } from './hooks';
import { CANOPY_SPEAKERS } from './speakers';
import { CANOPY_SCENES, CANOPY_TRAINERS } from './spine';

export * from './hooks';
export { canopySpeakerName } from './names';
export { CANOPY_FLAVOUR } from './rivals';
export { CANOPY_SPEAKERS } from './speakers';
export * from './spine';
export * from './world';

export const CANOPY_STORY = {
  regionId: 'canopy',
  scenes: CANOPY_SCENES,
  gate: CANOPY_STORY_GATE,
  coreFlags: CANOPY_CORE_FLAGS,
  objectives: CANOPY_OBJECTIVES,
  sceneHooks: CANOPY_SCENE_HOOKS,
  speakers: CANOPY_SPEAKERS,
  trainers: Object.values(CANOPY_TRAINERS),
} as const;
