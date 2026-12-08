/**
 * Canopy Ruins after crest 2 (track FIX-PROGRESS; blind playtest speedrun-canopy, bugs A and B):
 * the Grapple Line comes from the Rootfall ranger's rack as the lines say, the Highbough vine
 * ladder says why it is shut until then and climbs after, and the goal line's count falls step
 * by step all the way from Rootfall to the door of Highbough Hall.
 */
import { describe, expect, it } from 'vitest';
import { CANOPY_HALL_IDS } from '../../../content/regions/canopy/trainers/halls';
import type { AreaId, ItemId } from '../../../src/contracts/ids';
import type { Capability } from '../../../src/contracts/world';
import { DIRECTIONS } from '../../../src/engine/world/format';
import { findRoute, reaches } from '../../../src/engine/world/traversal';
import { goalWay } from '../../../src/game/slice/goalWay';
import { gameGoalData } from '../../../src/game/story/goalData';
import { WorldSim } from '../../../src/game/world/sim/worldSim';
import { CACHE, CAMPAIGN, lookup, overworld } from './harness';

const GRAPPLE = 'grapple-line' as ItemId;
const data = gameGoalData((id) => lookup(id)?.meta.name, lookup);
const HIGHBOUGH_HALL = String(CANOPY_HALL_IDS[2]);

describe('the Grapple Line at the Rootfall ranger post', () => {
  it('the ranger hands it over from the rack', async () => {
    const w = overworld('canopy', { areaId: 'rootfall', x: 3, y: 13, facing: 'up' });
    const said = await w.interact();
    expect(said[0]).toMatch(/grapple line from the rack/);
    expect(said).toContain('You received Grapple Line.');
    expect(w.inventory.count(GRAPPLE)).toBe(1);
    expect(w.flags.value['item-rootfall-rack-grapple-taken' as never]).toBe(true);
    // Talking again gives no second one.
    await w.interact();
    expect(w.inventory.count(GRAPPLE)).toBe(1);
  });

  it('Confirm on the rack tile takes it (where the goal line ends)', async () => {
    const w = overworld('canopy', { areaId: 'rootfall', x: 2, y: 13, facing: 'up' });
    await w.step('up');
    expect([w.sim.x, w.sim.y]).toEqual([2, 12]);
    expect(w.inventory.count(GRAPPLE)).toBe(0);
    const said = await w.interact();
    expect(said).toContain('Found Grapple Line.');
    expect(w.inventory.count(GRAPPLE)).toBe(1);
  });
});

describe('the Highbough vine ladder', () => {
  it('says why it is shut without the line, once per approach', async () => {
    const w = overworld('canopy', { areaId: 'highbough', x: 22, y: 17, facing: 'up' });
    await w.step('up');
    expect([w.sim.x, w.sim.y]).toEqual([22, 17]);
    expect(w.said).toEqual(['You need a Grapple Line to climb this.']);
    await w.step('up');
    expect(w.said).toHaveLength(1);
  });

  it('climbs to the walkway with the line, and the hall door is reachable', async () => {
    const w = overworld(
      'canopy',
      { areaId: 'highbough', x: 22, y: 17, facing: 'up' },
      { items: ['grapple-line'] },
    );
    for (let i = 0; i < 4; i++) await w.step('up');
    expect(w.sim.y).toBeLessThan(14);
    expect(w.said).toEqual([]);
    const target = data.hallSpot?.(HIGHBOUGH_HALL);
    if (!target) throw new Error('no hall spot');
    const opts = {
      caps: new Set<Capability>(['climb']),
      inScope: (a: { meta: { regionId: string } }) => a.meta.regionId === 'canopy',
    };
    expect(findRoute({ areaId: 'highbough', x: 22, y: 17 }, reaches(target), lookup, opts)).not.toBeNull();
    expect(
      findRoute({ areaId: 'highbough', x: 22, y: 17 }, reaches(target), lookup, { ...opts, caps: new Set() }),
    ).toBeNull();
  });
});

/** Walks the shortest way to `target`, reading the goal line after every step. */
function walkWithLine(
  from: { areaId: string; x: number; y: number },
  target: { areaId: string; x?: number; y?: number },
  caps: ReadonlySet<Capability>,
) {
  const inScope = (a: { meta: { regionId: string } }) => a.meta.regionId === 'canopy';
  const way = goalWay({
    area: lookup,
    caps: () => caps,
    travelItems: CAMPAIGN.travelItems,
    flags: () => ({}),
    itemName: (id) => (id === GRAPPLE ? 'Grapple Line' : String(id)),
  });
  const at = { ...from };
  const lines: string[] = [];
  const distance = (p: { areaId: string; x: number; y: number }) =>
    findRoute(p, reaches(target), lookup, { caps, inScope })?.steps ?? Number.POSITIVE_INFINITY;
  for (let i = 0; i < 400; i++) {
    const line = way(at, { ...target, areaId: target.areaId as AreaId }) ?? '';
    lines.push(`${at.areaId} ${at.x},${at.y}: ${line}`);
    if (distance(at) <= 1) break;
    // The neighbour (a real step of the movement system) nearest the target.
    let best: { areaId: string; x: number; y: number; d: number } | null = null;
    for (const dir of DIRECTIONS) {
      const sim = new WorldSim({
        lookup: CACHE.lookup,
        start: { areaId: at.areaId as AreaId, x: at.x, y: at.y, facing: dir },
        caps: () => caps,
      });
      let held = true;
      for (let f = 0; f < 120; f++) {
        sim.update(1000 / 60, () => ({ dir: held ? dir : null, run: false }));
        if (sim.moving) held = false;
        else if (!held) break;
      }
      const p = { areaId: sim.area.meta.id as string, x: sim.x, y: sim.y };
      if (p.areaId === at.areaId && p.x === at.x && p.y === at.y) continue;
      const d = distance(p);
      if (!best || d < best.d) best = { ...p, d };
    }
    if (!best) throw new Error(`stuck at ${at.areaId} ${at.x},${at.y}`);
    Object.assign(at, { areaId: best.areaId, x: best.x, y: best.y });
  }
  return lines;
}

const count = (line: string) =>
  Number(/(\d+) steps/.exec(line)?.[1] ?? (/Right here/.test(line) ? 1 : Number.NaN));

describe('the goal line on the way to Highbough Hall', () => {
  it('with the line: the count falls by one each step, across every area change, to the door', () => {
    const target = data.hallSpot?.(HIGHBOUGH_HALL);
    if (!target) throw new Error('no hall spot');
    const lines = walkWithLine({ areaId: 'rootfall', x: 3, y: 13 }, target, new Set(['climb']));
    const counts = lines.map(count);
    expect(lines.length).toBeGreaterThan(100);
    expect(
      counts.every((n) => Number.isFinite(n)),
      lines.join('\n'),
    ).toBe(true);
    for (let i = 1; i < counts.length; i++) {
      // Never rises; a door's arrival tile is the same step as the door.
      expect(counts[i], `${lines[i - 1]}\n${lines[i]}`).toBeLessThanOrEqual(counts[i - 1] as number);
      expect(
        (counts[i - 1] as number) - (counts[i] as number),
        `${lines[i - 1]}\n${lines[i]}`,
      ).toBeLessThanOrEqual(1);
    }
    expect(lines.some((l) => l.startsWith('highbough ') && /to the door of Highbough Hall/.test(l))).toBe(
      true,
    );
    expect(lines.some((l) => l.startsWith('lianaway ') && /toward Highbough$/.test(l))).toBe(true);
  }, 120_000);

  it('without the line: it names the Grapple Line and Rootfall, and counts down to the rack', () => {
    const target = data.hallSpot?.(HIGHBOUGH_HALL);
    if (!target) throw new Error('no hall spot');
    const way = goalWay({
      area: lookup,
      caps: () => new Set(),
      travelItems: CAMPAIGN.travelItems,
      flags: () => ({}),
      itemName: (id) => (id === GRAPPLE ? 'Grapple Line' : String(id)),
    });
    for (const at of [
      { areaId: 'highbough', x: 10, y: 21 },
      { areaId: 'lianaway', x: 40, y: 15 },
      { areaId: 'fernroot-trail', x: 20, y: 13 },
    ])
      expect(way(at, target), `${at.areaId}`).toMatch(
        /^First take the Grapple Line in Rootfall: ← \d+ steps (west|north-west|south-west), toward /,
      );
    // Walking toward the rack, the count falls.
    const rack = { areaId: 'rootfall', x: 2, y: 12 };
    const lines = walkWithLine({ areaId: 'lianaway', x: 40, y: 15 }, rack, new Set());
    const counts = lines.map(count);
    for (let i = 1; i < counts.length; i++)
      expect(counts[i], `${lines[i - 1]}\n${lines[i]}`).toBeLessThanOrEqual(counts[i - 1] as number);
  }, 120_000);
});
