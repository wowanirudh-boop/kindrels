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
  regionId: RegionId | 'hub';
  areaId?: AreaId;
  when: FlagExpr;
  script: EventCmd[];
  /** Flags this scene sets (for the story lint). */
  sets: FlagId[];
}

export interface RivalBeat {
  rivalId: RivalId;
  beat: 1 | 2 | 3;
  sceneId: SceneId;
  champLines: { pre: string[]; post: string[] };
}

export interface ChapterDef {
  chapter: GlobalChapter;
  /** The expedition count that opens it. */
  atCount?: number;
  sceneIds: SceneId[];
}

/** The `story` save slice. Flags are in the separate `flags` slice (C15). */
export interface StoryState {
  clues: ClueId[];
  chaptersSeen: GlobalChapter[];
  rivalRegard: Partial<Record<RivalId, number>>;
}
