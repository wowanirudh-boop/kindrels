/**
 * Sky Shelf wild tables (track T24): the habitats spawn only catalog forms whose catalog slots
 * list Sky Shelf, every catalog form of the region is obtainable as its `obtain` says, forms
 * live in climates their briefs give (or a listed exception), and rarity sets the weights.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import {
  RARITY_WEIGHT,
  SKY_SHELF_CATALOG,
  SKY_SHELF_CLIMATE_EXCEPTIONS,
  SKY_SHELF_HABITATS,
} from '../../../../content/regions/sky-shelf/habitats/sky-shelf';
import type { FamilyHabitatBrief } from '../../../../src/contracts/form';
import type { FormId } from '../../../../src/contracts/ids';
import type { Climate } from '../../../../src/contracts/world';
import { checkHabitatForms, type FormFacts } from '../../../../src/engine/world/validate';
import { regionPack } from '../../../../src/game/campaign/regions';
import { CATALOG_FORMS, form, planCatalogsById, REGION_ID } from './fixture';

const familyData = import.meta.glob<{ FAMILY: { entries: { habitats?: FamilyHabitatBrief[] }[] } }>(
  '../../../../content/families/*/data.ts',
  { eager: true },
);
const BRIEF_CLIMATES = new Map<FormId, readonly Climate[]>();
for (const m of Object.values(familyData))
  for (const h of m.FAMILY.entries[0]?.habitats ?? []) BRIEF_CLIMATES.set(h.formId, h.climates);

const FACTS = new Map<FormId, FormFacts>([...CONTENT.forms].map(([id, f]) => [id, { types: f.types }]));
const WILD_FORMS = new Set([
  ...SKY_SHELF_HABITATS.flatMap((h) => h.slots.map((s) => s.formId)),
  ...(regionPack(REGION_ID)?.habitats ?? []).flatMap((h) =>
    h.slots.filter((s) => s.chancePerMille !== undefined).map((s) => s.formId),
  ),
]);

describe('Sky Shelf catalog', () => {
  it('is the plan’s Sky Shelf catalog, slot for slot', () => {
    const plan = planCatalogsById().get(REGION_ID);
    expect(plan).toBeDefined();
    expect([...SKY_SHELF_CATALOG.exclusive].sort()).toEqual([...(plan?.exclusive ?? [])].sort());
    expect([...SKY_SHELF_CATALOG.shared].sort()).toEqual([...(plan?.shared ?? [])].sort());
    for (const id of CATALOG_FORMS) expect(CONTENT.forms.has(id), id).toBe(true);
  });
});

describe('Sky Shelf wild tables', () => {
  it('spawns only catalog forms that are caught wild (validator: catalog-only forms)', () => {
    for (const h of SKY_SHELF_HABITATS)
      for (const s of h.slots) {
        expect(CATALOG_FORMS.has(s.formId), `${h.id}: ${s.formId}`).toBe(true);
        expect(form(s.formId).obtain, `${h.id}: ${s.formId}`).toContain('wild');
        expect(form(s.formId).legendary ?? false, s.formId).toBe(false);
      }
  });

  it('places each form in a climate its brief gives, except the listed brief-named places', () => {
    const exc = new Map(SKY_SHELF_CLIMATE_EXCEPTIONS.map((e) => [`${e.formId}@${e.habitatId}`, e]));
    const used = new Set<string>();
    for (const h of SKY_SHELF_HABITATS)
      for (const s of h.slots) {
        const climates = BRIEF_CLIMATES.get(s.formId) ?? [];
        expect(climates.length, `${s.formId} has brief climates`).toBeGreaterThan(0);
        if (climates.includes(h.climate)) continue;
        const key = `${s.formId}@${h.id}`;
        expect(exc.has(key), `${key}: ${h.climate} is not in ${climates.join(', ')}`).toBe(true);
        used.add(key);
      }
    // Every exception is needed, and names its reason.
    expect([...exc.keys()].sort()).toEqual([...used].sort());
    for (const e of SKY_SHELF_CLIMATE_EXCEPTIONS) expect(e.why.length).toBeGreaterThan(0);
    // The world validator agrees, given the briefs' climates widened by the exceptions.
    const widened = (id: FormId) => {
      const extra = SKY_SHELF_CLIMATE_EXCEPTIONS.filter((e) => e.formId === id).map(
        (e) => SKY_SHELF_HABITATS.find((h) => h.id === e.habitatId)?.climate as Climate,
      );
      return [...(BRIEF_CLIMATES.get(id) ?? []), ...extra];
    };
    expect(checkHabitatForms(REGION_ID, SKY_SHELF_HABITATS, SKY_SHELF_CATALOG, FACTS, widened)).toEqual([]);
  });

  it('weights slots by rarity and keeps every habitat catchable by day in clear weather', () => {
    for (const h of SKY_SHELF_HABITATS) {
      for (const s of h.slots) expect(s.weight, `${h.id} ${s.formId}`).toBe(RARITY_WEIGHT[s.rarity]);
      expect(
        h.slots.some((s) => !s.weather && (!s.periods || s.periods.includes('day'))),
        h.id,
      ).toBe(true);
      const ids = h.slots.map((s) => s.formId);
      expect(new Set(ids).size, `${h.id} lists a form once`).toBe(ids.length);
    }
  });

  it('makes every catalog form obtainable as its obtain says (wild, evolution, legendary)', () => {
    const obtainable = new Set<FormId>(WILD_FORMS);
    // Evolution: a form is obtainable once a form that evolves into it is.
    for (let changed = true; changed; ) {
      changed = false;
      for (const id of CATALOG_FORMS) {
        if (!obtainable.has(id)) continue;
        for (const e of form(id).evolutions)
          if (CATALOG_FORMS.has(e.to) && !obtainable.has(e.to)) {
            obtainable.add(e.to);
            changed = true;
          }
      }
    }
    const report = { wild: 0, evolution: 0, legendary: 0, missing: [] as string[] };
    for (const id of CATALOG_FORMS) {
      const f = form(id);
      if (f.obtain.includes('legendary')) {
        // Legendaries come from their own static encounters (story), never from wild tables.
        expect(WILD_FORMS.has(id), id).toBe(false);
        report.legendary++;
      } else if (f.obtain.includes('wild') && WILD_FORMS.has(id)) report.wild++;
      else if (f.obtain.includes('evolution') && obtainable.has(id)) report.evolution++;
      else report.missing.push(`${id} (${f.obtain.join(', ')})`);
    }
    expect(report).toEqual({ wild: 95, evolution: 181, legendary: 5, missing: [] });
  });
});
