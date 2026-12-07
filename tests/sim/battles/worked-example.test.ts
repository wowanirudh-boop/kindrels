/**
 * combat.md §3.3's worked example, regenerated for levelFactor = E(L)/3 and the agreed stat
 * curve (base 80 everywhere, an 80-power same-type physical move, neutral, roll 85–100):
 *
 * | Case                          | A      | D   | HP  | base                         | Damage  | % HP        |
 * | L1 vs L1                      | 6      | 6   | 12  | 80×1×0.3325/50+2 = 2.532     | 3–3     | 25.0        |
 * | L100 vs L100                  | 133    | 133 | 218 | 80×1×26.667/50+2 = 44.667    | 56–67   | 25.7–30.7   |
 * | L1000 vs L1000                | 462    | 462 | 752 | 80×1×95.238/50+2 = 154.381   | 196–231 | 26.1–30.7   |
 * | L100, attacker +30% expertise | 172.9  | 133 | 218 | 80×1.3×26.667/50+2 = 57.467  | 73–86   | 33.5–39.4   |
 * | L200 vs L100                  | 218    | 133 | 218 | 80×1.639×44.444/50+2 = 118.558 | 151–177 | 69.3–81.2 |
 */
import { describe, expect, it } from 'vitest';
import { damageBase, damageRange, hpAt, statAt } from '../../../src/engine/battle/core';

interface Row {
  attackerLevel: number;
  defenderLevel: number;
  expertiseA: number;
  A: number;
  D: number;
  hp: number;
  base: number;
  min: number;
  max: number;
}

const ROWS: Record<string, Row> = {
  'L1 vs L1': {
    attackerLevel: 1,
    defenderLevel: 1,
    expertiseA: 0,
    A: 6,
    D: 6,
    hp: 12,
    base: 2.532,
    min: 3,
    max: 3,
  },
  'L100 vs L100': {
    attackerLevel: 100,
    defenderLevel: 100,
    expertiseA: 0,
    A: 133,
    D: 133,
    hp: 218,
    base: 44.667,
    min: 56,
    max: 67,
  },
  'L1000 vs L1000': {
    attackerLevel: 1000,
    defenderLevel: 1000,
    expertiseA: 0,
    A: 462,
    D: 462,
    hp: 752,
    base: 154.381,
    min: 196,
    max: 231,
  },
  'L100, attacker +30% expertise': {
    attackerLevel: 100,
    defenderLevel: 100,
    expertiseA: 0.3,
    A: 172.9,
    D: 133,
    hp: 218,
    base: 57.467,
    min: 73,
    max: 86,
  },
  'L200 vs L100': {
    attackerLevel: 200,
    defenderLevel: 100,
    expertiseA: 0,
    A: 218,
    D: 133,
    hp: 218,
    base: 118.558,
    min: 151,
    max: 177,
  },
};

describe('the worked example, regenerated for E(L)/3', () => {
  for (const [name, r] of Object.entries(ROWS)) {
    it(name, () => {
      const atk = statAt(80, r.attackerLevel);
      const def = statAt(80, r.defenderLevel);
      expect(atk * (1 + r.expertiseA)).toBeCloseTo(r.A, 9);
      expect(def).toBe(r.D);
      expect(hpAt(80, r.defenderLevel)).toBe(r.hp);
      const hit = {
        power: 80,
        category: 'physical' as const,
        attackerLevel: r.attackerLevel,
        attack: atk,
        defence: def,
        expertiseA: r.expertiseA,
        stab: true,
        effectiveness: 1,
        crit: false,
      };
      expect(damageBase({ ...hit, roll: 100 })).toBeCloseTo(r.base, 3);
      expect(damageRange(hit)).toEqual({ min: r.min, max: r.max });
    });
  }

  it('matches REVIEW N1: L200 against L100 deals 69–81% of HP', () => {
    const r = ROWS['L200 vs L100'] as Row;
    expect(Math.floor((100 * r.min) / r.hp)).toBe(69);
    expect(Math.floor((100 * r.max) / r.hp)).toBe(81);
  });

  it('mutual +30% expertise cancels', () => {
    const s = statAt(80, 100);
    const hit = {
      power: 80,
      category: 'physical' as const,
      attackerLevel: 100,
      attack: s,
      defence: s,
      stab: true,
      effectiveness: 1,
      crit: false,
    };
    expect(damageRange({ ...hit, expertiseA: 0.3, expertiseD: 0.3 })).toEqual(damageRange(hit));
  });
});
