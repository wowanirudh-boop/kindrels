/**
 * The goal line inside a region (track FIX3a). Blind playtests speedrun-f and -g: "Win the crest
 * at Stiltmoor Hall" gave no steps or direction once the player was in the region, and two
 * testers searched over 13 minutes for the hall (it stands across water; the Reed Skiff on the
 * boatwright's rack opens the way).
 *
 * For every region, from the tile where the campus arch puts the player, with no travel items,
 * the goal's way line to the first hall must name real steps and a compass direction: to the
 * next door or exit on the way, or first to the travel item that opens the way. Following the
 * line (take the item, walk the route) must reach the hall master.
 */
import { describe, expect, test } from 'vitest';
import { AREA as CAMPUS } from '../../../content/hub/world/campus.area';
import { type AreaId, type ItemId, REGION_IDS } from '../../../src/contracts/ids';
import type { Capability } from '../../../src/contracts/world';
import { warpArrival } from '../../../src/engine/world/format';
import { findRoute, guideTo, reaches } from '../../../src/engine/world/traversal';
import { regionPack } from '../../../src/game/campaign/regions';
import { allTravelItems, withCampaignPlacements } from '../../../src/game/campaign/world';
import { goalWay } from '../../../src/game/slice/goalWay';
import { withSlicePlacements } from '../../../src/game/slice/world';
import { currentGoal, wayFrom } from '../../../src/game/story/goal';
import { gameGoalData } from '../../../src/game/story/goalData';
import { contentAreaSources } from '../../../src/game/world/areas';
import { AreaCache } from '../../../src/game/world/sim/areaCache';

const cache = new AreaCache(withSlicePlacements(withCampaignPlacements(contentAreaSources())));
const lookup = (id: string) => cache.get(id);
const data = gameGoalData((id) => lookup(id)?.meta.name, lookup);
const travelItems = allTravelItems();
const STEPS =
  /^(First take the [^:]+: )?[→↘↓↙←↖↑↗] \d+ steps (north|south|east|west|north-east|north-west|south-east|south-west)/;

/** Where the campus arch to a region puts the player. */
function arrival(region: string) {
  const gate = CAMPUS.gates?.find((g) => g.leadsTo === region);
  if (!gate) return undefined;
  const a = warpArrival(gate.to as { areaId: AreaId; warpId: string }, (id) => lookup(id));
  return a ? { areaId: a.area.meta.id, x: a.x, y: a.y } : undefined;
}

describe.each([...REGION_IDS])('%s: the way to the first hall', (region) => {
  const hallId = String(regionPack(region)?.def.hallIds[0] ?? '');
  const start = arrival(region);
  const target = data.hallSpot?.(hallId);
  const scope = { inScope: (a: { meta: { regionId: string } }) => a.meta.regionId === region };

  test('the hall master stands where the goal can point', () => {
    expect(start, 'arrival tile').toBeDefined();
    expect(target?.x, `${hallId} master tile`).toBeTypeOf('number');
  });

  test('from the arrival, the way line gives steps and a compass direction', () => {
    if (!start || !target) throw new Error('no start or target');
    const g = guideTo(start, target, lookup, { caps: new Set(), travelItems, ...scope });
    expect(g, 'a route or a travel item to fetch').not.toBeNull();
    if (!g) return;
    const text = wayFrom(start, target, g, {
      area: (id) => lookup(id)?.meta.name,
      item: (id) => id,
    });
    expect(text).toMatch(STEPS);
    expect(g.route.steps).toBeGreaterThan(1);
  });

  test('following the line (items first) reaches the hall master', () => {
    if (!start || !target) throw new Error('no start or target');
    const caps = new Set<Capability>();
    for (let i = 0; i < 6; i++) {
      const g = guideTo(start, target, lookup, { caps, travelItems, ...scope });
      if (!g) throw new Error(`stuck with ${[...caps].join(',')}`);
      if (g.kind === 'route') {
        expect(g.route.end.areaId).toBe(target.areaId);
        return;
      }
      caps.add(g.capability);
    }
    throw new Error('the line kept asking for items');
  });
});

describe('Tidewater: the hall across the water', () => {
  test('the line first sends the player to the Reed Skiff, then to the hall door', () => {
    const start = arrival('tidewater');
    const target = data.hallSpot?.('tidewater-hall-stiltmoor');
    if (!start || !target) throw new Error('no start or target');
    const scope = { inScope: (a: { meta: { regionId: string } }) => a.meta.regionId === 'tidewater' };
    const first = guideTo(start, target, lookup, { caps: new Set(), travelItems, ...scope });
    expect(first?.kind).toBe('item');
    if (first?.kind !== 'item') return;
    expect(first.itemId).toBe('reed-skiff' as ItemId);
    // In Stiltmoor with the skiff: the line points to the hall door.
    const town = lookup('stiltmoor');
    if (!town) throw new Error('no Stiltmoor');
    const onBoardwalk = { areaId: 'stiltmoor', x: 10, y: 15 };
    const g = guideTo(onBoardwalk, target, lookup, { caps: new Set(['water']), travelItems, ...scope });
    expect(g?.kind).toBe('route');
    if (!g) return;
    expect(g.route.exit?.kind).toBe('door');
    expect(g.route.exit?.toAreaId).toBe('stiltmoor-hall');
    const text = wayFrom(onBoardwalk, target, g, { area: (id) => lookup(id)?.meta.name, item: (id) => id });
    // The hall island lies south-west of the square (stiltmoor.area.ts, track TOWNLIFE-tidewater).
    expect(text).toMatch(/steps south.*to the door of Stiltmoor Hall/);
  });

  test('the goal for an expedition in the region carries the hall as its target', () => {
    const goal = currentGoal(
      {
        flags: { 'hub-chapter-0-done': true } as never,
        world: { activeRegion: 'tidewater', regions: {} } as never,
        hasPartner: true,
        here: 'tidewater',
      },
      data,
    );
    expect(goal.key).toBe('hall-tidewater-hall-stiltmoor');
    expect(goal.target?.areaId).toBe('stiltmoor-hall');
    expect(goal.target?.x).toBeTypeOf('number');
  });

  test('routes count real steps around walls, not the straight line', () => {
    const r = findRoute(
      { areaId: 'stiltmoor', x: 10, y: 15 },
      reaches({ areaId: 'stiltmoor', x: 10, y: 18 }),
      lookup,
      { caps: new Set(), inScope: (a) => a.meta.regionId === 'tidewater' },
    );
    expect(r?.steps).toBeGreaterThanOrEqual(2);
  });
});

describe('the way line as the player walks (goalWay)', () => {
  test('plans once, then counts down the steps to the exit', () => {
    const way = goalWay({
      area: lookup,
      caps: () => new Set(),
      travelItems,
      flags: () => ({}),
      itemName: (id) => (id === 'reed-skiff' ? 'Reed Skiff' : id),
    });
    const target = data.hallSpot?.('tidewater-hall-stiltmoor');
    const start = arrival('tidewater');
    if (!target || !start) throw new Error('no target or start');
    const first = way(start, target);
    const next = way({ ...start, x: start.x + 1 }, target);
    const n = (s: string | null) => Number(/(\d+) steps/.exec(s ?? '')?.[1]);
    expect(first).toMatch(/^First take the Reed Skiff in Stiltmoor: → \d+ steps east, toward Stiltmoor$/);
    expect(n(next)).toBe(n(first) - 1);
  });
});
