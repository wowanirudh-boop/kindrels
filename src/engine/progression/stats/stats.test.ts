import { describe, expect, it } from 'vitest';
import type { BaseStats } from '../../../contracts/form';
import { baseTotal, EFFECTIVE_LEVEL_K, effectiveLevel, hpAt, LEVEL_CAP, statAt, statsAt } from './stats';

describe('stat curve (creatures-progression §3.2)', () => {
  // Level, E(L) to one decimal, stat (base 100), HP (base 100), stat (base 80).
  const TABLE: readonly [number, string, number, number, number][] = [
    [1, '1.0', 6, 12, 6],
    [50, '44.4', 93, 143, 76],
    [200, '133.3', 271, 410, 218],
    [500, '222.2', 449, 676, 360],
    [1000, '285.7', 576, 867, 462],
  ];

  it.each(TABLE)('level %i reproduces the worked table', (level, e, stat100, hp100, stat80) => {
    expect(effectiveLevel(level).toFixed(1)).toBe(e);
    expect(statAt(100, level)).toBe(stat100);
    expect(hpAt(100, level)).toBe(hp100);
    expect(statAt(80, level)).toBe(stat80);
  });

  it('uses K = 400 and caps at level 1000', () => {
    expect(EFFECTIVE_LEVEL_K).toBe(400);
    expect(LEVEL_CAP).toBe(1000);
  });

  it('matches the float formula wherever the float is not on an integer boundary', () => {
    for (let level = 1; level <= LEVEL_CAP; level += 7) {
      const e = effectiveLevel(level);
      for (const base of [1, 20, 45, 80, 100, 137, 180, 200]) {
        const x = (base * e) / 50;
        if (Math.abs(x - Math.round(x)) > 1e-9) expect(statAt(base, level)).toBe(Math.floor(x) + 5);
        const h = x + e;
        if (Math.abs(h - Math.round(h)) > 1e-9) expect(hpAt(base, level)).toBe(Math.floor(h) + 10);
      }
    }
  });

  it('is exact on integer boundaries (HP 410 at level 200, not 409)', () => {
    // B·E/50 + E = 400 exactly for B = 100, L = 200.
    expect(hpAt(100, 200)).toBe(410);
    // B·E/50 = 400 exactly for B = 150, L = 200.
    expect(statAt(150, 200)).toBe(405);
  });

  it('never decreases with level and diminishes per level', () => {
    let prev = 0;
    for (let level = 1; level <= LEVEL_CAP; level++) {
      const s = statAt(100, level);
      expect(s).toBeGreaterThanOrEqual(prev);
      prev = s;
    }
    const slope = (l: number) => effectiveLevel(l + 1) - effectiveLevel(l);
    expect(slope(1)).toBeCloseTo(0.995, 2);
    expect(slope(999)).toBeCloseTo(0.08, 2);
  });

  it('keeps the draft ratios: 2.1× from 200 to 1000, 1.29× from 500, 13% across 310–390', () => {
    expect((effectiveLevel(1000) / effectiveLevel(200)).toFixed(2)).toBe('2.14');
    expect((effectiveLevel(1000) / effectiveLevel(500)).toFixed(2)).toBe('1.29');
    expect((effectiveLevel(390) / effectiveLevel(310)).toFixed(2)).toBe('1.13');
  });

  it('computes all six stats and the base total', () => {
    const base: BaseStats = { hp: 100, atk: 100, def: 80, spa: 80, spd: 50, spe: 90 };
    expect(statsAt(base, 50)).toEqual({ hp: 143, atk: 93, def: 76, spa: 76, spd: 49, spe: 85 });
    expect(baseTotal(base)).toBe(500);
  });

  it('rejects levels and bases outside the domain', () => {
    for (const bad of [0, 1001, 1.5, Number.NaN]) {
      expect(() => statAt(100, bad)).toThrow(RangeError);
      expect(() => effectiveLevel(bad)).toThrow(RangeError);
    }
    expect(() => hpAt(-1, 10)).toThrow(RangeError);
  });
});
