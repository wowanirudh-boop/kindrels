/**
 * Seeded random numbers (REVIEW.md C24). Interface only: the implementation is the
 * engine's (`src/engine/rng`, track T2).
 *
 * Every draw is an integer. Every function that needs randomness takes an `Rng`
 * parameter; nothing reads ambient randomness. Consumers fork labelled streams
 * (`fork('rules')`, `fork('ai:0')`, `fork('capture')`), so one stream's draws never
 * shift another's.
 */

/** A serialisable generator state. `algo` names the generator so a restore can check it. */
export interface RngState {
  readonly algo: string;
  /** The state words, each an unsigned 32-bit integer. */
  readonly words: readonly number[];
}

export interface Rng {
  /** A uniform integer in [lo, hi], both ends included. lo and hi are integers, lo <= hi. */
  int(lo: number, hi: number): number;
  /** True with probability num/den. num and den are integers, 0 <= num <= den, den > 0. */
  chance(num: number, den: number): boolean;
  /** A uniform element of a non-empty array. */
  pick<T>(items: readonly T[]): T;
  /**
   * A new, independent stream derived from this stream's seed and `label`. Forking does
   * not draw from this stream, so adding a fork never changes this stream's draws.
   */
  fork(label: string): Rng;
  snapshot(): RngState;
  /** Puts this stream back into a state taken with `snapshot`. */
  restore(state: RngState): void;
}

/** Creates the root stream from a 32-bit seed. */
export type CreateRng = (seed: number) => Rng;
