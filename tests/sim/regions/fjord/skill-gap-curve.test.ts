/** Fjord hall masters keep curve1's band for the curve's expert (tier 3, party of 8; see `skillGapRows.ts`). */
import { describe, expect, it } from 'vitest';
import { skillGap } from './skillGap';
import { CURVE_EXPERT_MIN, def, HALL_MASTERS, MISSES, RUNS, SEED, split } from './skillGapRows';

const row = (id: string) => {
  const r = skillGap({ leader: def(id), persona: 'expert', runs: RUNS, seed: SEED });
  expect(r.errors).toEqual([]);
  expect(r.tally.rate).toBeGreaterThanOrEqual(CURVE_EXPERT_MIN);
};
const { meets, misses } = split(HALL_MASTERS, MISSES.curveExpert);

describe('Fjord halls: the curve’s expert stays in curve1’s band', () => {
  it.each(meets)('%s: the expert wins at least 87%%', row, 600_000);
  it.fails.each(misses)('%s: the expert wins at least 87%% (open; STATUS.md)', row, 600_000);
});
