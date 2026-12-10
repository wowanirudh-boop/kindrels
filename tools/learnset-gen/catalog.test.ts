/**
 * The real move catalog and combo recipes (track T9 acceptance): every move validates,
 * every recipe validates, and the catalog fills a valid learnset for every type, alone and
 * in every pair, with no anatomy and with both attacking leans.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT, CONTENT_ISSUES } from '../../content/index';
import { TYPE_IDS, type TypeId } from '../../src/contracts/ids';
import { comboRecipeIssues } from '../../src/engine/progression/combos';
import { generatePlan, learnsetInvariantIssues } from '../../src/engine/progression/learnsets';
import { catalogCoverage, moveCatalogIssues } from '../../src/engine/progression/library';
import { checkAll, formatPlan, parseTypes, sketchForm } from './generate';

const moves = [...CONTENT.moves.values()];

/** Moves per type in the catalog (two per learn tier). */
const MOVES_PER_TYPE = 12;

describe('move catalog', () => {
  it('registers without content issues', () => {
    expect(CONTENT_ISSUES).toEqual([]);
  });

  it(`has ${MOVES_PER_TYPE} moves for each of the 19 types (${MOVES_PER_TYPE * 19} in all)`, () => {
    expect(moves).toHaveLength(MOVES_PER_TYPE * TYPE_IDS.length);
    const cov = catalogCoverage(moves);
    for (const t of TYPE_IDS) expect(cov[t].all, t).toEqual([2, 2, 2, 2, 2, 2]);
  });

  it('every move validates against MoveDef and the catalog rules', () => {
    expect(moveCatalogIssues(moves).map((i) => i.message)).toEqual([]);
  });

  it('every type has both attacking categories and at least one status move', () => {
    for (const t of TYPE_IDS) {
      const of = moves.filter((m) => m.type === t);
      for (const cat of ['physical', 'special', 'status'] as const)
        expect(
          of.some((m) => m.category === cat),
          `${t} ${cat}`,
        ).toBe(true);
    }
  });
});

describe('basic combo recipes', () => {
  it('about 60 recipes, all valid', () => {
    // 60 from the draft, plus 9 early recipes for the regional starters (track gap-combos v2 + thematic learnsets).
    expect(CONTENT.combos.size).toBe(69);
    expect(comboRecipeIssues(CONTENT.combos.values(), CONTENT.moves).map((i) => i.message)).toEqual([]);
  });

  it('every type has at least two recipes', () => {
    for (const t of TYPE_IDS) {
      const n = [...CONTENT.combos.values()].filter((c) =>
        c.components.some((id) => CONTENT.moves.get(id)?.type === t),
      ).length;
      expect(n, t).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('learnsets from the catalog satisfy the band-coverage and tier invariants', () => {
  const check = (types: TypeId[], lean: 'physical' | 'special') => {
    const form = { ...sketchForm(types, [], lean) } as Parameters<typeof learnsetInvariantIssues>[0];
    const g = generatePlan(form, moves, { chart: CONTENT.typeChart });
    return learnsetInvariantIssues({ ...form, learnset: g.learnset }, CONTENT.moves);
  };

  for (const t of TYPE_IDS)
    it(`${t}, alone, no anatomy`, () => {
      expect(check([t], 'physical')).toEqual([]);
      expect(check([t], 'special')).toEqual([]);
    });

  it('every pair of types, no anatomy', () => {
    const problems: string[] = [];
    for (let i = 0; i < TYPE_IDS.length; i++)
      for (let j = i + 1; j < TYPE_IDS.length; j++) {
        const pair = [TYPE_IDS[i], TYPE_IDS[j]] as TypeId[];
        problems.push(...check(pair, 'physical').map((p) => p.message));
      }
    expect(problems).toEqual([]);
  });

  it('every form in the content passes', () => {
    expect(checkAll(CONTENT)).toEqual([]);
  });
});

describe('the generator tool', () => {
  it('prints a plan as family-file code', () => {
    const g = generatePlan(sketchForm(parseTypes('water,ice'), ['fins']), moves, {
      chart: CONTENT.typeChart,
    });
    const out = formatPlan(g, CONTENT);
    expect(out).toContain('movePlan: [');
    expect(out.match(/\{ level: /g)).toHaveLength(34);
  });

  it('rejects unknown types', () => {
    expect(() => parseTypes('fire,sound')).toThrow(RangeError);
  });
});
