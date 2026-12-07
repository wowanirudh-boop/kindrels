/**
 * The Tidewater slice (track T21): every area compiles, links are two-way, the region
 * validators are green apart from the full-region six-climate codes, everything is reachable
 * with local items (rule D3), the hall door is reachable from the hub through the gate, and a
 * wild encounter happens in every habitat's zone with a fixed seed, at the band's levels.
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
} from '../../../content/regions/tidewater/habitats/slice';
import {
  TIDEWATER_REGION,
  TIDEWATER_SLICE_AREAS,
  TIDEWATER_SLICE_SKIP,
} from '../../../content/regions/tidewater/region';
import { TIDEWATER_TRIGGERS } from '../../../content/regions/tidewater/world/scripts';
import type { AreaSource } from '../../../src/contracts/area';
import { bandFor, levelAt } from '../../../src/contracts/bands';
import type { AreaId, FormId, HabitatId } from '../../../src/contracts/ids';
import type { Capability, HabitatDef } from '../../../src/contracts/world';
import { createRng } from '../../../src/engine/rng';
import type { TriggerDef } from '../../../src/engine/script';
import { EncounterTracker, stepRolls } from '../../../src/engine/world/encounters';
import { type CompiledArea, compileArea, inRect } from '../../../src/engine/world/format';
import {
  checkLinks,
  checkReachability,
  type FormFacts,
  floodFill,
  type ValidationCode,
  validateRegion,
} from '../../../src/engine/world/validate';

const modules = import.meta.glob<{ AREA: AreaSource }>(
  ['../../../content/regions/tidewater/world/*.area.ts', '../../../content/hub/world/*.area.ts'],
  { eager: true },
);
/** Every region's areas: the hub's gates lead into other regions too, and links resolve against all of them. */
const allRegionModules = import.meta.glob<{ AREA: AreaSource }>(
  '../../../content/regions/*/world/*.area.ts',
  {
    eager: true,
  },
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

describe('the Tidewater slice areas', () => {
  it('compiles the hub and every slice area', () => {
    expect([...AREAS.keys()].sort()).toEqual(['campus', ...TIDEWATER_SLICE_AREAS].sort());
    for (const id of TIDEWATER_SLICE_AREAS) expect(area(id).meta.regionId).toBe('tidewater');
    expect(area('campus').meta.regionId).toBe('hub');
  });

  it('links every warp, seam and gate both ways', () => {
    const linkable = new Map(AREAS);
    for (const mod of Object.values(allRegionModules)) {
      const { area: a } = compileArea(mod.AREA);
      if (a) linkable.set(a.meta.id as AreaId, a);
    }
    expect(checkLinks('hub' as never, [area('campus')], linkable)).toEqual([]);
    const own = [...AREAS.values()].filter((a) => a.meta.regionId === 'tidewater');
    expect(checkLinks('tidewater', own, AREAS)).toEqual([]);
    expect(own.flatMap((a) => a.warps.filter((w) => w.oneWay))).toEqual([]);
  });

  it('passes the region validators, apart from the full-region climate codes', () => {
    const issues = validateRegion({
      region: TIDEWATER_REGION,
      areas: AREAS,
      habitats: TIDEWATER_HABITATS,
      catalog: TIDEWATER_STAND_IN_CATALOG,
      forms: FORMS,
      skip: TIDEWATER_SLICE_SKIP as readonly ValidationCode[],
    });
    expect(issues).toEqual([]);
    // What is skipped is only the four climates the slice does not build yet (and, once I2
    // lands, the diversity rules).
    const skipped = validateRegion({
      region: TIDEWATER_REGION,
      areas: AREAS,
      habitats: TIDEWATER_HABITATS,
      catalog: TIDEWATER_STAND_IN_CATALOG,
      forms: FORMS,
    });
    const climate = skipped.filter((i) => i.code === 'missing-climate' || i.code === 'climate-no-habitat');
    expect(skipped.every((i) => TIDEWATER_SLICE_SKIP.includes(i.code))).toBe(true);
    expect(climate.map((i) => i.message).sort()).toEqual(
      [
        'no arid area, nor 600 walkable tiles of arid zones',
        'no arid habitat',
        'no cold area, nor 600 walkable tiles of cold zones',
        'no cold habitat',
        'no hot area, nor 600 walkable tiles of hot zones',
        'no hot habitat',
        'no plains area, nor 600 walkable tiles of plains zones',
        'no plains habitat',
      ].sort(),
    );
  });

  it('reaches every area, pickup and habitat with the region’s own items (rule D3)', () => {
    const r = checkReachability(TIDEWATER_REGION, AREAS);
    expect(r.issues).toEqual([]);
    expect(new Set(r.acquired)).toEqual(new Set<Capability>(['water', 'light', 'dig']));
    // The Reed Skiff comes first: nothing else is reachable without it.
    expect(r.acquired[0]).toBe('water');
  });

  it('reaches the hall door from the hub spawn, through the gate, with items picked up on the way', () => {
    const campus = area('campus');
    const from = { areaId: campus.meta.id, x: campus.spawn.x, y: campus.spawn.y };
    const all = () => true;
    const items = [...AREAS.values()].flatMap((a) =>
      a.objects.flatMap((o) => (o.kind === 'item' ? [{ a, o }] : [])),
    );
    const capOf = new Map(TIDEWATER_REGION.travelItems.map((t) => [t.itemId as string, t.capability]));
    const caps = new Set<Capability>();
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
        if (near && cap) caps.add(cap);
      }
      if (caps.size === before) break;
      reached = floodFill(from, AREAS, caps, all);
    }
    // Without the skiff only the town's boardwalk and the flats are open.
    const dry = floodFill(from, AREAS, new Set(), all);
    expect(dry.has('rootwater-mangrove' as AreaId)).toBe(false);
    expect(dry.has('glasswater-flats' as AreaId)).toBe(true);
    for (const id of TIDEWATER_SLICE_AREAS) expect(reached.has(id as AreaId), id).toBe(true);
    const door = area('stiltmoor').warps.find((w) => w.id === 'hall-door');
    expect(door && reached.get('stiltmoor' as AreaId)?.has(door.y * area('stiltmoor').width + door.x)).toBe(
      true,
    );
  });
});

describe('Tidewater slice habitats', () => {
  it('uses only pilot forms, with a provenance note for the stand-ins', () => {
    for (const h of TIDEWATER_HABITATS)
      for (const s of h.slots) expect(FORMS.has(s.formId), s.formId).toBe(true);
    expect(provenanceProblems(STAND_IN_PROVENANCE)).toEqual([]);
  });

  it('has a water habitat on the coast and an underground habitat in the catacombs', () => {
    expect(TIDEWATER_HABITATS.some((h) => h.climate === 'coast' && h.method === 'water')).toBe(true);
    const placed = new Set([...AREAS.values()].flatMap((a) => a.habitats.map((z) => z.habitatId)));
    for (const h of TIDEWATER_HABITATS) expect(placed.has(h.id), h.id).toBe(true);
    for (const z of area('drowned-catacombs').habitats) {
      const h = TIDEWATER_HABITATS.find((x) => x.id === z.habitatId);
      expect(h?.underground).toBe(true);
    }
  });

  it('places the first route at [40, 120]: levels 3–6 on a first visit', () => {
    const band = bandFor(0);
    expect([levelAt(band, TIDEWATER_LEVELS.flats[0]), levelAt(band, TIDEWATER_LEVELS.flats[1])]).toEqual([
      3, 6,
    ]);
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
    for (let i = 0; i < 2000; i++) {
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

describe('slice scripts', () => {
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
});
