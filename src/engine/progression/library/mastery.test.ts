import { describe, expect, it } from 'vitest';
import { moveId, variantId } from '../../../contracts/ids';
import type { LibraryEntry } from '../../../contracts/move';
import { fxMove } from '../learnsets/catalog.fixture';
import {
  applyTraining,
  chooseVariant,
  MASTERY_RANK_POINTS,
  masteryPerUse,
  masteryRank,
  recordMasteryUse,
  toEquippedMove,
} from './mastery';

const entry = (pts: number, v?: string): LibraryEntry => ({
  moveId: moveId('fire-attack-4'),
  masteryPts: pts,
  ...(v ? { variantId: variantId(v) } : {}),
});

describe('mastery (creatures-progression §3.7)', () => {
  it('rank thresholds are 8 / 20 / 36 / 56 / 80', () => {
    expect(MASTERY_RANK_POINTS).toEqual([8, 20, 36, 56, 80]);
    expect([0, 7.99, 8, 19.99, 20, 36, 55.99, 56, 80, 500].map(masteryRank)).toEqual([
      0, 0, 1, 1, 2, 3, 3, 4, 5, 5,
    ]);
  });

  it('rank 5 takes about 80 equal-level uses', () => {
    let e = entry(0);
    let uses = 0;
    while (masteryRank(e.masteryPts) < 5) {
      e = recordMasteryUse(e, 1);
      uses++;
    }
    expect(uses).toBe(80);
  });

  it('r = 0.5 gives 0.06 per use; weak foes give next to nothing; strong foes cap at 1.5', () => {
    expect(recordMasteryUse(entry(0), 0.5).masteryPts).toBe(0.06);
    expect(masteryPerUse(0.5)).toBeCloseTo(0.0625, 10);
    expect(masteryPerUse(0.75)).toBe(0.75);
    expect(masteryPerUse(1.2)).toBe(1.2);
    expect(masteryPerUse(3)).toBe(1.5);
    expect(recordMasteryUse(entry(0), 0.2).masteryPts).toBe(0);
    expect(() => masteryPerUse(-1)).toThrow(RangeError);
  });

  it('training reaches rank 2 at most and never lowers battle points', () => {
    expect(applyTraining(entry(0), 100).masteryPts).toBe(20);
    expect(masteryRank(applyTraining(entry(15), 100).masteryPts)).toBe(2);
    expect(applyTraining(entry(30), 100).masteryPts).toBe(30);
  });

  it('a variant can be chosen from rank 3 only, and only one of the move’s own', () => {
    const m = fxMove('fire', 4, 'attack');
    expect(() => chooseVariant(entry(35), m, variantId('fire-attack-4-fierce'))).toThrow(/rank 3/);
    expect(() => chooseVariant(entry(36), m, variantId('nope'))).toThrow(/no variant/);
    const chosen = chooseVariant(entry(36), m, variantId('fire-attack-4-fierce'));
    expect(chosen.variantId).toBe('fire-attack-4-fierce');
    expect(chooseVariant(chosen, m, null).variantId).toBeUndefined();
  });

  it('the equipped move adds the track bonus and the chosen variant, improved at rank 5', () => {
    const m = fxMove('fire', 4, 'attack');
    expect(toEquippedMove(entry(0), m)).toEqual({ moveId: m.id });
    expect(toEquippedMove(entry(36), m).powerMul).toBeCloseTo(1.06, 10);
    expect(toEquippedMove(entry(36, 'fire-attack-4-fierce'), m).powerMul).toBeCloseTo(1.1 * 1.06, 10);
    const r5 = toEquippedMove(entry(80, 'fire-attack-4-thrifty'), m);
    expect(r5.variantId).toBe('fire-attack-4-thrifty');
    expect(r5.staminaCostMul).toBeCloseTo(0.8, 10); // 1 − 0.15 × 1.5 = 0.775, floored at 0.8
    expect(r5.powerMul).toBeCloseTo(1.1, 10);
  });
});
