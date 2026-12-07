/**
 * The story engine's input data (story draft §3.4–3.7, §4). Everything that depends on the
 * owner's story answers (owner question M3: the rivals, their beats, the chapters and the
 * ordering constraints) arrives here as data; the engine hard-codes no names and no counts.
 */
import type { AreaId, RegionId, RivalId, SceneId } from '../../contracts/ids';
import type {
  ChapterDef,
  FlagExpr,
  GlobalChapter,
  RivalBeat,
  RivalSlot,
  StoryScene,
} from '../../contracts/story';

/** A region's story gate: the travel desk reads `coreDone` (story draft §4 `isCoreStoryDone`). */
export interface RegionStoryDef {
  regionId: RegionId;
  /** True once the region's core story (championship included) is done. */
  coreDone: FlagExpr;
}

/**
 * An ordering rule for the rival-beat scheduler. `before: N` means the beat plays during an
 * expedition that ends no later than chapter N opens (expedition index ≤ chapter N's count),
 * the shape REVIEW.md D8 needs ("rival R's beat 3 comes before chapter 3"). `after: N` means
 * the beat plays after chapter N has opened (index > chapter N's count).
 */
export interface ScheduleConstraint {
  rivalId: RivalId;
  beat: 1 | 2 | 3;
  before?: GlobalChapter;
  after?: GlobalChapter;
}

/** One row of the objective table (the MVP's "Next:" pattern, story draft D2). */
export interface ObjectiveDef {
  id: string;
  /** Where the objective applies; absent means anywhere. */
  scope?: RegionId | 'hub';
  /** Active while this holds and `done` does not. */
  when: FlagExpr;
  done: FlagExpr;
  /** A string-table key, not prose. */
  text: string;
  at: AreaId | null;
}

export interface StoryData {
  /** The standard regions, played in any order; a region's expedition index is 1-based. */
  standardRegions: readonly RegionId[];
  /** The advanced regions in play order. */
  advancedRegions: readonly RegionId[];
  regions: readonly RegionStoryDef[];
  /** The rival roster, in display order. */
  rivals: readonly RivalId[];
  /** The rival slots each standard region opens with `story.rivalSlot` (story draft §3.7). */
  rivalSlots: readonly RivalSlot[];
  scenes: readonly StoryScene[];
  rivalBeats: readonly RivalBeat[];
  chapters: readonly ChapterDef[];
  constraints: readonly ScheduleConstraint[];
  objectives: readonly ObjectiveDef[];
  /** The scene that ends the story. */
  epilogueSceneId: SceneId;
}

/** Beats per rival; fixed by the contract's `RivalBeat.beat: 1 | 2 | 3`. */
export const BEATS_PER_RIVAL = 3;
export const BEATS = [1, 2, 3] as const;
export type BeatNo = (typeof BEATS)[number];
