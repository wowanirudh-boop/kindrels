/** C6 acceptance (track T13): the Random reference agent finishes 10⁴ 6v6 singles battles. */
import { expect, it } from 'vitest';
import { runMany } from '../../../../src/engine/battle/sim';
import { randomAgent } from '../../../../src/engine/battle/view';
import { createRng } from '../../../../src/engine/rng';
import { CONTENT_DATA, randomBattle } from './content';

const BATTLES = 10_000;

it('Random vs Random: 10⁴ battles, no exceptions, at most 1% turn-limit draws', () => {
  const s = runMany({
    count: BATTLES,
    // Every other battle carries classes, held items and combos (track T13b).
    setup: (i) => randomBattle(1_000_000 + i, 6, 50, { kit: i % 2 === 1 }),
    agents: () => [randomAgent('a', CONTENT_DATA), randomAgent('b', CONTENT_DATA)],
    data: CONTENT_DATA,
    createRng,
  });
  expect(s.errors.slice(0, 5)).toEqual([]);
  expect(s.battles).toBe(BATTLES);
  expect(s.turnLimitDraws).toBeLessThanOrEqual(BATTLES / 100);
  expect(s.wins[0] + s.wins[1] + s.draws).toBe(BATTLES);
}, 300_000);
