/**
 * Track CHAMP v4 (integrator ruling on v0.67): regional champions field eight and the band-top
 * champion battle stays "challenging but not punishing" (GDD §20, Normal): the expert's mean
 * win rate against the eight regional champions, with the party's ace at the band top, stays in
 * 0.70–0.80, about its six-member level.
 *
 * The full measurement (30 battles per region, both personas, band middle and top) is in
 * planning/gap-champ/STATUS.md. Here a CI-sized sample pins it: the harness's own battles
 * (`tools/balance/difficulty.ts`, seed 20261208), a few per region, one region per case so each
 * case stays well inside the default time, and a last case checks the mean of all of them.
 */
import { describe, expect, it } from 'vitest';
import { difficultyCurve } from '../../../tools/balance/difficulty';

/** Battles per region in CI. */
const RUNS = 3;
const rates: number[] = [];

describe('the champion battle at the band top (v0.67, v4 balance)', () => {
  it.each([0, 1, 2, 3, 4, 5, 6, 7])('k %i: the champion builds eight and the battles run', (k) => {
    const run = difficultyCurve({
      ks: [k],
      persona: 'expert',
      difficulty: 'normal',
      runs: RUNS,
      seed: 20261208,
      playerChampionshipPos: 1000,
      filter: (o) => o.label === 'champion',
    });
    expect(run.errors).toEqual([]);
    const row = run.rows[0];
    expect(row?.result.games).toBe(RUNS);
    rates.push(row?.result.rate ?? 0);
  });

  it('the mean win rate is 0.70–0.80', () => {
    expect(rates).toHaveLength(8);
    const mean = rates.reduce((a, b) => a + b, 0) / rates.length;
    expect(mean).toBeGreaterThanOrEqual(0.7);
    expect(mean).toBeLessThanOrEqual(0.8);
  });
});
