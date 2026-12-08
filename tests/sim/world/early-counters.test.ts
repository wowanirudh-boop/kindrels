/**
 * Early counters (track WD-CORE): in every region, the wild Kindrels catchable before the first
 * hall give each first partner a counter to that hall's main type. The rule and its definitions
 * are in the header of `earlyCounters.ts`.
 *
 * `WRITE_COUNTERS=1 npx vitest run tests/sim/world/early-counters.test.ts` also writes the
 * report, planning/wd-core/COUNTERS.md.
 */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { REGION_IDS, type RegionId } from '../../../src/contracts/ids';
import { regionStarters } from '../../../src/game/campaign/regions';
import { STARTER_LEVEL } from '../../../src/game/slice/game';
import {
  earlyCounters,
  INTRO_FIRST_HALL,
  type RegionCounters,
  renderCountersMarkdown,
  STARTER_LVL,
  startersOf,
} from './earlyCounters';

/**
 * Regions that fail the rule today. Each uses `it.fails`, so once a region is fixed its test
 * fails until the region is removed from this list: region tracks remove their region here when
 * they fix it.
 */
const NOT_YET_CONVERTED: readonly RegionId[] = [];

const COMMAND = 'WRITE_COUNTERS=1 npx vitest run tests/sim/world/early-counters.test.ts';
const table = earlyCounters();
const byRegion = new Map<RegionId, RegionCounters>(table.map((r) => [r.regionId, r]));

if (process.env.WRITE_COUNTERS === '1')
  writeFileSync(
    resolve(process.cwd(), 'planning/wd-core/COUNTERS.md'),
    renderCountersMarkdown(table, COMMAND),
  );

describe('the early-counters table', () => {
  it('uses each region’s own first partners and the starting level', () => {
    for (const id of REGION_IDS) {
      expect([...startersOf(id)]).toEqual([...regionStarters(id).choices]);
      expect(regionStarters(id).level).toBe(STARTER_LVL);
    }
    expect(STARTER_LVL).toBe(STARTER_LEVEL);
  });

  it('builds for all eight regions, each with a first hall and ground to walk before it', () => {
    expect(table.map((r) => r.regionId).sort()).toEqual([...REGION_IDS].sort());
    expect(table).toHaveLength(8);
    for (const r of table) {
      expect(r.hall, r.regionId).not.toBeNull();
      expect(r.walkAreas.length, r.regionId).toBeGreaterThan(0);
      expect(r.walkAreas, r.regionId).not.toContain(r.hall?.areaId);
      expect(Object.keys(INTRO_FIRST_HALL), r.regionId).toContain(r.regionId);
      if (!r.na) expect(r.starters.map((s) => s.formId)).toEqual([...startersOf(r.regionId)]);
    }
  });

  it('lists only real regions as not yet converted', () => {
    for (const id of NOT_YET_CONVERTED) expect(REGION_IDS).toContain(id);
  });
});

for (const id of REGION_IDS) {
  describe(id, () => {
    const pending = NOT_YET_CONVERTED.includes(id);
    const run = pending ? it.fails : it;
    run('gives every first partner a wild counter to the first hall’s type, catchable before it', () => {
      const r = byRegion.get(id);
      expect(r, id).toBeDefined();
      if (!r || r.na) return;
      const missing = r.starters.filter((s) => s.best === null).map((s) => s.formId);
      expect(missing, `${id}: no counter vs ${r.hall?.identity} for`).toEqual([]);
      expect(r.pass).toBe(true);
    });
  });
}
