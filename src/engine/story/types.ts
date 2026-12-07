/**
 * The story engine's input data. The types are the contract's (src/contracts/story.ts,
 * moved by track I2) and are re-exported here for existing callers.
 */
export type {
  BeatNo,
  ObjectiveDef,
  RegionStoryDef,
  ScheduleConstraint,
  StoryData,
} from '../../contracts/story';

/** Beats per rival; fixed by the contract's `BeatNo`. */
export const BEATS_PER_RIVAL = 3;
export const BEATS = [1, 2, 3] as const;
