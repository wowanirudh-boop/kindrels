import { describe, expect, it } from 'vitest';
import { BAND_TABLE, bandFor, levelAt, MAX_COMPLETED_REGIONS, rollLevel } from '../../../contracts/bands';
import type { Rng } from '../../../contracts/rng';
import { LEARN_LEVELS, MIN_LEARN_SLOTS_PER_BAND, slotsPerBand, underCoveredBands } from './learnLevels';

/** A small deterministic test generator (xorshift32); the real one is the engine's. */
function testRng(seed: number): Rng {
  let s = seed >>> 0 || 1;
  const next = () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s;
  };
  const rng: Rng = {
    int: (lo, hi) => lo + (next() % (hi - lo + 1)),
    chance: (num, den) => next() % den < num,
    pick: (items) => items[next() % items.length] as (typeof items)[number],
    fork: () => testRng(next()),
    snapshot: () => ({ algo: 'xorshift32-test', words: [s] }),
    restore: (state) => {
      s = state.words[0] ?? 1;
    },
  };
  return rng;
}

describe('band table (built on the frozen contract)', () => {
  it('has nine bands, k = 0..8, the last the global championship at 380–460', () => {
    expect(BAND_TABLE).toHaveLength(MAX_COMPLETED_REGIONS + 1);
    expect(bandFor(8)).toEqual({ lo: 380, hi: 460 });
  });

  it('rises monotonically, each band overlapping the one before', () => {
    for (let k = 1; k <= MAX_COMPLETED_REGIONS; k++) {
      const prev = bandFor(k - 1);
      const band = bandFor(k);
      expect(band.lo).toBeGreaterThan(prev.lo);
      expect(band.hi).toBeGreaterThan(prev.hi);
      expect(band.lo).toBeLessThanOrEqual(prev.hi);
    }
  });

  it('levelAt equals lo + ⌊(pMille·(hi − lo) + 500)/1000⌋ for every band and position', () => {
    for (let k = 0; k <= MAX_COMPLETED_REGIONS; k++) {
      const band = bandFor(k);
      const span = BigInt(band.hi - band.lo);
      for (let p = 0; p <= 1000; p++) {
        const expected = band.lo + Number((BigInt(p) * span + 500n) / 1000n);
        expect(levelAt(band, p)).toBe(expected);
      }
      expect(levelAt(band, 0)).toBe(band.lo);
      expect(levelAt(band, 1000)).toBe(band.hi);
    }
    // REVIEW N4: 970 per mille of 65–115 is 113.5, which rounds half up to 114.
    expect(levelAt(bandFor(2), 970)).toBe(114);
  });

  it('rollLevel stays inside the placement range and is deterministic per seed', () => {
    const band = bandFor(8);
    const rolls = (seed: number) => {
      const rng = testRng(seed);
      return Array.from({ length: 500 }, () => rollLevel(band, [200, 600], rng));
    };
    const a = rolls(7);
    expect(rolls(7)).toEqual(a);
    for (const level of a) {
      expect(level).toBeGreaterThanOrEqual(levelAt(band, 200));
      expect(level).toBeLessThanOrEqual(levelAt(band, 600));
    }
    expect(new Set(a).size).toBeGreaterThan(20);
  });
});

describe('learn schedule coverage (REVIEW N5)', () => {
  it('is the draft schedule plus 430 and 460', () => {
    expect(LEARN_LEVELS).toHaveLength(34);
    expect(LEARN_LEVELS.slice(-3)).toEqual([400, 430, 460]);
    for (let i = 1; i < LEARN_LEVELS.length; i++)
      expect(LEARN_LEVELS[i] as number).toBeGreaterThanOrEqual(LEARN_LEVELS[i - 1] as number);
  });

  it('puts the draft counts in bands 1–8 and three slots in the k = 8 band', () => {
    expect(slotsPerBand()).toEqual([10, 5, 5, 5, 3, 3, 4, 3, 3]);
  });

  it('has at least two slots in every band, k = 8 included', () => {
    expect(MIN_LEARN_SLOTS_PER_BAND).toBe(2);
    expect(underCoveredBands(LEARN_LEVELS)).toEqual([]);
  });

  it('flags the draft schedule, which reached k = 8 with one slot only', () => {
    expect(underCoveredBands(LEARN_LEVELS.slice(0, 32))).toEqual([8]);
  });
});
