// Unit checks for the Map's data (track T26): every region's areas are collected with their
// links, the schematic places each area once in a grid cell, the hub link leads to the region's
// arrival town, and advanced regions unlock in order.
import { describe, expect, it } from 'vitest';
import { REGION_IDS } from '../../../../contracts/ids';
import { initialWorldState } from '../../../../engine/world/travel';
import { mapFixture } from './map';
import { HUB_NODE, mapWorldFrom, regionAccess, regionLayout, visitedCount } from './model';
import { orderedRegions, worldData } from './regions';

describe('map data', () => {
  const data = worldData();

  it('collects the eight regions with their areas', () => {
    expect(orderedRegions(data.regions).map((r) => r.id)).toEqual([...REGION_IDS]);
    for (const r of data.regions.values()) {
      const own = [...data.areas.values()].filter((a) => a.regionId === r.id);
      expect(own.length, r.id).toBeGreaterThan(5);
      expect(data.areas.has(r.hubArea), `${r.id} hub area`).toBe(true);
    }
  });

  it('links are symmetric', () => {
    for (const a of data.areas.values())
      for (const l of a.links) expect(data.areas.get(l)?.links, `${a.id} -> ${l}`).toContain(a.id);
  });

  it('lays out each region with one node per area in distinct cells, the hub first', () => {
    for (const r of data.regions.values()) {
      const L = regionLayout(r, data.areas);
      const cells = new Set(L.nodes.map((n) => `${n.col},${n.row}`));
      expect(cells.size, r.id).toBe(L.nodes.length);
      expect(L.nodes[0]?.id).toBe(HUB_NODE);
      expect(L.edges).toContainEqual([HUB_NODE, r.hubArea]);
      const own = [...data.areas.values()].filter((a) => a.regionId === r.id);
      // Owner decision v0.81: interior rooms fold into their parent town/area on the map.
      expect(L.nodes.length + L.parentOf.size).toBe(own.length + 1);
      // Every area is reachable from the arrival town (no stray column needed today).
      const town = L.nodes.find((n) => n.id === r.hubArea);
      expect(town?.col).toBe(1);
      for (const n of L.nodes) expect(n.col).toBeLessThan(L.cols);
      // Towns, routes and halls are all present for the region.
      const kinds = new Set(own.map((a) => a.kind));
      for (const k of ['town', 'route', 'hall'] as const) expect(kinds.has(k), `${r.id} ${k}`).toBe(true);
    }
  });

  it('advanced regions unlock in order', () => {
    const ws = initialWorldState({ areaId: 'campus' as never, x: 0, y: 0 });
    const world = mapWorldFrom(ws);
    expect(regionAccess('tidewater', world).open).toBe(true);
    expect(regionAccess('sky-shelf', world)).toEqual({ open: false, reason: 'five' });
    expect(regionAccess('first-wilds', world)).toEqual({ open: false, reason: 'order' });
    expect(world.visited).toContain('campus');
  });

  it('the fixture visits half of a region and stands in its arrival town', () => {
    const fx = mapFixture({ region: 'tidewater' });
    const r = data.regions.get('tidewater');
    if (!r) throw new Error('no tidewater');
    expect(fx.world.areaId).toBe(r.hubArea);
    const c = visitedCount(regionLayout(r, data.areas), fx.world);
    expect(c.visited).toBeGreaterThan(0);
    expect(c.visited).toBeLessThan(c.total);
  });
});
