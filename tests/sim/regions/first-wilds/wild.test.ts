/**
 * First Wilds wild tables (track T24): every habitat slot is a catalog form that can be found
 * wild, every catalog form is obtainable (wild, by evolution from an obtainable form of the
 * region, or by its legendary event), and the world validators stay green on the real catalog.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import {
  FIRST_WILDS_HABITATS,
  FIRST_WILDS_WILD_CATALOG,
} from '../../../../content/regions/first-wilds/habitats/first-wilds';
import { FIRST_WILDS_REGION } from '../../../../content/regions/first-wilds/region';
import type { FormId } from '../../../../src/contracts/ids';
import { type FormFacts, validateRegion } from '../../../../src/engine/world/validate';
import { regionPack } from '../../../../src/game/campaign/regions';
import { CATALOG, CATALOGS, compileAreas, form, REGION_ID } from './region';

/**
 * The game's First Wilds tables: the authored first-stage slots plus the rare evolved layer
 * (track EVO; integrator ruling: region tests read the region pack).
 */
const PACK_HABITATS = regionPack(REGION_ID)?.habitats ?? FIRST_WILDS_HABITATS;
const wildForms = new Set(PACK_HABITATS.flatMap((h) => h.slots.map((s) => s.formId)));
/** Obtained only wild (a first stage): it must spawn in the region itself. */
const onlyWild = (id: FormId) => form(id).obtain.includes('wild') && !form(id).obtain.includes('evolution');

/** Catalog forms obtainable in the region, and how. */
function obtainability(): Map<FormId, 'wild' | 'evolution' | 'legendary'> {
  const how = new Map<FormId, 'wild' | 'evolution' | 'legendary'>();
  for (const id of CATALOG) {
    const f = form(id);
    if (f.obtain.includes('legendary')) how.set(id, 'legendary');
    else if (wildForms.has(id)) how.set(id, 'wild');
  }
  // Evolution closes over the region's catalog: an evolved form counts once a form of the
  // region evolves into it.
  for (let changed = true; changed; ) {
    changed = false;
    for (const [from, via] of [...how])
      for (const e of form(from).evolutions)
        if (via !== 'legendary' && CATALOG.has(e.to) && !how.has(e.to)) {
          how.set(e.to, 'evolution');
          changed = true;
        }
  }
  return how;
}

describe('First Wilds wild tables', () => {
  it('spawns only catalog forms whose obtain lists wild', () => {
    for (const h of PACK_HABITATS) {
      expect(h.regionId).toBe(REGION_ID);
      for (const s of h.slots) {
        expect(CATALOG.has(s.formId), `${h.id}: ${s.formId}`).toBe(true);
        expect(form(s.formId).obtain, `${h.id}: ${s.formId}`).toContain('wild');
        expect(form(s.formId).legendary ?? false, s.formId).toBe(s.chancePerMille !== undefined);
      }
    }
  });

  it('places every wild catalog form in at least one habitat', () => {
    const wild = [...CATALOG].filter(onlyWild);
    expect(wild.filter((id) => !wildForms.has(id))).toEqual([]);
    // Every spawned form is either first-stage wild or an evolved form of the rare layer.
    expect([...wildForms].filter((id) => !onlyWild(id) && !form(id).obtain.includes('wild'))).toEqual([]);
  });

  it('makes every catalog form obtainable, each as its obtain field says', () => {
    const how = obtainability();
    expect([...CATALOG].filter((id) => !how.has(id))).toEqual([]);
    for (const [id, via] of how) expect(form(id).obtain, id).toContain(via);
    const counts = { wild: 0, evolution: 0, legendary: 0 };
    for (const via of how.values()) counts[via]++;
    expect(counts.wild + counts.evolution + counts.legendary).toBe(CATALOG.size);
  });

  it('keeps every habitat weighted, levelled and rarer for single-stage forms', () => {
    for (const h of FIRST_WILDS_HABITATS) {
      expect(h.slots.length, h.id).toBeGreaterThanOrEqual(4);
      expect(new Set(h.slots.map((s) => s.formId)).size, h.id).toBe(h.slots.length);
      expect(
        h.slots.some((s) => s.rarity === 'common'),
        h.id,
      ).toBe(true);
      for (const s of h.slots) {
        expect(s.weight, `${h.id} ${s.formId}`).toBeGreaterThan(0);
        const [p0, p1] = s.relLevel;
        expect(p0 < p1 && p0 >= 0 && p1 <= 1000, `${h.id} ${s.formId}`).toBe(true);
        const fam = CONTENT.families.get(form(s.formId).familyId);
        // A single-stage form is a final form at once: never a common spawn.
        if (fam && fam.forms.length === 1) expect(s.rarity, s.formId).not.toBe('common');
      }
    }
  });

  it('passes every region validator on the real forms and the real catalog', () => {
    const areas = compileAreas();
    const forms = new Map<FormId, FormFacts>([...CONTENT.forms].map(([id, f]) => [id, { types: f.types }]));
    const real = CATALOGS.get(REGION_ID);
    for (const catalog of [real, FIRST_WILDS_WILD_CATALOG])
      expect(
        validateRegion({ region: FIRST_WILDS_REGION, areas, habitats: FIRST_WILDS_HABITATS, catalog, forms }),
      ).toEqual([]);
  });
});
