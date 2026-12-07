/**
 * Balance regression (track T25b, proposal P1): forms whose own-type attacks in the NPC moveset
 * at the level they are met all use their weaker attacking stat. T25 counted 133 of 800 before
 * the moveset picker ranked attacks by the matching stat; the picker now leaves 16.
 *
 * Each exception is justified: by the level the form is met, its only own-type attacks on the
 * stronger stat are 40–55 power, and its first own-type one of 85 or more is learned later
 * (level 100–193 against a met level of 21 or 130). The weaker-stat attack (85–90 power) still
 * hits harder after the stat discount, so the picker is right; the gap is in the learnset data
 * and is listed for a later data pass (planning/decisions/T25b.md).
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import { bandFor, levelAt } from '../../../src/contracts/bands';
import type { FormDef } from '../../../src/contracts/form';
import type { MoveDef } from '../../../src/contracts/move';
import { attackRankValue } from '../../../src/engine/progression/learnsets';
import { canUse } from '../../../src/engine/progression/library/library';
import { coverageIssues } from '../../../tools/balance/static';
import { poolOf } from '../../../tools/balance/teams';

const EXCEPTIONS = [
  'bitternight',
  'bladehawker',
  'boughkin',
  'boughnose',
  'drimelash',
  'impshade',
  'irnscute',
  'kavelurk',
  'micaglide',
  'noxdread',
  'oozecrust',
  'tarwarden',
  'usnigrove',
  'veerspire',
  'voidcradle',
  'xylonip',
];

const metLevel = (f: FormDef): number =>
  levelAt(bandFor(poolOf(f) === 'unevolved' ? 0 : poolOf(f) === 'evolved' ? 3 : 6), 500);

describe('NPC movesets use the stronger attacking stat (P1)', () => {
  const off = coverageIssues().filter((i) => i.kind === 'offStatStab');

  it('leaves only the listed exceptions (T25: 133 forms)', () => {
    expect(off.map((i) => i.formId).sort()).toEqual(EXCEPTIONS);
  });

  it('no exception has a stronger-stat own-type attack that ranks higher', () => {
    for (const i of off) {
      const f = CONTENT.forms.get(i.formId as never) as FormDef;
      const strong = f.base.atk > f.base.spa ? 'physical' : 'special';
      const level = metLevel(f);
      const known: MoveDef[] = [];
      for (const e of f.learnset) {
        const m = CONTENT.moves.get(e.moveId);
        if (e.level <= level && m && canUse(f, m) && m.category !== 'status' && f.types.includes(m.type))
          known.push(m);
      }
      const best = (ms: MoveDef[]) => Math.max(0, ...ms.map((m) => attackRankValue(f, m)));
      const bestStrong = best(known.filter((m) => m.category === strong));
      const bestWeak = best(known.filter((m) => m.category !== strong));
      // Equal ranks keep the later-learned move (boughnose: 60 against 60).
      expect(bestWeak, i.formId).toBeGreaterThanOrEqual(bestStrong);
    }
  });
});
