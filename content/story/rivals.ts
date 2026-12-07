/**
 * The rival roster (owner answer M3 b: five rivals) and the story engine's rival data:
 * slots per standard region, ordering constraints and championship anchors. The engine
 * hard-codes no count; this is where the game's count is set.
 */
import { type RivalId, rivalId } from '../../src/contracts/ids';
import type { RivalSlot, ScheduleConstraint } from '../../src/contracts/story';

/** The five rivals, in display order. */
export const RIVAL_ROSTER: readonly RivalId[] = ['cassia', 'theo', 'nadia', 'kasimir', 'rafe'].map((r) =>
  rivalId(r),
);

/** The game's rival count (owner answer M3 b). */
export const RIVAL_COUNT = 5;

/** The slots each standard region opens (story draft §3.7). */
export const RIVAL_SLOTS: readonly RivalSlot[] = ['arrival', 'mid', 'preChampionship'];

/**
 * Ordering constraints for the scheduler. None: the draft's one constraint existed because
 * Nadia left the rivals at chapter 3; under the REVIEW D8 fix she stays, and every beat is
 * written to its window (arc.ts `BEAT_WINDOWS`), which holds in every order.
 */
export const RIVAL_CONSTRAINTS: readonly ScheduleConstraint[] = [];

/** A soft request the career simulation weights (story draft §3.7, "anchors"). */
export interface StoryAnchor {
  rivalId: RivalId;
  region: 'global';
  stage: 'final' | 'top3';
}

/** Cassia usually meets the player in the global final; Rafe usually reaches the global top 3. */
export const STORY_ANCHORS: readonly StoryAnchor[] = [
  { rivalId: rivalId('cassia'), region: 'global', stage: 'final' },
  { rivalId: rivalId('rafe'), region: 'global', stage: 'top3' },
];

/** Regard at or above this picks a rival's warm epilogue line. */
export const WARM_REGARD = 3;
