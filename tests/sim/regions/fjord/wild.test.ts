/**
 * The Fjord Isles wild tables (track T24): catalog-only forms, each wild as its `obtain` says
 * and only in a climate its family brief names, and every catalog form of the region
 * obtainable somewhere (wild, by evolution from an obtainable form, or as a legendary event).
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import { FJORD_CATALOG } from '../../../../content/regions/fjord/habitats/catalog';
import { FJORD_HABITATS } from '../../../../content/regions/fjord/habitats/habitats';
import type { ContentPack } from '../../../../src/contracts/content';
import type { FamilyData } from '../../../../src/contracts/form';
import type { FormId } from '../../../../src/contracts/ids';
import { regionPack } from '../../../../src/game/campaign/regions';
import { CATALOG_FORMS } from './fixtures';

const familyModules = import.meta.glob<{ FAMILY: ContentPack<'family'> }>(
  '../../../../content/families/*/data.ts',
  { eager: true },
);
const BRIEF_HABITATS = new Map(
  Object.values(familyModules).flatMap((mod) =>
    mod.FAMILY.entries.flatMap((e: FamilyData) => (e.habitats ?? []).map((h) => [h.formId, h] as const)),
  ),
);

/**
 * The game's Fjord tables: the authored first-stage slots plus the rare evolved layer (track EVO;
 * integrator ruling: region tests read the region pack).
 */
const PACK_HABITATS = regionPack('fjord')?.habitats ?? FJORD_HABITATS;
const wildSlots = PACK_HABITATS.flatMap((h) => h.slots.map((s) => ({ h, s })));

describe('Fjord Isles wild tables', () => {
  it('spawn only catalog forms whose obtain includes wild', () => {
    for (const { h, s } of wildSlots) {
      expect(CATALOG_FORMS.has(s.formId), `${h.id}: ${s.formId}`).toBe(true);
      expect(CONTENT.forms.get(s.formId)?.obtain, `${h.id}: ${s.formId}`).toContain('wild');
    }
  });

  it('place each form only in a climate its brief names, and underground only if it lives there', () => {
    for (const { h, s } of wildSlots) {
      const brief = BRIEF_HABITATS.get(s.formId);
      expect(brief, `${s.formId} has habitat facts`).toBeDefined();
      expect(brief?.climates, `${h.id} (${h.climate}): ${s.formId}`).toContain(h.climate);
      if (h.underground) expect(brief?.underground, `${h.id}: ${s.formId}`).toBe(true);
    }
  });

  it('give every slot a weight, an ordered level range and a rarity; rare slots weigh less', () => {
    for (const { h, s } of wildSlots) {
      expect(s.weight, `${h.id}: ${s.formId}`).toBeGreaterThan(0);
      expect(s.relLevel[0]).toBeLessThanOrEqual(s.relLevel[1]);
      if (s.rarity === 'rare') {
        const commons = h.slots.filter((x) => x.rarity === 'common').map((x) => x.weight);
        if (commons.length) expect(s.weight).toBeLessThan(Math.min(...commons));
      }
    }
    for (const h of PACK_HABITATS) {
      const forms = h.slots.map((s) => s.formId);
      expect(new Set(forms).size, h.id).toBe(forms.length);
    }
  });

  it('make every catalog form of the region obtainable as its obtain says', () => {
    const wild = new Set(wildSlots.map(({ s }) => s.formId));
    const all = [...FJORD_CATALOG.exclusive, ...FJORD_CATALOG.shared];
    const evolvesInto = new Map<FormId, FormId[]>();
    for (const id of all)
      for (const e of CONTENT.forms.get(id)?.evolutions ?? [])
        evolvesInto.set(e.to, [...(evolvesInto.get(e.to) ?? []), id]);
    const obtainable = new Set<FormId>(wild);
    const missing: string[] = [];
    for (const id of all) {
      const f = CONTENT.forms.get(id);
      if (!f) {
        missing.push(`${id}: unknown`);
        continue;
      }
      // A first-stage wild form must spawn here; an evolved one may also come by evolution.
      if (f.obtain.includes('wild') && !f.obtain.includes('evolution') && !wild.has(id))
        missing.push(`${id}: wild but in no habitat`);
      if (f.obtain.includes('legendary')) obtainable.add(id);
    }
    // Evolution: reachable from an obtainable catalog form along the family's edges.
    for (let changed = true; changed; ) {
      changed = false;
      for (const id of all)
        if (!obtainable.has(id) && (evolvesInto.get(id) ?? []).some((p) => obtainable.has(p))) {
          obtainable.add(id);
          changed = true;
        }
    }
    for (const id of all) if (!obtainable.has(id)) missing.push(`${id}: not obtainable`);
    expect(missing).toEqual([]);
    const firstStage = all.filter((id) => {
      const o = CONTENT.forms.get(id)?.obtain ?? [];
      return o.includes('wild') && !o.includes('evolution');
    });
    expect(firstStage.every((id) => wild.has(id))).toBe(true);
    expect(firstStage).toHaveLength(89); // 84 regular roots and five young legendary roots
  });
});
