/**
 * The tier ladder (TC3 acceptance): tier n+1 beats tier n in at least 60% of 500 seeded mirror
 * matches (6v6 singles, the same team on both sides, sides alternating).
 *
 * The full ladder is heavy (about 2,000 battles, most of the time in tier 4), so it runs only
 * with `AI_LADDER=full`; the default suite plays a small, fast slice with the same fixtures.
 *   AI_LADDER=full npx vitest run tests/sim/ai/ladder.test.ts
 */
import { describe, expect, it } from 'vitest';
import type { AiTier } from '../../../src/contracts/trainer';
import { ladder } from './fixtures';

const FULL = process.env.AI_LADDER === 'full';
const PAIRS: [AiTier, AiTier][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
];

describe.runIf(FULL)('full ladder (500 mirror matches per pair)', () => {
  it.each(PAIRS)(
    'tier %i → %i: the higher tier wins at least 60%',
    (lo, hi) => {
      const t = performance.now();
      const r = ladder(lo, hi, 500);
      const ms = (performance.now() - t) / 500;
      console.log(
        `ladder ${lo}→${hi}: ${r.wins}-${r.losses}-${r.draws} (${(r.rate * 100).toFixed(1)}%), ${ms.toFixed(0)} ms/match`,
      );
      expect(r.errors).toEqual([]);
      expect(r.rate).toBeGreaterThanOrEqual(0.6);
    },
    3_600_000,
  );
});

describe.skipIf(FULL)('fast ladder slice (a smoke test; the full run is the acceptance check)', () => {
  // [lo, hi, matches, team size, bar]. Small samples are noisy, so the bars sit well below the
  // full-run rates; tier 3 → 4 is close to the line on any 20 seeds (7–13 on these after T25b's
  // payoff change, 19–21 on 40), so it runs 40 matches and only guards against a collapse.
  const SLICE: [AiTier, AiTier, number, number, number][] = [
    [0, 1, 30, 6, 0.6],
    [1, 2, 30, 6, 0.6],
    [2, 3, 20, 6, 0.55],
    [3, 4, 40, 6, 0.4],
  ];
  it.each(SLICE)(
    'tier %i → %i: %i matches, team size %i, the higher tier wins at least %f',
    (lo, hi, n, size, bar) => {
      const r = ladder(lo, hi, n, { size, first: 8_000_000 });
      console.log(`slice ${lo}→${hi}: ${r.wins}-${r.losses}-${r.draws}`);
      expect(r.errors).toEqual([]);
      expect(r.rate).toBeGreaterThanOrEqual(bar);
    },
    240_000,
  );
});
