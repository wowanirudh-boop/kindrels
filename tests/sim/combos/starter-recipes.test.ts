/**
 * Track gap-combos v2: every regional first partner (owner direction v0.63, `starters.ts` in each
 * region) reaches a basic combo recipe from moves it has learned by level 12. The recipes are
 * combo content (`content/combos/basic.ts`); learnsets are unchanged.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content';
import type { FormId } from '../../../src/contracts/ids';
import type { Kindrel } from '../../../src/contracts/kindrel';
import { comboCandidates } from '../../../src/engine/progression/combos';
import { createKindrel } from '../../../src/engine/progression/kindrel';
import { regionPacks } from '../../../src/game/campaign/regions';

/** The level by which every starter reaches a recipe. */
const RECIPE_BY_LEVEL = 12;
const OUT = { inBattle: false, stageLocked: false, atFacility: false, talents: [] };

function at(formId: FormId, level: number): Kindrel {
  const k = createKindrel(
    {
      uid: `u-${formId}` as never,
      formId,
      level,
      capture: {
        method: 'beam',
        regionId: 'tidewater',
        gameDay: 0,
        realTime: 0,
        level,
        formId,
        originalTrainer: 'player',
      } as never,
    },
    CONTENT,
  );
  // Rank 1 on every learned move: what a recipe needs.
  return { ...k, library: k.library.map((e) => ({ ...e, masteryPts: 8 })) };
}

describe('early recipes for the regional starters', () => {
  const starters = [...regionPacks().values()].flatMap((p) =>
    p.starters.choices.map((f) => [p.id, f] as const),
  );

  it('covers all 80 regional starters', () => {
    expect(starters).toHaveLength(80);
  });

  for (const [region, formId] of starters)
    it(`${region}: ${formId} has a basic recipe by level ${RECIPE_BY_LEVEL}`, () => {
      const k = at(formId, RECIPE_BY_LEVEL);
      const recipes = comboCandidates(k, 'basic', OUT, CONTENT);
      expect(recipes.length, `${formId} knows ${k.library.map((e) => e.moveId).join(', ')}`).toBeGreaterThan(
        0,
      );
    });
});
