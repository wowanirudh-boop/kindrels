/**
 * Owner decision v0.70 ("1+2", track NO-GRIND, with the owner's answers of 2026-12-09):
 * grinding must not stand in for good decisions, but it stays a viable, slower path.
 *
 * - The arrival-level check (answer 4): natural route XP (no grinding; `tools/balance/xpflow.ts`)
 *   brings the hall team to every hall at or a little over the master's ace.
 * - Under the v0.12 reward the same natural play over-levelled the later halls of every region;
 *   the stall pulls the arrivals back toward the band.
 * - Over-levelled XP: never cheaper than at-level; past the stall's grace it costs up to four
 *   times the at-level wins, never more (the 25% floor: the integrator's provisional value after answer 3).
 * - Two hours of grinding on early routes, before and after, printed for the report.
 */
import { describe, expect, it } from 'vitest';
import { bandFor, levelAt } from '../../../src/contracts/bands';
import type { RegionId } from '../../../src/contracts/ids';
import { levelStep, xpToNext } from '../../../src/engine/progression/xp/xp';
import { FIRST_REGIONS } from '../../../tools/balance/naive';
import {
  grindEarlyRoutes,
  type HallArrival,
  naturalCampaign,
  rewardUnder,
} from '../../../tools/balance/xpflow';

const SEED = 2026_12_09;
const before = naturalCampaign('legacy', SEED);
const after = naturalCampaign('current', SEED);

const row = (a: HallArrival, b: HallArrival) =>
  `k${a.k} ${a.hall}: ace ${a.masterAce}, before ${a.top} (grade ${a.grade}), after ${b.top} (grade ${b.grade})`;
const over = (xs: readonly HallArrival[]) =>
  xs.reduce((s, a) => s + (a.top - a.masterAce) / a.masterAce, 0) / xs.length;

describe('the arrival-level check: natural route XP under v0.70', () => {
  it('prints the arrival levels before and after', () => {
    console.info(
      `hall arrivals (hall team's top level)\n${before.map((a, i) => row(a, after[i] as HallArrival)).join('\n')}\nmean over the ace: before ${(100 * over(before)).toFixed(1)}%, after ${(100 * over(after)).toFixed(1)}%`,
    );
    expect(after).toHaveLength(47);
    expect(before.map((a) => a.hall)).toEqual(after.map((a) => a.hall));
  });

  it('brings the hall team to every hall at or over the ace, within four level steps (never Overpowered)', () => {
    for (const a of after) {
      expect(a.top, `${a.hall}: not under the ace`).toBeGreaterThanOrEqual(a.masterAce);
      expect(a.top - a.masterAce, a.hall).toBeLessThanOrEqual(4 * levelStep(a.masterAce));
      expect(a.grade, a.hall).toBeGreaterThanOrEqual(2);
    }
    // Masterful at 38 of 47; the Solid ones are late halls of Tidewater, Terrace and Starwell.
    expect(after.filter((a) => a.grade === 3).length).toBeGreaterThanOrEqual(38);
  });

  it('pulls the over-levelled arrivals of v0.12 back toward the band', () => {
    // v0.12: about 20% over the ace on average, Masterful at 17 of 47; v0.70: about 9%.
    expect(over(before)).toBeGreaterThan(0.15);
    expect(before.filter((a) => a.grade === 3).length).toBeLessThanOrEqual(20);
    expect(over(after)).toBeLessThan(0.1);
    for (const [i, a] of after.entries())
      expect(a.top, a.hall).toBeLessThanOrEqual((before[i] as HallArrival).top);
  });
});

describe('grinding over-levelled: less XP, still a viable path', () => {
  // A region's wilds at the middle of its band (400 per mille), the grinder 0–20 levels over them.
  const rows = [0, 1, 2, 3, 4, 5, 6, 7].flatMap((k) => {
    const wild = levelAt(bandFor(k), 400);
    return [0, 5, 10, 20].map((gap) => {
      const own = wild + gap;
      const wins = (rule: 'legacy' | 'current') => xpToNext(own) / rewardUnder(rule, own, wild, 1, false, 1);
      return { k, wild, gap, own, before: wins('legacy'), after: wins('current') };
    });
  });

  it('prints wins per level before and after', () => {
    console.info(
      `wins per level grinding a region's wilds (yield 1)\n${rows
        .map(
          (r) =>
            `k${r.k} wilds ${r.wild}, own ${r.own} (+${r.gap}): before ${r.before.toFixed(1)}, after ${r.after.toFixed(1)}`,
        )
        .join('\n')}`,
    );
    expect(rows).toHaveLength(32);
  });

  it('is never cheaper than at-level, and never costs more than 4× the at-level wins', () => {
    for (const r of rows) {
      const id = `k${r.k} +${r.gap}`;
      expect(r.after, id).toBeGreaterThanOrEqual(3 - 1e-9);
      expect(r.after, id).toBeLessThanOrEqual(12.5);
      // Inside two steps of the grinder's level the stall only ever slows v0.12 down.
      if (r.gap <= 2 * levelStep(r.own)) expect(r.after, id).toBeGreaterThanOrEqual(r.before - 1e-9);
    }
    // In the first region: more than twice v0.12's wins at +5, the floor's 12 at +10.
    const k0 = (gap: number) => rows.find((r) => r.k === 0 && r.gap === gap);
    expect(k0(5)?.after).toBeGreaterThan(2 * (k0(5)?.before ?? 0));
    expect(Math.round(k0(10)?.after ?? 0)).toBe(12);
  });

  it('prints two hours of early-route grinding before and after', () => {
    const runs = FIRST_REGIONS.flatMap((r: RegionId) =>
      [8, 10, 12].map((from) => ({
        from,
        legacy: grindEarlyRoutes(r, 'legacy', from),
        current: grindEarlyRoutes(r, 'current', from),
      })),
    );
    console.info(
      `2 h of early-route grinding (${runs[0]?.current.battles} wild battles)\n${runs
        .map(
          (r) => `${r.current.regionId} from ${r.from}: before to ${r.legacy.to}, after to ${r.current.to}`,
        )
        .join('\n')}`,
    );
    // With the 25% floor the trickle never stops: far below the grinder, v0.12's own curve paid
    // less than the floor does, so this is more than before. Reported (planning/no-grind/STATUS.md).
    for (const r of runs)
      expect(r.current.to, `${r.current.regionId} from ${r.from}`).toBeLessThanOrEqual(25);
  });
});
