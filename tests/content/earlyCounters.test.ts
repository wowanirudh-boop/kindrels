/**
 * Every region's first leg gives every starter an answer to the first hall (track WD-COUNTERS;
 * owner direction 2026-12-08). The rules are in `./earlyCounters.ts`.
 */
import { describe, expect, it } from 'vitest';
import { REGION_IDS } from '../../src/contracts/ids';
import { STARTER_FORMS } from '../../src/game/slice/game';
import { earlyCounterReports } from './earlyCounters';

const reports = earlyCounterReports();

describe('early counters', () => {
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
      }
    });

  it('checks all three starters', () => {
    for (const r of reports) expect(r.starters.map((s) => s.starter)).toEqual([...STARTER_FORMS]);
  });
});
