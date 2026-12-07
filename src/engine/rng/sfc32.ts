/**
 * The seeded generator behind the `Rng` contract (REVIEW.md C24): sfc32, seeded by
 * splitmix32. Integers only: every draw is an unsigned 32-bit word, and ranges are mapped
 * by rejection sampling, so no float ever enters the random path.
 */
import type { CreateRng, Rng, RngState } from '../../contracts/rng';
import { combine32, fnv1a32, splitmix32 } from './hash';

/** The algorithm tag written into snapshots. */
export const RNG_ALGO = 'sfc32';
/** Outputs discarded after seeding, so close seeds diverge at once. */
export const SFC32_WARMUP = 12;
/** The widest range `int` accepts: one 32-bit draw covers it exactly. */
export const MAX_RANGE = 0x1_0000_0000;

const STATE_WORDS = 5;

function isUint32(x: unknown): x is number {
  return typeof x === 'number' && Number.isInteger(x) && x >= 0 && x <= 0xffff_ffff;
}

class Sfc32 implements Rng {
  private a = 0;
  private b = 0;
  private c = 0;
  private d = 0;
  /** The stream's identity: forks are derived from it, never from the position. */
  private key = 0;

  constructor(key: number) {
    this.reseed(key >>> 0);
  }

  private reseed(key: number): void {
    this.key = key;
    const next = splitmix32(key);
    this.a = next();
    this.b = next();
    this.c = next();
    this.d = 1;
    for (let i = 0; i < SFC32_WARMUP; i++) this.next();
  }

  /** One raw draw: an unsigned 32-bit integer. */
  next(): number {
    const t = (((this.a + this.b) | 0) + this.d) | 0;
    this.d = (this.d + 1) | 0;
    this.a = this.b ^ (this.b >>> 9);
    this.b = (this.c + (this.c << 3)) | 0;
    this.c = (this.c << 21) | (this.c >>> 11);
    this.c = (this.c + t) | 0;
    return t >>> 0;
  }

  int(lo: number, hi: number): number {
    if (!Number.isSafeInteger(lo) || !Number.isSafeInteger(hi) || lo > hi)
      throw new RangeError(`rng.int: need integers lo <= hi, got ${lo}, ${hi}`);
    const range = hi - lo + 1;
    if (range > MAX_RANGE) throw new RangeError(`rng.int: range ${range} is wider than 2^32`);
    if (range === MAX_RANGE) return lo + this.next();
    // Rejection keeps every value equally likely: draws at or above `limit` are redrawn.
    const limit = MAX_RANGE - (MAX_RANGE % range);
    let x = this.next();
    while (x >= limit) x = this.next();
    return lo + (x % range);
  }

  chance(num: number, den: number): boolean {
    if (!Number.isSafeInteger(num) || !Number.isSafeInteger(den) || den <= 0 || num < 0 || num > den)
      throw new RangeError(`rng.chance: need integers 0 <= num <= den, den > 0, got ${num}/${den}`);
    if (den > MAX_RANGE) throw new RangeError(`rng.chance: den ${den} is wider than 2^32`);
    // Always one draw, whatever the odds, so a tuning change never shifts later rolls.
    return this.int(0, den - 1) < num;
  }

  pick<T>(items: readonly T[]): T {
    if (items.length === 0) throw new RangeError('rng.pick: empty array');
    return items[this.int(0, items.length - 1)] as T;
  }

  fork(label: string): Rng {
    return new Sfc32(combine32(this.key, fnv1a32(label)));
  }

  snapshot(): RngState {
    return {
      algo: RNG_ALGO,
      words: [this.a >>> 0, this.b >>> 0, this.c >>> 0, this.d >>> 0, this.key >>> 0],
    };
  }

  restore(state: RngState): void {
    if (state.algo !== RNG_ALGO) throw new Error(`rng.restore: state is ${state.algo}, not ${RNG_ALGO}`);
    const w = state.words;
    if (w.length !== STATE_WORDS || !w.every(isUint32))
      throw new Error(`rng.restore: need ${STATE_WORDS} unsigned 32-bit words`);
    [this.a, this.b, this.c, this.d, this.key] = w as [number, number, number, number, number];
  }
}

/** The root stream for a 32-bit seed (any integer; it is taken modulo 2^32). */
export const createRng: CreateRng = (seed: number): Rng => {
  if (!Number.isSafeInteger(seed)) throw new RangeError(`createRng: seed must be an integer, got ${seed}`);
  return new Sfc32(seed >>> 0);
};

/** Derives a battle seed from the save seed and a battle counter (architecture draft §3.4). */
export function deriveSeed(seed: number, counter: number): number {
  if (!Number.isSafeInteger(seed) || !Number.isSafeInteger(counter))
    throw new RangeError('deriveSeed: integers only');
  return combine32(seed >>> 0, counter >>> 0);
}
