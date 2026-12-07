/**
 * Canopy wild tables (track T24): bound to the real catalog. Every slot is a Canopy catalog form
 * that the catalog says is caught wild; every wild form spawns somewhere; every other catalog
 * form is obtainable as its `obtain` says (evolution from a form caught here; legendaries are the
 * story's encounters).
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import { CANOPY_CATALOG, CANOPY_HABITATS } from '../../../../content/regions/canopy/habitats/wild';
import type { FormDef } from '../../../../src/contracts/form';
import type { FormId } from '../../../../src/contracts/ids';
import { planCatalogs, slotForms } from '../../../../tools/family-data/catalog';
import { loadBriefs, loadPlan } from '../../../../tools/family-data/main';

const CATALOG = new Set<FormId>([...CANOPY_CATALOG.exclusive, ...CANOPY_CATALOG.shared]);
const form = (id: FormId): FormDef => {
  const f = CONTENT.forms.get(id);
  if (!f) throw new Error(`unknown form ${id}`);
  return f;
};
const WILD = new Set(CANOPY_HABITATS.flatMap((h) => h.slots.map((s) => s.formId)));

/** Forms a catalog form evolves from (its ancestors). */
function ancestors(id: FormId): FormId[] {
  const out: FormId[] = [];
  for (const f of CONTENT.forms.values())
    if (f.evolutions.some((e) => e.to === id)) out.push(f.id, ...ancestors(f.id));
  return out;
}

describe('the Canopy catalog binding', () => {
  it('matches the plan’s canopy entry, slot for slot', () => {
    const plan = loadPlan();
    const { forms, problems } = slotForms(plan, loadBriefs());
    expect(problems).toEqual([]);
    const c = planCatalogs(plan as never, forms).find((x) => x.regionId === 'canopy');
    expect(c).toBeDefined();
    expect([...CANOPY_CATALOG.exclusive].sort()).toEqual([...(c?.exclusive ?? [])].sort());
    expect([...CANOPY_CATALOG.shared].sort()).toEqual([...(c?.shared ?? [])].sort());
    for (const id of CATALOG) expect(CONTENT.forms.has(id), id).toBe(true);
  });
});

describe('Canopy wild tables', () => {
  it('spawn only catalog forms whose obtain says wild', () => {
    for (const h of CANOPY_HABITATS)
      for (const s of h.slots) {
        expect(CATALOG.has(s.formId), `${h.id}: ${s.formId}`).toBe(true);
        expect(form(s.formId).obtain, `${h.id}: ${s.formId}`).toContain('wild');
      }
  });

  it('spawn every wild-obtained catalog form somewhere', () => {
    const missing = [...CATALOG].filter((id) => form(id).obtain.includes('wild') && !WILD.has(id));
    expect(missing).toEqual([]);
  });

  it('make every other catalog form obtainable as its obtain says', () => {
    const report = { wild: 0, evolution: 0, legendary: [] as string[], other: [] as string[] };
    for (const id of CATALOG) {
      const f = form(id);
      if (f.obtain.includes('wild')) report.wild++;
      else if (f.obtain.includes('evolution')) {
        // An ancestor that spawns wild in Canopy.
        expect(
          ancestors(id).some((a) => WILD.has(a)),
          `${id} evolves from nothing caught in Canopy`,
        ).toBe(true);
        report.evolution++;
      } else if (f.obtain.includes('legendary')) report.legendary.push(id);
      else report.other.push(id);
    }
    expect(report.other).toEqual([]);
    expect(report.wild + report.evolution + report.legendary.length).toBe(CATALOG.size);
    // The five legendaries are the story's encounters, not wild slots.
    expect(report.legendary.sort()).toEqual([
      'mantlegrip',
      'meandrel',
      'moonwisp',
      'mournloom',
      'murkshroud',
    ]);
  });

  it('keeps single-stage forms rare and every slot weight positive', () => {
    for (const h of CANOPY_HABITATS)
      for (const s of h.slots) {
        expect(s.weight, `${h.id}: ${s.formId}`).toBeGreaterThan(0);
        const fam = CONTENT.families.get(form(s.formId).familyId);
        if (fam?.forms.length === 1) expect(s.rarity, `${h.id}: ${s.formId}`).toBe('rare');
      }
  });

  it('gives every habitat at least four forms and no repeated form', () => {
    for (const h of CANOPY_HABITATS) {
      expect(h.slots.length, h.id).toBeGreaterThanOrEqual(4);
      expect(new Set(h.slots.map((s) => s.formId)).size, h.id).toBe(h.slots.length);
    }
  });
});
