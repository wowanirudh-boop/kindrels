/**
 * Track T13b: doubles battles with classes, held items and combos (tiers 1–3, reactive and
 * conditional) under both reference agents. The singles sweeps (C6) carry the same kit on
 * every other battle.
 */
import { expect, it } from 'vitest';
import { runMany } from '../../../../src/engine/battle/sim';
import { greedyAgent, randomAgent } from '../../../../src/engine/battle/view';
import { createRng } from '../../../../src/engine/rng';
import { CONTENT_DATA, randomBattle } from './content';

const BATTLES = 2000;

for (const [name, agent] of [
  ['Random', randomAgent],
  ['Greedy', greedyAgent],
] as const) {
  it(`${name} vs ${name}: ${BATTLES} doubles battles with the T13b kit, no exceptions`, () => {
    const s = runMany({
      count: BATTLES,
      setup: (i) => randomBattle(3_000_000 + i, 6, 50, { kit: true, format: 'doubles' }),
      agents: () => [agent('a', CONTENT_DATA), agent('b', CONTENT_DATA)],
      data: CONTENT_DATA,
      createRng,
    });
    expect(s.errors.slice(0, 5)).toEqual([]);
    expect(s.battles).toBe(BATTLES);
    expect(s.turnLimitDraws).toBeLessThanOrEqual(BATTLES / 100);
  }, 300_000);
}
