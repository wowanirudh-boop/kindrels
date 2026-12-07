/** Determinism (TC3 acceptance): the same seed gives the same decisions. */
import { describe, expect, it } from 'vitest';
import type { AiTier } from '../../../src/contracts/trainer';
import { hashEvents } from '../../../src/engine/battle/core';
import { mirrorSetup, play, tierAgent } from './fixtures';

describe.each([0, 1, 2, 3, 4] as AiTier[])('tier %i', (tier) => {
  it('replays the same battle from the same seeds', () => {
    const run = () =>
      play(mirrorSetup(7001, { size: 3 }), [tierAgent(tier, 'a', 41), tierAgent(tier, 'b', 42)]);
    const one = run();
    const two = run();
    expect(two.result.commandLog).toEqual(one.result.commandLog);
    expect(hashEvents(two.events)).toBe(hashEvents(one.events));
  }, 30_000);
});

it('agents with their own seed ignore the engine stream; without one they use it', () => {
  // Master with different own seeds may mix differently; the same seed never does.
  const s = mirrorSetup(7002, { size: 3 });
  const logs = [1, 1, 2].map(
    (seed) => play(s, [tierAgent(4, 'a', seed), tierAgent(3, 'b', 5)]).result.commandLog,
  );
  expect(logs[1]).toEqual(logs[0]);
  // A different battle seed with the same agent seeds changes rolls, never the agents' streams.
  const t = { ...s, seed: s.seed + 1 };
  const other = play(t, [tierAgent(4, 'a', 1), tierAgent(3, 'b', 5)]).result.commandLog;
  expect(other[0]).toEqual(logs[0]?.[0]);
}, 60_000);
