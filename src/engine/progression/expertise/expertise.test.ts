import { describe, expect, it } from 'vitest';
import { EXPERTISE_MAX_POINTS, expertiseFraction } from '../../../contracts/expertise';
import {
  accrueExpertise,
  expertiseAfterPair,
  expertiseBonus,
  expertiseFractions,
  expertiseRatioFactor,
  pairCounts,
  seedExpertisePoints,
} from './expertise';

const equal = { ratio: 1, faintedAndLost: false, firstMeeting: false };

function afterPairs(n: number, c = equal): number {
  let p = 0;
  for (let i = 0; i < n; i++) p = expertiseAfterPair(p, c);
  return p;
}

describe('expertise accrual (§3.6, REVIEW N8)', () => {
  it('reproduces the worked examples', () => {
    expect(afterPairs(1)).toBe(4);
    expect(expertiseFraction(afterPairs(1))).toBeCloseTo(0.012, 10);
    // N8: p = 166.7(1 − 0.976ⁿ) gives 64.1 after 20 pairs (the draft's 63.5 was a slip).
    expect(afterPairs(20)).toBeCloseTo(64.1, 1);
    expect(afterPairs(37)).toBeLessThan(100);
    expect(afterPairs(38)).toBe(100);
  });

  it('never exceeds 100 points', () => {
    let p = 0;
    for (let i = 0; i < 200; i++) {
      p = expertiseAfterPair(p, { ratio: 3, faintedAndLost: false, firstMeeting: true });
      expect(p).toBeLessThanOrEqual(EXPERTISE_MAX_POINTS);
    }
    expect(p).toBe(100);
  });

  it('uses level ratios: nothing below 0.5, doubling at 1.5 and above', () => {
    expect(expertiseRatioFactor(0.49)).toBe(0);
    expect(expertiseRatioFactor(0.75)).toBeCloseTo(0.5, 12);
    expect(expertiseRatioFactor(1)).toBe(1);
    expect(expertiseRatioFactor(1.25)).toBeCloseTo(1.5, 12);
    expect(expertiseRatioFactor(1.5)).toBe(2);
    expect(expertiseRatioFactor(9)).toBe(2);
    // A 10-level gap is large at level 20 and nothing at level 300.
    expect(expertiseAfterPair(0, { ...equal, ratio: 10 / 20 })).toBe(0);
    expect(expertiseAfterPair(0, { ...equal, ratio: 290 / 300 })).toBeCloseTo(3.73, 2);
  });

  it('halves a fainted loss and doubles a first meeting', () => {
    expect(expertiseAfterPair(0, { ...equal, faintedAndLost: true })).toBe(2);
    expect(expertiseAfterPair(0, { ...equal, firstMeeting: true })).toBe(8);
  });

  it('needs damage both ways', () => {
    const pair = { dealt: 10, taken: 0, foeTypes: ['fire'] as const };
    expect(pairCounts(pair)).toBe(false);
    expect(accrueExpertise({}, pair, equal)).toEqual({});
    expect(accrueExpertise({}, { ...pair, taken: 3 }, equal)).toEqual({ fire: 4 });
  });

  it('gains once per distinct foe type', () => {
    const out = accrueExpertise({ fire: 50 }, { dealt: 1, taken: 1, foeTypes: ['fire', 'air'] }, equal);
    expect(out).toEqual({ fire: 50 + 4 * 0.7, air: 4 });
  });
});

describe('expertise bonus', () => {
  it('is the mean over a dual-type foe (v0.15, v0.51)', () => {
    // Fire 60 (18%) and Air 20 (6%) give +12% against a Fire/Air foe.
    expect(expertiseBonus({ fire: 60, air: 20 }, ['fire', 'air'])).toBeCloseTo(0.12, 12);
    expect(expertiseBonus({ fire: 60 }, ['fire'])).toBeCloseTo(0.18, 12);
    expect(expertiseBonus({ fire: 60 }, ['fire', 'fire'])).toBeCloseTo(0.18, 12);
    expect(expertiseBonus({ fire: 100, air: 100 }, ['fire', 'air'])).toBeCloseTo(0.3, 12);
    expect(expertiseBonus({}, [])).toBe(0);
  });

  it('gives the battle copy fractions, leaving out zeros', () => {
    expect(expertiseFractions({ fire: 100, water: 0, air: 50 })).toEqual({ fire: 0.3, air: 0.15 });
  });

  it('seeds NPC points under the cap without lowering higher values', () => {
    expect(seedExpertisePoints({ fire: 80 }, ['fire', 'water'], 50)).toEqual({ fire: 80, water: 50 });
    expect(seedExpertisePoints({}, ['ice'], 150)).toEqual({ ice: 100 });
  });
});
