/**
 * The balance harness (track T25): deterministic and error-free at the smoke scale. The full
 * run is `node tools/balance/run.mjs full` (about half an hour; planning/balance/results.md).
 */
import { describe, expect, it } from 'vitest';
import { renderReport, runBalance, SCALES } from '../../../tools/balance/main';

describe('balance harness', () => {
  it('gives the same report for the same seed, with no battle throwing', () => {
    const a = runBalance(SCALES.smoke, 11);
    const b = runBalance(SCALES.smoke, 11);
    expect(a.errors).toBe(0);
    expect(renderReport(b)).toBe(renderReport(a));
    expect(a.duels.battles).toBeGreaterThan(0);
    expect(a.teams.battles).toBe(SCALES.smoke.teamBattles);
  }, 300_000);

  it('changes with the seed', () => {
    const a = runBalance(SCALES.smoke, 11);
    const c = runBalance(SCALES.smoke, 12);
    expect(renderReport(c)).not.toBe(renderReport(a));
  }, 300_000);
});
