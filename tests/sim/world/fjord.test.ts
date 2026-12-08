/**
 * The Fjord Isles (track R4): every area compiles, links are two-way, the full region
 * validators are green with no skipped code (six climates, diversity, climate habitats),
 * everything is reachable from the region gate with the region's own items (rule D3), every
 * hall door and the championship venue included, and a wild encounter happens in every
 * habitat's zone with a fixed seed, at the band's levels.
 */
import { describe, expect, it } from 'vitest';
import { provenanceProblems } from '../../../content/_lib/provenance';
import type { FamilyBrief } from '../../../content/art/plans/types';
import { HUB_TRIGGERS } from '../../../content/hub/world/scripts';
import {
  FJORD_HABITATS,
  FJORD_LEVELS,
  FJORD_STAND_IN_CATALOG,
  FJORD_STAND_IN_PROVENANCE,
} from '../../../content/regions/fjord/habitats/habitats';
import { FJORD_AREAS, FJORD_HALL_BUILDINGS, FJORD_REGION } from '../../../content/regions/fjord/region';
import { FJORD_STORY_HOOKS, FJORD_TRIGGERS } from '../../../content/regions/fjord/world/scripts';
import type { AreaSource } from '../../../src/contracts/area';
import { bandFor, levelAt } from '../../../src/contracts/bands';
import { type AreaId, type FormId, type HabitatId, TYPE_IDS } from '../../../src/contracts/ids';
import { type Capability, CLIMATES, type HabitatDef } from '../../../src/contracts/world';
import { createRng } from '../../../src/engine/rng';
import type { TriggerDef } from '../../../src/engine/script';
import { EncounterTracker, stepRolls } from '../../../src/engine/world/encounters';
import { type CompiledArea, compileArea, inRect } from '../../../src/engine/world/format';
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
  ['../../../content/regions/fjord/world/*.area.ts', '../../../content/hub/world/*.area.ts'],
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
const own = () => [...AREAS.values()].filter((a) => a.meta.regionId === 'fjord');

const FORMS = new Map<FormId, FormFacts>(
  Object.values(briefs).flatMap((m) => m.brief.stages.map((s) => [s.formId, { types: s.types }] as const)),
);

/** The region's flood fill from the gate, picking up each travel item in turn. */
function reachWithItems() {
  const gate = area(FJORD_REGION.hubArea);
  const from = { areaId: gate.meta.id as AreaId, x: gate.spawn.x, y: gate.spawn.y };
  const everywhere = (a: CompiledArea) => a.meta.regionId === 'fjord';
  const capOf = new Map(FJORD_REGION.travelItems.map((t) => [t.itemId as string, t.capability]));
  const items = own().flatMap((a) => a.objects.flatMap((o) => (o.kind === 'item' ? [{ a, o }] : [])));
  const caps = new Set<Capability>();
  const order: Capability[] = [];
  let reached = floodFill(from, AREAS, caps, everywhere);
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
    reached = floodFill(from, AREAS, caps, everywhere);
  }
  return { from, reached, caps, order, everywhere };
}

describe('the Fjord Isles areas', () => {
  it('compiles the hub and every Fjord area, with six climates, a gate village, five towns, eight routes and six halls', () => {
    expect([...AREAS.keys()].sort()).toEqual(['campus', 'horizon-quarter', ...FJORD_AREAS].sort());
    for (const id of FJORD_AREAS) expect(area(id).meta.regionId).toBe('fjord');
    const kinds = (k: string) => own().filter((a) => a.meta.kind === k);
    expect(kinds('route')).toHaveLength(8);
    // Four towns plus Gullwick, the gate village (track ENTRY-fjord).
    expect(kinds('town')).toHaveLength(5);
    expect(area('gullwick').meta.kind).toBe('town');
    expect(kinds('venue')).toHaveLength(1);
    expect(kinds('underground').length).toBeGreaterThanOrEqual(2);
    expect(kinds('underground').length).toBeLessThanOrEqual(4);
    expect(kinds('hall')).toHaveLength(6);
    for (const c of CLIMATES) expect(FJORD_REGION.climateMap[c].length, c).toBeGreaterThan(0);
  });

  it('makes the signature climate the one with the most walkable tiles', () => {
    const walkable = new Map<string, number>();
    for (const a of own()) {
      if (!a.meta.climate) continue;
      let n = 0;
      for (let i = 0; i < a.flags.length; i++) if (((a.flags[i] ?? 0) & 1) === 0) n++;
      walkable.set(a.meta.climate, (walkable.get(a.meta.climate) ?? 0) + n);
    }
    const top = [...walkable].sort((x, y) => y[1] - x[1])[0]?.[0];
    expect(top).toBe(FJORD_REGION.signature);
  });

  it('links every warp, seam and gate both ways', () => {
    expect(checkLinks('fjord', own(), AREAS)).toEqual([]);
    expect(
      checkLinks('hub' as never, [allAreas().get('campus' as AreaId) as CompiledArea], allAreas()),
    ).toEqual([]);
    expect(own().flatMap((a) => a.warps.filter((w) => w.oneWay))).toEqual([]);
  });

  it('passes every region validator, with no code skipped', () => {
    const issues = validateRegion({
      region: FJORD_REGION,
      areas: AREAS,
      habitats: FJORD_HABITATS,
      catalog: FJORD_STAND_IN_CATALOG,
      forms: FORMS,
    });
    expect(issues).toEqual([]);
  });

  it('reaches every area, pickup and habitat with the region’s own items (rule D3)', () => {
    const r = checkReachability(FJORD_REGION, AREAS);
    expect(r.issues).toEqual([]);
    expect(new Set(r.acquired)).toEqual(
      new Set<Capability>(['water', 'climb', 'light', 'dive', 'dig', 'sand']),
    );
    // Climbing comes before the lantern: Beaconholm, where the lantern lies, is up the cliffs.
    expect(r.acquired.indexOf('climb')).toBeLessThan(r.acquired.indexOf('light'));
  });

  it('reaches every area, hall door and the venue from the region gate, items picked up on the way', () => {
    const { reached, caps, order } = reachWithItems();
    expect([...caps].sort()).toEqual(['climb', 'dig', 'dive', 'light', 'sand', 'water']);
    expect(order.indexOf('climb')).toBeLessThan(order.indexOf('light'));
    for (const id of FJORD_AREAS) expect(reached.has(id as AreaId), id).toBe(true);
    expect(reached.has(FJORD_REGION.venueArea)).toBe(true);
    for (const h of FJORD_HALL_BUILDINGS) {
      const town = area(h.town);
      const door = town.warps.find((w) => w.to.areaId === h.hall);
      expect(door, `${h.hall} has a door in ${h.town}`).toBeDefined();
      if (door)
        expect(reached.get(town.meta.id as AreaId)?.has(door.y * town.width + door.x), h.hall).toBe(true);
      // And the hall interior itself: the player walks in and reaches the master's dais.
      const hall = area(h.hall);
      expect(reached.get(hall.meta.id as AreaId)?.size ?? 0, h.hall).toBeGreaterThan(20);
      expect(hall.meta.kind).toBe('hall');
      expect(hall.warps.some((w) => w.to.areaId === h.town)).toBe(true);
    }
    // The venue's arena floor is walkable from the street.
    const venue = area(FJORD_REGION.venueArea);
    expect(venue.meta.kind).toBe('venue');
    const arenaFloor = reached.get(venue.meta.id as AreaId)?.has(5 * venue.width + 22);
    expect(arenaFloor).toBe(true);
  });

  it('gates the region by its own items: nothing past the strand and moor needs another region', () => {
    const { from, everywhere } = reachWithItems();
    const dry = floodFill(from, AREAS, new Set(), everywhere);
    for (const id of ['gullwick', 'harrowhaven', 'harrow-strand', 'heather-moor', 'pinecrest'])
      expect(dry.has(id as AreaId), id).toBe(true);
    // Water, climbing, light and diving each close something.
    for (const id of ['kelp-sound', 'cliff-walk', 'beaconholm', 'glacier-field', 'northsound', 'sea-caves'])
      expect(dry.has(id as AreaId), id).toBe(false);
    const withSkiff = floodFill(from, AREAS, new Set<Capability>(['water']), everywhere);
    expect(withSkiff.has('kelp-sound' as AreaId)).toBe(true);
    expect(withSkiff.has('cliff-walk' as AreaId)).toBe(false);
    const withClimb = floodFill(from, AREAS, new Set<Capability>(['water', 'climb']), everywhere);
    expect(withClimb.has('beaconholm' as AreaId)).toBe(true);
    expect(withClimb.has('glacier-field' as AreaId)).toBe(true);
    // The dark galleries need the Glow Lantern: the sea-cave antechamber is open, the gallery is not.
    const caves = area('sea-caves');
    const gallery = FJORD_HABITATS.find((h) => h.id === 'sea-cave-galleries');
    const zone = caves.habitats.find((z) => z.habitatId === gallery?.id);
    const noLight = floodFill(from, AREAS, new Set<Capability>(['water', 'climb']), everywhere).get(
      'sea-caves' as AreaId,
    );
    expect(
      [...(noLight ?? [])].some(
        (i) => zone && inRect(zone.rect, i % caves.width, Math.floor(i / caves.width)),
      ),
    ).toBe(false);
  });

  it('has one travel item for each capability the tiles need, and hands out each inside the region', () => {
    const handed = new Set(
      own().flatMap((a) => a.objects.flatMap((o) => (o.kind === 'item' ? [o.itemId] : []))),
    );
    for (const t of FJORD_REGION.travelItems) expect(handed.has(t.itemId), t.itemId).toBe(true);
    expect(new Set(FJORD_REGION.travelItems.map((t) => t.capability)).size).toBe(
      FJORD_REGION.travelItems.length,
    );
  });
});

describe('Fjord Isles habitats', () => {
  it('uses only pilot forms, with a provenance note for the stand-ins', () => {
    for (const h of FJORD_HABITATS) for (const s of h.slots) expect(FORMS.has(s.formId), s.formId).toBe(true);
    expect(provenanceProblems(FJORD_STAND_IN_PROVENANCE)).toEqual([]);
  });

  it('has a water habitat on the coast, nocturnal slots, and at least 10% underground slots', () => {
    expect(FJORD_HABITATS.some((h) => h.climate === 'coast' && h.method === 'water')).toBe(true);
    expect(FJORD_HABITATS.some((h) => h.slots.some((s) => s.periods?.includes('night')))).toBe(true);
    const slots = FJORD_HABITATS.flatMap((h) => h.slots.map(() => h.underground));
    expect(slots.filter(Boolean).length / slots.length).toBeGreaterThanOrEqual(0.1);
    for (const c of CLIMATES)
      expect(
        FJORD_HABITATS.some((h) => h.climate === c),
        c,
      ).toBe(true);
    const methods = new Set(FJORD_HABITATS.map((h) => h.method));
    for (const m of ['walk', 'water', 'dive', 'dig']) expect(methods.has(m as never), m).toBe(true);
  });

  it('places every habitat, and the underground ones only underground', () => {
    const placed = new Set([...AREAS.values()].flatMap((a) => a.habitats.map((z) => z.habitatId)));
    for (const h of FJORD_HABITATS) expect(placed.has(h.id), h.id).toBe(true);
    for (const a of own())
      for (const z of a.habitats) {
        const h = FJORD_HABITATS.find((x) => x.id === z.habitatId);
        expect(h?.underground, `${a.meta.id}: ${z.habitatId}`).toBe(a.meta.kind === 'underground');
        expect(h?.climate, `${a.meta.id}: ${z.habitatId}`).toBe(a.meta.climate);
      }
  });

  it('wilds 19 types in the region, 8 or more of them before any traversal item', () => {
    const types = new Set(
      FJORD_HABITATS.flatMap((h) => h.slots.flatMap((s) => FORMS.get(s.formId)?.types ?? [])),
    );
    expect(types.size).toBe(TYPE_IDS.length);
    const early = earlyHabitatsOf({ region: FJORD_REGION, areas: AREAS });
    const earlyTypes = new Set(
      FJORD_HABITATS.filter((h) => early.has(h.id)).flatMap((h) =>
        h.slots.flatMap((s) => FORMS.get(s.formId)?.types ?? []),
      ),
    );
    expect(earlyTypes.size).toBeGreaterThanOrEqual(8);
  });

  it('places the first route at [40, 120] (levels 3–6) and lets the bands rise across the region', () => {
    const band = bandFor(0);
    expect([levelAt(band, FJORD_LEVELS.strand[0]), levelAt(band, FJORD_LEVELS.strand[1])]).toEqual([3, 6]);
    const walk = [
      FJORD_LEVELS.strand,
      FJORD_LEVELS.moor,
      FJORD_LEVELS.pine,
      FJORD_LEVELS.kelp,
      FJORD_LEVELS.cliffs,
      FJORD_LEVELS.seaCaves,
      FJORD_LEVELS.mine,
      FJORD_LEVELS.glacier,
      FJORD_LEVELS.vents,
      FJORD_LEVELS.basalt,
    ];
    for (let i = 1; i < walk.length; i++) {
      expect(walk[i]?.[0] ?? 0).toBeGreaterThan(walk[i - 1]?.[0] ?? 0);
      expect(walk[i]?.[1] ?? 0).toBeGreaterThan(walk[i - 1]?.[1] ?? 0);
    }
    for (const h of FJORD_HABITATS) for (const s of h.slots) expect(s.relLevel[1]).toBeLessThanOrEqual(1000);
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
    const habitats = new Map<HabitatId, HabitatDef>(FJORD_HABITATS.map((x) => [x.id, x]));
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

  for (const h of FJORD_HABITATS)
    it(`starts a wild encounter in ${h.id} with a fixed seed, at the band's levels`, () => {
      const r = firstEncounterIn(h, 7);
      expect(r).not.toBeNull();
      const enc = r?.encounter;
      expect(enc?.habitatId).toBe(h.id);
      expect(enc?.regionId).toBe('fjord');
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

describe('Fjord Isles scripts and story hooks', () => {
  it('fit the script engine’s trigger shape and name objects that exist', () => {
    const triggers: readonly TriggerDef[] = [...HUB_TRIGGERS, ...FJORD_TRIGGERS];
    for (const t of triggers) {
      if (t.on !== 'interact') continue;
      expect(
        area(t.areaId).objects.some((o) => o.id === t.target),
        t.id,
      ).toBe(true);
    }
  });

  it('names an empty hook for every town arrival, the faction sites, the clue site and the venue', () => {
    const ids = FJORD_STORY_HOOKS.map((h) => h.id);
    expect(new Set(ids).size).toBe(ids.length);
    const kinds = new Set(FJORD_STORY_HOOKS.map((h) => h.kind));
    expect(kinds).toEqual(new Set(['arrival', 'faction', 'clue', 'venue']));
    for (const town of ['harrowhaven', 'pinecrest', 'beaconholm', 'steamholt', 'northsound'])
      expect(
        FJORD_STORY_HOOKS.some((h) => h.kind === 'arrival' && h.areaId === town),
        town,
      ).toBe(true);
    for (const h of FJORD_STORY_HOOKS) {
      expect(AREAS.has(h.areaId as AreaId), h.id).toBe(true);
      if (h.objectId)
        expect(
          area(h.areaId).objects.some((o) => o.id === h.objectId),
          h.id,
        ).toBe(true);
    }
    const venue = FJORD_STORY_HOOKS.find((h) => h.kind === 'venue');
    expect(venue?.areaId).toBe(FJORD_REGION.venueArea);
  });
});
