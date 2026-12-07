/** The bracket for any power-of-two field (owner answer M5b: 64 and 32 entrants). */
import { describe, expect, it } from 'vitest';
import {
  BracketError,
  createBracket,
  finishRank,
  isBracketState,
  isComplete,
  openMatches,
  placings,
  recordWinner,
  roundCount,
  THIRD_PLACE_MATCH,
} from '../../../src/engine/competition';
import { createRng } from '../../../src/engine/rng';

const ids = (n: number) => Array.from({ length: n }, (_, i) => `e${i}`);

function playOut(size: number, seed: number) {
  const rng = createRng(seed);
  let b = createBracket(ids(size));
  let matches = 0;
  for (;;) {
    const open = openMatches(b);
    if (open.length === 0) break;
    const m = open[0] as (typeof open)[number];
    b = recordWinner(b, m.id, rng.chance(1, 2) ? m.a : m.b);
    matches++;
  }
  return { b, matches };
}

describe('bracket', () => {
  for (const size of [64, 32, 8, 4]) {
    it(`a ${size}-entrant field plays size − 1 knockout matches plus the third-place match`, () => {
      const { b, matches } = playOut(size, size);
      expect(isComplete(b)).toBe(true);
      expect(matches).toBe(size);
      const p = placings(b) as [string, string, string];
      expect(new Set(p).size).toBe(3);
      expect(isBracketState(JSON.parse(JSON.stringify(b)))).toBe(true);
      // Every entrant has a finish rank; ranks 1–4 are unique.
      const ranks = ids(size).map((id) => finishRank(b, id));
      expect(ranks.every((r) => r !== null)).toBe(true);
      for (const r of [1, 2, 3, 4]) expect(ranks.filter((x) => x === r)).toHaveLength(1);
      expect(ranks.filter((x) => x === 5)).toHaveLength(size >= 8 ? 4 : 0);
    });
  }

  it('has log2(size) rounds; 64 has six, 32 five', () => {
    expect(roundCount(64)).toBe(6);
    expect(roundCount(32)).toBe(5);
    for (const bad of [0, 2, 3, 48, 63, 512]) expect(() => roundCount(bad)).toThrow(BracketError);
  });

  it('opens the third-place match only once both semifinals are decided', () => {
    let b = createBracket(ids(8));
    for (const m of openMatches(b).filter((x) => x.round === 0)) b = recordWinner(b, m.id, m.a);
    b = recordWinner(b, 'r1m0', 'e0');
    expect(openMatches(b).map((m) => m.id)).toEqual(['r1m1']);
    b = recordWinner(b, 'r1m1', 'e6');
    expect(openMatches(b).map((m) => m.id)).toEqual(['r2m0', THIRD_PLACE_MATCH]);
    const third = openMatches(b).find((m) => m.id === THIRD_PLACE_MATCH);
    expect([third?.a, third?.b]).toEqual(['e2', 'e4']);
  });

  it('rejects a winner outside the match, a closed match and duplicate entrants', () => {
    const b = createBracket(ids(4));
    expect(() => recordWinner(b, 'r0m0', 'e2')).toThrow(BracketError);
    expect(() => recordWinner(b, 'r1m0', 'e0')).toThrow(BracketError);
    expect(() => recordWinner(b, THIRD_PLACE_MATCH, 'e0')).toThrow(BracketError);
    expect(() => createBracket(['a', 'a', 'b', 'c'])).toThrow(BracketError);
  });
});
