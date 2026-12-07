import { describe, expect, it } from 'vitest';
import { BAND_TABLE, bandFor, completedRegionCount, levelAt, rollLevel } from '../../src/contracts/bands';
import type { Rng } from '../../src/contracts/rng';

/** A scripted Rng: `int` returns the queued values in order. */
function scripted(values: number[]): Rng & { calls: [number, number][] } {
  const calls: [number, number][] = [];
  const rng = {
    calls,
    int(lo: number, hi: number) {
      calls.push([lo, hi]);
      const v = values.shift();
      if (v === undefined || v < lo || v > hi) throw new Error('script exhausted or out of range');
      return v;
    },
    chance: () => false,
    pick: <T>(xs: readonly T[]) => xs[0] as T,
    fork: () => rng,
    snapshot: () => ({ algo: 'scripted', words: [] }),
    restore: () => {},
  };
  return rng;
}

describe('band table (frozen)', () => {
  it('equals design document §10 plus k = 8 at 380–460', () => {
    expect(BAND_TABLE.map((b) => [b.lo, b.hi])).toEqual([
      [1, 40],
      [30, 75],
      [65, 115],
      [100, 160],
      [145, 210],
      [195, 265],
      [250, 325],
      [310, 390],
      [380, 460],
    ]);
    expect(Object.isFrozen(BAND_TABLE) && Object.isFrozen(BAND_TABLE[0])).toBe(true);
  });

  it('bandFor accepts k = 0..8 only', () => {
    expect(bandFor(0)).toEqual({ lo: 1, hi: 40 });
    expect(bandFor(8)).toEqual({ lo: 380, hi: 460 });
    for (const k of [-1, 9, 1.5, Number.NaN]) expect(() => bandFor(k)).toThrow(RangeError);
  });
});

describe('levelAt (frozen, integer per mille)', () => {
  it('pins the worked examples', () => {
    expect(levelAt(bandFor(0), 0)).toBe(1);
    expect(levelAt(bandFor(0), 1000)).toBe(40);
    // Tidewater's first route [40, 120]: levels 3–6 first, 102–107 fourth.
    expect([levelAt(bandFor(0), 40), levelAt(bandFor(0), 120)]).toEqual([3, 6]);
    expect([levelAt(bandFor(3), 40), levelAt(bandFor(3), 120)]).toEqual([102, 107]);
    // Hall master at 300: 13 first visit, 118 fourth visit.
    expect(levelAt(bandFor(0), 300)).toBe(13);
    expect(levelAt(bandFor(3), 300)).toBe(118);
    // 970 of 65–115 is 113.5, which rounds up to 114 (no floating-point drift).
    expect(levelAt({ lo: 65, hi: 115 }, 970)).toBe(114);
    expect(levelAt(bandFor(8), 500)).toBe(420);
  });

  it('is monotonic and stays inside every band', () => {
    for (const band of BAND_TABLE) {
      let last = band.lo;
      for (let p = 0; p <= 1000; p++) {
        const l = levelAt(band, p);
        expect(l).toBeGreaterThanOrEqual(last);
        expect(l).toBeLessThanOrEqual(band.hi);
        last = l;
      }
    }
  });

  it('rejects positions that are not integers in 0..1000', () => {
    for (const p of [-1, 1001, 0.5]) expect(() => levelAt(bandFor(0), p)).toThrow(RangeError);
  });
});

describe('rollLevel', () => {
  it('draws one integer position from the range', () => {
    const rng = scripted([120]);
    expect(rollLevel(bandFor(3), [40, 120], rng)).toBe(107);
    expect(rng.calls).toEqual([[40, 120]]);
  });

  it('rejects a reversed range', () => {
    expect(() => rollLevel(bandFor(0), [500, 100], scripted([]))).toThrow(RangeError);
  });
});

describe('completedRegionCount', () => {
  it('counts completed regions only', () => {
    expect(completedRegionCount({ regions: {} })).toBe(0);
    expect(
      completedRegionCount({
        regions: {
          tidewater: { status: 'complete' },
          terrace: { status: 'complete' },
          fjord: { status: 'active' },
        },
      }),
    ).toBe(2);
  });
});
