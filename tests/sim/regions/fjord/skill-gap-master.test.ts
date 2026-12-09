/** Fjord leaders: tier 4 with a counter-picked party of 8 wins the target (see `skillGapRows.ts`). */
import { describe, expect, it } from 'vitest';
import { rateOf, skillGap } from '../../balance/skillGap';
import { def, K, LEADERS, MISSES, RUNS, SEED, split, targets } from './skillGapRows';

const row = (id: string) => {
  const r = skillGap({ def: def(id), k: K, runs: RUNS, seed: SEED, players: ['master'], teams: ['counter'] });
  expect(r.errors).toEqual([]);
  expect(rateOf(r, 'master@counter')).toBeGreaterThanOrEqual(targets(id).masterMin);
};
const { meets, misses } = split(LEADERS, MISSES.masterAtCounter);

describe('Fjord leaders: understanding wins (tier 4, counter-picked party)', () => {
  it.each(meets)('%s: tier 4 wins the target', row, 600_000);
  it.fails.each(misses)('%s: tier 4 wins the target (open; STATUS.md)', row, 600_000);
});
