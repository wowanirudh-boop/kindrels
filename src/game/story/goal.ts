/**
 * The current goal (track STORY1): one short line the player can always see (the HUD's goal
 * pill) or recall (the menu), worked out from the save each time it is asked. Pure, so it is
 * tested without the game (tests/sim/story/goal.test.ts).
 *
 * The goal follows the game's spine, first match wins:
 *
 * 1. chapter 0's opening not played: talk to Professor Ashdown (she gives the first partner);
 * 2. a partner but chapter 0 not over: the practice catch with Theo;
 * 3. no expedition under way: book a trip at the travel desk;
 * 4. an expedition, the player still on campus: go through that region's gate;
 * 5. in the region with no partner yet (an old save): meet the keeper at the region's gate;
 * 6. a hall not yet won: win the next hall's crest (halls are taken in order);
 * 7. every crest won: enter the championship at the region's venue;
 * 8. the championship won: finish the region's story, else head back to campus.
 *
 * The region's story objective (the story's own "next" table, `nextObjective`) rides along as a
 * second line, so the story and the halls can both be followed.
 */
import { type FlagId, REGION_IDS, type RegionId, STANDARD_REGION_IDS } from '../../contracts/ids';
import type { ObjectiveDef } from '../../contracts/story';
import type { FlagState, WorldState } from '../../contracts/world';
import { nextObjective } from '../../engine/story/objectives';
import { championshipFlag, regionStatus } from '../../engine/world/travel/regions';

/** The flag chapter 0 sets at its end (content/story/hub/chapter0.ts). */
const CHAPTER_0_DONE = 'hub-chapter-0-done';

export interface Goal {
  /** A stable id for the goal's kind (changes when the goal changes kind). */
  key: string;
  /** The goal: one short sentence. */
  text: string;
  /** The story's own next step, or a helpful detail; may be absent. */
  detail?: string;
}

export interface GoalState {
  flags: FlagState;
  world: WorldState;
  hasPartner: boolean;
  /** The region of the area the player stands in ('hub' on campus). */
  here: RegionId | 'hub' | undefined;
}

/** What the goal reads from the game's data; injected so the goal stays pure. */
export interface GoalData {
  regionName(id: RegionId): string;
  /** The campus gate to a region, e.g. "east gate"; undefined when unknown. */
  gateTo(id: RegionId): string | undefined;
  areaName(id: string): string | undefined;
  /** The region's halls in story order, with the area each stands in. */
  halls(id: RegionId, flags: FlagState): readonly { id: string; areaId: string; won: boolean }[];
  venue(id: RegionId): string | undefined;
  objectives(id: RegionId): readonly ObjectiveDef[];
}

/** A region's story objective as a short line, or undefined. */
export function storyStep(s: GoalState, d: GoalData, region: RegionId): string | undefined {
  const o = nextObjective(d.objectives(region), s.flags, region);
  if (!o || /\.(championship|handoff)$/.test(o.text)) return undefined;
  const where = o.at ? d.areaName(o.at) : undefined;
  if (!where) return undefined;
  return /\.arrive$/.test(o.text) ? `Story: arrive in ${where}.` : `Story: head to ${where}.`;
}

function completeCount(world: WorldState): number {
  return REGION_IDS.filter((id) => regionStatus(world, id) === 'complete').length;
}

/** The goal for this save. */
export function currentGoal(s: GoalState, d: GoalData): Goal {
  const { flags, world } = s;
  if (flags[CHAPTER_0_DONE as FlagId] !== true && !s.hasPartner)
    return { key: 'intro', text: 'Talk to Professor Ashdown.' };

  const active = world.activeRegion;
  if (!active) {
    const done = completeCount(world);
    if (s.hasPartner && flags[CHAPTER_0_DONE as FlagId] !== true && done === 0)
      return {
        key: 'practice',
        text: 'Talk to Theo by the garden for a practice catch.',
        detail: 'He stands west of the path, near the flowerbeds.',
      };
    if (done === 0)
      return {
        key: 'first-trip',
        text: 'Book your first trip at the travel desk.',
        detail: s.hasPartner
          ? 'The desk is up the path, under the university.'
          : 'Your first Kindrel partner waits in the region you pick.',
      };
    if (done >= REGION_IDS.length)
      return { key: 'all-done', text: 'Every region is complete. The Atlas board has more.' };
    const standardLeft = STANDARD_REGION_IDS.filter((id) => regionStatus(world, id) !== 'complete').length;
    return {
      key: `next-trip-${done}`,
      text: 'Book your next trip at the travel desk.',
      detail:
        standardLeft > 0
          ? `${done} of ${STANDARD_REGION_IDS.length} open regions complete.`
          : `${done} of ${REGION_IDS.length} regions complete.`,
    };
  }

  const name = d.regionName(active);
  if (s.here === 'hub' || s.here === undefined) {
    const gate = d.gateTo(active);
    return {
      key: `go-${active}`,
      text: gate ? `Go through the ${gate} to the ${name}.` : `Travel to the ${name}.`,
      ...(s.hasPartner ? {} : { detail: 'Your first Kindrel partner waits there.' }),
    };
  }

  if (!s.hasPartner)
    return {
      key: `partner-${active}`,
      text: 'Meet the keeper at the region’s gate. Your partner waits.',
    };

  const story = storyStep(s, d, active);
  const halls = d.halls(active, flags);
  const next = halls.find((h) => !h.won);
  if (next) {
    const won = halls.filter((h) => h.won).length;
    const where = d.areaName(next.areaId) ?? 'the next hall';
    return {
      key: `hall-${next.id}`,
      text: `Win the crest at ${where}.`,
      detail: story ?? `Crests: ${won} of ${halls.length}. Halls are taken in order.`,
    };
  }
  if (flags[championshipFlag(active)] !== true) {
    const venue = d.venue(active);
    const where = venue ? (d.areaName(venue) ?? 'the venue') : 'the venue';
    return {
      key: `championship-${active}`,
      text: `Enter the ${name} championship at ${where}.`,
      ...(story ? { detail: story } : {}),
    };
  }
  if (story) return { key: `story-${active}`, text: story.replace(/^Story: /, 'Finish the story: ') };
  return {
    key: `return-${active}`,
    text: 'Head back to campus. The travel desk books your next trip.',
  };
}
