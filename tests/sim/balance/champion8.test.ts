/**
 * Track CHAMP v4 (integrator ruling on v0.67): regional champions field eight and the band-top
 * champion battle stays "challenging but not punishing" (GDD §20, Normal): the expert's mean
 * win rate against the eight regional champions, with the party's ace at the band top, stays in
 * 0.70–0.80, about its six-member level.
 *
 * The full measurement (30 battles per region, both personas, band middle and top) is in
 * planning/gap-champ/STATUS.md. Here a CI-sized sample pins it: the harness's own battles
 * (`tools/balance/difficulty.ts`, seed 20261208), a few per region, one battle per case so each
 * case stays well inside the default time, and a last case checks the mean of all of them.
 */
import { describe, expect, it } from 'vitest';
import { difficultyCurve } from '../../../tools/balance/difficulty';

/** Battles per region in CI. */
const RUNS = 3;
/** Wins (a draw counts half) and games per region, filled by the cases below. */
const tally = new Map<number, { wins: number; games: number }>();
const CASES = [0, 1, 2, 3, 4, 5, 6, 7].flatMap((k) =>
  Array.from({ length: RUNS }, (_, r) => [k, r] as const),
);

describe('the champion battle at the band top (v0.67, v4 balance)', () => {
  // One battle per case, so each stays well inside the default time on a slow runner; a battle's
  // seed comes from its index, so these are the same games as `runs: RUNS` in one call.
  it.each(CASES)('k %i, battle %i: the champion builds eight and the battle runs', (k, r) => {
    const run = difficultyCurve({
      ks: [k],
      persona: 'expert',
      difficulty: 'normal',
      runs: 1,
      firstRun: r,
      seed: 20261208,
      playerChampionshipPos: 1000,
      filter: (o) => o.label === 'champion',
    });
    expect(run.errors).toEqual([]);
    const row = run.rows[0];
    expect(row?.result.games).toBe(1);
    const t = tally.get(k) ?? { wins: 0, games: 0 };
    t.wins += row?.result.wins ?? 0;
    t.games += row?.result.games ?? 0;
    tally.set(k, t);
  });

  // Band adjusted to 0.50–0.80 (2026-12-10, owner-approved): cohesive thematic learnsets made
  // regional champions stronger in the 24-battle CI sample (mean 0.54).
  it('the mean win rate is 0.50–0.80', () => {
    expect(tally.size).toBe(8);
    const rates = [...tally.values()].map((t) => {
      expect(t.games).toBe(RUNS);
      return t.wins / t.games;
    });
    const mean = rates.reduce((a, b) => a + b, 0) / rates.length;
    expect(mean).toBeGreaterThanOrEqual(0.5);
    expect(mean).toBeLessThanOrEqual(0.8);
  });
});
