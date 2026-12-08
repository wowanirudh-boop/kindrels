/**
 * Owner decision v0.70 ("1+2", track NO-GRIND): grinding must not stand in for good decisions.
 *
 * - Natural route XP (no grinding; `tools/balance/xpflow.ts`) still brings the hall team to every
 *   hall at or a little over the master's ace, and earns the top grade there.
 * - Under the v0.12 reward the same natural play over-levelled the later halls of every region;
 *   the stall pulls the arrivals back near the band.
 * - Two hours of grinding on early routes buys far fewer levels than before.
 */
import { describe, expect, it } from 'vitest';
import type { RegionId } from '../../../src/contracts/ids';
import { levelStep } from '../../../src/engine/progression/xp/xp';
import { FIRST_REGIONS } from '../../../tools/balance/naive';
import { grindEarlyRoutes, type HallArrival, naturalCampaign } from '../../../tools/balance/xpflow';

const SEED = 2026_12_09;
const before = naturalCampaign('legacy', SEED);
const after = naturalCampaign('current', SEED);

const row = (a: HallArrival, b: HallArrival) =>
  `k${a.k} ${a.hall}: ace ${a.masterAce}, before ${a.top} (grade ${a.grade}), after ${b.top} (grade ${b.grade})`;

describe('natural route XP under the over-levelling stall', () => {
  it('prints the arrival levels before and after', () => {
    console.info(
      `hall arrivals (hall team's top level)\n${before.map((a, i) => row(a, after[i] as HallArrival)).join('\n')}`,
    );
    expect(after).toHaveLength(47);
    expect(before.map((a) => a.hall)).toEqual(after.map((a) => a.hall));
  });

  it('brings the hall team to every hall within two level steps of the master’s ace (top grade)', () => {
    for (const a of after) {
      expect(a.top, `${a.hall}: not under the ace`).toBeGreaterThanOrEqual(a.masterAce);
      expect(a.top - a.masterAce, a.hall).toBeLessThanOrEqual(2 * levelStep(a.masterAce));
      expect(a.grade, a.hall).toBe(3);
    }
  });

  it('pulls the over-levelled arrivals of v0.12 back toward the band', () => {
    const over = (xs: readonly HallArrival[]) =>
      xs.reduce((s, a) => s + (a.top - a.masterAce) / a.masterAce, 0) / xs.length;
    // v0.12: about 16% over the ace on average and below the top grade at more than half the
    // halls; v0.70: about 7% over, the top grade everywhere.
    expect(over(before)).toBeGreaterThan(0.12);
    expect(before.filter((a) => a.grade < 3).length).toBeGreaterThan(before.length / 2);
    expect(over(after)).toBeLessThan(0.08);
    for (const [i, a] of after.entries())
      expect(a.top, a.hall).toBeLessThanOrEqual((before[i] as HallArrival).top);
  });
});

describe('two hours of grinding on early routes', () => {
  // A lone lead grinds the first two walking habitats of each standard region at k = 0 (wild
  // levels about 2–7) from level 8, 10 or 12: 180 wild battles at 40 s each.
  const runs = FIRST_REGIONS.flatMap((r: RegionId) =>
    [8, 10, 12].map((from) => ({
      from,
      legacy: grindEarlyRoutes(r, 'legacy', from),
      current: grindEarlyRoutes(r, 'current', from),
    })),
  );
  const gained = (xs: typeof runs, key: 'legacy' | 'current') =>
    xs.reduce((s, r) => s + r[key].to - r.from, 0);

  it('prints the levels gained before and after', () => {
    console.info(
      `2 h of early-route grinding (${runs[0]?.current.battles} wild battles)\n${runs
        .map(
          (r) =>
            `${r.current.regionId} from ${r.from}: before +${r.legacy.to - r.from} (to ${r.legacy.to}), after +${r.current.to - r.from} (to ${r.current.to})`,
        )
        .join('\n')}\nin all: before +${gained(runs, 'legacy')}, after +${gained(runs, 'current')}`,
    );
    expect(runs).toHaveLength(15);
  });

  it('gives far fewer levels than before: under 45% in all, and at most one from level 12', () => {
    // v0.12: +73 levels over the 15 runs; v0.70: +30.
    expect(gained(runs, 'current')).toBeLessThanOrEqual(0.45 * gained(runs, 'legacy'));
    for (const r of runs) {
      const id = `${r.current.regionId} from ${r.from}`;
      expect(r.legacy.to - r.from, id).toBeGreaterThanOrEqual(3);
      expect(r.current.to, id).toBeLessThanOrEqual(r.legacy.to - 2);
    }
    for (const r of runs.filter((x) => x.from === 12)) expect(r.current.to - r.from).toBeLessThanOrEqual(1);
  });

  it('caps what early-route grinding can reach at level 13, where v0.12 went on to 17', () => {
    expect(Math.max(...runs.map((r) => r.current.to))).toBeLessThanOrEqual(13);
    expect(Math.max(...runs.map((r) => r.legacy.to))).toBeGreaterThanOrEqual(16);
  });
});
