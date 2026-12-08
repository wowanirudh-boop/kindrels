/**
 * The goal line's data from the game (track STORY1): region names and venues from the region
 * packs, halls in story order with their crests, the campus gate names and the regions' story
 * objectives. `./goal.ts` stays pure; this file binds it to the content.
 */
import { HUB_GATE_NAMES } from '../../../content/hub/world/scripts';
import type { RegionId } from '../../contracts/ids';
import { hallDef, hallWonFlag } from '../campaign/halls';
import { regionPack } from '../campaign/regions';
import type { SliceGame } from '../slice/game';
import { regionStory } from './data';
import { currentGoal, type Goal, type GoalData } from './goal';

/** The goal data, with area names from `areaName` (the world's compiled areas). */
export function gameGoalData(areaName: (id: string) => string | undefined): GoalData {
  return {
    regionName: (id) => regionPack(id)?.def.name ?? id,
    gateTo: (id) => HUB_GATE_NAMES[id],
    areaName,
    halls: (id, flags) =>
      (regionPack(id)?.def.hallIds ?? []).map((h) => ({
        id: String(h),
        areaId: String(hallDef(h)?.areaId ?? h),
        won: flags[hallWonFlag(h)] === true,
      })),
    venue: (id) => regionPack(id)?.def.venueArea,
    objectives: (id) => regionStory(id)?.objectives ?? [],
  };
}

/** The goal for the game as it stands, with the player in `here`. */
export function gameGoal(g: SliceGame, data: GoalData, here: RegionId | 'hub' | undefined): Goal {
  return currentGoal({ flags: g.flags.get(), world: g.world.get(), hasPartner: g.hasStarter(), here }, data);
}
