import { describe, expect, it } from 'vitest';
import { areaId } from '../../../contracts/ids';
import {
  addEp,
  BATTLE_EP_BASE,
  battleEp,
  discoveryEp,
  EXPLORATION_EP,
  epRatioFactor,
  newWalkTracker,
  stepEp,
  TYPICAL_EP_STAGE_2_TO_3,
} from './ep';

describe('battle EP (§3.5)', () => {
  it('scales by kind and level ratio and halves a loss', () => {
    expect(battleEp('wild', 10, 10, false)).toBe(2);
    expect(battleEp('trainer', 10, 10, false)).toBe(4);
    expect(battleEp('hall', 10, 10, false)).toBe(10);
    expect(battleEp('hall', 10, 10, true)).toBe(5);
    expect(battleEp('wild', 8, 10, false)).toBe(1.6);
    expect(battleEp('wild', 30, 10, false)).toBe(3);
    expect(battleEp('wild', 5, 10, false)).toBe(0);
  });

  it('has f(r) = 0 below 0.6 and caps at 1.5', () => {
    expect(epRatioFactor(0.59)).toBe(0);
    expect(epRatioFactor(0.6)).toBe(0.6);
    expect(epRatioFactor(2)).toBe(1.5);
  });

  it('keeps tenths exact', () => {
    let ep = 0;
    for (let i = 0; i < 10; i++) ep = addEp(ep, 0.1);
    expect(ep).toBe(1);
  });

  it('puts the typical stage 2→3 threshold near 450 (N7)', () => {
    expect(TYPICAL_EP_STAGE_2_TO_3).toBe(450);
    expect(BATTLE_EP_BASE.championship).toBe(10);
  });
});

describe('exploration EP', () => {
  const a = areaId('fx-area');
  const b = areaId('fx-other');

  it('gives 1 per 300 steps, at most 10 per Area per visit', () => {
    let tracker = newWalkTracker();
    let total = 0;
    for (let i = 0; i < 40; i++) {
      const r = stepEp(tracker, { areaId: a, distance: 100 });
      tracker = r.tracker;
      total += r.ep;
    }
    expect(total).toBe(EXPLORATION_EP.walkCapPerArea);
    const other = stepEp(tracker, { areaId: b, distance: 650 });
    expect(other.ep).toBe(2);
    expect(stepEp(newWalkTracker(), { areaId: a, distance: 299 }).ep).toBe(0);
  });

  it('rewards discoveries', () => {
    expect(discoveryEp({ kind: 'area', id: 'x' })).toBe(4);
    expect(discoveryEp({ kind: 'habitat', id: 'x' })).toBe(12);
    expect(discoveryEp({ kind: 'dig', id: 'x' })).toBe(2);
    expect(discoveryEp({ kind: 'climate', id: 'x' })).toBe(0);
  });
});
