import { describe, expect, it } from 'vitest';
import type { Rng } from '../../contracts/rng';
import { createRng, deriveSeed, fnv1a32, hex32, MAX_RANGE } from './index';

/** Hashes a mixed sequence of draws, so every API call shapes the result. */
function sequenceHash(rng: Rng, n = 200): string {
  let h = fnv1a32('');
  for (let i = 0; i < n; i++) {
    const parts = [
      rng.int(0, 9),
      rng.int(-1000, 1000),
      rng.int(0, 0xffff_ffff),
      rng.chance(1, 3) ? 1 : 0,
      rng.pick(['a', 'b', 'c', 'd', 'e']),
    ];
    h = fnv1a32(parts.join(','), h);
  }
  return hex32(h);
}

describe('rng determinism', () => {
  it('gives the same hash for the same seed over 1,000 runs', () => {
    const first = sequenceHash(createRng(20261207));
    for (let run = 0; run < 1000; run++) expect(sequenceHash(createRng(20261207))).toBe(first);
  });

  it('pins the stream, so a change to the generator is a visible golden diff', () => {
    const rng = createRng(1);
    expect([rng.int(0, 999), rng.int(0, 999), rng.int(0, 999), rng.int(0, 999)]).toMatchSnapshot();
    expect(sequenceHash(createRng(42))).toMatchSnapshot();
  });

  it('gives different streams for neighbouring seeds', () => {
    const seen = new Set<string>();
    for (let s = 0; s < 50; s++) seen.add(sequenceHash(createRng(s), 4));
    expect(seen.size).toBe(50);
  });

  it('takes seeds modulo 2^32', () => {
    expect(sequenceHash(createRng(-1))).toBe(sequenceHash(createRng(0xffff_ffff)));
    expect(() => createRng(0.5)).toThrow(RangeError);
  });
});

describe('rng forks', () => {
  it('leaves the rule stream unchanged when an AI stream is forked and drawn from', () => {
    const plain = createRng(7).fork('rules');
    const expected = Array.from({ length: 500 }, () => plain.int(1, 100));

    const root = createRng(7);
    const rules = root.fork('rules');
    const ai0 = root.fork('ai:0');
    const ai1 = root.fork('ai:1');
    const got: number[] = [];
    for (let i = 0; i < 500; i++) {
      // The AI streams draw a varying amount between rule rolls.
      for (let j = 0; j < i % 7; j++) ai0.int(0, 3);
      ai1.chance(1, 2);
      got.push(rules.int(1, 100));
    }
    expect(got).toEqual(expected);
  });

  it('does not draw from the parent', () => {
    const a = createRng(99);
    const b = createRng(99);
    b.fork('ai:0');
    b.fork('capture').int(0, 10);
    expect(sequenceHash(a)).toBe(sequenceHash(b));
  });

  it('derives forks from the seed and label, not from the position', () => {
    const a = createRng(5);
    const b = createRng(5);
    for (let i = 0; i < 100; i++) b.int(0, 9);
    expect(sequenceHash(a.fork('ai:0'))).toBe(sequenceHash(b.fork('ai:0')));
  });

  it('gives independent streams for different labels and nested forks', () => {
    const root = createRng(5);
    const hashes = new Set([
      sequenceHash(root.fork('rules')),
      sequenceHash(root.fork('ai:0')),
      sequenceHash(root.fork('ai:1')),
      sequenceHash(root.fork('capture')),
      sequenceHash(root.fork('rules').fork('rules')),
      sequenceHash(root),
    ]);
    expect(hashes.size).toBe(6);
  });
});

describe('rng snapshot and restore', () => {
  it('resumes the identical sequence', () => {
    const rng = createRng(123);
    for (let i = 0; i < 37; i++) rng.int(0, 1000);
    const snap = rng.snapshot();
    const after = sequenceHash(rng);

    const again = createRng(0);
    again.restore(structuredClone(snap));
    expect(sequenceHash(again)).toBe(after);

    rng.restore(snap);
    expect(sequenceHash(rng)).toBe(after);
  });

  it('survives JSON and keeps fork identity', () => {
    const rng = createRng(77);
    rng.int(0, 5);
    const snap = JSON.parse(JSON.stringify(rng.snapshot()));
    expect(snap.words.every((w: number) => Number.isInteger(w) && w >= 0 && w <= 0xffff_ffff)).toBe(true);
    const other = createRng(1);
    other.restore(snap);
    expect(sequenceHash(other.fork('ai:0'))).toBe(sequenceHash(createRng(77).fork('ai:0')));
  });

  it('rejects foreign or malformed states', () => {
    const rng = createRng(1);
    expect(() => rng.restore({ algo: 'other', words: [1, 2, 3, 4, 5] })).toThrow();
    expect(() => rng.restore({ algo: 'sfc32', words: [1, 2, 3] })).toThrow();
    expect(() => rng.restore({ algo: 'sfc32', words: [1, 2, 3, 4, 0.5] })).toThrow();
    expect(() => rng.restore({ algo: 'sfc32', words: [1, 2, 3, 4, -1] })).toThrow();
  });
});

describe('rng integers only', () => {
  it('returns integers in range for every call shape', () => {
    const rng = createRng(2026);
    const ranges: [number, number][] = [
      [0, 0],
      [0, 1],
      [1, 6],
      [-5, 5],
      [0, 99],
      [0, 2 ** 31],
      [0, 0xffff_ffff],
      [-(2 ** 40), -(2 ** 40) + 1000],
      [Number.MAX_SAFE_INTEGER - 10, Number.MAX_SAFE_INTEGER],
    ];
    for (const [lo, hi] of ranges) {
      for (let i = 0; i < 2000; i++) {
        const x = rng.int(lo, hi);
        expect(Number.isSafeInteger(x)).toBe(true);
        expect(x >= lo && x <= hi).toBe(true);
      }
    }
    for (let i = 0; i < 2000; i++) {
      const s = rng.snapshot();
      expect(s.words.every((w) => Number.isInteger(w) && w >= 0 && w <= 0xffff_ffff)).toBe(true);
      expect(typeof rng.chance(i % 11, 10 + (i % 11))).toBe('boolean');
    }
  });

  it('covers small ranges evenly', () => {
    const rng = createRng(3);
    const counts = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < 60_000; i++) {
      const k = rng.int(0, 5);
      counts[k] = (counts[k] ?? 0) + 1;
    }
    for (const c of counts) expect(Math.abs(c - 10_000)).toBeLessThan(500);
  });

  it('honours chance edges and odds', () => {
    const rng = createRng(4);
    let hits = 0;
    for (let i = 0; i < 1000; i++) {
      expect(rng.chance(0, 7)).toBe(false);
      expect(rng.chance(7, 7)).toBe(true);
      if (rng.chance(1, 4)) hits++;
    }
    expect(Math.abs(hits - 250)).toBeLessThan(60);
  });

  it('draws once per chance call, whatever the odds', () => {
    const a = createRng(8);
    const b = createRng(8);
    a.chance(0, 10);
    b.chance(10, 10);
    expect(a.int(0, 1_000_000)).toBe(b.int(0, 1_000_000));
  });

  it('rejects non-integer and out-of-range arguments', () => {
    const rng = createRng(1);
    expect(() => rng.int(0.5, 3)).toThrow(RangeError);
    expect(() => rng.int(3, 1)).toThrow(RangeError);
    expect(() => rng.int(0, MAX_RANGE)).toThrow(RangeError);
    expect(() => rng.chance(1, 0)).toThrow(RangeError);
    expect(() => rng.chance(3, 2)).toThrow(RangeError);
    expect(() => rng.chance(0.5, 2)).toThrow(RangeError);
    expect(() => rng.pick([])).toThrow(RangeError);
  });

  it('derives battle seeds as 32-bit integers', () => {
    const seeds = new Set<number>();
    for (let c = 0; c < 100; c++) {
      const s = deriveSeed(1234, c);
      expect(Number.isInteger(s) && s >= 0 && s <= 0xffff_ffff).toBe(true);
      seeds.add(s);
    }
    expect(seeds.size).toBe(100);
  });
});
