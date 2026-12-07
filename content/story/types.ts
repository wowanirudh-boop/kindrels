/**
 * Shapes of the story bible's data (content/story/bible.md). These extend the story
 * contracts (src/contracts/story.ts) with what the bible fixes for writers: who a
 * character is, how they speak, sample lines, rival arcs and epilogue lines. The game's
 * scenes reference cast members by `id` (a `SpeakerId`). Plain data: no packs.
 */
import type { FactionId, RegionId, RivalId, SpeakerId } from '../../src/contracts/ids';
import type { BeatNo, GlobalChapter, SpeakerDef } from '../../src/contracts/story';

/** One dialogue box: 1–3 lines of at most 90 characters (the tone lint). */
export type DialogueBox = readonly string[];

/** Where a character can appear: a region, or the university hub. */
export type StoryPlace = RegionId | 'hub';

export type CastRole = 'mentor' | 'rival' | 'faction-leader' | 'regional-lead';

interface CastBase extends SpeakerDef {
  role: CastRole;
  /** Home region, or the hub for university people. */
  home: StoryPlace;
  /** Every place the bible lets them appear in the main story. */
  appears: readonly StoryPlace[];
  /** One sentence: who they are. */
  summary: string;
  /** Three sample dialogue boxes in their voice. */
  sampleLines: readonly DialogueBox[];
}

export interface MentorCast extends CastBase {
  role: 'mentor';
}

/** The rivals' personalities, from the design document's seven examples. */
export type RivalPersonality = 'prodigy' | 'researcher' | 'idealist' | 'pragmatist' | 'underdog';

export interface RivalCast extends CastBase {
  role: 'rival';
  rivalId: RivalId;
  personality: RivalPersonality;
  /** Their philosophy, in their own words. */
  philosophy: string;
  /** What each beat does; beats are region-neutral and keyed to the rival's own appearances. */
  beats: Readonly<Record<BeatNo, string>>;
  /** Their part in the advanced regions. */
  advanced: Partial<Readonly<Record<RegionId, string>>>;
  /** Their fate in the one ending. */
  fate: string;
  /** Epilogue box by regard: `warm` when the rival's regard is at or above the threshold. */
  epilogue: { warm: DialogueBox; cool: DialogueBox };
}

export interface LeaderCast extends CastBase {
  role: 'faction-leader';
  factionId: FactionId;
  /** The one clear sentence that argues the faction's case. */
  case: string;
  /** What they are right about (the tone rule: every leader is right about something). */
  rightAbout: string;
  /**
   * Epilogue box by the player's stance at their confrontation: `heard` when the player
   * chose to hear them out, `opposed` otherwise. Both are kind; neither is a second ending.
   */
  epilogue: { heard: DialogueBox; opposed: DialogueBox };
}

export interface RegionalLeadCast extends CastBase {
  role: 'regional-lead';
  /** The local faction they lead or speak for, if any. */
  factionId?: FactionId;
  /** Epilogue box: where they are now. */
  epilogue: DialogueBox;
}

export type CastMember = MentorCast | RivalCast | LeaderCast | RegionalLeadCast;

// ---- Factions -----------------------------------------------------------------------------

/**
 * `global`: the Ascendancy and the Dominion, active across the world, fully revealed only in
 * the advanced regions. `regional`: a movement with a home standard region that returns in
 * the advanced regions. `local`: a group of one region only.
 */
export type FactionScope = 'global' | 'regional' | 'local';

export interface FactionDef {
  id: FactionId;
  name: string;
  scope: FactionScope;
  /** The region whose local plot it drives (regional and local factions). */
  home?: RegionId;
  /** The cast member who leads or speaks for it. */
  leader: SpeakerId;
  /** False for groups with no villain role (story draft §3.2: not every plot needs one). */
  antagonist: boolean;
  concern: string;
  method: string;
}

/** How much of a global faction a region shows. Standard regions show it only in part. */
export type Reveal = 'partial' | 'full';

export interface RegionFactions {
  regionId: RegionId;
  /** Standard regions: 1–2 (owner answer M3 d). */
  local: readonly FactionId[];
  /** The one global faction active here. */
  global: FactionId;
  reveal: Reveal;
  /** What the player sees of the global faction here. */
  presence: string;
  /** Advanced regions: other factions that take part here. */
  alsoPresent?: readonly FactionId[];
}

// ---- The arc -----------------------------------------------------------------------------

export interface ChapterOutline {
  chapter: GlobalChapter;
  /** The expedition count that opens it; absent for the advanced-region chapters. */
  atCount?: number;
  /** Where it plays. */
  place: StoryPlace;
  title: string;
  summary: string;
}

/**
 * Story facts a rival beat may rely on. The scheduler gives each rival three distinct
 * expedition indices in rising order, so beat b plays at index b..b+2: always after chapter
 * `after` has opened and before chapter `before` opens. A beat may refer to what those
 * chapters show; anything between needs an `if hub-chapter-N-done` line.
 */
export interface BeatWindow {
  after: GlobalChapter;
  before: GlobalChapter;
}
