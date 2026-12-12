/**
 * The Catalog screen's data over the real regional catalogs (track CATALOG): a region's view
 * lists its regional forms, the national view the 1148 catalog forms, and a form outside the catalogs
 * (a pilot extra, such as the old campus partners) joins the national view once seen, never a
 * region's.
 */
import { describe, expect, it } from 'vitest';
import { CATALOG_EXTRA_FAMILIES } from '../../../content/catalog/regions';
import { CONTENT } from '../../../content/index';
import type { FormId } from '../../../src/contracts/ids';
import { REGION_IDS } from '../../../src/contracts/ids';
import { withBits } from '../../../src/engine/progression/history';
import { FULL_CATALOG_RULES, sharedCountFor } from '../../../src/engine/progression/validators/catalogCounts';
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

  it('shows each region its own regional forms', () => {
    for (const r of REGION_IDS) {
      expect(regionTally(src, r).forms.total, r).toBe(90 + sharedCountFor(FULL_CATALOG_RULES, r));
      const listed = filterForms(src, { ...NO_FILTER, region: r });
      const cat = CONTENT.catalogs.get(r);
      expect(new Set(listed.map((f) => f.id))).toEqual(
        new Set([...(cat?.exclusive ?? []), ...(cat?.shared ?? [])]),
      );
    }
  });

  it('shows the national catalog as the 1148 catalog forms on a new game', () => {
    expect(overallTally(src).total).toBe(1148);
    expect(filterForms(src, NO_FILTER)).toHaveLength(1148);
    const outside = outsideForms();
    for (const id of nationalForms(src)) expect(outside.has(id)).toBe(false);
  });

  it('adds a seen form outside the catalogs to the national view only, not to its total', () => {
    const extra = [...outsideForms()][0] as FormId;
    const form = CONTENT.forms.get(extra);
    if (!form) throw new Error('no extra form');
    const seen = catalogSource(CONTENT, [], { seen: withBits('', [form.index]), caught: '' });
    // Listed (integrator ruling 3), but no wild table, gift or starter offers it: counting it
    // would put the national total out of reach (planning/pilot-obtain/REPORT.md).
    expect(overallTally(seen)).toEqual({ seen: 0, caught: 0, total: 1148 });
    expect(filterForms(seen, NO_FILTER).some((f) => f.id === extra)).toBe(true);
    for (const r of REGION_IDS)
      expect(filterForms(seen, { ...NO_FILTER, region: r }).some((f) => f.id === extra)).toBe(false);
  });

  it('never counts a form outside the catalogs that was only seen, even all of them', () => {
    const all = [...outsideForms()].map((id) => CONTENT.forms.get(id)?.index as number);
    const seen = catalogSource(CONTENT, [], { seen: withBits('', all), caught: '' });
    expect(overallTally(seen).total).toBe(1148);
    expect(filterForms(seen, NO_FILTER)).toHaveLength(1148 + all.length);
    for (const r of REGION_IDS)
      expect(regionTally(seen, r).forms.total, r).toBe(90 + sharedCountFor(FULL_CATALOG_RULES, r));
  });

  it('counts a caught form outside the catalogs (an old campus partner), so it never blocks the total', () => {
    const extra = [...outsideForms()][0] as FormId;
    const form = CONTENT.forms.get(extra);
    if (!form) throw new Error('no extra form');
    const bits = withBits('', [form.index]);
    const owned = catalogSource(CONTENT, [], { seen: bits, caught: bits });
    expect(overallTally(owned)).toEqual({ seen: 1, caught: 1, total: 1149 });
  });

  it('counts in each region only the home families its catalogs list, never a pilot extra', () => {
    const outsideFamilies = new Set<string>(CATALOG_EXTRA_FAMILIES);
    const listed = new Set<string>(
      [...CONTENT.catalogs.values()].flatMap((c) => [...c.exclusive, ...c.shared]),
    );
    for (const r of REGION_IDS) {
      const want = [...CONTENT.families.values()].filter(
        (fam) =>
          fam.homeRegion === r &&
          !CONTENT.forms.get(fam.root)?.legendary &&
          !outsideFamilies.has(fam.id) &&
          fam.forms.some((f) => listed.has(f)),
      ).length;
      expect(regionTally(src, r).families.total, r).toBe(want);
    }
    // Catching every pilot form adds no family and no form to any region's count.
    const all = [...outsideForms()].map((id) => CONTENT.forms.get(id)?.index as number);
    const caught = catalogSource(CONTENT, [], { seen: withBits('', all), caught: withBits('', all) });
    for (const r of REGION_IDS) {
      expect(regionTally(caught, r).families.caught, r).toBe(0);
      expect(regionTally(caught, r).forms.caught, r).toBe(0);
    }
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
