/**
 * Where a beaten player wakes (track FIX1; playtest human-1, issue 10): beside the healer of the
 * last healer town reached, the region's arrival town before any; never the campus lawn while
 * an expedition is under way. And the loss says what it cost, in one line.
 */
import { describe, expect, test } from 'vitest';
import type { AreaId, RegionId } from '../../../src/contracts/ids';
import { flagsAt, inBounds, TILE_FLAGS } from '../../../src/engine/world/format';
import { campaignAreaEntered, campaignWake, hasHealer } from '../../../src/game/campaign/play';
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
  test('the arrival town has a healer', () => {
    expect(arrival).toBeDefined();
    expect(hasHealer(arrival)).toBe(true);
  });

  test('mid-expedition, a campus respawn wakes the player at the arrival town healer instead', () => {
    const w = campaignWake({ respawn: 'campus' as AreaId, activeRegion: TIDEWATER }, areaOf);
    expect(w.areaId).toBe(arrival);
    expect(besideAHealer(w)).toBe(true);
  });

  test('a reached town healer in the region is where the player wakes', () => {
    const stiltmoor = SLICE_HEALERS.find((h) => h.areaId === 'stiltmoor');
    const w = campaignWake({ respawn: 'stiltmoor' as AreaId, activeRegion: TIDEWATER }, areaOf);
    expect({ areaId: w.areaId, x: w.x, y: w.y }).toEqual({
      areaId: 'stiltmoor',
      x: stiltmoor?.wake.x,
      y: stiltmoor?.wake.y,
    });
    for (const town of ['lantern-market', 'saltreach', 'delta-crown']) {
      if (!areaOf(town)) continue;
      expect(hasHealer(town)).toBe(true);
      const t = campaignWake({ respawn: town as AreaId, activeRegion: TIDEWATER }, areaOf);
      expect(t.areaId).toBe(town);
      expect(besideAHealer(t)).toBe(true);
    }
  });

  test('with no expedition, the campus medic', () => {
    const w = campaignWake({ respawn: 'campus' as AreaId, activeRegion: null }, areaOf);
    expect(w.areaId).toBe('campus');
  });

  test('entering a healer town or the arrival town makes it the respawn; other areas do not', () => {
    const g = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), 1, { now: () => 0 });
    g.world.set({ ...g.world.get(), respawn: 'campus' as AreaId, activeRegion: TIDEWATER });
    campaignAreaEntered(g, arrival);
    expect(g.world.get().respawn).toBe(arrival);
    campaignAreaEntered(g, 'stiltmoor');
    expect(g.world.get().respawn).toBe('stiltmoor');
    campaignAreaEntered(g, 'glasswater-flats');
    expect(hasHealer('glasswater-flats')).toBe(false);
    expect(g.world.get().respawn).toBe('stiltmoor');
  });
});
