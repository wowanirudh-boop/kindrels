/**
 * Owner decision v0.73 (track FIX-GUIDANCE's measure, placed by the TOWNLIFE region tracks): each
 * region adds a roadside healer on every long route stretch between mending houses. A stretch is
 * long when a route tile is more than `LONG_STRETCH_STEPS` walking steps from the nearest heal
 * point (a mending house healer or a roadside healer), every gate open and every travel
 * capability held, as at the region's end (`src/game/slice/healCoverage.ts`).
 *
 * One case per region, pinned with `it.fails` while its long stretches stand: a region's TOWNLIFE
 * track unpins its own case (`it.fails` → `it`) once its roadside healers cover every route tile.
 * The failure message lists each long stretch: the area, its farthest tile and distance, how
 * many tiles are over, and the nearest heal it has now. Placement guide:
 * `planning/fix-guidance/STATUS.md`.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { type CompiledArea, compileAreaOrThrow } from '../../../src/engine/world/format';
import { regionPack } from '../../../src/game/campaign/regions';
import { allRegionTriggers, withCampaignPlacements } from '../../../src/game/campaign/world';
import { type Coverage, healCoverage, LONG_STRETCH_STEPS } from '../../../src/game/slice/healCoverage';
import { healPointsOf } from '../../../src/game/slice/healPoints';
import { contentAreaSources } from '../../../src/game/world/areas';

let areas: Map<string, CompiledArea>;
const points = healPointsOf(allRegionTriggers() as never);
const cache = new Map<string, Coverage>();

beforeAll(() => {
  areas = new Map();
  for (const [id, src] of withCampaignPlacements(contentAreaSources()))
    areas.set(id, compileAreaOrThrow(src));
});

function coverage(region: string): Coverage {
  let c = cache.get(region);
  if (!c) {
    const hub = regionPack(region)?.def.hubArea;
    if (!hub) throw new Error(`${region}: no arrival town`);
    c = healCoverage(region, areas, points, String(hub));
    cache.set(region, c);
  }
  return c;
}

/** The long stretches of a region, one line each. */
function longStretches(region: string): string[] {
  return coverage(region)
    .areas.filter((s) => s.steps > LONG_STRETCH_STEPS)
    .map(
      (s) =>
        `${s.areaId}: ${s.steps} steps at (${s.x},${s.y}), ${s.over} of ${s.tiles} tiles over ${LONG_STRETCH_STEPS}; nearest heal now ${s.nearest}`,
    );
}

describe('heal coverage on routes (owner decision v0.73)', () => {
  // Each TOWNLIFE region track unpins its own line once its roadside healers are placed.
  it.fails('tidewater: no route tile is a long walk from a heal', () =>
    expect(longStretches('tidewater')).toEqual([]));
  it.fails('terrace: no route tile is a long walk from a heal', () =>
    expect(longStretches('terrace')).toEqual([]));
  it.fails('starwell: no route tile is a long walk from a heal', () =>
    expect(longStretches('starwell')).toEqual([]));
  it.fails('fjord: no route tile is a long walk from a heal', () =>
    expect(longStretches('fjord')).toEqual([]));
  it.fails('canopy: no route tile is a long walk from a heal', () =>
    expect(longStretches('canopy')).toEqual([]));
  it.fails('sky-shelf: no route tile is a long walk from a heal', () =>
    expect(longStretches('sky-shelf')).toEqual([]));
  it.fails('iron-capital: no route tile is a long walk from a heal', () =>
    expect(longStretches('iron-capital')).toEqual([]));
  it.fails('first-wilds: no route tile is a long walk from a heal', () =>
    expect(longStretches('first-wilds')).toEqual([]));
});

describe('the measure itself', () => {
  const REGIONS = [
    'tidewater',
    'terrace',
    'starwell',
    'fjord',
    'canopy',
    'sky-shelf',
    'iron-capital',
    'first-wilds',
  ];

  it('reaches every walkable route tile from some heal point, in every region', () => {
    for (const r of REGIONS) {
      const c = coverage(r);
      expect(c.areas.length, r).toBeGreaterThan(0);
      expect(c.uncovered, r).toBe(0);
    }
  });

  it('counts a roadside healer: Caravan medic Idris keeps Glass Dunes under the threshold', () => {
    const dunes = coverage('starwell').areas.find((s) => s.areaId === 'glass-dunes');
    expect(dunes).toBeDefined();
    expect(dunes?.steps).toBeLessThanOrEqual(LONG_STRETCH_STEPS);
    const without = healCoverage(
      'starwell',
      areas,
      points.filter((p) => !p.roadside),
      String(regionPack('starwell')?.def.hubArea),
    ).areas.find((s) => s.areaId === 'glass-dunes');
    expect(without?.steps ?? 0).toBeGreaterThan(dunes?.steps ?? 0);
  });

  it('prints every region’s long stretches (the report the TOWNLIFE tracks place against)', () => {
    const lines: string[] = [];
    for (const r of REGIONS) {
      const c = coverage(r);
      lines.push(`${r}: worst ${c.worst} steps; mending-house spacing ${c.houseSpacing.join(', ')}`);
      for (const s of longStretches(r)) lines.push(`  ${s}`);
    }
    console.info(lines.join('\n'));
    expect(lines.length).toBeGreaterThanOrEqual(REGIONS.length);
  });
});
