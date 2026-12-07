/**
 * Story (story draft §4; REVIEW.md C15). Rival and faction ids stay open until the story
 * bible is approved (owner question M3). Scripts use world-regions' command language.
 */
import type { AreaId, ClueId, FactionId, FlagId, RegionId, RivalId, SceneId, SpeakerId } from './ids';

/** One script command; world-regions owns the command set (`say`, `choose`, `battle`, ...). */
export interface EventCmd {
  readonly cmd: string;
  readonly [arg: string]: unknown;
}

/** A flag expression in world-regions' language, e.g. 'tidewater-hall-1 && !front-met'. */
export type FlagExpr = string;

/** Global chapters 0–9, keyed to the expedition count. */
export type GlobalChapter = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type RepTier = 'newcomer' | 'known' | 'renowned';
export type RivalSlot = 'arrival' | 'mid' | 'preChampionship';

export interface SpeakerDef {
  id: SpeakerId;
  name: string;
  factionId?: FactionId;
  portrait: string;
  voiceNote: string;
}

/** A script plus its gating. */
export interface StoryScene {
  id: SceneId;
  /**
   * Where the scene plays. `'roaming'` marks a scene with no home region, such as a rival
   * beat, which plays wherever the rival schedule puts it.
   */
  regionId: RegionId | 'hub' | 'roaming';
  areaId?: AreaId;
  when: FlagExpr;
  script: EventCmd[];
  /** Flags this scene sets (for the story lint). */
  sets: FlagId[];
}

/** A rival's beat number; every rival has three. */
export type BeatNo = 1 | 2 | 3;

export interface RivalBeat {
  rivalId: RivalId;
  beat: BeatNo;
  sceneId: SceneId;
  champLines: { pre: string[]; post: string[] };
}

export interface ChapterDef {
  chapter: GlobalChapter;
  /** The expedition count that opens it. */
  atCount?: number;
  sceneIds: SceneId[];
}

// ---- The story engine's data (story draft §3.4–3.7, §4) ----------------------------------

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
  beat: BeatNo;
  before?: GlobalChapter;
  after?: GlobalChapter;
}

/** One row of the objective table (the "Next:" pattern, story draft D2). */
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

/**
 * Everything the story engine reads. What depends on the owner's story answers (owner
 * question M3: the rivals, their beats, the chapters and the ordering constraints) arrives
 * here as data; the engine hard-codes no names and no counts.
 */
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

/** One beat placed by the rival scheduler. */
export interface ScheduledBeat {
  rivalId: RivalId;
  beat: BeatNo;
  /** 1-based expedition index among the standard regions. */
  index: number;
  slot: RivalSlot;
}

/** The rival-beat schedule of one save, keyed to expedition indices, never to regions. */
export interface RivalSchedule {
  indexCount: number;
  /** Sorted by index, then slot order, then roster order. */
  beats: readonly ScheduledBeat[];
}

/** A beat already played: the scheduler keeps it where it was. */
export interface PinnedBeat {
  rivalId: RivalId;
  beat: BeatNo;
  index: number;
}

/** The `story` save slice. Flags are in the separate `flags` slice (C15). */
export interface StoryState {
  clues: ClueId[];
  chaptersSeen: GlobalChapter[];
  rivalRegard: Partial<Record<RivalId, number>>;
  /**
   * The rival schedule, built once per save and kept so a retuned scheduler never moves a
   * beat. Absent in older saves: the engine rebuilds it, pinning the beats already played.
   */
  rivalSchedule?: RivalSchedule;
}
