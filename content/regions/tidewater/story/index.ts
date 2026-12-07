/**
 * Tidewater's story (track S4): the scenes, where they play, the region's story gate and
 * objectives, its minor speakers and the trainer ids its battles name. The story data that
 * gathers every region's story reads `TIDEWATER_STORY`.
 */
import type { EventCmd } from '../../../../src/contracts/story';
import { CAST } from '../../../story/cast';
import { CHAPTER_0_SCENES } from '../../../story/hub/chapter0';
import { withSpeakerNames } from '../../../story/hub/script';
import {
  TIDEWATER_CORE_FLAGS,
  TIDEWATER_OBJECTIVES,
  TIDEWATER_SCENE_HOOKS,
  TIDEWATER_STORY_GATE,
} from './hooks';
import { TIDEWATER_SPEAKERS } from './speakers';
import { TIDEWATER_SCENES, TIDEWATER_TRAINERS } from './spine';

export * from './hooks';
export { TIDEWATER_FLAVOUR } from './rivals';
export { TIDEWATER_SPEAKERS } from './speakers';
export * from './spine';

export const TIDEWATER_STORY = {
  regionId: 'tidewater',
  scenes: TIDEWATER_SCENES,
  gate: TIDEWATER_STORY_GATE,
  coreFlags: TIDEWATER_CORE_FLAGS,
  objectives: TIDEWATER_OBJECTIVES,
  sceneHooks: TIDEWATER_SCENE_HOOKS,
  speakers: TIDEWATER_SPEAKERS,
  trainers: Object.values(TIDEWATER_TRAINERS),
} as const;

/** A speaker's display name: the cast's, Tidewater's minor speakers', or the id itself. */
export function speakerName(id: string): string {
  return CAST.find((c) => c.id === id)?.name ?? TIDEWATER_SPEAKERS.find((s) => s.id === id)?.name ?? id;
}

/**
 * The script of one slice scene (chapter 0 or Tidewater) as the world's interpreter runs it,
 * speakers shown by name; null for an unknown id. The slice plays one scene on request
 * (`?scene=slice&story=<id>`) until the story runtime is wired into the world.
 */
export function sliceSceneScript(id: string): { region: 'hub' | 'tidewater'; script: EventCmd[] } | null {
  const s = [...CHAPTER_0_SCENES, ...TIDEWATER_SCENES].find((x) => x.id === id);
  if (!s || (s.regionId !== 'hub' && s.regionId !== 'tidewater')) return null;
  return { region: s.regionId, script: withSpeakerNames(s.script, speakerName) };
}
