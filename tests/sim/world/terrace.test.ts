/**
 * The Terrace Highlands (track R2): every area compiles, links are two-way, `validateRegion` is
 * fully green with no skipped codes (six climates, the diversity codes, climate habitats), every
 * area, pickup, habitat, hall door and the venue are reachable from the region gate with the
 * region's own items (rule D3), and a wild encounter happens in every habitat's zone with a
 * fixed seed, at the band's levels. Reachability is proven here, by simulation, not in a browser.
 */
import { describe, expect, it } from 'vitest';
import { provenanceProblems } from '../../../content/_lib/provenance';
import type { FamilyBrief } from '../../../content/art/plans/types';
import {
  TERRACE_HABITAT_CATALOG,
  TERRACE_HABITAT_PROVENANCE,
  TERRACE_HABITATS,
  TERRACE_LEVELS,
} from '../../../content/regions/terrace/habitats/terrace';
import {
  TERRACE_AREAS,
  TERRACE_HALL_BUILDINGS,
  TERRACE_REGION,
} from '../../../content/regions/terrace/region';
import { TERRACE_HOOKS, TERRACE_TRIGGERS } from '../../../content/regions/terrace/world/scripts';
import type { AreaSource } from '../../../src/contracts/area';
import { bandFor, levelAt } from '../../../src/contracts/bands';
import type { AreaId, FormId, HabitatId, TypeId } from '../../../src/contracts/ids';
import { type Capability, CLIMATES, type HabitatDef } from '../../../src/contracts/world';
import { createRng } from '../../../src/engine/rng';
import type { TriggerDef } from '../../../src/engine/script';
import { EncounterTracker, stepRolls } from '../../../src/engine/world/encounters';
import { type CompiledArea, compileArea, inRect, TILE_FLAGS } from '../../../src/engine/world/format';
import {
  checkLinks,
  checkReachability,
  type FormFacts,
  floodFill,
  validateRegion,
} from '../../../src/engine/world/validate';
import { allAreas } from './allAreas';

const modules = import.meta.glob<{ AREA: AreaSource }>(
  ['../../../content/regions/terrace/world/*.area.ts', '../../../content/hub/world/*.area.ts'],
  { eager: true },
);
const briefs = import.meta.glob<{ brief: FamilyBrief }>('../../../content/families/*/brief.ts', {
  eager: true,
});

function compileAll(): Map<AreaId, CompiledArea> {
  const out = new Map<AreaId, CompiledArea>();
  for (const [path, mod] of Object.entries(modules)) {
    const { area, issues } = compileArea(mod.AREA);
    expect(issues, path).toEqual([]);
    if (area) out.set(area.meta.id as AreaId, area);
  }
  return out;
}

const AREAS = compileAll();
const area = (id: string): CompiledArea => {
  const a = AREAS.get(id as AreaId);
  if (!a) throw new Error(`no area ${id}`);
  return a;
};
const own = [...AREAS.values()].filter((a) => a.meta.regionId === 'terrace');

const FORMS = new Map<FormId, FormFacts>(
  Object.values(briefs).flatMap((m) => m.brief.stages.map((s) => [s.formId, { types: s.types }] as const)),
);

describe('the Terrace Highlands areas', () => {
  it('compiles every area: 6 towns, 8 routes, 2 underground, 6 halls and the venue', () => {
    expect(own.map((a) => a.meta.id).sort()).toEqual([...TERRACE_AREAS].sort());
    const kinds = (k: string) => own.filter((a) => a.meta.kind === k).length;
    expect(kinds('town')).toBe(6);
    expect(kinds('route')).toBe(8);
    expect(kinds('underground')).toBe(2);
    expect(kinds('hall')).toBe(6);
    expect(kinds('venue')).toBe(1);
    expect(TERRACE_HALL_BUILDINGS).toHaveLength(6);
    expect(TERRACE_REGION.venueArea).toBe('mirrormere-court');
    expect(area(TERRACE_REGION.hubArea).meta.kind).toBe('town');
    // The arrival town is the gate village, with no hall door (track ENTRY-terrace).
    expect(TERRACE_REGION.hubArea).toBe('barleygate');
    expect(area('barleygate').warps.filter((w) => w.to.areaId.endsWith('-hall'))).toEqual([]);
  });

  it('links every warp, seam and gate both ways', () => {
    expect(checkLinks('terrace', own, AREAS)).toEqual([]);
    expect(
      checkLinks('hub' as never, [allAreas().get('campus' as AreaId) as CompiledArea], allAreas()),
    ).toEqual([]);
    expect(own.flatMap((a) => a.warps.filter((w) => w.oneWay))).toEqual([]);
  });

  it('has an area of every climate, and plains (the terraced valley) holds the most tiles', () => {
    for (const c of CLIMATES) expect(TERRACE_REGION.climateMap[c].length, c).toBeGreaterThan(0);
    // Walkable (not solid, not water) tiles of the outdoor areas, by the area's climate.
    const tiles = new Map<string, number>();
    for (const a of own) {
      if (!a.meta.climate || a.meta.kind === 'underground') continue;
      let n = 0;
      for (const f of a.flags) if ((f & (TILE_FLAGS.SOLID | TILE_FLAGS.WATER)) === 0) n++;
      tiles.set(a.meta.climate, (tiles.get(a.meta.climate) ?? 0) + n);
    }
    const [top] = [...tiles].sort((x, y) => y[1] - x[1]);
    expect(top?.[0]).toBe(TERRACE_REGION.signature);
  });

  it('passes the full region validator, with no code skipped', () => {
    const issues = validateRegion({
      region: TERRACE_REGION,
      areas: AREAS,
      habitats: TERRACE_HABITATS,
      catalog: TERRACE_HABITAT_CATALOG,
      forms: FORMS,
    });
    expect(issues).toEqual([]);
  });

  it('reaches every area, pickup, habitat and zone with the region’s own items (rule D3)', () => {
    const r = checkReachability(TERRACE_REGION, AREAS);
    expect(r.issues).toEqual([]);
    expect(new Set(r.acquired)).toEqual(new Set<Capability>(['climb', 'water', 'light', 'dig', 'sand']));
  });

  it('reaches every hall door, the venue and every dig spot from the region gate', () => {
    const village = area('barleygate');
    // The region gate is Barleygate's hub-gate warp on the west edge: arrivals step out one tile
    // to the east. No other Terrace area has a gate.
    const gate = village.warps.find((w) => w.id === 'hub-gate');
    if (!gate) throw new Error('no gate');
    expect(village.gates.map((g) => g.leadsTo)).toEqual(['hub']);
    expect(own.filter((a) => a.gates.length > 0).map((a) => a.meta.id)).toEqual(['barleygate']);
    const from = { areaId: village.meta.id as AreaId, x: gate.x + 1, y: gate.y };
    const r = checkReachability(TERRACE_REGION, AREAS, from);
    expect(r.issues).toEqual([]);
    for (const a of own) {
      const set = r.reached.get(a.meta.id as AreaId);
      expect(set?.size, a.meta.id).toBeGreaterThan(0);
      for (const w of a.warps) expect(set?.has(w.y * a.width + w.x), `${a.meta.id}/${w.id}`).toBe(true);
      for (const o of a.objects) {
        if (o.kind !== 'dig') continue;
        expect(set?.has(o.y * a.width + o.x), `${a.meta.id}/${o.id}`).toBe(true);
      }
    }
    // Each of the six hall doors, in the town or route it opens from.
    const doors = own.flatMap((a) => a.warps.filter((w) => w.to.areaId.endsWith('-hall')));
    expect(doors.map((w) => w.to.areaId).sort()).toEqual(TERRACE_HALL_BUILDINGS.map((h) => h.area).sort());
    // The venue: its entrance warp in Mirrormere.
    const court = area('mirrormere').warps.find((w) => w.to.areaId === 'mirrormere-court');
    expect(court).toBeDefined();
    const mm = r.reached.get('mirrormere' as AreaId);
    expect(court && mm?.has(court.y * area('mirrormere').width + court.x)).toBe(true);
    expect(r.reached.has('mirrormere-court' as AreaId)).toBe(true);
  });

  it('gates the tiers by item: without them only the lower valley, the escarpment and the harbour are open', () => {
    const village = area('barleygate');
    const from = { areaId: village.meta.id as AreaId, x: village.spawn.x, y: village.spawn.y };
    const open = (caps: Capability[]) =>
      new Set(floodFill(from, AREAS, new Set(caps), (a) => a.meta.regionId === 'terrace').keys());
    const dry = open([]);
    expect([...dry].sort()).toEqual(
      [
        'barleygate',
        'barley-terraces',
        'broken-aqueduct',
        'prayer-flag-ridge',
        'saltstair',
        'saltstair-hall',
        'stepvale',
        'stepvale-hall',
        // The three open towns' mending houses and stores (track WD-terrace).
        'barleygate-mending-house',
        'barleygate-store',
        'stepvale-mending-house',
        'stepvale-store',
        'saltstair-mending-house',
        'saltstair-store',
        // The three open towns' other rooms (track TOWNLIFE-terrace).
        'barleygate-bakery',
        'barleygate-granary',
        'stepvale-mill',
        'stepvale-elder-house',
        'saltstair-salt-house',
        'saltstair-harbour-office',
      ].sort(),
    );
    // The Grapple Line opens the cloud forest, the monastery, the bridge, the gorge and the pass.
    const climbing = open(['climb']);
    for (const id of [
      'cloudwood',
      'mistcloister',
      'ropehang',
      'cinder-gorge',
      'dustwind-plateau',
      'icefall-pass',
    ])
      expect(climbing.has(id as AreaId), id).toBe(true);
    // The lake needs the skiff, and the dark cellars and caves need the lantern.
    expect(climbing.has('mirrormere' as AreaId)).toBe(false);
    expect(open(['climb', 'water']).has('mirrormere-court' as AreaId)).toBe(true);
  });
});

describe('Terrace Highlands habitats', () => {
  it('uses only catalog forms with known facts, with a provenance note (track T24)', () => {
    const catalog = new Set([...TERRACE_HABITAT_CATALOG.exclusive, ...TERRACE_HABITAT_CATALOG.shared]);
    for (const h of TERRACE_HABITATS)
      for (const s of h.slots) {
        expect(FORMS.has(s.formId), s.formId).toBe(true);
        expect(catalog.has(s.formId), s.formId).toBe(true);
      }
    expect(provenanceProblems(TERRACE_HABITAT_PROVENANCE)).toEqual([]);
  });

  it('places every habitat in an area of its own climate, underground ones underground', () => {
    const placed = new Map<HabitatId, CompiledArea[]>();
    for (const a of own)
      for (const z of a.habitats) placed.set(z.habitatId, [...(placed.get(z.habitatId) ?? []), a]);
    for (const h of TERRACE_HABITATS) {
      const where = placed.get(h.id);
      expect(where, h.id).toBeDefined();
      for (const a of where ?? []) {
        expect(a.meta.climate, `${h.id} in ${a.meta.id}`).toBe(h.climate);
        expect(a.meta.kind === 'underground', `${h.id} in ${a.meta.id}`).toBe(h.underground);
      }
    }
    // Every habitat zone holds tiles its method rolls on.
    for (const a of own)
      for (const z of a.habitats) {
        const h = TERRACE_HABITATS.find((x) => x.id === z.habitatId);
        let n = 0;
        for (let y = 0; y < a.height; y++)
          for (let x = 0; x < a.width; x++)
            if (inRect(z.rect, x, y) && h && stepRolls(a, x, y, h.method)) n++;
        expect(n, `${a.meta.id}/${z.habitatId}`).toBeGreaterThan(0);
      }
  });

  it('has the coast’s water habitat, underground habitats of at least 10% of the wild slots, and a night slot', () => {
    expect(TERRACE_HABITATS.some((h) => h.climate === 'coast' && h.method === 'water')).toBe(true);
    const slots = TERRACE_HABITATS.flatMap((h) => h.slots.map((s) => ({ h, s })));
    const under = slots.filter((x) => x.h.underground).length;
    expect(under / slots.length).toBeGreaterThanOrEqual(0.1);
    expect(slots.some((x) => x.s.periods?.includes('night'))).toBe(true);
    expect(TERRACE_HABITATS.filter((h) => h.method === 'water').length).toBeGreaterThanOrEqual(2);
    expect(TERRACE_HABITATS.filter((h) => h.method === 'dig').length).toBeGreaterThanOrEqual(2);
  });

  it('has early (before the first hall) types in two climates without counting the water habitats', () => {
    const early = new Set<string>(
      [
        ...area('barley-terraces').habitats,
        ...area('prayer-flag-ridge').habitats,
        ...area('broken-aqueduct').habitats,
      ].map((z) => z.habitatId),
    );
    const types = new Set<TypeId>();
    const climates = new Set<string>();
    for (const h of TERRACE_HABITATS)
      if (early.has(h.id) && h.method === 'walk') {
        climates.add(h.climate);
        for (const s of h.slots) for (const t of FORMS.get(s.formId)?.types ?? []) types.add(t);
      }
    expect(types.size).toBeGreaterThanOrEqual(8);
    expect(climates.size).toBeGreaterThanOrEqual(2);
  });

  it('rises across the region: the first route at [40, 120] is levels 3–6, the last at [460, 540]', () => {
    const band = bandFor(0);
    expect([levelAt(band, TERRACE_LEVELS.barley[0]), levelAt(band, TERRACE_LEVELS.barley[1])]).toEqual([
      3, 6,
    ]);
    const route = (id: string) => TERRACE_HABITATS.find((h) => h.id === id)?.slots[0]?.relLevel ?? [0, 0];
    expect(route('barley-grass')[0]).toBeLessThan(route('ridge-flags')[0]);
    expect(route('ridge-flags')[0]).toBeLessThan(route('icefall-snow')[0]);
    expect(route('icefall-snow')[0]).toBeLessThan(route('dustwind-scrub')[0]);
    expect(route('dustwind-scrub')[0]).toBeLessThan(route('glacier-water')[0]);
  });

  /** Walks back and forth over a habitat's rolling tiles until an encounter starts. */
  function firstEncounterIn(h: HabitatDef, seed: number) {
    const a = own.find((x) => x.habitats.some((z) => z.habitatId === h.id));
    if (!a) throw new Error(`habitat ${h.id} is not placed`);
    const tiles: { x: number; y: number }[] = [];
    for (const z of a.habitats.filter((q) => q.habitatId === h.id))
      for (let y = 0; y < a.height; y++)
        for (let x = 0; x < a.width; x++)
          if (
            inRect(z.rect, x, y) &&
            stepRolls(a, x, y, h.method) &&
            a.habitats.find((q) => inRect(q.rect, x, y))?.habitatId === h.id
          )
            tiles.push({ x, y });
    expect(tiles.length, h.id).toBeGreaterThan(0);
    const rng = createRng(seed).fork('encounters');
    const tracker = new EncounterTracker();
    const habitats = new Map<HabitatId, HabitatDef>(TERRACE_HABITATS.map((x) => [x.id, x]));
    for (let i = 0; i < 4000; i++) {
      const t = tiles[i % tiles.length];
      if (!t) break;
      const enc = tracker.step(
        { area: a, x: t.x, y: t.y, habitats, band: bandFor(0), period: 'day', day: 0, seed },
        rng,
      );
      if (enc) return { area: a, step: i, encounter: enc };
    }
    return null;
  }

  for (const h of TERRACE_HABITATS)
    it(`starts a wild encounter in ${h.id} with a fixed seed, at the band's levels`, () => {
      const r = firstEncounterIn(h, 7);
      expect(r).not.toBeNull();
      const enc = r?.encounter;
      expect(enc?.habitatId).toBe(h.id);
      expect(enc?.regionId).toBe('terrace');
      expect(enc?.areaId).toBe(r?.area.meta.id);
      expect(enc?.climate).toBe(h.climate);
      const slot = h.slots.find((s) => s.formId === enc?.formId);
      expect(slot).toBeDefined();
      const band = bandFor(0);
      const [p0, p1] = slot?.relLevel ?? [0, 0];
      expect(enc?.level).toBeGreaterThanOrEqual(levelAt(band, p0));
      expect(enc?.level).toBeLessThanOrEqual(levelAt(band, p1));
      // Deterministic: the same seed gives the same encounter.
      expect(firstEncounterIn(h, 7)?.encounter).toEqual(enc);
    });
});

describe('Terrace scripts and story hooks', () => {
  it('name objects that exist in their areas', () => {
    const triggers: readonly TriggerDef[] = [...TERRACE_TRIGGERS, ...TERRACE_HOOKS] as never;
    for (const t of triggers) {
      expect(AREAS.has((t as { areaId: string }).areaId as AreaId), t.id).toBe(true);
      if (t.on !== 'interact') continue;
      expect(
        area(t.areaId).objects.some((o) => o.id === t.target),
        t.id,
      ).toBe(true);
    }
  });

  it('leaves the hooks empty: a town arrival each, the sites, the clue site and the venue', () => {
    expect(TERRACE_HOOKS.every((h) => h.script.length === 0)).toBe(true);
    const ids = TERRACE_HOOKS.map((h) => h.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const town of ['barleygate', 'stepvale', 'mistcloister', 'ropehang', 'saltstair', 'mirrormere'])
      expect(ids).toContain(`terrace-arrive-${town}`);
    expect(ids).toContain('terrace-clue-site');
    expect(ids).toContain('terrace-venue-enter');
  });

  it('keeps solid and flag bits sane: no door, warp or spawn stands on a solid tile', () => {
    for (const a of own) {
      const solid = (x: number, y: number) => ((a.flags[y * a.width + x] ?? 0) & TILE_FLAGS.SOLID) !== 0;
      expect(solid(a.spawn.x, a.spawn.y), `${a.meta.id} spawn`).toBe(false);
      for (const w of a.warps) expect(solid(w.x, w.y), `${a.meta.id}/${w.id}`).toBe(false);
    }
  });
});
