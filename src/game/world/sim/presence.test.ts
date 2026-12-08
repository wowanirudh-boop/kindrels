/**
 * People with a `when` (track TOWNLIFE-CORE): a roadblock guard blocks and can be talked to
 * while the expression holds, and steps aside once it does not; the checks' flood fill takes
 * them as gone; people without a `when` are unchanged.
 */
import { describe, expect, it } from 'vitest';
import type { AreaId, FlagId } from '../../../contracts/ids';
import type { FlagState } from '../../../contracts/world';
import type { AreaSource } from '../../../engine/world/format';
import { blockingObjects } from '../../../engine/world/validate/reach';
import { AreaCache } from './areaCache';
import { NpcWalks } from './npcWalk';
import { WorldSim } from './worldSim';

const ROAD: AreaSource = {
  id: 'pr-road',
  regionId: 'tidewater',
  kind: 'route',
  name: 'Road',
  climate: 'plains',
  legend: { '.': { tile: 'grass' }, T: { tile: 'tree', flags: ['SOLID'] } },
  ground: ['TTTTTT', 'T....T', 'TTTTTT'],
  objects: [
    { kind: 'npc', id: 'gate-guard', x: 2, y: 1, facing: 'left', when: '!tidewater-road-open' },
    { kind: 'npc', id: 'old-man', x: 4, y: 1, facing: 'left' },
  ],
  spawn: { x: 1, y: 1 },
};

function setup() {
  const flags: FlagState = {};
  const cache = new AreaCache(new Map([[ROAD.id, ROAD]]));
  const sim = new WorldSim({
    lookup: cache.lookup,
    start: { areaId: ROAD.id as AreaId, x: 1, y: 1, facing: 'right' },
    flags: () => flags,
  });
  const area = cache.lookup(ROAD.id as AreaId);
  if (!area) throw new Error('no area');
  const walks = new NpcWalks({
    lookup: cache.lookup,
    occupied: (a, x, y) => sim.blockedAt(a, x, y),
    claim: () => undefined,
    release: () => undefined,
    present: (areaId, id) => {
      const o = cache.lookup(areaId)?.objects.find((x) => x.id === id);
      return o?.kind !== 'npc' || o.when === undefined || !flags['tidewater-road-open' as FlagId];
    },
  });
  return { flags, sim, area, walks };
}

describe('people with a when', () => {
  it('block and can be talked to while present, and step aside after', () => {
    const { flags, sim, area, walks } = setup();
    expect(sim.blockedAt(area, 2, 1)).toBe(true);
    expect(walks.at(area.meta.id, 2, 1)).toBe('gate-guard');
    flags['tidewater-road-open' as FlagId] = true;
    sim.refreshPresence();
    expect(sim.blockedAt(area, 2, 1)).toBe(false);
    expect(walks.at(area.meta.id, 2, 1)).toBeUndefined();
    // Someone without a `when` is always there.
    expect(sim.blockedAt(area, 4, 1)).toBe(true);
    expect(walks.at(area.meta.id, 4, 1)).toBe('old-man');
    // And back, should the expression turn again.
    flags['tidewater-road-open' as FlagId] = false;
    sim.refreshPresence();
    expect(sim.blockedAt(area, 2, 1)).toBe(true);
  });

  it('the checks take them as gone; signs and other people still block', () => {
    const { area } = setup();
    const b = blockingObjects(area);
    expect(b.has(1 * area.width + 2)).toBe(false);
    expect(b.has(1 * area.width + 4)).toBe(true);
    expect(blockingObjects(area, () => true).has(1 * area.width + 2)).toBe(true);
  });
});
