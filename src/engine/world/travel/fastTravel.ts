/**
 * Fast travel within a region (track UX-W3; owner direction v0.62 put a mending house in every
 * town). From the Map, the player can go to any town of the region they are in whose mending
 * house they have already entered, and lands on the step outside that house. Crossing regions
 * stays with the travel desk (design document §3, R06): only towns of the current region count.
 *
 * Not offered while the world is busy (a script, a dialogue, a battle, a wake after a loss) or
 * from inside a hall. The design document sets no crest gate on it, so it is open from the start.
 *
 * Pure: the caller says which areas exist and which mending house belongs to which town.
 */
import type { AreaKind, WorldState } from '../../../contracts/world';

/** What fast travel needs to know about an area. */
export interface FastTravelArea {
  regionId: string;
  kind: AreaKind;
}

export interface FastTravelQuery {
  world: Pick<WorldState, 'regions' | 'position'>;
  /** The town to go to. */
  town: string;
  /** True during a script, a dialogue, a battle or a wake after a loss. */
  busy: boolean;
  areaOf(areaId: string): FastTravelArea | undefined;
  /** The town's mending house (an area id), or undefined when it has none. */
  careHouseOf(townId: string): string | undefined;
}

/** Why fast travel is refused, in the order it is checked. */
export type FastTravelRefusal =
  | 'busy'
  | 'hall'
  | 'noRegion'
  | 'otherRegion'
  | 'notTown'
  | 'noHouse'
  | 'unvisited'
  | 'here';

/** Why the player may not travel to `town` now, or null when they may. */
export function fastTravelRefusal(q: FastTravelQuery): FastTravelRefusal | null {
  if (q.busy) return 'busy';
  const hereId = q.world.position.areaId;
  const here = q.areaOf(hereId);
  if (here?.kind === 'hall') return 'hall';
  const region = here?.regionId;
  const state = region ? q.world.regions[region as keyof WorldState['regions']] : undefined;
  if (!region || !state) return 'noRegion';
  const town = q.areaOf(q.town);
  if (!town || town.regionId !== region) return 'otherRegion';
  if (town.kind !== 'town') return 'notTown';
  const house = q.careHouseOf(q.town);
  if (!house) return 'noHouse';
  if (!state.visitedAreas.includes(house as never)) return 'unvisited';
  if (hereId === q.town) return 'here';
  return null;
}

/** The towns the player may travel to now (in `candidates` order). */
export function fastTravelTowns(q: Omit<FastTravelQuery, 'town'>, candidates: readonly string[]): string[] {
  return candidates.filter((town) => fastTravelRefusal({ ...q, town }) === null);
}
