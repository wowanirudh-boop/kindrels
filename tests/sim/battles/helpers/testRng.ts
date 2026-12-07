/**
 * A small deterministic RNG for the battle tests, so they do not depend on the engine's RNG
 * (track T2). mulberry32 per stream; `fork` hashes the label into a new seed without drawing.
 */
import type { Rng, RngState } from '../../../../src/contracts/rng';

function mix(seed: number, label: string): number {
  let h = (seed ^ 0x9e3779b9) >>> 0;
  for (let i = 0; i < label.length; i++) {
    h = Math.imul(h ^ label.charCodeAt(i), 0x85ebca6b) >>> 0;
    h ^= h >>> 13;
  }
  h = Math.imul(h ^ (h >>> 16), 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

export class TestRng implements Rng {
  private s: number;
  constructor(private readonly seed: number) {
    this.s = mix(seed, 'root');
  }

  private next(): number {
    this.s = (this.s + 0x6d2b79f5) >>> 0;
    let t = this.s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  }

  int(lo: number, hi: number): number {
    return lo + Math.floor((this.next() / 4294967296) * (hi - lo + 1));
  }

  chance(num: number, den: number): boolean {
    return this.int(0, den - 1) < num;
  }

  pick<T>(items: readonly T[]): T {
    return items[this.int(0, items.length - 1)] as T;
  }

  fork(label: string): Rng {
    return new TestRng(mix(this.seed, label));
  }

  snapshot(): RngState {
    return { algo: 'test-mulberry32', words: [this.s] };
  }

  restore(state: RngState): void {
    this.s = state.words[0] ?? 0;
  }
}

export const createTestRng = (seed: number): Rng => new TestRng(seed);
