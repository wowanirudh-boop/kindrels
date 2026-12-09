/**
 * The Canopy Ruins region world (track R5): every area compiles, links are two-way, the full
 * `validateRegion` is green with no skipped code (six climates, diversity, climate habitats),
 * everything is reachable from the region gate with local items (rule D3), and a seeded wild
 * encounter happens in every habitat at the band's levels.
 */
import { describe, expect, it } from 'vitest';
import { provenanceProblems } from '../../../content/_lib/provenance';
import type { FamilyBrief } from '../../../content/art/plans/types';
import {
  CANOPY_HABITATS,
  CANOPY_LEVELS,
  CANOPY_STAND_IN_CATALOG,
  STAND_IN_PROVENANCE,
} from '../../../content/regions/canopy/habitats/stand-ins';
import {
  CANOPY_AREAS,
  CANOPY_HALL_AREAS,
  CANOPY_HOME_AREAS,
  CANOPY_REGION,
  CANOPY_SERVICE_AREAS,
} from '../../../content/regions/canopy/region';
import { CANOPY_STORY_HOOKS, CANOPY_TRIGGERS } from '../../../content/regions/canopy/world/scripts';
import type { AreaSource } from '../../../src/contracts/area';
import { bandFor, levelAt } from '../../../src/contracts/bands';
import type { AreaId, FormId, HabitatId } from '../../../src/contracts/ids';
import { type Capability, CLIMATES, type HabitatDef } from '../../../src/contracts/world';
import { createRng } from '../../../src/engine/rng';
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
  [
    '../../../content/regions/canopy/world/*.area.ts',
    '../../../content/hub/world/*.area.ts',
    // Only so that the hub's own links resolve (the Tidewater gate).
    '../../../content/regions/tidewater/world/*.area.ts',
  ],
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
const OWN = [...AREAS.values()].filter((a) => a.meta.regionId === 'canopy');

const FORMS = new Map<FormId, FormFacts>(
  Object.values(briefs).flatMap((m) => m.brief.stages.map((s) => [s.formId, { types: s.types }] as const)),
);

const walkable = (a: CompiledArea) => a.flags.filter((f) => (f & TILE_FLAGS.SOLID) === 0).length;

describe('the Canopy Ruins areas', () => {
  it('compiles the hub and every region area', () => {
    expect(OWN.map((a) => a.meta.id).sort()).toEqual(
      [...CANOPY_AREAS, ...CANOPY_HALL_AREAS, ...CANOPY_SERVICE_AREAS, ...CANOPY_HOME_AREAS].sort(),
    );
    expect(area('campus').meta.regionId).toBe('hub');
  });

  it('has six towns (one the venue, one the gate village), eight routes, three underground areas and six halls', () => {
    const kinds = (k: string) => OWN.filter((a) => a.meta.kind === k).length;
    expect(kinds('town')).toBe(5);
    expect(kinds('venue')).toBe(1);
    expect(kinds('route')).toBe(8);
    expect(kinds('underground')).toBe(3);
    expect(kinds('hall')).toBe(6);
    expect(kinds('interior')).toBe(CANOPY_SERVICE_AREAS.length + CANOPY_HOME_AREAS.length);
    expect(CANOPY_REGION.venueArea).toBe('sunspire');
    expect(area('sunspire').meta.kind).toBe('venue');
  });

  it('links every warp, seam and gate both ways', () => {
    expect(checkLinks('hub' as never, [area('campus')], allAreas())).toEqual([]);
    expect(checkLinks('canopy', OWN, AREAS)).toEqual([]);
    expect(OWN.flatMap((a) => a.warps.filter((w) => w.oneWay))).toEqual([]);
  });

  it('gives the signature landscape (forest) the most tiles, and every climate an area', () => {
    const tiles = new Map<string, number>();
    for (const a of OWN)
      if (a.meta.climate) tiles.set(a.meta.climate, (tiles.get(a.meta.climate) ?? 0) + a.width * a.height);
    for (const c of CLIMATES) expect(tiles.get(c) ?? 0, c).toBeGreaterThan(0);
    const [top] = [...tiles].sort((a, b) => b[1] - a[1]);
    expect(top?.[0]).toBe(CANOPY_REGION.signature);
    for (const c of CLIMATES)
      for (const id of CANOPY_REGION.climateMap[c]) expect(area(id).meta.climate, id).toBe(c);
    // Every climate has an area with at least a modest walkable surface.
    for (const c of CLIMATES)
      expect(
        OWN.filter((a) => a.meta.climate === c).reduce((n, a) => n + walkable(a), 0),
        c,
      ).toBeGreaterThan(300);
  });

  it('passes the full validateRegion with no skipped code', () => {
    const issues = validateRegion({
      region: CANOPY_REGION,
      areas: AREAS,
      habitats: CANOPY_HABITATS,
      catalog: CANOPY_STAND_IN_CATALOG,
      forms: FORMS,
    });
    expect(issues).toEqual([]);
  });

  it('reaches every area, pickup and habitat with the region’s own items (rule D3)', () => {
    const r = checkReachability(CANOPY_REGION, AREAS);
    expect(r.issues).toEqual([]);
    expect(new Set(r.acquired)).toEqual(new Set<Capability>(['climb', 'water', 'sand', 'light', 'dig']));
  });

  /** The flood fill from the hub spawn through the gate, with items picked up on the way. */
  function reachAll() {
    const campus = area('campus');
    const from = { areaId: campus.meta.id, x: campus.spawn.x, y: campus.spawn.y };
    const all = () => true;
    const items = [...AREAS.values()].flatMap((a) =>
      a.objects.flatMap((o) => (o.kind === 'item' ? [{ a, o }] : [])),
    );
    const capOf = new Map(CANOPY_REGION.travelItems.map((t) => [t.itemId as string, t.capability]));
    const caps = new Set<Capability>();
    const trail: Capability[] = [];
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
          trail.push(cap);
        }
      }
      if (caps.size === before) break;
      reached = floodFill(from, AREAS, caps, all);
    }
    return { reached, trail, from };
  }

  it('reaches every area, hall door and the venue from the hub gate, items picked up on the way', () => {
    const { reached, trail } = reachAll();
    for (const id of [...CANOPY_AREAS, ...CANOPY_HALL_AREAS])
      expect(reached.has(id as AreaId), id).toBe(true);
    // Every hall door is reached.
    const doors = OWN.filter((a) => a.meta.kind !== 'hall').flatMap((a) =>
      a.warps.filter((w) => CANOPY_HALL_AREAS.includes(w.to.areaId as never)).map((w) => ({ a, w })),
    );
    expect(doors).toHaveLength(6);
    for (const { a, w } of doors)
      expect(reached.get(a.meta.id as AreaId)?.has(w.y * a.width + w.x), w.id).toBe(true);
    // The line comes first (Rootfall), then the rest in the order the fill finds them.
    expect(trail[0]).toBe('climb');
    expect(new Set(trail)).toEqual(new Set<Capability>(['climb', 'water', 'sand', 'light', 'dig']));
    // Every pickup and dig spot is reached.
    for (const a of OWN)
      for (const o of a.objects)
        if (o.kind === 'item' || o.kind === 'dig') {
          const set = reached.get(a.meta.id as AreaId);
          const at = (x: number, y: number) => set?.has(y * a.width + x) === true;
          expect(
            at(o.x, o.y) || at(o.x + 1, o.y) || at(o.x - 1, o.y) || at(o.x, o.y + 1) || at(o.x, o.y - 1),
            o.id,
          ).toBe(true);
        }
  });

  it('gates the region with its own items: no capability, no canopy, no dark, no deep water', () => {
    const { from } = reachAll();
    const dry = floodFill(from, AREAS, new Set(), () => true);
    for (const id of [
      'mossgate',
      'rootfall',
      'fernroot-trail',
      'broadgrass-savanna',
      'lianaway',
      'highbough',
    ])
      expect(dry.has(id as AreaId), id).toBe(true);
    for (const id of [
      'aqueduct-run',
      'reefmouth',
      'sinkward',
      'frostcap-ascent',
      'sunspire',
      'highbough-hall',
    ])
      expect(dry.has(id as AreaId), id).toBe(false);
    // Highbough's canopy plaza (elevation 3) needs the line; its east deck leads on.
    const hb = area('highbough');
    const plaza = 8 * hb.width + 20;
    expect(dry.get('highbough' as AreaId)?.has(plaza)).toBe(false);
    // The line alone reaches the aqueduct, the harbour and the scrub; Sunspire needs light too.
    const withClimb = floodFill(from, AREAS, new Set<Capability>(['climb']), () => true);
    expect(withClimb.has('reefmouth' as AreaId)).toBe(true);
    expect(withClimb.has('sunspire' as AreaId)).toBe(false);
    expect(withClimb.has('river-caves' as AreaId)).toBe(false);
  });
});

describe('Canopy Ruins habitats', () => {
  it('uses only pilot forms, with a provenance note for the stand-ins', () => {
    for (const h of CANOPY_HABITATS)
      for (const s of h.slots) expect(FORMS.has(s.formId), s.formId).toBe(true);
    expect(provenanceProblems(STAND_IN_PROVENANCE)).toEqual([]);
  });

  it('places every habitat, with the right kind of area, and a water habitat on the coast', () => {
    expect(CANOPY_HABITATS.some((h) => h.climate === 'coast' && h.method === 'water')).toBe(true);
    const placed = new Map<string, CompiledArea[]>();
    for (const a of OWN)
      for (const z of a.habitats) placed.set(z.habitatId, [...(placed.get(z.habitatId) ?? []), a]);
    for (const h of CANOPY_HABITATS) {
      const where = placed.get(h.id) ?? [];
      expect(where.length, h.id).toBeGreaterThan(0);
      for (const a of where) {
        expect(a.meta.climate, `${h.id} in ${a.meta.id}`).toBe(h.climate);
        expect(a.meta.kind === 'underground', `${h.id} in ${a.meta.id}`).toBe(h.underground);
      }
    }
  });

  it('puts at least 10% of the wild slots underground, in three underground areas', () => {
    const slots = CANOPY_HABITATS.flatMap((h) => h.slots.map(() => h.underground));
    expect(slots.filter(Boolean).length / slots.length).toBeGreaterThanOrEqual(0.1);
    expect(
      OWN.filter((a) => a.meta.kind === 'underground')
        .map((a) => a.meta.id)
        .sort(),
    ).toEqual(['great-sinkhole', 'lava-tubes', 'river-caves']);
  });

  it('rises across the region along the route', () => {
    const order = [
      CANOPY_LEVELS.fernroot,
      CANOPY_LEVELS.lianaway,
      CANOPY_LEVELS.aqueduct,
      CANOPY_LEVELS.reef,
      CANOPY_LEVELS.scrubreach,
      CANOPY_LEVELS.sinkhole,
      CANOPY_LEVELS.snowfield,
      CANOPY_LEVELS.caldera,
      CANOPY_LEVELS.tubes,
    ];
    for (let i = 1; i < order.length; i++) expect(order[i]?.[0] ?? 0).toBeGreaterThan(order[i - 1]?.[0] ?? 0);
    const band = bandFor(0);
    expect([levelAt(band, CANOPY_LEVELS.fernroot[0]), levelAt(band, CANOPY_LEVELS.fernroot[1])]).toEqual([
      3, 5,
    ]);
  });

  /** Walks back and forth over a habitat's rolling tiles until an encounter starts. */
  function firstEncounterIn(h: HabitatDef, seed: number) {
    const a = OWN.find((x) => x.habitats.some((z) => z.habitatId === h.id));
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
    const habitats = new Map<HabitatId, HabitatDef>(CANOPY_HABITATS.map((x) => [x.id, x]));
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

  for (const h of CANOPY_HABITATS)
    it(`starts a wild encounter in ${h.id} with a fixed seed, at the band's levels`, () => {
      const r = firstEncounterIn(h, 7);
      expect(r).not.toBeNull();
      const enc = r?.encounter;
      expect(enc?.habitatId).toBe(h.id);
      expect(enc?.regionId).toBe('canopy');
      expect(enc?.areaId).toBe(r?.area.meta.id);
      const slot = h.slots.find((s) => s.formId === enc?.formId);
      expect(slot).toBeDefined();
      const band = bandFor(0);
      const [p0, p1] = slot?.relLevel ?? [0, 0];
      expect(enc?.level).toBeGreaterThanOrEqual(levelAt(band, p0));
      expect(enc?.level).toBeLessThanOrEqual(levelAt(band, p1));
      expect(firstEncounterIn(h, 7)?.encounter).toEqual(enc);
    });
});

describe('story hooks and scripts', () => {
  it('names empty hooks for each town arrival, the faction places, the clue site and the venue', () => {
    const ids = CANOPY_STORY_HOOKS.map((h) => h.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const town of ['mossgate', 'rootfall', 'highbough', 'reefmouth', 'sinkward', 'sunspire'])
      expect(ids).toContain(`canopy-arrive-${town}`);
    expect(ids).toEqual(expect.arrayContaining(['canopy-clue-loom', 'canopy-venue-gatekeeper']));
    for (const h of CANOPY_STORY_HOOKS) {
      expect(h.script, h.id).toEqual([]);
      expect(AREAS.has(h.areaId as AreaId), h.id).toBe(true);
      if (h.on === 'interact')
        expect(
          area(h.areaId).objects.some((o) => o.id === h.target),
          h.id,
        ).toBe(true);
    }
  });

  it('gift scripts name objects that exist', () => {
    for (const t of CANOPY_TRIGGERS)
      expect(
        area(t.areaId).objects.some((o) => o.id === t.target),
        t.id,
      ).toBe(true);
  });
});
