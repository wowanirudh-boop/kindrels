import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import { LOADOUT_SLOTS } from '../../../src/engine/progression/library/loadout';
import { baseTotal } from '../../../src/engine/progression/stats/stats';
import { specialiseBase } from '../../../tools/family-data/build';
import { originalTotals } from '../../../tools/family-data/originalTotals';

describe('family attack specialisation', () => {
  it('gives a physical tank the weakest Special Attack and preserves its total and lead in Defense', () => {
    const base = { hp: 60, atk: 70, def: 90, spa: 65, spd: 55, spe: 50 };
    const next = specialiseBase('tank', base, 'atk', 390, false);
    expect(next.spa).toBeLessThan(Math.min(next.hp, next.atk, next.def, next.spd, next.spe));
    expect(next.def - base.def).toBeGreaterThan(next.atk - base.atk);
    expect(baseTotal(next)).toBe(390);
  });

  it('leaves a form with a sole weaker attack alone', () => {
    const base = { hp: 60, atk: 20, def: 80, spa: 100, spd: 80, spe: 70 };
    expect(specialiseBase('caster', base, 'spa', 410, false)).toEqual(base);
  });

  it('rejects an impossible tied minimum, zero, missing points and a cap breach', () => {
    const tied = { hp: 20, atk: 20, def: 20, spa: 20, spd: 20, spe: 20 };
    const base = { hp: 50, atk: 180, def: 70, spa: 49, spd: 70, spe: 70 };
    expect(() => specialiseBase('tied', tied, 'atk', 120, false)).toThrow('sole weaker attack');
    expect(() => specialiseBase('zero', { ...base, spa: 0 }, 'atk', 440, false)).toThrow('stat limits');
    expect(() => specialiseBase('total', base, 'atk', 490, false)).toThrow('total of 490');
    expect(() => specialiseBase('cap', { ...base, atk: 181 }, 'atk', 490, false)).toThrow('stat limits');
    expect(specialiseBase('legendary', { ...base, atk: 200 }, 'atk', 509, true).atk).toBe(200);
  });

  it('gives every form two or three strengths, average supporting stats and one low attack', () => {
    for (const { id, base } of CONTENT.forms.values()) {
      const total = baseTotal(base);
      const strong = Object.values(base).filter((n) => 600 * n >= 115 * total);
      expect([2, 3], id).toContain(strong.length);
      expect(strong, id).toContain(Math.max(base.atk, base.spa));
      const weak = Math.min(base.atk, base.spa);
      expect(600 * weak, id).toBeGreaterThanOrEqual(45 * total);
      expect(600 * weak, id).toBeLessThanOrEqual(70 * total);
      for (const n of [base.hp, base.def, base.spd, base.spe]) {
        if (strong.includes(n)) continue;
        expect(600 * n, id).toBeGreaterThanOrEqual(80 * total);
        expect(600 * n, id).toBeLessThanOrEqual(108 * total);
      }
    }
  });

  it('keeps each established form and its approved total', () => {
    for (const [id, total] of Object.entries(originalTotals)) {
      const form = CONTENT.forms.get(id as never);
      expect(form && baseTotal(form.base), id).toBe(total);
    }
  });

  it('offers a matching attack at every level with a new default loadout', () => {
    const gaps: string[] = [];
    for (const form of CONTENT.forms.values()) {
      const category = form.base.atk > form.base.spa ? 'physical' : 'special';
      for (const [i, { level }] of form.learnset.entries()) {
        if (form.learnset[i + 1]?.level === level) continue;
        const loadout = form.learnset.slice(Math.max(0, i + 1 - LOADOUT_SLOTS.moves), i + 1);
        if (!loadout.some(({ moveId }) => CONTENT.moves.get(moveId)?.category === category))
          gaps.push(`${form.id} at level ${level}`);
      }
    }
    expect(gaps).toEqual([]);
  });
});
