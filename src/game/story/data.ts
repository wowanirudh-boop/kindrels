/**
 * The game's assembled story data (track I7): every region's written scenes, gates and
 * objectives (tracks S4/S5/S6), chapter 0 (I5), and the hub's and rivals' scenes
 * (./hubScenes: hub chapters 1–5, Pip's thread, the rivals' beats, chapter 9 and the epilogue). This is the
 * `StoryData` the engine's `StoryEngine` reads, so `story.rivalSlot` can fill slots from the
 * rival schedule.
 */
import { CANOPY_STORY } from '../../../content/regions/canopy/story';
import { FIRST_WILDS_STORY } from '../../../content/regions/first-wilds/story';
import { FJORD_STORY } from '../../../content/regions/fjord/story';
import { IRON_CAPITAL_STORY } from '../../../content/regions/iron-capital/story';
import { SKY_SHELF_STORY } from '../../../content/regions/sky-shelf/story';
import { STARWELL_STORY } from '../../../content/regions/starwell/story';
import { TERRACE_STORY } from '../../../content/regions/terrace/story';
import { TIDEWATER_STORY } from '../../../content/regions/tidewater/story';
import { CAST } from '../../../content/story/cast';
import { CHAPTER_0, CHAPTER_0_SCENES } from '../../../content/story/hub/chapter0';
import { PIP_SCENES } from '../../../content/story/pip';
import { RIVAL_CONSTRAINTS, RIVAL_ROSTER, RIVAL_SLOTS } from '../../../content/story/rivals';
import { ADVANCED_REGION_IDS, type RegionId, STANDARD_REGION_IDS, sceneId } from '../../contracts/ids';
import type {
  ChapterDef,
  GlobalChapter,
  ObjectiveDef,
  RegionStoryDef,
  SpeakerDef,
  StoryData,
  StoryScene,
} from '../../contracts/story';
import { EPILOGUE_SCENE_ID, NARRATOR, storyHub, storyRivalBeats } from './hubScenes';

/** One region's story as its track exports it (`<REGION>_STORY`). */
export interface RegionStory {
  regionId: string;
  scenes: readonly StoryScene[];
  gate: RegionStoryDef;
  coreFlags: readonly string[];
  objectives: readonly ObjectiveDef[];
  speakers: readonly SpeakerDef[];
}

/** Every region's story, in region order. */
export const REGION_STORIES: readonly RegionStory[] = [
  TIDEWATER_STORY,
  TERRACE_STORY,
  STARWELL_STORY,
  FJORD_STORY,
  CANOPY_STORY,
  SKY_SHELF_STORY,
  IRON_CAPITAL_STORY,
  FIRST_WILDS_STORY,
];

export function regionStory(regionId: RegionId | string): RegionStory | null {
  return REGION_STORIES.find((r) => r.regionId === regionId) ?? null;
}

/** The advanced chapters (6–8): seen when the region's arrival plays. */
function advancedChapters(): ChapterDef[] {
  return ADVANCED_REGION_IDS.map((r, i) => {
    const arrival = regionStory(r)?.scenes[0];
    if (!arrival) throw new Error(`advanced region "${r}" has no scenes`);
    return { chapter: (6 + i) as GlobalChapter, sceneIds: [arrival.id] };
  });
}

let cached: StoryData | null = null;

/** The whole game's story data (built once). */
export function gameStoryData(): StoryData {
  if (cached) return cached;
  const hub = storyHub();
  const beats = storyRivalBeats();
  const chapters: ChapterDef[] = [
    { ...CHAPTER_0, sceneIds: [...CHAPTER_0.sceneIds] },
    ...hub.chapters.filter((c) => c.chapter <= 5),
    ...advancedChapters(),
    ...hub.chapters.filter((c) => c.chapter === 9),
  ];
  cached = {
    standardRegions: [...STANDARD_REGION_IDS],
    advancedRegions: [...ADVANCED_REGION_IDS],
    regions: REGION_STORIES.map((r) => r.gate),
    rivals: RIVAL_ROSTER,
    rivalSlots: RIVAL_SLOTS,
    scenes: [
      ...CHAPTER_0_SCENES,
      ...hub.scenes,
      ...REGION_STORIES.flatMap((r) => r.scenes),
      // Pip's beat in each region (track STORY2), after the region's own scenes.
      ...PIP_SCENES.filter((s) => s.regionId !== 'hub'),
      ...beats.scenes,
    ],
    rivalBeats: beats.beats,
    chapters,
    constraints: RIVAL_CONSTRAINTS,
    objectives: REGION_STORIES.flatMap((r) => r.objectives),
    epilogueSceneId: EPILOGUE_SCENE_ID,
  };
  return cached;
}

/** A speaker's display name: the cast's, any region's minor speakers', or the id itself. */
export function storySpeakerName(id: string): string {
  if (id === NARRATOR) return '';
  const c = CAST.find((m) => m.id === id);
  if (c) return c.name;
  for (const r of REGION_STORIES) {
    const s = r.speakers.find((x) => x.id === id);
    if (s) return s.name;
  }
  return id;
}

/** A scene by id. */
export function storyScene(id: string): StoryScene | null {
  return gameStoryData().scenes.find((s) => s.id === sceneId(id)) ?? null;
}
