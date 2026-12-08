/**
 * Fast travel from the Map (track UX-W3): only to a town of the current region whose mending
 * house the player has entered; never during a script or battle, from a hall, or to another
 * region (the travel desk's job); the player lands on the open step outside the mending house.
 */
import { describe, expect, test } from 'vitest';
import { mendingHouseId } from '../../../content/_lib/services';
import type { AreaId, RegionId } from '../../../src/contracts/ids';
import type { WorldState } from '../../../src/contracts/world';
import { flagsAt, inBounds, TILE_FLAGS } from '../../../src/engine/world/format';
import { initialWorldState, recordAreaVisit, startExpedition } from '../../../src/engine/world/travel';
import { fastTravelCheck, mendingHouseStep } from '../../../src/game/campaign/fastTravel';
import { regionPacks } from '../../../src/game/campaign/regions';
import { withCampaignPlacements } from '../../../src/game/campaign/world';
import { withSlicePlacements } from '../../../src/game/slice/world';
import { contentAreaSources } from '../../../src/game/world/areas';
import { AreaCache } from '../../../src/game/world/sim/areaCache';

const sources = withSlicePlacements(withCampaignPlacements(contentAreaSources()));
const cache = new AreaCache(sources);
const ids = [...sources.keys()];
const areaOf = (id: string) => cache.get(id);
const TIDEWATER = 'tidewater' as RegionId;

/** A Tidewater expedition standing in `at`, having entered the given areas. */
function world(at: string, visited: readonly string[]): WorldState {
  let w = startExpedition(initialWorldState({ areaId: 'campus' as AreaId, x: 1, y: 1 }), TIDEWATER);
  for (const a of [at, ...visited]) w = recordAreaVisit(w, TIDEWATER, a as AreaId).world;
  return { ...w, position: { areaId: at as AreaId, x: 1, y: 1, facing: 'down' } };
}

describe('fast travel', () => {
  const w = world('lantern-market', [
    'cradlewater',
    mendingHouseId('cradlewater'),
    'stiltmoor',
    'lantern-market',
  ]);

  test('allowed to a visited mending house’s town of the current region', () => {
    expect(fastTravelCheck(w, 'cradlewater', false, areaOf)).toBeNull();
  });

  test('refused to a town whose mending house the player never entered', () => {
    expect(fastTravelCheck(w, 'stiltmoor', false, areaOf)).toBe('unvisited');
    expect(fastTravelCheck(w, 'saltreach', false, areaOf)).toBe('unvisited');
  });

  test('refused to a town in another region, and from campus', () => {
    const other = [...regionPacks().values()].find((p) => p.def.id !== TIDEWATER)?.def.hubArea as string;
    expect(other).toBeTruthy();
    expect(fastTravelCheck(w, other, false, areaOf)).toBe('otherRegion');
    const onCampus = { ...w, position: { ...w.position, areaId: 'campus' as AreaId } };
    expect(fastTravelCheck(onCampus, 'cradlewater', false, areaOf)).toBe('noRegion');
  });

  test('refused during a script or a battle (busy)', () => {
    expect(fastTravelCheck(w, 'cradlewater', true, areaOf)).toBe('busy');
  });

  test('refused inside a hall', () => {
    const hall = ids.find((id) => {
      const m = areaOf(id)?.meta;
      return m?.kind === 'hall' && m.regionId === TIDEWATER;
    }) as string;
    expect(hall).toBeTruthy();
    const inHall = world(hall, [mendingHouseId('cradlewater')]);
    expect(fastTravelCheck(inHall, 'cradlewater', false, areaOf)).toBe('hall');
  });

  test('refused to the town the player stands in, and to areas that are not towns', () => {
    const inTown = world('cradlewater', [mendingHouseId('cradlewater')]);
    expect(fastTravelCheck(inTown, 'cradlewater', false, areaOf)).toBe('here');
    expect(fastTravelCheck(w, mendingHouseId('cradlewater'), false, areaOf)).toBe('notTown');
  });

  test('every region town with a mending house has an open step outside its door', () => {
    let towns = 0;
    for (const id of ids) {
      const area = areaOf(id);
      if (area?.meta.kind !== 'town' || !areaOf(mendingHouseId(id))) continue;
      towns++;
      const spot = mendingHouseStep(id, areaOf);
      expect(spot, id).toBeDefined();
      if (!spot) continue;
      expect(inBounds(area, spot.x, spot.y), id).toBe(true);
      expect(flagsAt(area, spot.x, spot.y) & (TILE_FLAGS.SOLID | TILE_FLAGS.WATER), id).toBe(0);
      expect(
        area.warps.some((x) => x.x === spot.x && x.y === spot.y),
        id,
      ).toBe(false);
    }
    expect(towns).toBeGreaterThan(5);
  });
});
