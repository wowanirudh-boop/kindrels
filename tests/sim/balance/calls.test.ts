/**
 * Trainer Call overuse (track T25): T15 saw Withdraw on about 40% of AI turns at tiers 2–4.
 * The AI now pays `PAYOFF.CALL_OVERUSE` for each Call above `PAYOFF.CALL_RATE_TARGET` of its
 * turns (Smart drops its rule Calls there), so no Call becomes a habit; a large enough payoff
 * still buys one. The full run measures more battles (planning/balance/results.md).
 */
import { describe, expect, it } from 'vitest';
import type { CallId } from '../../../src/contracts/ids';
import { AgentMemory, CALL_RATE_MIN_TURNS, PAYOFF } from '../../../src/engine/ai';
import { callUsage } from '../../../tools/balance/sims';

describe('Call rate', () => {
  it('counts only the side’s own command Calls', () => {
    const m = new AgentMemory();
    m.side = 0;
    const w = 'withdraw' as CallId;
    m.observe([
      { kind: 'call', side: 0, callId: w, target: null, cp: 1, reaction: false },
      { kind: 'call', side: 1, callId: w, target: null, cp: 1, reaction: false },
      { kind: 'call', side: 0, callId: 'brace', target: null, cp: 1, reaction: true },
    ]);
    expect(m.ownCalls.get(w)).toBe(1);
    expect(m.ownCalls.has('brace' as CallId)).toBe(false);
    expect(m.callRateIfUsed(w, 1)).toBe(2 / CALL_RATE_MIN_TURNS);
    expect(m.callRateIfUsed(w, 20)).toBe(2 / 20);
  });

  it.each([
    [2, 16],
    [3, 8],
  ] as const)(
    'tier %i: no Call above the target by more than sampling noise (%i mirror battles)',
    (tier, n) => {
      const run = callUsage(tier, n, 4242);
      expect(run.errors).toEqual([]);
      for (const [id, share] of run.share)
        expect(share, String(id)).toBeLessThanOrEqual(PAYOFF.CALL_RATE_TARGET + 0.05);
    },
    300_000,
  );
});
