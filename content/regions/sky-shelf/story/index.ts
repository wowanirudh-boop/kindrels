/**
 * Sky Shelf's story (track S5): the scenes, where they play, the region's story gate and
 * objectives, its minor speakers and the trainer ids its battles name. The story data that
 * gathers every region's story reads `SKY_SHELF_STORY`.
 */
import {
  SKY_SHELF_CHAPTER,
  SKY_SHELF_CORE_FLAGS,
  SKY_SHELF_OBJECTIVES,
  SKY_SHELF_SCENE_HOOKS,
  SKY_SHELF_STORY_GATE,
} from './hooks';
import { SKY_SHELF_SPEAKERS } from './speakers';
import { SKY, SKY_SHELF_SCENES, SKY_SHELF_TRAINERS } from './spine';

export * from './hooks';
export * from './intro';
export { speakerName } from './names';
export { SKY_SHELF_SPEAKERS } from './speakers';
export * from './spine';
export * from './world';

export const SKY_SHELF_STORY = {
  regionId: 'sky-shelf',
  scenes: SKY_SHELF_SCENES,
  gate: SKY_SHELF_STORY_GATE,
  coreFlags: SKY_SHELF_CORE_FLAGS,
  objectives: SKY_SHELF_OBJECTIVES,
  sceneHooks: SKY_SHELF_SCENE_HOOKS,
  speakers: SKY_SHELF_SPEAKERS,
  trainers: Object.values(SKY_SHELF_TRAINERS),
  chapter: SKY_SHELF_CHAPTER,
  handoff: SKY.ledger,
} as const;
