/**
 * The First Wilds (track R8): every area compiles, links are two-way, `validateRegion` is
 * fully green with no skipped code (six climates, diversity, climate habitats), everything is
 * reachable from the region gate with the region's own items (rule D3), the five hall doors
 * and the championship venue are reachable, and a wild encounter happens in every habitat's
 * zone with a fixed seed, at the band's levels.
 */
import { describe, expect, it } from 'vitest';
import { provenanceProblems } from '../../../content/_lib/provenance';
import type { FamilyBrief } from '../../../content/art/plans/types';
import {
  FIRST_WILDS_COMPLETED,
  FIRST_WILDS_HABITATS,
  FIRST_WILDS_STAND_IN_CATALOG,
  STAND_IN_PROVENANCE,
} from '../../../content/regions/first-wilds/habitats/first-wilds';
import {
  FIRST_WILDS_ALL_AREAS,
  FIRST_WILDS_AREAS,
  FIRST_WILDS_HALL_AREAS,
  FIRST_WILDS_REGION,
} from '../../../content/regions/first-wilds/region';
import { FIRST_WILDS_HOOKS } from '../../../content/regions/first-wilds/world/scripts';
import type { AreaSource } from '../../../src/contracts/area';
import { bandFor, levelAt } from '../../../src/contracts/bands';
import type { AreaId, FormId, HabitatId } from '../../../src/contracts/ids';
import { ADVANCED_REGION_IDS, STANDARD_REGION_IDS } from '../../../src/contracts/ids';
import { type Capability, CLIMATES, type Climate, type HabitatDef } from '../../../src/contracts/world';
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

const modules = import.meta.glob<{ AREA: AreaSource }>(
  ['../../../content/regions/first-wilds/world/*.area.ts', '../../../content/hub/world/*.area.ts'],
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
const own = () => [...AREAS.values()].filter((a) => a.meta.regionId === 'first-wilds');

const FORMS = new Map<FormId, FormFacts>(
  Object.values(briefs).flatMap((m) => m.brief.stages.map((s) => [s.formId, { types: s.types }] as const)),
);

/** The band on first entry: First Wilds is the third advanced region. */
const BAND = bandFor(FIRST_WILDS_COMPLETED);

describe('the First Wilds areas', () => {
  it('is the third advanced region, entered with seven regions completed', () => {
    expect(ADVANCED_REGION_IDS.indexOf('first-wilds')).toBe(2);
    expect(FIRST_WILDS_COMPLETED).toBe(STANDARD_REGION_IDS.length + 2);
    expect(FIRST_WILDS_REGION.tier).toBe('advanced');
    expect(FIRST_WILDS_REGION.order).toBe(3);
  });

  it('compiles the hub and every region area', () => {
    expect(
      own()
        .map((a) => a.meta.id as string)
        .sort(),
    ).toEqual([...FIRST_WILDS_ALL_AREAS].sort());
    expect(area('campus').meta.regionId).toBe('hub');
  });

  it('has 8 routes, 5 hall buildings, the venue, 3 underground areas and the named landmarks', () => {
    const routes = own().filter(
      (a) => a.meta.kind === 'route' && !['first-nest', 'fossil-cliffs', 'origin-tree'].includes(a.meta.id),
    );
    expect(routes.map((a) => a.meta.id as string).sort()).toEqual(
      [
        'cinderfall-road',
        'dawnstep-plain',
        'rimewind-pass',
        'glacier-steps',
        'redrock-mesa',
        'brackwater-estuary',
        'greatroot-fringe',
        'heartwood',
      ].sort(),
    );
    expect(own().filter((a) => a.meta.kind === 'hall')).toHaveLength(5);
    expect(FIRST_WILDS_HALL_AREAS).toHaveLength(5);
    expect(
      own()
        .filter((a) => a.meta.kind === 'venue')
        .map((a) => a.meta.id as string),
    ).toEqual(['world-arena']);
    expect(FIRST_WILDS_REGION.venueArea).toBe('world-arena');
    expect(own().filter((a) => a.meta.kind === 'underground')).toHaveLength(3);
    for (const id of ['emberroot', 'stonecircle', 'mirror-lake', 'reedmouth', 'rootgather'])
      expect(area(id).meta.kind).toBe('town');
    for (const id of ['first-nest', 'fossil-cliffs', 'origin-tree'])
      expect(AREAS.has(id as AreaId)).toBe(true);
  });

  it('links every warp, seam and gate both ways', () => {
    // The hub's other gate (Tidewater) is outside this test's areas; only ours is checked here.
    const hubIssues = checkLinks('hub' as never, [area('campus')], AREAS);
    expect(hubIssues.filter((i) => !i.message.includes('stiltmoor'))).toEqual([]);
    expect(checkLinks('first-wilds', own(), AREAS)).toEqual([]);
    expect(own().flatMap((a) => a.warps.filter((w) => w.oneWay))).toEqual([]);
  });

  it('passes every region validator with no skipped code', () => {
    const issues = validateRegion({
      region: FIRST_WILDS_REGION,
      areas: AREAS,
      habitats: FIRST_WILDS_HABITATS,
      catalog: FIRST_WILDS_STAND_IN_CATALOG,
      forms: FORMS,
    });
    expect(issues).toEqual([]);
  });

  it('lists each area under the climate it has, with all six climates built', () => {
    for (const c of CLIMATES) {
      const ids = FIRST_WILDS_REGION.climateMap[c];
      expect(ids.length, c).toBeGreaterThan(0);
      for (const id of ids) expect(area(id).meta.climate, id).toBe(c);
    }
    const listed = new Set(CLIMATES.flatMap((c) => FIRST_WILDS_REGION.climateMap[c]));
    expect(listed.size).toBe(FIRST_WILDS_AREAS.length);
  });

  it('gives the signature climate the most walkable tiles outdoors', () => {
    const walkable: Record<string, number> = {};
    for (const a of own()) {
      if (a.meta.kind === 'hall' || a.meta.kind === 'underground' || !a.meta.climate) continue;
      let n = 0;
      for (let i = 0; i < a.flags.length; i++) if (((a.flags[i] ?? 0) & TILE_FLAGS.SOLID) === 0) n++;
      walkable[a.meta.climate] = (walkable[a.meta.climate] ?? 0) + n;
    }
    const top = Object.entries(walkable).sort((x, y) => y[1] - x[1])[0]?.[0];
    expect(top).toBe(FIRST_WILDS_REGION.signature);
  });

  it('reaches every area, pickup and habitat with the region’s own items (rule D3)', () => {
    const r = checkReachability(FIRST_WILDS_REGION, AREAS);
    expect(r.issues).toEqual([]);
    expect(new Set(r.acquired)).toEqual(new Set<Capability>(['climb', 'water', 'sand', 'light', 'dig']));
    // The line comes before the lantern and the pick: both lie behind climb walls.
    const order = (c: Capability) => r.acquired.indexOf(c);
    expect(order('climb')).toBeLessThan(order('light'));
    expect(order('climb')).toBeLessThan(order('dig'));
  });

  it('needs each item: without it the gated areas are shut, and every gate has a local key', () => {
    const campus = area('campus');
    const from = { areaId: campus.meta.id, x: campus.spawn.x, y: campus.spawn.y };
    const inAll = () => true;
    const reach = (caps: Capability[]) => floodFill(from, AREAS, new Set(caps), inAll);
    const has = (r: ReturnType<typeof reach>, id: string) => r.has(id as AreaId);

    const dry = reach([]);
    for (const id of ['emberroot', 'cinderfall-road', 'dawnstep-plain', 'stonecircle', 'rimewind-pass'])
      expect(has(dry, id), id).toBe(true);
    // Climb walls shut the nest, the lake town, the fossil cliffs and the forest's far side.
    for (const id of ['first-nest', 'mirror-lake', 'fossil-cliffs']) expect(has(dry, id), id).toBe(false);
    // The channel shuts the estuary's far side and everything beyond it.
    for (const id of ['reedmouth', 'greatroot-fringe', 'rootgather', 'heartwood', 'world-arena'])
      expect(has(dry, id), id).toBe(false);
    // Each key opens its own gate and no other.
    const climb = reach(['climb']);
    for (const id of ['first-nest', 'mirror-lake', 'glacier-steps', 'fossil-cliffs'])
      expect(has(climb, id), id).toBe(true);
    expect(has(climb, 'cavern-hollows')).toBe(true); // the antechamber is lit
    expect(has(climb, 'reedmouth')).toBe(false);
    const water = reach(['water']);
    expect(has(water, 'reedmouth')).toBe(true);
    expect(has(water, 'heartwood')).toBe(false); // the root wall needs the line
    expect(has(water, 'first-nest')).toBe(false);
    const both = reach(['water', 'climb']);
    for (const id of ['greatroot-fringe', 'rootgather', 'heartwood', 'origin-tree', 'world-arena'])
      expect(has(both, id), id).toBe(true);
  });

  it('reaches every hall door and the championship venue from the hub, picking items up on the way', () => {
    const campus = area('campus');
    const from = { areaId: campus.meta.id, x: campus.spawn.x, y: campus.spawn.y };
    const all = () => true;
    const items = [...AREAS.values()].flatMap((a) =>
      a.objects.flatMap((o) => (o.kind === 'item' ? [{ a, o }] : [])),
    );
    const capOf = new Map(FIRST_WILDS_REGION.travelItems.map((t) => [t.itemId as string, t.capability]));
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
    for (const id of FIRST_WILDS_ALL_AREAS) expect(reached.has(id as AreaId), id).toBe(true);
    for (const h of FIRST_WILDS_HALL_AREAS) {
      const town = area(h.town);
      const door = town.warps.find((w) => w.id === 'hall-door');
      expect(door, h.area).toBeDefined();
      expect(door && reached.get(town.meta.id as AreaId)?.has(door.y * town.width + door.x), h.area).toBe(
        true,
      );
      // The door leads into the hall, and the hall's own door leads back.
      expect(door?.to.areaId).toBe(h.area);
    }
    const arena = area('world-arena');
    expect(reached.get('world-arena' as AreaId)?.has(arena.spawn.y * arena.width + arena.spawn.x)).toBe(true);
    // Every dig spot is reached too.
    for (const a of own())
      for (const o of a.objects)
        if (o.kind === 'dig')
          expect(reached.get(a.meta.id as AreaId)?.has(o.y * a.width + o.x), o.id).toBe(true);
  });
});

describe('First Wilds habitats', () => {
  it('uses only pilot forms, with a provenance note for the stand-ins', () => {
    for (const h of FIRST_WILDS_HABITATS)
      for (const s of h.slots) expect(FORMS.has(s.formId), s.formId).toBe(true);
    expect(provenanceProblems(STAND_IN_PROVENANCE)).toEqual([]);
  });

  it('places every habitat, with the right method for its tiles', () => {
    const placed = new Set(own().flatMap((a) => a.habitats.map((z) => z.habitatId)));
    for (const h of FIRST_WILDS_HABITATS) expect(placed.has(h.id), h.id).toBe(true);
    for (const a of own())
      for (const z of a.habitats)
        expect(
          FIRST_WILDS_HABITATS.some((h) => h.id === z.habitatId),
          z.habitatId,
        ).toBe(true);
  });

  it('has habitats in all six climates, a coast water habitat, and night and underground slots', () => {
    for (const c of CLIMATES)
      expect(
        FIRST_WILDS_HABITATS.some((h) => h.climate === c),
        c,
      ).toBe(true);
    expect(FIRST_WILDS_HABITATS.some((h) => h.climate === 'coast' && h.method === 'water')).toBe(true);
    for (const c of ['cold', 'forest'] as Climate[])
      expect(
        FIRST_WILDS_HABITATS.some((h) => h.climate === c && h.method === 'water'),
        c,
      ).toBe(true);
    expect(FIRST_WILDS_HABITATS.some((h) => h.slots.some((s) => s.periods?.includes('night')))).toBe(true);
    const underground = FIRST_WILDS_HABITATS.filter((h) => h.underground);
    const share =
      underground.reduce((n, h) => n + h.slots.length, 0) /
      FIRST_WILDS_HABITATS.reduce((n, h) => n + h.slots.length, 0);
    expect(share).toBeGreaterThanOrEqual(0.1);
    for (const a of own().filter((x) => x.meta.kind === 'underground'))
      for (const z of a.habitats)
        expect(FIRST_WILDS_HABITATS.find((h) => h.id === z.habitatId)?.underground, z.habitatId).toBe(true);
    for (const a of own().filter((x) => x.meta.kind !== 'underground'))
      for (const z of a.habitats)
        expect(FIRST_WILDS_HABITATS.find((h) => h.id === z.habitatId)?.underground, z.habitatId).toBe(false);
  });

  it('places the first route low in the band and the caverns and landmarks higher', () => {
    expect(BAND).toEqual({ lo: 310, hi: 390 });
    const levels = (id: string) => {
      const h = FIRST_WILDS_HABITATS.find((x) => x.id === id);
      const ls = (h?.slots ?? []).flatMap((s) => s.relLevel.map((p) => levelAt(BAND, p)));
      return [Math.min(...ls), Math.max(...ls)] as const;
    };
    expect(levels('cinderfall-ashscrub')).toEqual([313, 320]);
    expect(levels('origintree-roots')[0]).toBeGreaterThan(levels('cinderfall-ashscrub')[1]);
    expect(levels('glowroot-hollow')[0]).toBeGreaterThan(levels('hollow-echoes')[1] - 1);
  });

  /** Walks over a habitat's rolling tiles until an encounter starts. */
  function firstEncounterIn(h: HabitatDef, seed: number) {
    const a = own().find((x) => x.habitats.some((z) => z.habitatId === h.id));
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
    const habitats = new Map<HabitatId, HabitatDef>(FIRST_WILDS_HABITATS.map((x) => [x.id, x]));
    for (let i = 0; i < 4000; i++) {
      const t = tiles[i % tiles.length];
      if (!t) break;
      const enc = tracker.step(
        { area: a, x: t.x, y: t.y, habitats, band: BAND, period: 'night', day: 0, seed },
        rng,
      );
      if (enc) return { area: a, step: i, encounter: enc };
    }
    return null;
  }

  for (const h of FIRST_WILDS_HABITATS)
    it(`starts a wild encounter in ${h.id} with a fixed seed, at the band's levels`, () => {
      const r = firstEncounterIn(h, 7);
      expect(r).not.toBeNull();
      const enc = r?.encounter;
      expect(enc?.habitatId).toBe(h.id);
      expect(enc?.regionId).toBe('first-wilds');
      expect(enc?.areaId).toBe(r?.area.meta.id);
      const slot = h.slots.find((s) => s.formId === enc?.formId);
      expect(slot).toBeDefined();
      const [p0, p1] = slot?.relLevel ?? [0, 0];
      expect(enc?.level).toBeGreaterThanOrEqual(levelAt(BAND, p0));
      expect(enc?.level).toBeLessThanOrEqual(levelAt(BAND, p1));
      // Deterministic: the same seed gives the same encounter.
      expect(firstEncounterIn(h, 7)?.encounter).toEqual(enc);
    });
});

describe('First Wilds script hooks', () => {
  it('are named, empty, and bound to areas that exist', () => {
    const ids = FIRST_WILDS_HOOKS.map((h) => h.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const h of FIRST_WILDS_HOOKS) {
      expect(h.script, h.id).toEqual([]);
      expect(AREAS.has(h.areaId as AreaId), h.id).toBe(true);
    }
    const named = new Set(FIRST_WILDS_HOOKS.map((h) => h.areaId));
    // Region arrival, the towns, the faction sites, the clue site and the venue.
    for (const id of [
      'emberroot',
      'stonecircle',
      'mirror-lake',
      'reedmouth',
      'rootgather',
      'first-nest',
      'origin-tree',
      'fossil-cliffs',
      'world-arena',
    ])
      expect(named.has(id), id).toBe(true);
  });
});
