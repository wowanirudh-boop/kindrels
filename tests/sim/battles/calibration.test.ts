/**
 * Damage calibration (REVIEW N1; DECISIONS.md "E(L)/3"): a neutral 80-power same-type hit
 * between equal-level Kindrels with every base stat 80.
 *
 * Exact ranges (roll 85–100):
 *   L1     3–3   of 12   25.0%
 *   L5     5–6   of 22   22.7–27.3%
 *   L10    9–10  of 35   25.7–28.6%
 *   L100   56–67 of 218  25.7–30.7%
 *   L500   153–180 of 587  26.1–30.7%
 *   L1000  196–231 of 752  26.1–30.7%
 * Before the final floor every level lies in 26.1–31.7%. At L1 and L5 the HP pools (12, 22)
 * are too small for any whole number of HP to fall inside 26–31%, so the floor decides.
 */
import { describe, expect, it } from 'vitest';
import { damageBase, damageRange, hpAt, levelFactor, statAt } from '../../../src/engine/battle/core';
import { agent, DATA, kindrel, mid, ofKind, rester, run, setup } from './helpers/fixtures';

const LEVELS = [1, 5, 10, 100, 500, 1000] as const;

const PINNED: Record<(typeof LEVELS)[number], { stat: number; hp: number; min: number; max: number }> = {
  1: { stat: 6, hp: 12, min: 3, max: 3 },
  5: { stat: 12, hp: 22, min: 5, max: 6 },
  10: { stat: 20, hp: 35, min: 9, max: 10 },
  100: { stat: 133, hp: 218, min: 56, max: 67 },
  500: { stat: 360, hp: 587, min: 153, max: 180 },
  1000: { stat: 462, hp: 752, min: 196, max: 231 },
};

function hitAt(level: number) {
  const s = statAt(80, level);
  return {
    power: 80,
    category: 'physical' as const,
    attackerLevel: level,
    attack: s,
    defence: s,
    stab: true,
    effectiveness: 1,
    crit: false,
  };
}

const pct = (n: number, hp: number) => (100 * n) / hp;

describe('damage calibration at equal levels', () => {
  it('uses levelFactor = E(L)/3', () => {
    expect(levelFactor(100)).toBeCloseTo(80 / 3, 12);
    expect(levelFactor(400)).toBeCloseTo(200 / 3, 12);
  });

  for (const level of LEVELS) {
    it(`L${level}: pinned range`, () => {
      const p = PINNED[level];
      expect(statAt(80, level)).toBe(p.stat);
      expect(hpAt(80, level)).toBe(p.hp);
      expect(damageRange(hitAt(level))).toEqual({ min: p.min, max: p.max });
    });
  }

  it('lands in 26–31% (to the whole per cent) from L10 up', () => {
    for (const level of [10, 100, 500, 1000] as const) {
      const p = PINNED[level];
      expect(Math.round(pct(p.min, p.hp))).toBeGreaterThanOrEqual(26);
      expect(Math.round(pct(p.max, p.hp))).toBeLessThanOrEqual(31);
    }
  });

  it('lies in 26–32% before the final floor at every level', () => {
    for (const level of LEVELS) {
      const unfloored = damageBase({ ...hitAt(level), roll: 100 }) * 1.5;
      const hp = PINNED[level].hp;
      expect(pct(unfloored * 0.85, hp)).toBeGreaterThan(26);
      expect(pct(unfloored, hp)).toBeLessThan(32);
    }
  });

  it('takes 3–5 hits to faint at every level (4 at L1, L100, L500, L1000)', () => {
    for (const level of LEVELS) {
      const p = PINNED[level];
      expect(Math.ceil(p.hp / p.max)).toBeGreaterThanOrEqual(3);
      expect(Math.ceil(p.hp / p.min)).toBeLessThanOrEqual(5);
    }
  });

  it('the engine deals the same range in a real battle (L100)', () => {
    const seen = new Set<number>();
    for (let seed = 1; seed <= 300; seed++) {
      const s = setup(
        [kindrel('a', { level: 100, moves: ['strike'] })],
        [kindrel('b', { level: 100 })],
        seed,
        { turnLimit: 1 },
      );
      const { events } = run(s, [
        agent('a', () => ({ kind: 'move', slot: 0, moveId: mid('strike') })),
        rester(),
      ]);
      const dmg = ofKind(events, 'damage')[0] as { amount: number; crit: boolean };
      if (!dmg.crit) seen.add(dmg.amount);
    }
    expect(Math.min(...seen)).toBe(56);
    expect(Math.max(...seen)).toBe(67);
    expect(DATA.moves.get(mid('strike'))?.power).toBe(80);
  });
});
