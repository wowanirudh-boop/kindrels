/**
 * Starwell wild tables (track T24): the habitats are bound to the real catalog. Every slot is a
 * Starwell catalog form that may be caught wild and lives in the habitat's climate; every form of
 * the catalog can be obtained in the region as its `obtain` says (wild, evolution, or the
 * legendary events), with the two known gaps named below; the region still passes R3's world
 * validators with the real forms.
 */
import { describe, expect, it } from 'vitest';
import { provenanceProblems } from '../../../../content/_lib/provenance';
import { CONTENT } from '../../../../content/index';
import { STARWELL_CATALOG } from '../../../../content/regions/starwell/habitats/catalog';
import {
  STARWELL_HABITATS,
  STARWELL_LEVELS,
  STARWELL_WILD_PROVENANCE,
} from '../../../../content/regions/starwell/habitats/wild';
import { STARWELL_REGION } from '../../../../content/regions/starwell/region';
import type { FamilyHabitatBrief, FormDef } from '../../../../src/contracts/form';
import type { FormId } from '../../../../src/contracts/ids';
import { CLIMATES, type Climate, type FieldWeather } from '../../../../src/contracts/world';
import { CLIMATE_WEATHER } from '../../../../src/engine/world/encounters/weather';
import { validateRegion } from '../../../../src/engine/world/validate';
import { regionPack } from '../../../../src/game/campaign/regions';
import { planCatalogs, slotForms } from '../../../../tools/family-data/catalog';
import { loadBriefs, loadPlan } from '../../../../tools/family-data/main';
import { CATALOG_FORMS, compileAll, form, SOURCES } from './_region';

const familyModules = import.meta.glob<{ FAMILY: { entries: { habitats?: FamilyHabitatBrief[] }[] } }>(
  '../../../../content/families/*/data.ts',
  { eager: true },
);
const BRIEF = new Map<string, FamilyHabitatBrief>(
  Object.values(familyModules).flatMap((m) =>
    m.FAMILY.entries.flatMap((e) => (e.habitats ?? []).map((h) => [h.formId as string, h] as const)),
  ),
);

/**
 * The game's Starwell tables: the authored first-stage slots plus the rare evolved layer (track
 * EVO; integrator ruling: region tests read the region pack).
 */
const PACK_HABITATS = regionPack('starwell')?.habitats ?? STARWELL_HABITATS;
const SLOT_FORMS = new Set(PACK_HABITATS.flatMap((h) => h.slots.map((s) => s.formId)));
/** Obtained only wild (a first stage): it must spawn in Starwell itself. */
const onlyWild = (id: FormId) => form(id).obtain.includes('wild') && !form(id).obtain.includes('evolution');

/**
 * Catalog forms the region cannot yet give. Both starfall evolutions (hauntumbra, trancillow)
 * were gaps until track EVO gave the Observatory Range summit a starfall weather zone.
 */
const KNOWN_GAPS: string[] = [];

/** Weathers the region's climates and zones can roll. */
function regionWeathers(): Set<FieldWeather> {
  const out = new Set<FieldWeather>();
  for (const c of CLIMATES)
    if (STARWELL_REGION.climateMap[c].length > 0) for (const w of CLIMATE_WEATHER[c]) out.add(w.weather);
  for (const src of SOURCES.values())
    if (src.regionId === 'starwell')
      for (const z of src.climateZones ?? []) for (const w of z.weather ?? []) out.add(w.weather);
  return out;
}

describe('Starwell catalog', () => {
  it('is the plan’s Starwell catalog in real form ids', () => {
    const plan = loadPlan() as Parameters<typeof planCatalogs>[0];
    const { forms } = slotForms(plan, loadBriefs());
    const want = planCatalogs(plan, forms).find((c) => c.regionId === 'starwell');
    expect(STARWELL_CATALOG).toEqual(want);
  });

  it('names only registered forms, each once', () => {
    const all = [...STARWELL_CATALOG.exclusive, ...STARWELL_CATALOG.shared];
    expect(new Set(all).size).toBe(all.length);
    for (const id of all) expect(CONTENT.forms.has(id), id).toBe(true);
  });
});

describe('Starwell wild tables', () => {
  it('has a complete provenance record', () => {
    expect(provenanceProblems(STARWELL_WILD_PROVENANCE)).toEqual([]);
  });

  it('spawns only catalog forms that may be caught wild, in a climate their brief lives in', () => {
    const problems: string[] = [];
    for (const h of PACK_HABITATS)
      for (const s of h.slots) {
        const f = form(s.formId);
        if (!CATALOG_FORMS.has(s.formId)) problems.push(`${h.id}: ${s.formId} is not in the catalog`);
        if (!f.obtain.includes('wild')) problems.push(`${h.id}: ${s.formId} is not caught wild`);
        if ((f.legendary ?? false) !== (s.chancePerMille !== undefined))
          problems.push(`${h.id}: ${s.formId} has incorrect legendary odds`);
        const brief = BRIEF.get(s.formId);
        if (!brief) problems.push(`${h.id}: ${s.formId} has no habitat brief`);
        // An underground habitat also takes forms the brief marks as living underground.
        else if (!brief.climates.includes(h.climate) && !(h.underground && brief.underground))
          problems.push(`${h.id} (${h.climate}): ${s.formId} lives in ${brief.climates.join(', ')}`);
      }
    expect(problems).toEqual([]);
  });

  it('places every wild catalog form somewhere', () => {
    const wild = [...CATALOG_FORMS].filter(onlyWild);
    expect(wild.filter((id) => !SLOT_FORMS.has(id))).toEqual([]);
    expect(wild).toHaveLength(87); // 82 regular roots and five young legendary roots
  });

  it('lets the player obtain every catalog form as its obtain says (no gaps)', () => {
    const weathers = regionWeathers();
    const climates = new Set<Climate>(CLIMATES.filter((c) => STARWELL_REGION.climateMap[c].length > 0));
    const hasUnderground = STARWELL_HABITATS.some((h) => h.underground);
    const parents = new Map<FormId, { from: FormDef; edge: FormDef['evolutions'][number] }[]>();
    for (const f of CONTENT.forms.values())
      for (const e of f.evolutions) parents.set(e.to, [...(parents.get(e.to) ?? []), { from: f, edge: e }]);

    const memo = new Map<FormId, boolean>();
    const obtainable = (id: FormId): boolean => {
      const hit = memo.get(id);
      if (hit !== undefined) return hit;
      memo.set(id, false);
      const f = form(id);
      let ok = false;
      if (f.obtain.includes('wild') && SLOT_FORMS.has(id)) ok = true;
      // Legendaries come by the region's events (the tomb guardian; endgame expeditions).
      if (f.obtain.includes('legendary') || f.obtain.includes('gift') || f.obtain.includes('starter'))
        ok = true;
      if (f.obtain.includes('excavation') && STARWELL_HABITATS.some((h) => h.method === 'dig')) ok = true;
      if (!ok && f.obtain.includes('evolution'))
        ok = (parents.get(id) ?? []).some(
          ({ from, edge }) =>
            CATALOG_FORMS.has(from.id) &&
            obtainable(from.id) &&
            edge.conditions.every((c) => {
              if (c.kind === 'weather') return weathers.has(c.weather);
              if (c.kind === 'habitat')
                return (
                  (c.climate === undefined || climates.has(c.climate)) &&
                  (c.underground !== true || hasUnderground) &&
                  (c.habitatId === undefined || STARWELL_HABITATS.some((h) => h.id === c.habitatId))
                );
              if (c.kind === 'catalyst') return CONTENT.items.has(c.itemId);
              return true; // technique, talent and expertise are earned anywhere
            }),
        );
      memo.set(id, ok);
      return ok;
    };
    const missing = [...CATALOG_FORMS].filter((id) => !obtainable(id)).sort();
    expect(missing).toEqual(KNOWN_GAPS);
  });

  it('keeps every slot level inside the region’s wild band and below the halls’ end', () => {
    for (const h of STARWELL_HABITATS)
      for (const s of h.slots) {
        expect(s.relLevel[0], h.id).toBeLessThanOrEqual(s.relLevel[1]);
        expect(s.relLevel[0], h.id).toBeGreaterThanOrEqual(0);
        expect(s.relLevel[1], h.id).toBeLessThanOrEqual(
          Math.max(...Object.values(STARWELL_LEVELS).map((l) => l[1])),
        );
      }
  });

  it('passes R3’s region validators with the real catalog and forms', () => {
    const forms = new Map([...CONTENT.forms].map(([id, f]) => [id, { types: f.types }]));
    expect(
      validateRegion({
        region: STARWELL_REGION,
        areas: compileAll(),
        habitats: STARWELL_HABITATS,
        catalog: STARWELL_CATALOG,
        forms,
      }),
    ).toEqual([]);
  });
});
