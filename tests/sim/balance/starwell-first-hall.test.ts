/**
 * Starwell's first hall for a first-time player (track PERFBAL). With Starwell's own three
 * starters, the naive player of curve1 (`tools/balance/naive.ts`) won Canyonmouth Hall within
 * two tries in only 62% of runs (STARTERS-CORE, target 87–100%). The hall master's band moved
 * from 240–260 to 200–220 per mille, in line with the other regions' first halls: 92%.
 */
import { describe, expect, it } from 'vitest';
import { STARWELL_HALL_ORDER } from '../../../content/regions/starwell/trainers/progress';
import type { FormId, RegionId } from '../../../src/contracts/ids';
import { deriveSeed, fnv1a32 } from '../../../src/engine/rng';
import * as early from '../../../tools/balance/early';
import { naiveLeg } from '../../../tools/balance/naive';

const REGION = 'starwell' as RegionId;
const RUNS_PER_STARTER = 20;
/** curve1's target for a first hall: won within 2 tries in 87–100% of runs. */
const TARGET = 0.87;

/** The harness's starters for a first trip: the region's own trio once STARTERS-CORE is in. */
function trio(): readonly FormId[] {
  const own = (early as { starterTrio?: (r: RegionId) => readonly FormId[] }).starterTrio;
  return own ? own(REGION) : early.STARTERS;
}

describe('Starwell first hall (naive first-time player, k = 0)', () => {
  it('sits in the same band as the other first halls', () => {
    const first = STARWELL_HALL_ORDER[0];
    expect(first.hall).toBe('canyonmouth');
    expect(first.band).toEqual([200, 220]);
  });

  it(`is won within 2 tries in at least ${TARGET * 100}% of runs`, () => {
    let won = 0;
    let runs = 0;
    for (const starter of trio())
      for (let r = 0; r < RUNS_PER_STARTER; r++) {
        const run = naiveLeg(REGION, starter, 'leg', deriveSeed(2026, fnv1a32(`${REGION}:${starter}`) + r));
        runs++;
        if (run.hallTry > 0) won++;
      }
    expect(won / runs).toBeGreaterThanOrEqual(TARGET);
  }, 120_000);
});
