/** Fjord leaders: the masher with a random party of 8 stays under the target (see `skillGapRows.ts`). */
import { describe, expect, it } from 'vitest';
import { rateOf, skillGap } from '../../balance/skillGap';
import { def, K, LEADERS, MISSES, RUNS, SEED, split, targets } from './skillGapRows';

const row = (id: string) => {
  const r = skillGap({ def: def(id), k: K, runs: RUNS, seed: SEED, players: ['masher'], teams: ['random'] });
  expect(r.errors).toEqual([]);
  expect(rateOf(r, 'masher')).toBeLessThanOrEqual(targets(id).masherMax);
};
const { meets, misses } = split(LEADERS, MISSES.masher);

describe('Fjord leaders: mashing does not win (random party of 8)', () => {
  it.each(meets)('%s: the masher stays under the target', row, 600_000);
  it.fails.each(misses)('%s: the masher stays under the target (open; STATUS.md)', row, 600_000);
});
