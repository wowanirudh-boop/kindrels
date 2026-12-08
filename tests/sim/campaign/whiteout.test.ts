/**
 * Where a beaten player wakes (track FIX1; playtest human-1, issue 10; track WD-CORE): beside the
 * healer inside the last mending house reached, the region's arrival town's before any; never the
 * campus lawn while an expedition is under way. The healer then says where the player is.
 */
import { describe, expect, test } from 'vitest';
import { mendingHouseId } from '../../../content/_lib/services';
import type { AreaId, RegionId } from '../../../src/contracts/ids';
import { flagsAt, inBounds, TILE_FLAGS } from '../../../src/engine/world/format';
import {
  campaignAreaEntered,
  campaignWake,
  careHouseOf,
  hasHealer,
  wakeGreeting,
} from '../../../src/game/campaign/play';
import { regionPack } from '../../../src/game/campaign/regions';
import { withCampaignPlacements } from '../../../src/game/campaign/world';
import { createSliceSaveSystem, SliceGame } from '../../../src/game/slice/game';
import { SLICE_HEALERS, withSlicePlacements } from '../../../src/game/slice/world';
import { contentAreaSources } from '../../../src/game/world/areas';
import { AreaCache } from '../../../src/game/world/sim/areaCache';
import { createMemoryStorage } from '../../../src/platform/storage';

const cache = new AreaCache(withSlicePlacements(withCampaignPlacements(contentAreaSources())));
const areaOf = (id: string) => cache.get(id);
const TIDEWATER = 'tidewater' as RegionId;
const arrival = regionPack(TIDEWATER)?.def.hubArea as AreaId;

/** The wake tile is a free, walkable tile next to an NPC, facing it. */
function besideAHealer(w: { areaId: AreaId; x: number; y: number; facing: string }): boolean {
  const area = areaOf(w.areaId);
  if (!area || !inBounds(area, w.x, w.y)) return false;
  if ((flagsAt(area, w.x, w.y) & TILE_FLAGS.SOLID) !== 0) return false;
  const d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[w.facing] ?? [0, 0];
  const [dx = 0, dy = 0] = d;
  return area.objects.some((o) => o.kind === 'npc' && o.x === w.x + dx && o.y === w.y + dy);
}

describe('whiteout respawn', () => {
  const house = (town: string) => mendingHouseId(town);

  test('the arrival town has a mending house with a healer', () => {
    expect(arrival).toBeDefined();
    expect(hasHealer(arrival)).toBe(false);
    expect(careHouseOf(arrival, areaOf)).toBe(house(arrival));
    expect(hasHealer(house(arrival))).toBe(true);
  });

  test('mid-expedition, a campus respawn wakes the player in the arrival town’s mending house', () => {
    const w = campaignWake({ respawn: 'campus' as AreaId, activeRegion: TIDEWATER }, areaOf);
    expect(w.areaId).toBe(house(arrival));
    expect(besideAHealer(w)).toBe(true);
  });

  test('the last mending house reached is where the player wakes, beside its healer', () => {
    for (const town of ['stiltmoor', 'lantern-market', 'saltreach', 'upriver-mill', 'delta-crown']) {
      expect(hasHealer(house(town)), town).toBe(true);
      const t = campaignWake({ respawn: house(town) as AreaId, activeRegion: TIDEWATER }, areaOf);
      expect(t.areaId).toBe(house(town));
      expect(besideAHealer(t), town).toBe(true);
      // A respawn saved as the town itself (older saves) also wakes the player inside.
      expect(campaignWake({ respawn: town as AreaId, activeRegion: TIDEWATER }, areaOf).areaId).toBe(
        house(town),
      );
    }
  });

  test('the healer greets a player who wakes in a mending house', () => {
    const g = wakeGreeting(house('stiltmoor'));
    expect(g?.speaker).toBe('Healer');
    expect(g?.lines.join(' ')).toMatch(/wake up safe here/);
    expect(wakeGreeting('campus')).toBeNull();
  });

  test('with no expedition, the campus medic', () => {
    const w = campaignWake({ respawn: 'campus' as AreaId, activeRegion: null }, areaOf);
    expect(w.areaId).toBe('campus');
    expect(SLICE_HEALERS.map((h) => h.areaId)).toEqual(['campus']);
  });

  test('entering a mending house or the arrival town makes it the respawn; other areas do not', () => {
    const g = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), 1, { now: () => 0 });
    g.world.set({ ...g.world.get(), respawn: 'campus' as AreaId, activeRegion: TIDEWATER });
    campaignAreaEntered(g, arrival);
    expect(g.world.get().respawn).toBe(arrival);
    campaignAreaEntered(g, house('stiltmoor'));
    expect(g.world.get().respawn).toBe(house('stiltmoor'));
    // Walking through a town, or onto a route, keeps the last mending house.
    campaignAreaEntered(g, 'stiltmoor');
    campaignAreaEntered(g, 'glasswater-flats');
    expect(hasHealer('glasswater-flats')).toBe(false);
    expect(g.world.get().respawn).toBe(house('stiltmoor'));
  });
});
