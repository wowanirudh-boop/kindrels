/**
 * The regional catalogs (track CATALOG; design document §4 v0.50), checked on the registered
 * content so it cannot drift: the full validator (counts, evolution graph, stat bands,
 * obtainability, learnsets) and the membership rules the other tracks rely on.
 *
 * - A form that spawns in a region's habitats is in that region's catalog (EVO's rare evolved
 *   spawns included).
 * - A region's first partners (`content/regions/<r>/starters.ts`, when present) are in its catalog.
 * - Each legendary is exclusive to one region, five per region (LEGENDS links them).
 * - An evolved form is only in a catalog that also holds the form it evolves from.
 * - Forms outside the catalog are exactly the pilot extras (field index above 800).
 */
import { describe, expect, it } from 'vitest';
import {
  CATALOG_EXTRA_FAMILIES,
  CATALOG_PROBLEMS,
  type FamilyForms,
  matchFamilySlot,
  REGION_CATALOGS,
  resolveCatalogs,
} from '../../../content/catalog/regions';
import { CONTENT } from '../../../content/index';
import type { FormId, RegionId } from '../../../src/contracts/ids';
import { REGION_IDS } from '../../../src/contracts/ids';
import { FULL_CATALOG_RULES, validateCatalog } from '../../../src/engine/progression/validators';
import { regionPacks } from '../../../src/game/campaign/regions';
import { contentSources, outsideForms } from '../../../tools/catalog-report/main';
import { planCatalogs, slotForms } from '../../../tools/family-data/catalog';
import { loadBriefs, loadPlan } from '../../../tools/family-data/main';

const catalogSet = (r: RegionId) => {
  const c = CONTENT.catalogs.get(r);
  return new Set<FormId>(c ? [...c.exclusive, ...c.shared] : []);
};

describe('regional catalogs: registered content', () => {
  it('has a catalog for each of the eight regions, from the plan with no unresolved slot', () => {
    expect(CATALOG_PROBLEMS).toEqual([]);
    expect([...CONTENT.catalogs.keys()].sort()).toEqual([...REGION_IDS].sort());
    expect(REGION_CATALOGS).toHaveLength(8);
  });

  it('passes every catalog validator (200 per region, 60 exclusive; 800, 480, 320, 1,120)', () => {
    const issues = validateCatalog(CONTENT, {
      rules: FULL_CATALOG_RULES,
      sources: contentSources(),
      outside: outsideForms(),
    });
    expect(issues).toEqual([]);
  });

  it('counts the design document way: 800 catalog forms plus the 74 pilot extras', () => {
    const outside = outsideForms();
    const listed = new Set(REGION_CATALOGS.flatMap((c) => [...c.exclusive, ...c.shared]));
    expect(listed.size).toBe(800);
    expect(outside.size).toBe(CONTENT.forms.size - 800);
    expect(CATALOG_EXTRA_FAMILIES.length).toBe(32);
    for (const id of CONTENT.forms.keys()) expect(listed.has(id) !== outside.has(id)).toBe(true);
    for (const id of outside) {
      const f = CONTENT.forms.get(id);
      expect(f?.index, id).toBeGreaterThan(FULL_CATALOG_RULES.totalForms);
      expect(f?.legendary ?? false, id).toBe(false);
    }
  });

  it('equals the family-data tool resolution of the plan, slot for slot', () => {
    const plan = loadPlan() as Parameters<typeof planCatalogs>[0];
    const { forms, problems } = slotForms(plan, loadBriefs());
    expect(problems).toEqual([]);
    for (const c of planCatalogs(plan, forms)) {
      const mine = CONTENT.catalogs.get(c.regionId);
      expect(mine?.exclusive).toEqual(c.exclusive);
      expect(mine?.shared).toEqual(c.shared);
    }
  });

  it('lists every form a region spawns in that region (habitats, EVO spawns included)', () => {
    const bad: string[] = [];
    for (const [r, pack] of regionPacks()) {
      const set = catalogSet(r);
      for (const h of [...pack.habitats, ...[...CONTENT.habitats.values()].filter((x) => x.regionId === r)])
        for (const s of h.slots) if (!set.has(s.formId)) bad.push(`${r}/${h.id}: ${s.formId}`);
    }
    expect(bad).toEqual([]);
  });

  it("lists each region's first partners in that region, when the region has them", () => {
    const mods = import.meta.glob('../../../content/regions/*/starters.ts', { eager: true }) as Record<
      string,
      { STARTERS?: { regionId: RegionId; choices: readonly FormId[] } }
    >;
    const bad: string[] = [];
    for (const m of Object.values(mods)) {
      const s = m.STARTERS;
      if (!s) continue;
      const set = catalogSet(s.regionId);
      for (const id of s.choices) if (!set.has(id)) bad.push(`${s.regionId}: ${id}`);
    }
    expect(bad).toEqual([]);
  });

  it('makes each legendary exclusive to one region, five per region', () => {
    const legendaries = [...CONTENT.forms.values()].filter((f) => f.legendary);
    expect(legendaries).toHaveLength(40);
    for (const c of REGION_CATALOGS) {
      const own = c.exclusive.filter((id) => CONTENT.forms.get(id)?.legendary);
      expect(own, c.regionId).toHaveLength(5);
      expect(c.shared.filter((id) => CONTENT.forms.get(id)?.legendary)).toEqual([]);
    }
  });

  it('keeps an evolved form only where the form it evolves from is listed', () => {
    const parent = new Map<FormId, FormId>();
    for (const f of CONTENT.forms.values()) for (const e of f.evolutions) parent.set(e.to, f.id);
    const bad: string[] = [];
    for (const r of REGION_IDS) {
      const set = catalogSet(r);
      for (const id of set) {
        const p = parent.get(id);
        if (p && !set.has(p)) bad.push(`${r}: ${id} without ${p}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('keeps an exclusive family whole in its one region', () => {
    const bad: string[] = [];
    for (const c of REGION_CATALOGS) {
      const set = catalogSet(c.regionId);
      for (const id of c.exclusive) {
        const fam = CONTENT.families.get(CONTENT.forms.get(id)?.familyId ?? ('' as never));
        for (const other of fam?.forms ?? []) if (!set.has(other)) bad.push(`${c.regionId}: ${other}`);
      }
    }
    expect(bad).toEqual([]);
  });
});

describe('regional catalogs: the resolver', () => {
  const fam = (forms: FamilyForms['forms']): FamilyForms => ({
    family: { id: 'fam' as never, forms: forms.map((f) => f.id) },
    forms,
  });
  const form = (id: string, stage: 1 | 2 | 3, types: string[], to: string[] = []) => ({
    id: id as FormId,
    stage,
    types: types as never,
    evolutions: to.map((t) => ({ to: t as FormId, ep: 0, conditions: [] })),
  });

  it('binds branches by parent and types, not by order', () => {
    const slot = {
      slot: 's',
      kind: 'shared',
      regions: ['tidewater'],
      forms: [
        { slot: 's-a', stage: 1, types: ['water'] },
        { slot: 's-b', stage: 2, from: 's-a', types: ['water', 'ice'] },
        { slot: 's-c', stage: 2, from: 's-a', types: ['water', 'fire'] },
      ],
    };
    const m = matchFamilySlot(
      slot,
      fam([
        form('a', 1, ['water'], ['c', 'b']),
        form('c', 2, ['fire', 'water']),
        form('b', 2, ['ice', 'water']),
      ]),
    );
    expect(m && Object.fromEntries(m)).toEqual({ 's-a': 'a', 's-b': 'b', 's-c': 'c' });
  });

  it('refuses a family whose shape does not fit, and reports it', () => {
    const slot = { slot: 's', kind: 'exclusive', regions: ['fjord'], family: 'fam', forms: [] };
    const r = resolveCatalogs(
      {
        families: [{ ...slot, forms: [{ slot: 's-a', stage: 1, types: ['water'] }] }],
        catalogs: [{ regionId: 'fjord', exclusive: ['s-a'], shared: [] }],
      },
      new Map([['fam', fam([form('a', 1, ['water'], ['b']), form('b', 2, ['water'])])]]),
    );
    expect(r.problems).toEqual(['s: fam does not fit the slot']);
    expect(r.catalogs[0]?.exclusive).toEqual([]);
  });

  it('reports families bound to no slot as extras', () => {
    const r = resolveCatalogs(
      { families: [], catalogs: [] },
      new Map([['loose', fam([form('x', 1, ['bug'])])]]),
    );
    expect(r.extraFamilies).toEqual(['loose']);
  });
});
