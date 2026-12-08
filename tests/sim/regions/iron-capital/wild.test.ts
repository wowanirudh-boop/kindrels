/**
 * Iron Capital wild tables (track T24): the habitats spawn only the region's catalog forms,
 * each in a climate its family brief lists, and every catalog form is obtainable somewhere,
 * as its `obtain` says (wild in a habitat, evolution from an obtainable catalog form, or a
 * legendary event).
 */
import { describe, expect, it } from 'vitest';
import { IRON_CAPITAL_CATALOG } from '../../../../content/regions/iron-capital/habitats/catalog';
import {
  IRON_CAPITAL_HABITATS,
  IRON_CAPITAL_LEVELS,
} from '../../../../content/regions/iron-capital/habitats/habitats';
import type { FormId } from '../../../../src/contracts/ids';
import { validateRegion } from '../../../../src/engine/world/validate';
import { regionPack } from '../../../../src/game/campaign/regions';
import { compiledAreas, DB, FORM_CLIMATES, planCatalog, REGION } from './fixtures';

const catalog = [...IRON_CAPITAL_CATALOG.exclusive, ...IRON_CAPITAL_CATALOG.shared];
const inCatalog = new Set<FormId>(catalog);
/**
 * The game's Iron Capital tables: the authored first-stage slots plus the rare evolved layer
 * (track EVO; integrator ruling: region tests read the region pack).
 */
const PACK_HABITATS = regionPack('iron-capital')?.habitats ?? IRON_CAPITAL_HABITATS;
const wildForms = new Set(PACK_HABITATS.flatMap((h) => h.slots.map((s) => s.formId)));
const authoredForms = new Set(IRON_CAPITAL_HABITATS.flatMap((h) => h.slots.map((s) => s.formId)));
/** Obtained only wild (a first stage): it must spawn in the region itself. */
const onlyWild = (id: FormId) => {
  const o = DB.forms.get(id)?.obtain ?? [];
  return o.includes('wild') && !o.includes('evolution');
};

/** Each catalog form's pre-evolution, from the evolution edges of the registered forms. */
const parentOf = new Map<FormId, FormId>();
for (const f of DB.forms.values()) for (const e of f.evolutions) parentOf.set(e.to, f.id);

describe('Iron Capital catalog', () => {
  it('mirrors the plan form for form', () => {
    const plan = planCatalog();
    expect([...IRON_CAPITAL_CATALOG.exclusive].sort()).toEqual([...plan.exclusive].sort());
    expect([...IRON_CAPITAL_CATALOG.shared].sort()).toEqual([...plan.shared].sort());
    for (const id of catalog) expect(DB.forms.has(id), id).toBe(true);
  });
});

describe('Iron Capital wild tables', () => {
  it('spawn only catalog forms, each in a climate its brief lists', () => {
    for (const h of PACK_HABITATS)
      for (const s of h.slots) {
        expect(inCatalog.has(s.formId), `${h.id}: ${s.formId}`).toBe(true);
        expect(DB.forms.get(s.formId)?.obtain, `${h.id}: ${s.formId}`).toContain('wild');
        const climates = FORM_CLIMATES.get(s.formId) ?? [];
        expect(climates, `${h.id} (${h.climate}): ${s.formId}`).toContain(h.climate);
      }
  });

  it('pass every region validator with the briefs’ climates', () => {
    const issues = validateRegion({
      region: REGION,
      areas: compiledAreas(),
      habitats: IRON_CAPITAL_HABITATS,
      catalog: IRON_CAPITAL_CATALOG,
      forms: DB.forms,
      formClimates: (id) => FORM_CLIMATES.get(id),
    });
    expect(issues).toEqual([]);
  });

  it('keep the levels R7 placed and one slot per form per habitat', () => {
    const levels = new Set(Object.values(IRON_CAPITAL_LEVELS).map((l) => l.join('-')));
    for (const h of IRON_CAPITAL_HABITATS) {
      const ids = h.slots.map((s) => s.formId);
      expect(new Set(ids).size, h.id).toBe(ids.length);
      for (const s of h.slots) expect(levels.has(s.relLevel.join('-')), `${h.id} ${s.formId}`).toBe(true);
      // Every habitat spawns something by day in clear weather.
      expect(
        h.slots.some((s) => !s.weather && (!s.periods || s.periods.includes('day'))),
        h.id,
      ).toBe(true);
    }
  });

  it('make single-stage forms of 470+ base total rare or very rare', () => {
    for (const h of IRON_CAPITAL_HABITATS)
      for (const s of h.slots) {
        const f = DB.forms.get(s.formId);
        if (!f) continue;
        const total = Object.values(f.base).reduce((a, b) => a + b, 0);
        if (f.final && f.stage === 1 && total >= 470)
          expect(['rare', 'very-rare'], `${h.id}: ${s.formId}`).toContain(s.rarity);
      }
  });

  it('make every catalog form obtainable as its obtain says', () => {
    const obtainable = (id: FormId, seen = new Set<FormId>()): boolean => {
      if (seen.has(id)) return false;
      seen.add(id);
      const f = DB.forms.get(id);
      if (!f) return false;
      if (f.obtain.includes('wild') && wildForms.has(id)) return true;
      if (f.obtain.includes('legendary') && f.legendary) return true;
      if (f.obtain.includes('evolution')) {
        const p = parentOf.get(id);
        return p !== undefined && inCatalog.has(p) && obtainable(p, seen);
      }
      return false;
    };
    const missing = catalog.filter((id) => !obtainable(id));
    expect(missing).toEqual([]);
    // Wild-obtained forms all spawn in a habitat.
    const wildObtain = catalog.filter(onlyWild);
    expect(wildObtain.filter((id) => !wildForms.has(id))).toEqual([]);
  });

  it('reports the coverage', () => {
    const by = (m: string) => catalog.filter((id) => DB.forms.get(id)?.obtain.includes(m as never)).length;
    expect(catalog.length).toBe(200);
    expect({
      wild: catalog.filter(onlyWild).length,
      evolution: by('evolution'),
      legendary: by('legendary'),
    }).toEqual({
      wild: 84,
      evolution: 111,
      legendary: 5,
    });
    expect(authoredForms.size).toBe(84);
    // The rare evolved layer adds evolved forms on top.
    expect(wildForms.size).toBeGreaterThan(84);
  });
});
