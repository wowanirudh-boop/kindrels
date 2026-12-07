/**
 * A small deterministic `Rng` for story tests (mulberry32 with FNV-1a forks). The engine's
 * own generator is track T2's; this one only has to be seeded and repeatable.
 */
import type { Rng, RngState } from '../../../src/contracts/rng';

function fnv1a(s: string, seed: number): number {
  let h = (0x811c9dc5 ^ seed) >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

export function testRng(seed: number): Rng {
  const origin = seed >>> 0;
  let state = origin;
  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  };
  const rng: Rng = {
    int(lo, hi) {
      return lo + (next() % (hi - lo + 1));
    },
    chance(num, den) {
      return rng.int(1, den) <= num;
    },
    pick(items) {
      return items[rng.int(0, items.length - 1)] as (typeof items)[number];
    },
    fork(label) {
      return testRng(fnv1a(label, origin));
    },
    snapshot(): RngState {
      return { algo: 'test-mulberry32', words: [state] };
    },
    restore(s) {
      state = (s.words[0] ?? 0) >>> 0;
    },
  };
  return rng;
}
