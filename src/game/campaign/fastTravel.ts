/**
 * Fast travel on the Map (track UX-W3), bound to the compiled areas: which towns of the current
 * region the player may travel to, why not, and where they land (the step outside the town's
 * mending house, facing away from its door). The rule itself is the engine's
 * (`src/engine/world/travel/fastTravel.ts`).
 */
import type { AreaId } from '../../contracts/ids';
import type { WorldState } from '../../contracts/world';
import type { CompiledArea } from '../../engine/world/format';
import { type FastTravelRefusal, fastTravelRefusal } from '../../engine/world/travel';
import { careHouseOf } from './play';

export type AreaLookup = (areaId: string) => CompiledArea | undefined;

/** Where the player lands: the step in front of the mending house door, facing down. */
export interface FastTravelSpot {
  areaId: AreaId;
  x: number;
  y: number;
  facing: 'down';
}

/** The step outside `town`'s mending house door, or undefined when it has none. */
export function mendingHouseStep(town: string, areaOf: AreaLookup): FastTravelSpot | undefined {
  const area = areaOf(town);
  const house = careHouseOf(town, areaOf);
  const door = house ? area?.warps.find((w) => w.to.areaId === house) : undefined;
  if (!area || !door) return undefined;
  return { areaId: town as AreaId, x: door.x, y: door.y + 1, facing: 'down' };
}

/** Why the player may not travel to `town` now, or null when they may. */
export function fastTravelCheck(
  world: Pick<WorldState, 'regions' | 'position'>,
  town: string,
  busy: boolean,
  areaOf: AreaLookup,
): FastTravelRefusal | null {
  const refusal = fastTravelRefusal({
    world,
    town,
    busy,
    areaOf: (id) => areaOf(id)?.meta,
    careHouseOf: (id) => careHouseOf(id, areaOf),
  });
  if (refusal) return refusal;
  return mendingHouseStep(town, areaOf) ? null : 'noHouse';
}

/** What the Map says when travel to a town is refused (null: say nothing). */
export const FAST_TRAVEL_REFUSAL_TEXT: Readonly<Record<FastTravelRefusal, string | null>> = {
  busy: 'You can travel once you are free to move.',
  hall: 'You cannot travel from inside a hall.',
  noRegion: 'Travel between regions is booked at the travel desk on campus.',
  otherRegion: 'Travel between regions is booked at the travel desk on campus.',
  notTown: null,
  noHouse: null,
  unvisited: 'Step inside this town’s mending house once to travel here from the Map.',
  here: 'You are in this town.',
};
