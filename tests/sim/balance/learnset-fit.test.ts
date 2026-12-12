/**
 * Balance regression (track T25b, proposal P1): forms whose own-type attacks in the NPC moveset
 * at the level they are met all use their weaker attacking stat. The last five exceptions
 * now have a stronger-stat attack that outranks their weaker alternatives.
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

const metLevel = (f: FormDef): number =>
  levelAt(bandFor(poolOf(f) === 'unevolved' ? 0 : poolOf(f) === 'evolved' ? 3 : 6), 500);

describe('NPC movesets use the stronger attacking stat (P1)', () => {
  const off = coverageIssues().filter((i) => i.kind === 'offStatStab');

  it('leaves no weaker-stat exceptions after the v0.85 rebalance', () => {
    expect(off).toEqual([]);
  });

  it('the five former exceptions now rank a stronger-stat own-type attack higher', () => {
    for (const id of ['bladehawker', 'impshade', 'noxdread', 'tarwarden', 'voidcradle']) {
      const f = CONTENT.forms.get(id as never) as FormDef;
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
      expect(bestStrong, id).toBeGreaterThan(bestWeak);
    }
  });
});
