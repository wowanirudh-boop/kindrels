/**
 * Sky Shelf (track R6): every area compiles, links are two-way, the region passes the full
 * `validateRegion` with no skipped code (six climates, the diversity rules, climate habitats),
 * everything is reachable with the region's own items (rule D3), the five hall doors and the
 * venue are reached from the region gate, gondolas and wind lifts are fixed two-way warps, and
 * a wild encounter happens in each habitat's zone with a fixed seed, at the band's levels.
 */
import { describe, expect, it } from 'vitest';
import { provenanceProblems } from '../../../content/_lib/provenance';
import type { FamilyBrief } from '../../../content/art/plans/types';
import {
  SKY_SHELF_HABITATS,
  SKY_SHELF_LEVELS,
  SKY_SHELF_STAND_IN_CATALOG,
  STAND_IN_PROVENANCE,
} from '../../../content/regions/sky-shelf/habitats/sky-shelf';
import {
  SKY_SHELF_AREAS,
  SKY_SHELF_HALL_AREAS,
  SKY_SHELF_REGION,
  SKY_SHELF_ROUTES,
  SKY_SHELF_TOWNS,
  SKY_SHELF_TRANSPORT,
  SKY_SHELF_UNDERGROUND_AREAS,
} from '../../../content/regions/sky-shelf/region';
import { SKY_SHELF_HOOKS } from '../../../content/regions/sky-shelf/world/scripts';
import type { AreaSource } from '../../../src/contracts/area';
import { bandFor, levelAt } from '../../../src/contracts/bands';
import { ADVANCED_REGION_IDS, type AreaId, type FormId, type HabitatId } from '../../../src/contracts/ids';
import { type Capability, CLIMATES, type HabitatDef } from '../../../src/contracts/world';
import { createRng } from '../../../src/engine/rng';
import { EncounterTracker, stepRolls } from '../../../src/engine/world/encounters';
import { type CompiledArea, compileArea, inRect } from '../../../src/engine/world/format';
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
    '../../../content/regions/sky-shelf/world/*.area.ts',
    '../../../content/regions/tidewater/world/*.area.ts',
    '../../../content/hub/world/*.area.ts',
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
const OWN = [...AREAS.values()].filter((a) => a.meta.regionId === 'sky-shelf');

const FORMS = new Map<FormId, FormFacts>(
  Object.values(briefs).flatMap((m) => m.brief.stages.map((s) => [s.formId, { types: s.types }] as const)),
);

/** The k of the first advanced region: five standard regions are complete. */
const BAND = bandFor(5);

describe('the Sky Shelf areas', () => {
  it('is the first advanced region, in the region order', () => {
    expect(ADVANCED_REGION_IDS[0]).toBe('sky-shelf');
    expect(SKY_SHELF_REGION).toMatchObject({ id: 'sky-shelf', tier: 'advanced', order: 1 });
  });

  it('builds every town, route, hall, the laboratory and the underground layer', () => {
    expect(OWN.map((a) => a.meta.id).sort()).toEqual([...SKY_SHELF_AREAS].sort());
    expect(SKY_SHELF_TOWNS).toHaveLength(5);
    expect(SKY_SHELF_ROUTES).toHaveLength(7);
    expect(SKY_SHELF_HALL_AREAS).toHaveLength(5);
    expect(SKY_SHELF_UNDERGROUND_AREAS.length).toBeGreaterThanOrEqual(2);
    expect(SKY_SHELF_UNDERGROUND_AREAS.length).toBeLessThanOrEqual(4);
    for (const id of SKY_SHELF_HALL_AREAS) expect(area(id).meta.kind).toBe('hall');
    for (const id of SKY_SHELF_UNDERGROUND_AREAS) expect(area(id).meta.kind).toBe('underground');
    for (const id of SKY_SHELF_ROUTES) expect(area(id).meta.kind).toBe('route');
    expect(area('halo-spire').meta.kind).toBe('venue');
    expect(SKY_SHELF_REGION.venueArea).toBe('halo-spire');
    expect(area('lattice-works').meta.kind).toBe('interior');
  });

  it('links every warp, seam and gate both ways', () => {
    expect(checkLinks('hub' as never, [area('campus')], allAreas())).toEqual([]);
    expect(checkLinks('sky-shelf', OWN, AREAS)).toEqual([]);
    expect(OWN.flatMap((a) => a.warps.filter((w) => w.oneWay))).toEqual([]);
  });

  it('passes the full region validators with no skipped code', () => {
    const issues = validateRegion({
      region: SKY_SHELF_REGION,
      areas: AREAS,
      habitats: SKY_SHELF_HABITATS,
      catalog: SKY_SHELF_STAND_IN_CATALOG,
      forms: FORMS,
    });
    expect(issues).toEqual([]);
  });

  it('has all six climates, each with an area and a habitat, and water on the coast', () => {
    for (const c of CLIMATES) {
      expect(
        OWN.some((a) => a.meta.climate === c),
        `${c} area`,
      ).toBe(true);
      expect(
        SKY_SHELF_HABITATS.some((h) => h.climate === c),
        `${c} habitat`,
      ).toBe(true);
    }
    expect(SKY_SHELF_HABITATS.some((h) => h.climate === 'coast' && h.method === 'water')).toBe(true);
  });

  it('reaches every area, pickup, habitat and climate zone with the region’s own items (rule D3)', () => {
    const r = checkReachability(SKY_SHELF_REGION, AREAS);
    expect(r.issues).toEqual([]);
    expect(new Set(r.acquired)).toEqual(new Set<Capability>(['climb', 'light', 'water', 'dig', 'sand']));
    // The Grapple Line comes first: it opens the second half of the region.
    expect(r.acquired[0]).toBe('climb');
  });
});

describe('Sky Shelf from the region gate', () => {
  const items = OWN.flatMap((a) => a.objects.flatMap((o) => (o.kind === 'item' ? [{ a, o }] : [])));
  const capOf = new Map(SKY_SHELF_REGION.travelItems.map((t) => [t.itemId as string, t.capability]));
  const all = () => true;
  const campus = area('campus');
  const from = { areaId: campus.meta.id, x: campus.spawn.x, y: campus.spawn.y };

  /** Fill, pick up what lies beside the reached tiles, fill again: the items in the order found. */
  function walkAll() {
    const caps = new Set<Capability>();
    const order: string[] = [];
    let reached = floodFill(from, AREAS, caps, all);
    for (;;) {
      const before = order.length;
      for (const { a, o } of items) {
        if (order.includes(o.itemId)) continue;
        const set = reached.get(a.meta.id as AreaId);
        const near = [
          [0, 0],
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ].some(([dx = 0, dy = 0]) => set?.has((o.y + dy) * a.width + o.x + dx));
        const cap = capOf.get(o.itemId);
        if (near && cap) {
          caps.add(cap);
          order.push(o.itemId);
        }
      }
      if (order.length === before) break;
      reached = floodFill(from, AREAS, caps, all);
    }
    return { reached, order, caps };
  }
  const { reached, order } = walkAll();
  const has = (id: string, x: number, y: number) => reached.get(id as AreaId)?.has(y * area(id).width + x);

  it('reaches every area, from the university hub through the north gate', () => {
    for (const id of SKY_SHELF_AREAS) expect(reached.has(id as AreaId), id).toBe(true);
  });

  it('collects the five travel items, each only with what came before', () => {
    expect([...order].sort()).toEqual([
      'dune-treads',
      'glow-lantern',
      'grapple-line',
      'reed-skiff',
      'survey-pick',
    ]);
    // The pick and the treads are open at the start; the lantern (Lattice) and the skiff
    // (Undershore) both lie beyond the Grapple Line's wall.
    expect(order.indexOf('grapple-line')).toBeLessThan(order.indexOf('glow-lantern'));
    expect(order.indexOf('grapple-line')).toBeLessThan(order.indexOf('reed-skiff'));
  });

  it('closes each stage until its item is held', () => {
    const none = floodFill(from, AREAS, new Set(), all);
    const withCaps = (...c: Capability[]) => floodFill(from, AREAS, new Set(c), all);
    // Nothing: the meadow, the orchard towns, the arid island, the atoll's west and two halls.
    for (const id of [
      'anchorrest',
      'meadow-steps',
      'driftmere',
      'orchard-rise',
      'lee-scrub',
      'kiln-atoll',
      'starstone-hall',
      'updraft-hall',
    ])
      expect(none.has(id as AreaId), id).toBe(true);
    for (const id of [
      'frostcap-reach',
      'lattice',
      'hollow-core-upper',
      'gravity-falls',
      'undershore',
      'shattered-isle',
      'halo-spire',
    ])
      expect(none.has(id as AreaId), `${id} closed`).toBe(false);
    // The Grapple Line opens the high islands and the town; not the dark core, nor the sea.
    const climb = withCaps('climb');
    for (const id of [
      'frostcap-reach',
      'lattice',
      'gravity-falls',
      'undershore',
      'mindforge-hall',
      'twinstep-hall',
      'lattice-works',
      'hollow-core-upper',
    ])
      expect(climb.has(id as AreaId), id).toBe(true);
    // Dark galleries need the lantern: the antechamber is lit, the gallery tile is not.
    const gallery = area('hollow-core-upper');
    const darkTile = { x: 20, y: 14 };
    expect(climb.get('hollow-core-upper' as AreaId)?.has(darkTile.y * gallery.width + darkTile.x)).toBe(
      false,
    );
    expect(
      withCaps('climb', 'light')
        .get('hollow-core-upper' as AreaId)
        ?.has(darkTile.y * gallery.width + darkTile.x),
    ).toBe(true);
    // The Shattered Isle, its hall and the venue need the skiff.
    for (const id of ['shattered-isle', 'wyrmrest-hall', 'halo-spire'])
      expect(
        climb.has(id as AreaId) || withCaps('climb', 'light').has(id as AreaId),
        `${id} needs the skiff`,
      ).toBe(false);
    for (const id of ['shattered-isle', 'wyrmrest-hall', 'halo-spire'])
      expect(withCaps('climb', 'light', 'water').has(id as AreaId), id).toBe(true);
  });

  it('reaches each of the five hall doors and the championship venue', () => {
    const doors = [
      ['anchorrest', 'hall-door'],
      ['driftmere', 'hall-door'],
      ['lattice', 'hall-door'],
      ['undershore', 'hall-door'],
      ['shattered-isle', 'wyrm-door'],
    ] as const;
    expect(doors).toHaveLength(SKY_SHELF_HALL_AREAS.length);
    for (const [areaId, warpId] of doors) {
      const w = area(areaId).warps.find((x) => x.id === warpId);
      expect(w, `${areaId}#${warpId}`).toBeDefined();
      expect(has(areaId, w?.x ?? -1, w?.y ?? -1), `${areaId}#${warpId} reached`).toBe(true);
      expect(SKY_SHELF_HALL_AREAS as readonly string[]).toContain(w?.to.areaId);
      // The hall's own entrance leads back to the door.
      expect(area(w?.to.areaId ?? '').warps[0]?.to).toEqual({ areaId, warpId });
    }
    const venue = area(SKY_SHELF_REGION.venueArea);
    const gate = venue.objects.find((o) => o.id === 'venue-gate');
    expect(gate).toBeDefined();
    const set = reached.get(venue.meta.id as AreaId);
    expect(
      [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
      ].some(([dx = 0, dy = 0]) => set?.has(((gate?.y ?? 0) + dy) * venue.width + (gate?.x ?? 0) + dx)),
    ).toBe(true);
  });

  it('reaches every pickup, dig spot and habitat zone', () => {
    for (const a of OWN) {
      const set = reached.get(a.meta.id as AreaId);
      for (const o of a.objects.filter((x) => x.kind === 'item' || x.kind === 'dig'))
        expect(
          [
            [0, 0],
            [0, 1],
            [0, -1],
            [1, 0],
            [-1, 0],
          ].some(([dx = 0, dy = 0]) => set?.has((o.y + dy) * a.width + o.x + dx)),
          `${a.meta.id}#${o.id}`,
        ).toBe(true);
      for (const z of a.habitats) {
        let hit = false;
        for (const i of set ?? []) if (inRect(z.rect, i % a.width, Math.floor(i / a.width))) hit = true;
        expect(hit, `${a.meta.id}: ${z.habitatId}`).toBe(true);
      }
    }
  });
});

describe('Sky Shelf fixed transport', () => {
  it('stands every gondola and wind lift on a pair of two-way warps', () => {
    expect(SKY_SHELF_TRANSPORT.filter((l) => l.kind === 'gondola').length).toBeGreaterThanOrEqual(2);
    expect(SKY_SHELF_TRANSPORT.filter((l) => l.kind === 'wind-lift').length).toBeGreaterThanOrEqual(3);
    for (const line of SKY_SHELF_TRANSPORT) {
      const [a, b] = line.stops;
      const wa = area(a.areaId).warps.find((w) => w.x === a.x && w.y === a.y);
      const wb = area(b.areaId).warps.find((w) => w.x === b.x && w.y === b.y);
      expect(wa, `${line.id} stop ${a.id}`).toBeDefined();
      expect(wb, `${line.id} stop ${b.id}`).toBeDefined();
      expect(wa?.to).toEqual({ areaId: b.areaId, warpId: wb?.id });
      expect(wb?.to).toEqual({ areaId: a.areaId, warpId: wa?.id });
      expect(wa?.exit).toBe(a.exit);
      expect(wb?.exit).toBe(b.exit);
    }
  });

  it('names no item as a transport: the lines are open from the start', () => {
    const itemIds = new Set(SKY_SHELF_REGION.travelItems.map((t) => t.itemId as string));
    for (const line of SKY_SHELF_TRANSPORT) expect(itemIds.has(line.id)).toBe(false);
  });
});

describe('Sky Shelf habitats', () => {
  it('uses only pilot forms as stand-ins, with a provenance note', () => {
    for (const h of SKY_SHELF_HABITATS)
      for (const s of h.slots) expect(FORMS.has(s.formId), s.formId).toBe(true);
    expect(provenanceProblems(STAND_IN_PROVENANCE)).toEqual([]);
  });

  it('places every habitat in an area of its climate, with water, underground and night slots', () => {
    const placed = new Map<string, CompiledArea>();
    for (const a of OWN) for (const z of a.habitats) placed.set(z.habitatId, a);
    for (const h of SKY_SHELF_HABITATS) {
      const a = placed.get(h.id);
      expect(a, `${h.id} is placed`).toBeDefined();
      expect(a?.meta.climate, h.id).toBe(h.climate);
      expect(a?.meta.kind === 'underground', h.id).toBe(h.underground);
    }
    expect(SKY_SHELF_HABITATS.some((h) => h.method === 'water')).toBe(true);
    expect(SKY_SHELF_HABITATS.some((h) => h.method === 'dig')).toBe(true);
    expect(SKY_SHELF_HABITATS.some((h) => h.slots.some((s) => s.periods?.includes('night')))).toBe(true);
  });

  it('keeps at least 10% of the wild forms underground (§3.7)', () => {
    const forms = (hs: readonly HabitatDef[]) => new Set(hs.flatMap((h) => h.slots.map((s) => s.formId)));
    const under = forms(SKY_SHELF_HABITATS.filter((h) => h.underground)).size;
    expect(under / forms(SKY_SHELF_HABITATS).size).toBeGreaterThanOrEqual(0.1);
  });

  it('sets the levels inside the first advanced band (195–265)', () => {
    expect(BAND).toEqual({ lo: 195, hi: 265 });
    for (const p of Object.values(SKY_SHELF_LEVELS)) {
      expect(levelAt(BAND, p[0])).toBeGreaterThanOrEqual(195);
      expect(levelAt(BAND, p[1])).toBeLessThanOrEqual(265);
    }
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
    const habitats = new Map<HabitatId, HabitatDef>(SKY_SHELF_HABITATS.map((x) => [x.id, x]));
    for (let i = 0; i < 4000; i++) {
      const t = tiles[i % tiles.length];
      if (!t) break;
      const enc = tracker.step(
        { area: a, x: t.x, y: t.y, habitats, band: BAND, period: 'day', day: 0, seed },
        rng,
      );
      if (enc) return { area: a, step: i, encounter: enc };
    }
    return null;
  }

  for (const h of SKY_SHELF_HABITATS)
    it(`starts a wild encounter in ${h.id} with a fixed seed, at the band's levels`, () => {
      const r = firstEncounterIn(h, 7);
      expect(r).not.toBeNull();
      const enc = r?.encounter;
      expect(enc?.habitatId).toBe(h.id);
      expect(enc?.regionId).toBe('sky-shelf');
      expect(enc?.areaId).toBe(r?.area.meta.id);
      expect(enc?.climate).toBe(h.climate);
      const slot = h.slots.find((s) => s.formId === enc?.formId);
      expect(slot).toBeDefined();
      const [p0, p1] = slot?.relLevel ?? [0, 0];
      expect(enc?.level).toBeGreaterThanOrEqual(levelAt(BAND, p0));
      expect(enc?.level).toBeLessThanOrEqual(levelAt(BAND, p1));
      expect(firstEncounterIn(h, 7)?.encounter).toEqual(enc);
    });
});

describe('Sky Shelf script hooks', () => {
  it('are named, empty, and point at areas and objects that exist', () => {
    const ids = SKY_SHELF_HOOKS.map((h) => h.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const h of SKY_SHELF_HOOKS) {
      expect(h.script, h.id).toEqual([]);
      expect(area(h.areaId).meta.regionId).toBe('sky-shelf');
      if (h.on === 'interact')
        expect(
          area(h.areaId).objects.some((o) => o.id === h.target),
          h.id,
        ).toBe(true);
    }
    for (const t of SKY_SHELF_TOWNS)
      expect(
        SKY_SHELF_HOOKS.some((h) => h.on === 'enterArea' && h.areaId === t),
        `arrival ${t}`,
      ).toBe(true);
    for (const id of ['lab-entry', 'lab-core', 'clue-site', 'championship-venue'])
      expect(ids, id).toContain(id);
  });
});
