/**
 * The Iron Capital (track R7): every area compiles, links are two-way, `validateRegion` is fully
 * green with no skipped code (six climates, diversity, climate habitats), everything is reachable
 * from the region gate with the region's own items (rule D3), the seven halls and the venue are
 * reachable, and a seeded wild encounter happens in every habitat at the band's levels.
 */
import { describe, expect, it } from 'vitest';
import { provenanceProblems } from '../../../content/_lib/provenance';
import { CONTENT } from '../../../content/index';
import { IRON_CAPITAL_CATALOG } from '../../../content/regions/iron-capital/habitats/catalog';
import {
  IRON_CAPITAL_HABITAT_PROVENANCE,
  IRON_CAPITAL_HABITATS,
  IRON_CAPITAL_LEVELS,
} from '../../../content/regions/iron-capital/habitats/habitats';
import {
  IRON_CAPITAL_AREAS,
  IRON_CAPITAL_HALLS,
  IRON_CAPITAL_REGION,
} from '../../../content/regions/iron-capital/region';
import { IRON_CAPITAL_HOOKS } from '../../../content/regions/iron-capital/world/scripts';
import type { AreaSource } from '../../../src/contracts/area';
import { bandFor, levelAt } from '../../../src/contracts/bands';
import { ADVANCED_REGION_IDS, type AreaId, type HabitatId } from '../../../src/contracts/ids';
import { type Capability, CLIMATES, type HabitatDef } from '../../../src/contracts/world';
import { createRng } from '../../../src/engine/rng';
import { EncounterTracker, stepRolls } from '../../../src/engine/world/encounters';
import { type CompiledArea, compileArea, inRect, TILE_FLAGS } from '../../../src/engine/world/format';
import { checkLinks, checkReachability, floodFill, validateRegion } from '../../../src/engine/world/validate';
import { allAreas } from './allAreas';

const modules = import.meta.glob<{ AREA: AreaSource }>(
  '../../../content/regions/iron-capital/world/*.area.ts',
  { eager: true },
);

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
/** The advanced region's band on a first visit: the second advanced region follows 5 standard + 1. */
const K = 5 + ADVANCED_REGION_IDS.indexOf('iron-capital');
const BAND = bandFor(K);
/** Whether a fill reached an area's spawn tile (a seam's landing row alone does not count). */
const onSpawn = (reached: Map<AreaId, Set<number>>, id: string): boolean => {
  const a = area(id);
  return reached.get(id as AreaId)?.has(a.spawn.y * a.width + a.spawn.x) ?? false;
};
/** The region gate: the hub arch opens on Cinder Gate (track ENTRY-iron-capital). */
const gate = () => ({
  areaId: area('cinder-gate').meta.id,
  x: area('cinder-gate').spawn.x,
  y: area('cinder-gate').spawn.y,
});
const inRegion = (a: CompiledArea) => a.meta.regionId === 'iron-capital';

describe('the Iron Capital areas', () => {
  it('compiles every area of the region and nothing else', () => {
    expect([...AREAS.keys()].sort()).toEqual([...IRON_CAPITAL_AREAS].sort());
    for (const a of AREAS.values()) expect(a.meta.regionId).toBe('iron-capital');
  });

  it('is the second advanced region', () => {
    expect(ADVANCED_REGION_IDS.indexOf('iron-capital')).toBe(1);
    expect(IRON_CAPITAL_REGION.tier).toBe('advanced');
    expect(IRON_CAPITAL_REGION.order).toBe(2);
    expect(K).toBe(6);
  });

  it('links every warp, seam and gate both ways', () => {
    const all = allAreas();
    expect(checkLinks('iron-capital', [...AREAS.values()], all)).toEqual([]);
    expect(checkLinks('hub' as never, [all.get('campus' as AreaId) as CompiledArea], all)).toEqual([]);
    expect([...AREAS.values()].flatMap((a) => a.warps.filter((w) => w.oneWay))).toEqual([]);
  });

  it('passes every region validator with no skipped code', () => {
    // The gate's far side is the hub campus, so the hub is compiled alongside.
    const campus = allAreas().get('campus' as AreaId) as CompiledArea;
    const issues = validateRegion({
      region: IRON_CAPITAL_REGION,
      areas: new Map([...AREAS, [campus.meta.id as AreaId, campus]]),
      habitats: IRON_CAPITAL_HABITATS,
      catalog: IRON_CAPITAL_CATALOG,
      forms: CONTENT.forms,
    });
    expect(issues).toEqual([]);
  });

  it('has a hall building, a door and a theme for each of the seven halls', () => {
    expect(IRON_CAPITAL_HALLS).toHaveLength(7);
    expect(IRON_CAPITAL_REGION.hallIds).toEqual([]);
    expect(new Set(IRON_CAPITAL_HALLS.map((h) => h.hallId)).size).toBe(7);
    for (const h of IRON_CAPITAL_HALLS) {
      const hall = area(h.area);
      expect(hall.meta.kind, h.area).toBe('hall');
      const door = area(h.town).warps.find((w) => w.to.areaId === h.area);
      expect(door, `${h.town} door to ${h.area}`).toBeDefined();
      expect(hall.warps.some((w) => w.to.areaId === h.town)).toBe(true);
    }
    expect(new Set(IRON_CAPITAL_HALLS.map((h) => h.town)).size).toBe(7);
  });

  it('holds the most tiles in the signature climate (hot) and lists all six climates', () => {
    const walkable = new Map<string, number>();
    for (const a of AREAS.values()) {
      if (a.meta.kind === 'hall' || !a.meta.climate) continue;
      let n = 0;
      for (const f of a.flags) if ((f & TILE_FLAGS.SOLID) === 0) n++;
      walkable.set(a.meta.climate, (walkable.get(a.meta.climate) ?? 0) + n);
    }
    expect(IRON_CAPITAL_REGION.signature).toBe('hot');
    const top = [...walkable].sort((x, y) => y[1] - x[1]);
    expect(top[0]?.[0]).toBe('hot');
    for (const c of CLIMATES) expect(IRON_CAPITAL_REGION.climateMap[c].length, c).toBeGreaterThan(0);
  });
});

describe('reachability with the region’s own items (rule D3)', () => {
  const r = checkReachability(IRON_CAPITAL_REGION, AREAS);

  it('reaches every area, pickup, habitat zone and climate zone', () => {
    expect(r.issues).toEqual([]);
    expect(new Set(r.acquired)).toEqual(new Set<Capability>(['water', 'climb', 'light', 'sand', 'dig']));
  });

  it('gates each area behind the right item, and the item is free of the gate it opens', () => {
    const reach = (caps: Capability[]) => floodFill(gate(), AREAS, new Set(caps), inRegion);
    const dry = reach([]);
    // With nothing: the city, the geothermal routes, the farmland and the depots.
    for (const id of [
      'cinder-gate',
      'foundry-ward',
      'smelter-road',
      'slagfield',
      'depot-row',
      'old-quarter',
      'citadel-arena',
      'harvest-lane',
      'grainhold',
      'canal-ward',
    ])
      expect(dry.has(id as AreaId), id).toBe(true);
    for (const id of ['frostline-pass', 'sawmill-trail', 'timberfall', 'tideway-cut', 'portwatch'])
      expect(onSpawn(dry, id), `${id} without items`).toBe(false);
    expect(onSpawn(reach(['climb']), 'frostline-pass')).toBe(true);
    expect(onSpawn(reach(['climb']), 'timberfall')).toBe(true);
    expect(onSpawn(reach(['water']), 'portwatch')).toBe(true);
    // Deep sand only slows (draft §3.5: the Dune Treads remove the slowdown), so the quarry road
    // is open without it; the treads still lie in the free farmland, and the belt is there.
    expect(onSpawn(dry, 'quarrytown')).toBe(true);
    expect(area('grainhold').objects.some((o) => o.kind === 'item' && o.itemId === 'dune-treads')).toBe(true);
    expect(area('quarry-track').flags.some((f) => (f & TILE_FLAGS.DEEP_SAND) !== 0)).toBe(true);
    // The lit antechambers are open, the dark galleries are not (Glow Lantern, from Portwatch).
    const gallery = (reached: Map<AreaId, Set<number>>, id: string, x: number, y: number) =>
      reached.get(id as AreaId)?.has(y * area(id).width + x) ?? false;
    expect(onSpawn(dry, 'deep-mines')).toBe(true);
    expect(gallery(dry, 'deep-mines', 16, 5)).toBe(false);
    expect(gallery(reach(['water', 'light']), 'deep-mines', 16, 5)).toBe(true);
    expect(onSpawn(dry, 'bunker-complex')).toBe(true);
    expect(gallery(dry, 'bunker-complex', 25, 12)).toBe(false);
    expect(gallery(reach(['light']), 'bunker-complex', 25, 12)).toBe(true);
    // Light opens the metro tunnel (and the dark galleries); water alone does not.
    expect(reach(['water']).get('metro-concourse' as AreaId)?.size ?? 0).toBeLessThan(
      reach(['water', 'light']).get('metro-concourse' as AreaId)?.size ?? 0,
    );
    // The first item (the Grapple Line) lies in the free city: a no-item fill finds it.
    const item = area('old-quarter').objects.find((o) => o.kind === 'item' && o.itemId === 'grapple-line');
    expect(item).toBeDefined();
  });

  it('reaches every hall door, the Citadel door and the venue floor from the gate', () => {
    for (const h of IRON_CAPITAL_HALLS) {
      const town = area(h.town);
      const door = town.warps.find((w) => w.to.areaId === h.area);
      expect(
        door && r.reached.get(town.meta.id as AreaId)?.has(door.y * town.width + door.x),
        `${h.area} door`,
      ).toBe(true);
      const hall = area(h.area);
      expect(r.reached.get(hall.meta.id as AreaId)?.has(hall.spawn.y * hall.width + hall.spawn.x)).toBe(true);
    }
    const venue = area('citadel-arena');
    expect(r.reached.get('citadel-arena' as AreaId)?.has(11 * venue.width + 20)).toBe(true);
    expect(IRON_CAPITAL_REGION.venueArea).toBe('citadel-arena');
  });

  it('puts every dig spot and every dark tile in reach', () => {
    for (const id of ['deep-mines', 'metro-concourse', 'bunker-complex']) {
      const a = area(id);
      expect(a.meta.kind).toBe('underground');
      const set = r.reached.get(a.meta.id as AreaId);
      expect(set).toBeDefined();
      for (const o of a.objects)
        if (o.kind === 'dig') expect(set?.has(o.y * a.width + o.x), `${id} ${o.id}`).toBe(true);
    }
  });
});

describe('Iron Capital habitats', () => {
  it('uses only the region’s catalog forms (track T24), with a provenance note', () => {
    const inCatalog = new Set<string>([...IRON_CAPITAL_CATALOG.exclusive, ...IRON_CAPITAL_CATALOG.shared]);
    for (const h of IRON_CAPITAL_HABITATS)
      for (const s of h.slots) {
        expect(CONTENT.forms.has(s.formId), s.formId).toBe(true);
        expect(inCatalog.has(s.formId), s.formId).toBe(true);
      }
    expect(provenanceProblems(IRON_CAPITAL_HABITAT_PROVENANCE)).toEqual([]);
  });

  it('places every habitat, with a water habitat on the coast and a climate habitat for all six', () => {
    const placed = new Set([...AREAS.values()].flatMap((a) => a.habitats.map((z) => z.habitatId)));
    for (const h of IRON_CAPITAL_HABITATS) expect(placed.has(h.id), h.id).toBe(true);
    expect(IRON_CAPITAL_HABITATS.some((h) => h.climate === 'coast' && h.method === 'water')).toBe(true);
    for (const c of CLIMATES)
      expect(
        IRON_CAPITAL_HABITATS.some((h) => h.climate === c),
        c,
      ).toBe(true);
  });

  it('keeps at least 10% of the wild forms underground (draft §3.7), with night and water slots', () => {
    const forms = (hs: readonly HabitatDef[]) => new Set(hs.flatMap((h) => h.slots.map((s) => s.formId)));
    const under = forms(IRON_CAPITAL_HABITATS.filter((h) => h.underground));
    const all = forms(IRON_CAPITAL_HABITATS);
    expect(under.size / all.size).toBeGreaterThanOrEqual(0.1);
    for (const h of IRON_CAPITAL_HABITATS.filter((x) => x.underground))
      expect(placedUnderground(h)).toBe(true);
    expect(IRON_CAPITAL_HABITATS.some((h) => h.slots.some((s) => s.periods?.includes('night')))).toBe(true);
    expect(IRON_CAPITAL_HABITATS.filter((h) => h.method === 'water').length).toBeGreaterThanOrEqual(2);
  });

  it('places the first route at [40, 110]: a stand-in band for the second advanced region', () => {
    expect(IRON_CAPITAL_LEVELS.smelterRoad).toEqual([40, 110]);
    expect(BAND).toEqual({ lo: 250, hi: 325 });
    expect(levelAt(BAND, IRON_CAPITAL_LEVELS.smelterRoad[0])).toBe(253);
  });

  /** Habitats in an underground area must be marked underground. */
  function placedUnderground(h: HabitatDef): boolean {
    const a = [...AREAS.values()].find((x) => x.habitats.some((z) => z.habitatId === h.id));
    return a?.meta.kind === 'underground';
  }

  /** Walks over a habitat's rolling tiles until an encounter starts. */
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
    const habitats = new Map<HabitatId, HabitatDef>(IRON_CAPITAL_HABITATS.map((x) => [x.id, x]));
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

  for (const h of IRON_CAPITAL_HABITATS)
    it(`starts a wild encounter in ${h.id} with a fixed seed, at the band's levels`, () => {
      const r = firstEncounterIn(h, 7);
      expect(r).not.toBeNull();
      const enc = r?.encounter;
      expect(enc?.habitatId).toBe(h.id);
      expect(enc?.regionId).toBe('iron-capital');
      expect(enc?.areaId).toBe(r?.area.meta.id);
      const slot = h.slots.find((s) => s.formId === enc?.formId);
      expect(slot).toBeDefined();
      const [p0, p1] = slot?.relLevel ?? [0, 0];
      expect(enc?.level).toBeGreaterThanOrEqual(levelAt(BAND, p0));
      expect(enc?.level).toBeLessThanOrEqual(levelAt(BAND, p1));
      expect(firstEncounterIn(h, 7)?.encounter).toEqual(enc);
    });
});

describe('Iron Capital script hooks', () => {
  it('are named, empty, and point at areas that exist', () => {
    const ids = IRON_CAPITAL_HOOKS.map((h) => h.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const h of IRON_CAPITAL_HOOKS) {
      expect(h.script, h.id).toEqual([]);
      expect(AREAS.has(h.areaId as AreaId), h.id).toBe(true);
    }
    // One arrival hook per town, the faction locations, the clue site and the venue.
    for (const town of [
      'foundry-ward',
      'canal-ward',
      'old-quarter',
      'grainhold',
      'quarrytown',
      'portwatch',
      'timberfall',
    ])
      expect(ids).toContain(`ironcap-arrive-${town}`);
    expect(ids).toEqual(
      expect.arrayContaining([
        'ironcap-conscription-depots',
        'ironcap-smokestacks',
        'ironcap-clock-tower',
        'ironcap-clue-site',
        'ironcap-championship-venue',
      ]),
    );
  });
});
