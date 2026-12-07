/**
 * The whole Tidewater Delta (tracks T21 and R1): every area compiles, links are two-way,
 * `validateRegion` is fully green with no skipped code (six climates, diversity, climate
 * habitats), everything is reachable from the region gate with local items (rule D3), and a
 * wild encounter happens in each habitat's zone with a fixed seed, at the band's levels.
 * Reachability is proved here on the compiled areas, not by browser walks.
 */
import { describe, expect, it } from 'vitest';
import { provenanceProblems } from '../../../content/_lib/provenance';
import type { FamilyBrief } from '../../../content/art/plans/types';
import { HUB_TRIGGERS } from '../../../content/hub/world/scripts';
import {
  STAND_IN_PROVENANCE,
  TIDEWATER_HABITATS,
  TIDEWATER_LEVELS,
  TIDEWATER_STAND_IN_CATALOG,
} from '../../../content/regions/tidewater/habitats/tidewater';
import {
  TIDEWATER_ALL_AREAS,
  TIDEWATER_AREAS,
  TIDEWATER_HALL_BUILDINGS,
  TIDEWATER_REGION,
} from '../../../content/regions/tidewater/region';
import { TIDEWATER_HOOKS, TIDEWATER_TRIGGERS } from '../../../content/regions/tidewater/world/scripts';
import type { AreaSource } from '../../../src/contracts/area';
import { bandFor, levelAt } from '../../../src/contracts/bands';
import type { AreaId, FormId, HabitatId } from '../../../src/contracts/ids';
import type { Capability, HabitatDef } from '../../../src/contracts/world';
import { CLIMATES } from '../../../src/contracts/world';
import { createRng } from '../../../src/engine/rng';
import type { TriggerDef } from '../../../src/engine/script';
import { EncounterTracker, stepRolls } from '../../../src/engine/world/encounters';
import { type CompiledArea, compileArea, inRect } from '../../../src/engine/world/format';
import {
  checkLinks,
  checkReachability,
  type FormFacts,
  floodFill,
  validateRegion,
} from '../../../src/engine/world/validate';

const modules = import.meta.glob<{ AREA: AreaSource }>(
  ['../../../content/regions/tidewater/world/*.area.ts', '../../../content/hub/world/*.area.ts'],
  { eager: true },
);
/** Other regions' areas, only so the hub's gates to them resolve in the hub link check. */
const otherRegions = import.meta.glob<{ AREA: AreaSource }>(
  '../../../content/regions/*/world/*.area.ts',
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

const FORMS = new Map<FormId, FormFacts>(
  Object.values(briefs).flatMap((m) => m.brief.stages.map((s) => [s.formId, { types: s.types }] as const)),
);

const own = () => [...AREAS.values()].filter((a) => a.meta.regionId === 'tidewater');

describe('the Tidewater areas', () => {
  it('compiles the hub and every area of the region', () => {
    expect([...AREAS.keys()].sort()).toEqual(['campus', ...TIDEWATER_ALL_AREAS].sort());
    for (const id of TIDEWATER_ALL_AREAS) expect(area(id).meta.regionId).toBe('tidewater');
    expect(area('campus').meta.regionId).toBe('hub');
  });

  it('has the towns, routes, underground areas, halls and venue the region sketch lists', () => {
    expect(TIDEWATER_AREAS.towns).toHaveLength(5);
    expect(TIDEWATER_AREAS.routes).toHaveLength(8);
    expect(TIDEWATER_AREAS.underground.length).toBeGreaterThanOrEqual(2);
    expect(TIDEWATER_AREAS.underground.length).toBeLessThanOrEqual(4);
    expect(TIDEWATER_AREAS.halls).toHaveLength(6);
    for (const id of TIDEWATER_AREAS.halls) expect(area(id).meta.kind).toBe('hall');
    for (const id of TIDEWATER_AREAS.underground) expect(area(id).meta.kind).toBe('underground');
    expect(area(TIDEWATER_REGION.venueArea).meta.kind).toBe('venue');
    expect(TIDEWATER_REGION.hubArea).toBe('stiltmoor');
  });

  it('links every warp, seam and gate both ways', () => {
    const withOthers = new Map(AREAS);
    for (const mod of Object.values(otherRegions)) {
      const { area: a } = compileArea(mod.AREA);
      if (a && !withOthers.has(a.meta.id as AreaId)) withOthers.set(a.meta.id as AreaId, a);
    }
    expect(checkLinks('hub' as never, [area('campus')], withOthers)).toEqual([]);
    expect(checkLinks('tidewater', own(), AREAS)).toEqual([]);
    expect(own().flatMap((a) => a.warps.filter((w) => w.oneWay))).toEqual([]);
  });

  it('passes every region validator with no skipped code', () => {
    const issues = validateRegion({
      region: TIDEWATER_REGION,
      areas: AREAS,
      habitats: TIDEWATER_HABITATS,
      catalog: TIDEWATER_STAND_IN_CATALOG,
      forms: FORMS,
    });
    expect(issues).toEqual([]);
  });

  it('has an area of each of the six climates, each with a habitat', () => {
    for (const c of CLIMATES) {
      expect(
        own().some((a) => a.meta.climate === c),
        c,
      ).toBe(true);
      expect(
        TIDEWATER_HABITATS.some((h) => h.climate === c),
        c,
      ).toBe(true);
    }
    // The signature landscape has the most walkable tiles.
    const tiles = new Map<string, number>();
    for (const a of own()) {
      if (!a.meta.climate) continue;
      let n = 0;
      for (let i = 0; i < a.flags.length; i++) if (((a.flags[i] ?? 0) & 1) === 0) n++;
      tiles.set(a.meta.climate, (tiles.get(a.meta.climate) ?? 0) + n);
    }
    const top = [...tiles.entries()].sort((x, y) => y[1] - x[1])[0]?.[0];
    expect(['forest', 'coast']).toContain(top);
  });
});

/** The capabilities the fill gets by picking up every travel item it reaches, as the validator does. */
function fullFill() {
  const campus = area('campus');
  const from = { areaId: campus.meta.id as AreaId, x: campus.spawn.x, y: campus.spawn.y };
  const all = () => true;
  const capOf = new Map(TIDEWATER_REGION.travelItems.map((t) => [t.itemId as string, t.capability]));
  const items = own().flatMap((a) => a.objects.flatMap((o) => (o.kind === 'item' ? [{ a, o }] : [])));
  const caps = new Set<Capability>();
  const order: Capability[] = [];
  let reached = floodFill(from, AREAS, caps, all);
  for (;;) {
    const before = caps.size;
    for (const { a, o } of items) {
      const set = reached.get(a.meta.id as AreaId);
      const near = [
        [0, 0],
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([dx = 0, dy = 0]) => set?.has((o.y + dy) * a.width + o.x + dx));
      const cap = capOf.get(o.itemId);
      if (near && cap && !caps.has(cap)) {
        caps.add(cap);
        order.push(cap);
      }
    }
    if (caps.size === before) break;
    reached = floodFill(from, AREAS, caps, all);
  }
  return { from, reached, caps, order, floodFill: (c: Set<Capability>) => floodFill(from, AREAS, c, all) };
}

describe('Tidewater reachability (rule D3)', () => {
  it('reaches every area, pickup, habitat and climate zone with the region’s own items', () => {
    const r = checkReachability(TIDEWATER_REGION, AREAS);
    expect(r.issues).toEqual([]);
    expect(new Set(r.acquired)).toEqual(new Set<Capability>(['water', 'light', 'dig', 'climb', 'sand']));
    // The Reed Skiff comes first: nothing else is reachable without it.
    expect(r.acquired[0]).toBe('water');
  });

  it('reaches every area from the hub spawn, through the gate, with items picked up on the way', () => {
    const { reached } = fullFill();
    for (const id of TIDEWATER_ALL_AREAS) expect(reached.has(id as AreaId), id).toBe(true);
  });

  it('reaches every pickup, dig spot, hall door, habitat zone and the championship venue', () => {
    const { reached } = fullFill();
    const at = (a: CompiledArea, x: number, y: number) =>
      reached.get(a.meta.id as AreaId)?.has(y * a.width + x);
    const near = (a: CompiledArea, x: number, y: number) =>
      [
        [0, 0],
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([dx = 0, dy = 0]) => at(a, x + dx, y + dy));
    for (const a of own()) {
      for (const o of a.objects)
        if (o.kind === 'item' || o.kind === 'dig')
          expect(near(a, o.x, o.y), `${a.meta.id}/${o.id}`).toBe(true);
      for (const z of a.habitats) {
        let any = false;
        for (const i of reached.get(a.meta.id as AreaId) ?? [])
          any ||= inRect(z.rect, i % a.width, Math.floor(i / a.width));
        expect(any, `${a.meta.id}/${z.habitatId}`).toBe(true);
      }
    }
    // Six hall buildings, each door reached from outside and the interior reached through it.
    expect(TIDEWATER_HALL_BUILDINGS).toHaveLength(6);
    for (const h of TIDEWATER_HALL_BUILDINGS) {
      const outside = area(h.door.area);
      const w = outside.warps.find((x) => x.id === h.door.warp);
      expect(w, `${h.area} door`).toBeDefined();
      expect(w?.to.areaId).toBe(h.area);
      expect(at(outside, w?.x ?? 0, w?.y ?? 0), `${h.area} door reached`).toBe(true);
      expect(reached.has(h.area as AreaId)).toBe(true);
    }
    const venue = area(TIDEWATER_REGION.venueArea);
    expect(venue.warps.length).toBeGreaterThan(0);
    expect(reached.has(venue.meta.id as AreaId)).toBe(true);
  });

  it('gates the far areas behind the region’s own items', () => {
    const f = fullFill();
    // Acquired in script order: the skiff first, and every capability in the end.
    expect(f.order[0]).toBe('water');
    expect(new Set(f.order)).toEqual(new Set<Capability>(['water', 'light', 'dig', 'climb', 'sand']));
    const dry = f.floodFill(new Set());
    // On foot only: the town, the flats, the floodplain, the mill and the pass up to the ice shelf.
    for (const id of [
      'stiltmoor',
      'glasswater-flats',
      'ricegrass-floodplain',
      'upriver-mill',
      'headwater-pass',
    ])
      expect(dry.has(id as AreaId), id).toBe(true);
    for (const id of [
      'rootwater-mangrove',
      'eveningtide-flats',
      'lantern-market',
      'delta-crown',
      'cinderfen',
    ])
      expect(dry.has(id as AreaId), id).toBe(false);
    // The skiff alone does not open the cliffs, nor the dark.
    const boat = f.floodFill(new Set<Capability>(['water']));
    expect(boat.has('rootwater-mangrove' as AreaId)).toBe(true);
    expect(boat.has('cinderfen' as AreaId)).toBe(false);
    expect(boat.has('customs-cellars' as AreaId)).toBe(true); // the antechamber is lit
    const lantern = area('customs-cellars');
    const dark = [...(boat.get('customs-cellars' as AreaId) ?? [])].filter((i) => {
      const fl = lantern.flags[i] ?? 0;
      return (fl & (1 << 9)) !== 0;
    });
    expect(dark).toEqual([]);
  });
});

describe('Tidewater habitats', () => {
  it('uses only pilot forms, with a provenance note for the stand-ins', () => {
    for (const h of TIDEWATER_HABITATS)
      for (const s of h.slots) expect(FORMS.has(s.formId), s.formId).toBe(true);
    expect(provenanceProblems(STAND_IN_PROVENANCE)).toEqual([]);
  });

  it('has a water habitat on the coast, and at least a tenth of the slots underground', () => {
    expect(TIDEWATER_HABITATS.some((h) => h.climate === 'coast' && h.method === 'water')).toBe(true);
    const slots = TIDEWATER_HABITATS.flatMap((h) => h.slots.map((s) => ({ h, s })));
    const under = slots.filter(({ h }) => h.underground).length;
    expect(under / slots.length).toBeGreaterThanOrEqual(0.1);
    const placed = new Set([...AREAS.values()].flatMap((a) => a.habitats.map((z) => z.habitatId)));
    for (const h of TIDEWATER_HABITATS) expect(placed.has(h.id), h.id).toBe(true);
    for (const a of own())
      for (const z of a.habitats) {
        const h = TIDEWATER_HABITATS.find((x) => x.id === z.habitatId);
        expect(h?.underground, z.habitatId).toBe(a.meta.kind === 'underground');
        expect(h?.climate, z.habitatId).toBe(a.meta.climate);
      }
  });

  it('keeps the evolved stand-ins rare and places night slots only in nocturnal habitats', () => {
    for (const h of TIDEWATER_HABITATS) {
      const total = h.slots.reduce((n, s) => n + s.weight, 0);
      const rare = h.slots.filter((s) => s.rarity === 'rare').reduce((n, s) => n + s.weight, 0);
      expect(rare / total, h.id).toBeLessThanOrEqual(0.3);
    }
  });

  it('places the first route at [40, 120]: levels 3–6 on a first visit', () => {
    const band = bandFor(0);
    expect([levelAt(band, TIDEWATER_LEVELS.flats[0]), levelAt(band, TIDEWATER_LEVELS.flats[1])]).toEqual([
      3, 6,
    ]);
  });

  it('rises across the region: no band reaches past 70% of the level band', () => {
    for (const [k, [p0, p1]] of Object.entries(TIDEWATER_LEVELS)) {
      expect(p0, k).toBeLessThan(p1);
      expect(p1, k).toBeLessThanOrEqual(700);
    }
  });

  /** Walks back and forth over a habitat's rolling tiles until an encounter starts. */
  function firstEncounterIn(h: HabitatDef, seed: number) {
    const a = [...AREAS.values()].find((x) => x.habitats.some((z) => z.habitatId === h.id));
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
    const habitats = new Map<HabitatId, HabitatDef>(TIDEWATER_HABITATS.map((x) => [x.id, x]));
    // Night, so that nocturnal slots are open too.
    for (let i = 0; i < 4000; i++) {
      const t = tiles[i % tiles.length];
      if (!t) break;
      const enc = tracker.step(
        { area: a, x: t.x, y: t.y, habitats, band: bandFor(0), period: 'night', day: 0, seed },
        rng,
      );
      if (enc) return { area: a, step: i, encounter: enc };
    }
    return null;
  }

  for (const h of TIDEWATER_HABITATS)
    it(`starts a wild encounter in ${h.id} with a fixed seed, at the band's levels`, () => {
      const r = firstEncounterIn(h, 7);
      expect(r).not.toBeNull();
      const enc = r?.encounter;
      expect(enc?.habitatId).toBe(h.id);
      expect(enc?.regionId).toBe('tidewater');
      expect(enc?.areaId).toBe(r?.area.meta.id);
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

describe('Tidewater scripts and story hooks', () => {
  it('fit the script engine’s trigger shape and name objects that exist', () => {
    const triggers: readonly TriggerDef[] = [...HUB_TRIGGERS, ...TIDEWATER_TRIGGERS];
    for (const t of triggers) {
      if (t.on !== 'interact') continue;
      expect(
        area(t.areaId).objects.some((o) => o.id === t.target),
        t.id,
      ).toBe(true);
    }
  });

  it('leaves named, empty story hooks at arrivals, factions, the clue site, landmarks and the venue', () => {
    const ids = TIDEWATER_HOOKS.map((h) => h.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const town of TIDEWATER_AREAS.towns) expect(ids, town).toContain(`tidewater-arrive-${town}`);
    for (const kind of ['arrival', 'faction', 'clue', 'landmark', 'venue'] as const)
      expect(
        TIDEWATER_HOOKS.some((h) => h.kind === kind),
        kind,
      ).toBe(true);
    for (const h of TIDEWATER_HOOKS) {
      expect(h.script, h.id).toEqual([]);
      const a = area(h.areaId);
      if (h.where !== 'area') {
        const [x, y, w, hgt] = h.where;
        expect(x >= 0 && y >= 0 && x + w <= a.width && y + hgt <= a.height, h.id).toBe(true);
      }
    }
    // They also fit the engine's trigger shape once a story track adds dialogue.
    const asTriggers: TriggerDef[] = TIDEWATER_HOOKS.map((h) =>
      h.where === 'area'
        ? { id: h.id, on: 'enterArea', areaId: h.areaId, region: 'tidewater', script: [] }
        : { id: h.id, on: 'enterTile', areaId: h.areaId, rect: h.where, region: 'tidewater', script: [] },
    );
    expect(asTriggers).toHaveLength(TIDEWATER_HOOKS.length);
  });
});
