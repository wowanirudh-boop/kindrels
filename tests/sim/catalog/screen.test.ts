/**
 * The Catalog screen's data over the real regional catalogs (track CATALOG): a region's view
 * lists its 200 forms, the national view the 800 catalog forms, and a form outside the catalogs
 * (a pilot extra, such as the old campus partners) joins the national view once seen, never a
 * region's.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import type { FormId } from '../../../src/contracts/ids';
import { REGION_IDS } from '../../../src/contracts/ids';
import { withBits } from '../../../src/engine/progression/history';
import {
  filterForms,
  knownFamilies,
  NO_FILTER,
  nationalForms,
  overallTally,
  regionTally,
} from '../../../src/game/ui/screens/catalog/model';
import { catalogSource } from '../../../src/game/ui/screens/catalog/source';
import { outsideForms } from '../../../tools/catalog-report/main';

describe('catalog screen data over the regional catalogs', () => {
  const src = catalogSource(CONTENT, []);

  it('shows each region its own 200 forms', () => {
    for (const r of REGION_IDS) {
      expect(regionTally(src, r).forms.total, r).toBe(200);
      const listed = filterForms(src, { ...NO_FILTER, region: r });
      const cat = CONTENT.catalogs.get(r);
      expect(new Set(listed.map((f) => f.id))).toEqual(
        new Set([...(cat?.exclusive ?? []), ...(cat?.shared ?? [])]),
      );
    }
  });

  it('shows the national catalog as the 800 catalog forms on a new game', () => {
    expect(overallTally(src).total).toBe(800);
    expect(filterForms(src, NO_FILTER)).toHaveLength(800);
    const outside = outsideForms();
    for (const id of nationalForms(src)) expect(outside.has(id)).toBe(false);
  });

  it('adds a seen form outside the catalogs to the national view only', () => {
    const extra = [...outsideForms()][0] as FormId;
    const form = CONTENT.forms.get(extra);
    if (!form) throw new Error('no extra form');
    const seen = catalogSource(CONTENT, [], { seen: withBits('', [form.index]), caught: '' });
    expect(overallTally(seen).total).toBe(801);
    expect(overallTally(seen).seen).toBe(1);
    expect(filterForms(seen, NO_FILTER).some((f) => f.id === extra)).toBe(true);
    for (const r of REGION_IDS)
      expect(filterForms(seen, { ...NO_FILTER, region: r }).some((f) => f.id === extra)).toBe(false);
  });

  it('offers only families the player has met, named by a known form', () => {
    expect(knownFamilies(src, nationalForms(src))).toEqual([]);
    // A family split across regions: a form some catalog lists without its whole family.
    const split = [...CONTENT.families.values()].find((fam) => {
      const cat = CONTENT.catalogs.get('fjord');
      const ids = new Set([...(cat?.exclusive ?? []), ...(cat?.shared ?? [])]);
      return fam.forms.length > 1 && fam.forms.some((x) => ids.has(x)) && fam.forms.some((x) => !ids.has(x));
    });
    if (!split) throw new Error('no split family');
    const forms = split.forms.map((x) => CONTENT.forms.get(x)).filter((x) => x !== undefined);
    const last = forms.reduce((a, b) => (b.index > a.index ? b : a));
    const seen = catalogSource(CONTENT, [], { seen: withBits('', [last.index]), caught: '' });
    const offered = knownFamilies(seen, nationalForms(seen));
    expect(offered).toEqual([{ familyId: split.id, name: last.name, known: 1, total: forms.length }]);
    // A family shows whole, even with a region chosen that lists only part of it.
    const listed = filterForms(seen, { ...NO_FILTER, region: 'fjord', family: split.id });
    expect(listed.map((f) => f.id).sort()).toEqual([...split.forms].sort());
    // The other filters still apply.
    expect(filterForms(seen, { ...NO_FILTER, family: split.id, status: 'known' }).map((f) => f.id)).toEqual([
      last.id,
    ]);
  });
});
