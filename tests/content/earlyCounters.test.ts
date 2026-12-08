/**
 * Every region's first leg gives every starter an answer to the first hall (track WD-COUNTERS;
 * owner direction 2026-12-08). The rules are in `./earlyCounters.ts`.
 *
 * Two runs: the three global starters in every region (the current game), and each region's own
 * starter trio (owner direction v0.63, track STARTERS-DATA). STARTERS-CORE drops the global run
 * once the game gives the regional trios.
 */
import { describe, expect, it } from 'vitest';
import { REGION_IDS } from '../../src/contracts/ids';
import { STARTER_FORMS } from '../../src/game/slice/game';
import {
  earlyCounterReports,
  MAX_WALL_TOTAL,
  MIN_SHARE,
  type RegionReport,
  regionalEarlyCounterReports,
} from './earlyCounters';
import { REGION_STARTERS } from './regionStarterData';

function checkReports(label: string, reports: RegionReport[]): void {
  describe(label, () => {
    it('reports every region, each with a first leg', () => {
      expect(reports.map((r) => r.regionId).sort()).toEqual([...REGION_IDS].sort());
      for (const r of reports) expect(r.slots.length, r.regionId).toBeGreaterThan(0);
    });

    for (const r of reports)
      describe(`${r.regionId} (first hall ${r.hallId}, ${r.mainType})`, () => {
        for (const s of r.starters) {
          it(`${s.starter} can catch a species that hits ${r.mainType} super-effectively`, () => {
            const best = s.answers[0];
            expect(best, `no answer for ${s.starter} in ${r.areas.join(', ')}`).toBeDefined();
            expect(best?.mult, `${best?.formId}'s ${best?.moveId}`).toBeGreaterThanOrEqual(2);
          });

          it(`${s.starter} meets no common species that resists it and hits it hard`, () => {
            const common = s.badWalls.filter((w) => w.share >= MIN_SHARE);
            expect(common.map((w) => `${w.formId}@${w.habitatId} ${Math.round(w.share * 100)}%`)).toEqual([]);
            const total = new Map<string, number>();
            for (const w of s.badWalls) total.set(w.habitatId, (total.get(w.habitatId) ?? 0) + w.share);
            for (const [habitatId, share] of total) expect(share, habitatId).toBeLessThan(MAX_WALL_TOTAL);
          });
        }
      });
  });
}

checkReports('early counters (global starters)', earlyCounterReports());
checkReports('early counters (regional starters)', regionalEarlyCounterReports());

describe('early counters: starter sets', () => {
  it('checks all three global starters in every region', () => {
    for (const r of earlyCounterReports())
      expect(r.starters.map((s) => s.starter)).toEqual([...STARTER_FORMS]);
  });

  it("checks each region's own trio at its own level", () => {
    for (const r of regionalEarlyCounterReports()) {
      const own = REGION_STARTERS.get(r.regionId);
      expect(own, r.regionId).toBeDefined();
      expect(
        r.starters.map((s) => s.starter),
        r.regionId,
      ).toEqual([...(own?.choices ?? [])]);
      expect(r.starterLevel, r.regionId).toBe(own?.level);
    }
  });
});
