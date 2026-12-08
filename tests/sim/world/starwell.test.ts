/**
 * The Starwell Desert (track R3): every area compiles, links are two-way, `validateRegion` is
 * fully green with no skipped code (six climates, diversity, climate habitats), everything is
 * reachable from the region gate with the region's own items (rule D3), the six hall doors and
 * the championship venue are reachable, and a wild encounter happens in every habitat's zone
 * with a fixed seed, at the band's levels.
 */
import { describe, expect, it } from 'vitest';
import { provenanceProblems } from '../../../content/_lib/provenance';
import type { FamilyBrief } from '../../../content/art/plans/types';
import {
  STAND_IN_PROVENANCE,
  STARWELL_HABITATS,
  STARWELL_LEVELS,
  STARWELL_STAND_IN_CATALOG,
} from '../../../content/regions/starwell/habitats/stand-ins';
import { STARWELL_AREAS, STARWELL_HALLS, STARWELL_REGION } from '../../../content/regions/starwell/region';
import { STARWELL_STORY_HOOKS, STARWELL_TRIGGERS } from '../../../content/regions/starwell/world/scripts';
import type { AreaSource } from '../../../src/contracts/area';
import { bandFor, levelAt } from '../../../src/contracts/bands';
import type { AreaId, FormId, HabitatId } from '../../../src/contracts/ids';
import { type Capability, CLIMATES, type HabitatDef } from '../../../src/contracts/world';
import { createRng } from '../../../src/engine/rng';
import type { TriggerDef } from '../../../src/engine/script';
import { EncounterTracker, stepRolls } from '../../../src/engine/world/encounters';
import {
  type CompiledArea,
  compileArea,
  inRect,
  TILE_FLAGS,
  tryStep,
} from '../../../src/engine/world/format';
import {
  checkLinks,
  checkReachability,
  earlyHabitatsOf,
  type FormFacts,
  floodFill,
  validateRegion,
} from '../../../src/engine/world/validate';
import { allAreas } from './allAreas';

const modules = import.meta.glob<{ AREA: AreaSource }>(
  ['../../../content/regions/starwell/world/*.area.ts', '../../../content/hub/world/*.area.ts'],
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
const OWN = [...AREAS.values()].filter((a) => a.meta.regionId === 'starwell');

const FORMS = new Map<FormId, FormFacts>(
  Object.values(briefs).flatMap((m) => m.brief.stages.map((s) => [s.formId, { types: s.types }] as const)),
);

describe('the Starwell areas', () => {
  it('compiles the hub and every region area', () => {
    expect([...AREAS.keys()].sort()).toEqual(['campus', 'horizon-quarter', ...STARWELL_AREAS].sort());
    for (const id of STARWELL_AREAS) expect(area(id).meta.regionId).toBe('starwell');
  });

  it('has six towns, eight routes, three underground areas, six halls and the venue', () => {
    const count = (k: string) => OWN.filter((a) => a.meta.kind === k).length;
    expect({
      town: count('town'),
      route: count('route'),
      underground: count('underground'),
      hall: count('hall'),
      venue: count('venue'),
    }).toEqual({ town: 6, route: 8, underground: 3, hall: 6, venue: 1 });
    expect(STARWELL_REGION.venueArea).toBe('observatory-arena');
    // The hub's arch opens into Wayspring, the gate village (track ENTRY-starwell).
    expect(STARWELL_REGION.hubArea).toBe('wayspring');
  });

  it('links every warp, seam and gate both ways', () => {
    expect(checkLinks('hub' as never, [area('campus')], allAreas())).toEqual([]);
    expect(area('campus').warps.some((w) => w.to.areaId === 'wayspring')).toBe(true);
    // Wayspring and Oasis Rest share a seamless road.
    expect(area('wayspring').seams.some((m) => m.areaId === 'oasis-rest')).toBe(true);
    expect(area('oasis-rest').seams.some((m) => m.areaId === 'wayspring')).toBe(true);
    expect(checkLinks('starwell', OWN, AREAS)).toEqual([]);
    expect(OWN.flatMap((a) => a.warps.filter((w) => w.oneWay))).toEqual([]);
  });

  it('passes every region validator with no skipped code', () => {
    const issues = validateRegion({
      region: STARWELL_REGION,
      areas: AREAS,
      habitats: STARWELL_HABITATS,
      catalog: STARWELL_STAND_IN_CATALOG,
      forms: FORMS,
    });
    expect(issues).toEqual([]);
  });

  it('has all six climates, each with an area and a habitat, and arid as the signature', () => {
    expect(STARWELL_REGION.signature).toBe('arid');
    const tiles = new Map<string, number>();
    for (const a of OWN) {
      const c = a.meta.climate;
      if (c) tiles.set(c, (tiles.get(c) ?? 0) + a.width * a.height);
    }
    for (const c of CLIMATES) {
      expect(STARWELL_REGION.climateMap[c].length, c).toBeGreaterThan(0);
      expect(
        STARWELL_HABITATS.some((h) => h.climate === c),
        c,
      ).toBe(true);
    }
    const biggest = [...tiles.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
    expect(biggest).toBe('arid');
    // The climate map agrees with each area's own climate.
    for (const c of CLIMATES)
      for (const id of STARWELL_REGION.climateMap[c]) expect(area(id).meta.climate, id).toBe(c);
  });

  it('has a coast water habitat and underground habitats on 10% or more of the slots', () => {
    expect(STARWELL_HABITATS.some((h) => h.climate === 'coast' && h.method === 'water')).toBe(true);
    const slots = (hs: readonly HabitatDef[]) => hs.reduce((n, h) => n + h.slots.length, 0);
    const under = STARWELL_HABITATS.filter((h) => h.underground);
    expect(slots(under) / slots(STARWELL_HABITATS)).toBeGreaterThanOrEqual(0.1);
    for (const h of under) {
      const a = OWN.find((x) => x.habitats.some((z) => z.habitatId === h.id));
      expect(a?.meta.kind, h.id).toBe('underground');
    }
  });

  it('reaches every area, pickup and habitat with the region’s own items (rule D3)', () => {
    const r = checkReachability(STARWELL_REGION, AREAS);
    expect(r.issues).toEqual([]);
    expect(new Set(r.acquired)).toEqual(new Set<Capability>(['sand', 'water', 'climb', 'light', 'dig']));
    for (const id of STARWELL_AREAS) expect(r.reached.has(id as AreaId), id).toBe(true);
  });

  it('gates the later areas behind the region’s own items', () => {
    const start = {
      areaId: 'oasis-rest' as AreaId,
      x: area('oasis-rest').spawn.x,
      y: area('oasis-rest').spawn.y,
    };
    const inRegion = (a: CompiledArea) => a.meta.regionId === 'starwell';
    const none = floodFill(start, AREAS, new Set(), inRegion);
    const reachedNone = new Set(none.keys());
    // Open on foot from the gate: the towns and routes of the first ring, and the antechamber.
    for (const id of [
      'wayspring',
      'oasis-rest',
      'glass-dunes',
      'canyonmouth',
      'steppe-road',
      'grassreach',
      'salt-lake-shore',
      'gallery-forest',
      'slot-canyon',
      'sun-tombs',
      'nightwatch-hall',
      'canyonmouth-hall',
      'grassreach-hall',
    ])
      expect(reachedNone.has(id as AreaId), id).toBe(true);
    // Closed without items: beyond the river, beyond the climb wall.
    for (const id of [
      'fog-coast',
      'fogwharf',
      'fogwharf-hall',
      'ember-fields',
      'ember-hall',
      'crater-core',
      'observatory-range',
      'starwell',
      'starwell-hall',
      'observatory-arena',
      'starfall-vault',
    ])
      expect(reachedNone.has(id as AreaId), id).toBe(false);
    // The Grapple Line alone opens the range and the lava fields; the Reed Skiff the coast.
    const climb = floodFill(start, AREAS, new Set<Capability>(['climb']), inRegion);
    for (const id of ['ember-fields', 'observatory-range', 'starwell', 'observatory-arena'])
      expect(climb.has(id as AreaId), id).toBe(true);
    expect(climb.has('fog-coast' as AreaId)).toBe(false);
    const water = floodFill(start, AREAS, new Set<Capability>(['water']), inRegion);
    for (const id of ['fog-coast', 'fogwharf', 'fogwharf-hall'])
      expect(water.has(id as AreaId), id).toBe(true);
    expect(water.has('ember-fields' as AreaId)).toBe(false);
  });

  it('reaches the six hall doors and the championship venue from the region gate', () => {
    const r = checkReachability(STARWELL_REGION, AREAS);
    expect(STARWELL_HALLS).toHaveLength(6);
    for (const h of STARWELL_HALLS) {
      const door = area(h.town).warps.find((w) => w.to.areaId === h.area);
      expect(door, h.area).toBeDefined();
      const town = area(h.town);
      expect(r.reached.get(h.town as AreaId)?.has((door?.y ?? 0) * town.width + (door?.x ?? 0)), h.area).toBe(
        true,
      );
      expect(area(h.area).meta.kind).toBe('hall');
      expect(r.reached.get(h.area as AreaId)?.size, h.area).toBeGreaterThan(0);
    }
    const venue = area(STARWELL_REGION.venueArea);
    expect(venue.meta.kind).toBe('venue');
    expect(r.reached.get(venue.meta.id as AreaId)?.size).toBeGreaterThan(0);
  });

  it('reaches the gate from the hub and every pickup from the gate', () => {
    const campus = area('campus');
    const from = { areaId: campus.meta.id, x: campus.spawn.x, y: campus.spawn.y };
    const reached = floodFill(from, AREAS, new Set(), () => true);
    // The hub's south-west gate leads into Wayspring, the gate village.
    const gate = campus.gates.find((g) => g.to.areaId === 'wayspring');
    expect(gate?.leadsTo).toBe('starwell');
    expect(reached.has('wayspring' as AreaId)).toBe(true);
    // Every item is on a tile the region's fill reaches (or beside one).
    const r = checkReachability(STARWELL_REGION, AREAS);
    for (const a of OWN)
      for (const o of a.objects)
        if (o.kind === 'item') {
          const set = r.reached.get(a.meta.id as AreaId);
          const near = [
            [0, 0],
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ].some(([dx = 0, dy = 0]) => set?.has((o.y + dy) * a.width + o.x + dx));
          expect(near, `${a.meta.id}/${o.id}`).toBe(true);
        }
  });

  it('keeps the walking order of the items: sand, water, climb, light, dig all come from the region', () => {
    const travel = new Set(STARWELL_REGION.travelItems.map((t) => t.itemId as string));
    // Pickups (track NPC-REGION) are not travel items; every travel item still lies in the region.
    const items = OWN.flatMap((a) =>
      a.objects.flatMap((o) => (o.kind === 'item' ? [o.itemId as string] : [])),
    );
    expect(new Set(items.filter((i) => travel.has(i)))).toEqual(travel);
  });

  it('puts every dig spot on a floor tile the Survey Pick can use', () => {
    for (const a of OWN) {
      const digs = a.objects.filter((o) => o.kind === 'dig');
      for (const d of digs) {
        const f = a.flags[d.y * a.width + d.x] ?? 0;
        expect((f & TILE_FLAGS.DIG) !== 0, `${a.meta.id}/${d.id}`).toBe(true);
      }
    }
    expect(
      OWN.filter((a) => a.objects.some((o) => o.kind === 'dig'))
        .map((a) => a.meta.id)
        .sort(),
    ).toEqual(['crater-core', 'starfall-vault', 'sun-tombs']);
  });

  it('lets a player step between the places that matter (the tile step rule)', () => {
    // A climb wall blocks without the Grapple Line and opens with it.
    const canyon = area('slot-canyon');
    const wall = [...Array(canyon.width * canyon.height).keys()].find(
      (i) => ((canyon.flags[i] ?? 0) & TILE_FLAGS.CLIMB) !== 0,
    );
    expect(wall).toBeDefined();
    const wx = (wall ?? 0) % canyon.width;
    const wy = Math.floor((wall ?? 0) / canyon.width);
    expect(tryStep(canyon, wx - 1, wy, 0, 'right', { caps: new Set() }).ok).toBe(false);
    expect(tryStep(canyon, wx - 1, wy, 0, 'right', { caps: new Set<Capability>(['climb']) }).ok).toBe(true);
  });
});

describe('Starwell habitats', () => {
  it('uses only pilot forms, with a provenance note for the stand-ins', () => {
    for (const h of STARWELL_HABITATS)
      for (const s of h.slots) expect(FORMS.has(s.formId), s.formId).toBe(true);
    expect(provenanceProblems(STAND_IN_PROVENANCE)).toEqual([]);
  });

  it('keeps early habitats across several climates and types (rule 3)', () => {
    const early = earlyHabitatsOf({ region: STARWELL_REGION, areas: AREAS });
    const climates = new Set(STARWELL_HABITATS.filter((h) => early.has(h.id)).map((h) => h.climate));
    expect(climates.size).toBeGreaterThanOrEqual(3);
  });

  it('places every habitat in a zone, with levels that rise across the region', () => {
    const placed = new Set(OWN.flatMap((a) => a.habitats.map((z) => z.habitatId)));
    for (const h of STARWELL_HABITATS) expect(placed.has(h.id), h.id).toBe(true);
    const hi = (name: keyof typeof STARWELL_LEVELS) => STARWELL_LEVELS[name][1];
    expect(hi('dunes')).toBeLessThan(hi('canyonFloor'));
    expect(hi('canyonFloor')).toBeLessThan(hi('ember'));
    expect(hi('ember')).toBeLessThan(hi('vault'));
    // The first route sits like Tidewater's: levels 3–6 on a first visit.
    const band = bandFor(0);
    expect([levelAt(band, STARWELL_LEVELS.dunes[0]), levelAt(band, STARWELL_LEVELS.dunes[1])]).toEqual([
      3, 6,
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
    const habitats = new Map<HabitatId, HabitatDef>(STARWELL_HABITATS.map((x) => [x.id, x]));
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

  for (const h of STARWELL_HABITATS)
    it(`starts a wild encounter in ${h.id} with a fixed seed, at the band's levels`, () => {
      const r = firstEncounterIn(h, 7);
      expect(r).not.toBeNull();
      const enc = r?.encounter;
      expect(enc?.habitatId).toBe(h.id);
      expect(enc?.regionId).toBe('starwell');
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

describe('Starwell scripts', () => {
  it('fit the script engine’s trigger shape and name objects that exist', () => {
    const triggers: readonly TriggerDef[] = [
      ...STARWELL_TRIGGERS,
      ...(STARWELL_STORY_HOOKS as readonly TriggerDef[]),
    ];
    for (const t of triggers) {
      if (t.on !== 'interact' && t.on !== 'enterArea') continue;
      expect(area(t.areaId).meta.regionId, t.id).toBe('starwell');
      if (t.on === 'interact')
        expect(
          area(t.areaId).objects.some((o) => o.id === t.target),
          t.id,
        ).toBe(true);
    }
  });

  it('leaves the story hooks empty and names the venue, the clue site and every town', () => {
    for (const h of STARWELL_STORY_HOOKS) expect(h.script, h.id).toEqual([]);
    const ids = STARWELL_STORY_HOOKS.map((h) => h.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const town of OWN.filter((a) => a.meta.kind === 'town'))
      expect(ids, town.meta.id).toContain(`starwell-arrive-${town.meta.id}`);
    expect(ids).toContain('starwell-arrive-observatory-arena');
    expect(ids).toContain('starwell-hook-clue-site');
  });
});
