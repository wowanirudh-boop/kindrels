import { describe, expect, it } from 'vitest';
import { EXPERTISE_MAX_FRACTION, expertiseFraction } from '../../src/contracts/expertise';

describe('expertiseFraction (frozen)', () => {
  it('maps 100 points to 30%', () => {
    expect(expertiseFraction(100)).toBe(0.3);
    expect(expertiseFraction(100)).toBe(EXPERTISE_MAX_FRACTION);
  });

  it('pins the scale', () => {
    expect(expertiseFraction(0)).toBe(0);
    expect(expertiseFraction(4)).toBeCloseTo(0.012, 12);
    expect(expertiseFraction(50)).toBe(0.15);
    expect(expertiseFraction(60)).toBeCloseTo(0.18, 12);
    expect(expertiseFraction(64.1)).toBeCloseTo(0.1923, 12);
  });

  it('clamps to 0..100 points', () => {
    expect(expertiseFraction(-5)).toBe(0);
    expect(expertiseFraction(140)).toBe(0.3);
    expect(() => expertiseFraction(Number.NaN)).toThrow(RangeError);
  });

  it('is monotonic', () => {
    for (let p = 0; p < 100; p += 0.1)
      expect(expertiseFraction(p + 0.1)).toBeGreaterThanOrEqual(expertiseFraction(p));
  });
});
