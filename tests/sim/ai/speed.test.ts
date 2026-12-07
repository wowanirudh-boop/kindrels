/**
 * Budgets (TC3 acceptance): tier 3 at most 30 ms and tier 4 at most 120 ms per decision,
 * measured here on decisions from real mirror battles. The default run times a few battles and
 * checks the mean; `AI_LADDER=full` times many more and also checks the 95th percentile.
 */
import { expect, it } from 'vitest';
import type { BattleAgent } from '../../../src/contracts/battle';
import type { AiTier } from '../../../src/contracts/trainer';
import { mirrorSetup, play, tierAgent } from './fixtures';

const FULL = process.env.AI_LADDER === 'full';
const BUDGET_MS: Partial<Record<AiTier, number>> = { 3: 30, 4: 120 };

function timed(inner: BattleAgent, out: number[]): BattleAgent {
  return {
    id: inner.id,
    chooseTurn(view, req, rng) {
      const t = performance.now();
      const cmd = inner.chooseTurn(view, req, rng);
      out.push(performance.now() - t);
      return cmd;
    },
    chooseReplacements: (view, req, rng) => inner.chooseReplacements(view, req, rng),
    observe: (events) => inner.observe?.(events),
  };
}

const pct = (xs: number[], p: number) =>
  [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(p * xs.length))] as number;

for (const tier of [3, 4] as const) {
  for (const format of ['singles', 'doubles'] as const) {
    it(`tier ${tier} ${format}: decisions within ${BUDGET_MS[tier]} ms`, () => {
      const times: number[] = [];
      const battles = FULL ? 30 : 2;
      // Warm-up (JIT), not measured.
      play(mirrorSetup(4999, { size: 2, format }), [tierAgent(tier, 'w', 1), tierAgent(tier, 'v', 2)]);
      for (let i = 0; i < battles; i++)
        play(mirrorSetup(5000 + i, { format }), [
          timed(tierAgent(tier, 'a', i), times),
          tierAgent(tier, 'b', i + 50),
        ]);
      const mean = times.reduce((a, b) => a + b, 0) / times.length;
      const p95 = pct(times, 0.95);
      const max = Math.max(...times);
      console.log(
        `tier ${tier} ${format}: ${times.length} decisions, mean ${mean.toFixed(1)} ms, p95 ${p95.toFixed(1)} ms, max ${max.toFixed(1)} ms`,
      );
      const budget = BUDGET_MS[tier] as number;
      expect(mean).toBeLessThanOrEqual(budget);
      // The 95th percentile is checked on the full run only: a short run on a busy CI machine is noisy.
      if (FULL) expect(p95).toBeLessThanOrEqual(budget);
    }, 600_000);
  }
}
