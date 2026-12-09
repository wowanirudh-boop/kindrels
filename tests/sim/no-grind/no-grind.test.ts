/**
 * Owner decision v0.70 ("1+2", track NO-GRIND, with the owner's answers of 2026-12-09):
 * grinding must not stand in for good decisions, but it stays a viable, slower path.
 *
 * - The arrival-level check (answer 4): natural route XP (no grinding; `tools/balance/xpflow.ts`)
 *   brings the hall team to every hall near the master's ace: from 4 levels under it to the Solid
 *   limit over it (integrator ruling, 2026-12-09, on the owner's "near the hall ace's level").
 * - Under the v0.12 reward the same natural play over-levelled the later halls of every region;
 *   the stall pulls the arrivals back toward the band.
 * - Over-levelled XP: never cheaper than at-level; past the stall's grace it costs up to twice the
 *   at-level wins, never more (the owner's 50% floor).
 * - Two hours of grinding on early routes, before and after, printed for the report.
 */
import { describe, expect, it } from 'vitest';
import { bandFor, levelAt } from '../../../src/contracts/bands';
import type { RegionId } from '../../../src/contracts/ids';
import { DIFFICULTIES } from '../../../src/contracts/trainer';
import { BENCH_XP_SHARE, levelStep, xpToNext } from '../../../src/engine/progression/xp/xp';
import { FIRST_REGIONS, NATURAL_WILD } from '../../../tools/balance/naive';
import {
  contentOnlyCampaign,
  grindEarlyRoutes,
  type HallArrival,
  naturalCampaign,
  rewardUnder,
  setFlowPadAdvancedMasters,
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

  it('brings the hall team to every hall from 4 under the ace to the Solid limit (never Overpowered)', () => {
    for (const a of after) {
      expect(a.top, `${a.hall}: too far under the ace`).toBeGreaterThanOrEqual(a.masterAce - 4);
      expect(a.top - a.masterAce, a.hall).toBeLessThanOrEqual(4 * levelStep(a.masterAce));
      expect(a.grade, a.hall).toBeGreaterThanOrEqual(2);
    }
    // Masterful at 42 of 47; the Solid ones are late halls of Tidewater and Terrace.
    expect(after.filter((a) => a.grade === 3).length).toBeGreaterThanOrEqual(42);
  });

  it('pulls the over-levelled arrivals of v0.12 back toward the band', () => {
    // v0.12: about 20% over the ace on average, Masterful at 17 of 47; v0.70: about 6%.
    expect(over(before)).toBeGreaterThan(0.15);
    expect(before.filter((a) => a.grade === 3).length).toBeLessThanOrEqual(20);
    expect(over(after)).toBeLessThan(0.1);
    // Only the first hall, inside the first leg's full active share, can arrive above v0.12.
    const above = after.filter((a, i) => a.top > (before[i] as HallArrival).top);
    expect(above.map((a) => a.hall)).toEqual(['tidewater-hall-stiltmoor']);
    expect((above[0]?.top ?? 0) - (before[0]?.top ?? 0)).toBeLessThanOrEqual(1);
  });
});

describe('the arrival-level check with eight-member advanced masters (owner decision v0.74)', () => {
  // Advanced-region masters field eight from the first hall. Until each region lands its teams,
  // pad every k ≥ 5 master to eight with copies of its own members; once landed, this is a no-op.
  it('keeps the window and 42 Masterful, every advanced hall Masterful', () => {
    setFlowPadAdvancedMasters(8);
    try {
      const a = naturalCampaign('current', SEED);
      for (const x of a) {
        expect(x.top, x.hall).toBeGreaterThanOrEqual(x.masterAce - 4);
        expect(x.top - x.masterAce, x.hall).toBeLessThanOrEqual(4 * levelStep(x.masterAce));
      }
      expect(a.filter((x) => x.grade === 3).length).toBeGreaterThanOrEqual(42);
      for (const x of a.filter((y) => y.k >= 5)) expect(x.grade, x.hall).toBe(3);
    } finally {
      setFlowPadAdvancedMasters();
    }
  });
});

describe('owner decision v0.75: content alone brings the player to each hall (content-only arrival ≥ ace − 4)', () => {
  // No optional wild battles; catches kept. The upper side stays the natural check above.
  // Regions whose content still falls short are pinned with it.fails; the brief for each is in
  // planning/no-grind/STATUS.md. When a region adds the content, its case starts passing and the
  // pin must be removed.
  const contentOnly = contentOnlyCampaign(SEED);
  const SHORT: ReadonlySet<string> = new Set([]);
  for (const regionId of new Set(contentOnly.map((a) => a.regionId))) {
    const check = () => {
      for (const a of contentOnly.filter((x) => x.regionId === regionId))
        expect(a.top, `${a.hall}: content-only ${a.top}, ace ${a.masterAce}`).toBeGreaterThanOrEqual(
          a.masterAce - 4,
        );
    };
    if (SHORT.has(regionId)) it.fails(`${regionId} (short: see STATUS.md)`, check);
    else it(regionId, check);
  }
});

describe('the arrival checks on every difficulty', () => {
  // Levels do not scale with difficulty (DIFFICULTY_LEVEL_FACTOR is 1000‰ for all four); casual and
  // normal ease the first leg (levels ×0.9, smaller teams), hard and master field the authored
  // teams. A miss is pinned with it.fails in MISSES and reported in STATUS.md, not tuned.
  const MISSES: ReadonlySet<string> = new Set([]);
  for (const difficulty of DIFFICULTIES) {
    const natural = naturalCampaign('current', SEED, BENCH_XP_SHARE, NATURAL_WILD, difficulty);
    const content = contentOnlyCampaign(SEED, difficulty);
    const cases: [string, () => void][] = [
      [
        `${difficulty}: natural arrival from ace − 4 to the Solid limit`,
        () => {
          for (const a of natural) {
            expect(a.top, `${a.hall}`).toBeGreaterThanOrEqual(a.masterAce - 4);
            expect(a.top - a.masterAce, a.hall).toBeLessThanOrEqual(4 * levelStep(a.masterAce));
          }
        },
      ],
      [
        `${difficulty}: content-only arrival at least ace − 4`,
        () => {
          for (const a of content) expect(a.top, `${a.hall}`).toBeGreaterThanOrEqual(a.masterAce - 4);
        },
      ],
    ];
    for (const [name, check] of cases) (MISSES.has(name) ? it.fails : it)(name, check);
  }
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

  it('is never cheaper than at-level, and never costs more than twice the at-level wins', () => {
    for (const r of rows) {
      const id = `k${r.k} +${r.gap}`;
      expect(r.after, id).toBeGreaterThanOrEqual(3 - 1e-9);
      expect(r.after, id).toBeLessThanOrEqual(6.5);
      // Inside two steps of the grinder's level the stall only ever slows v0.12 down.
      if (r.gap <= 2 * levelStep(r.own)) expect(r.after, id).toBeGreaterThanOrEqual(r.before - 1e-9);
    }
    // In the first region: at +5 no cheaper than v0.12; at +10 and beyond, the floor's 6.
    const k0 = (gap: number) => rows.find((r) => r.k === 0 && r.gap === gap);
    expect(k0(5)?.after).toBeGreaterThanOrEqual(k0(5)?.before ?? 0);
    expect(Math.round(k0(10)?.after ?? 0)).toBe(6);
  });

  it('prints two hours of early-route grinding before and after', () => {
    const runs = FIRST_REGIONS.flatMap((r: RegionId) =>
      [8, 10, 12].map((from) => ({
        from,
        legacy: grindEarlyRoutes(r, 'legacy', from),
        current: grindEarlyRoutes(r, 'current', from),
        firstLeg: grindEarlyRoutes(r, 'current', from, 2 * 3600, 7, true),
      })),
    );
    console.info(
      `2 h of early-route grinding (${runs[0]?.current.battles} wild battles)\n${runs
        .map(
          (r) =>
            `${r.current.regionId} from ${r.from}: before to ${r.legacy.to}, after to ${r.current.to} (in the first leg ${r.firstLeg.to})`,
        )
        .join('\n')}`,
    );
    // With the owner's 50% floor the trickle never stops: far below the grinder, v0.12's own curve
    // paid less than the floor does, so this is more than before (owner's choice; numbers in
    // planning/no-grind/STATUS.md). After the first leg (active share 0.6) it stays under 27.
    for (const r of runs)
      expect(r.current.to, `${r.current.regionId} from ${r.from}`).toBeLessThanOrEqual(26);
  });
});
