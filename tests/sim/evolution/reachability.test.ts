/**
 * Every evolution edge can be taken in play (design document §12 v0.21, v0.25; track EVO).
 *
 * For each edge with conditions, the game must satisfy every condition somewhere: a habitat or
 * climate condition in a tile of an area, and a weather condition in a weather zone on some
 * in-game day (a rest at a mending house moves the day on), in a region where the family
 * lives (a region whose wild tables hold one of its forms, or its home region). The place facts
 * come from the world's own `evoPlaceAt`, and the check is the engine's `conditionMet`. A
 * catalyst must be a real item, found in the family's region (a pickup) and in every region's
 * dig table; an expertise condition must be within the expertise cap.
 *
 * The four versatile multi-branch families (v0.25) must have six branches each, every one
 * reachable this way.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content';
import { REGION_EXCAVATION } from '../../../content/items/excavation';
import { EXPERTISE_MAX_POINTS } from '../../../src/contracts/expertise';
import type { EvoCondition, FormDef } from '../../../src/contracts/form';
import type { FamilyId, FormId, HabitatId, ItemId, KindrelUid, RegionId } from '../../../src/contracts/ids';
import type { HabitatDef } from '../../../src/contracts/world';
import { conditionMet, type EvoContext } from '../../../src/engine/progression/evolution';
import { createKindrel } from '../../../src/engine/progression/kindrel';
import { type EvoPlace, evoPlaceAt, weatherZoneAt } from '../../../src/engine/world/encounters';
import type { CompiledArea } from '../../../src/engine/world/format';
import { regionPacks } from '../../../src/game/campaign/regions';
import { allAreas } from '../world/allAreas';

const packs = regionPacks();
const areas = [...allAreas().values()];
const habitats = new Map<HabitatId, HabitatDef>(
  [...packs.values()].flatMap((p) => p.habitats.map((h) => [h.id, h] as const)),
);
/** In-game days tried for the weather (each rest at a mending house is one). */
const DAYS = 60;
const SEED = 20261208;

/** The regions a family lives in: its wild tables' regions and its home region. */
function familyRegions(familyId: FamilyId): Set<RegionId> {
  const out = new Set<RegionId>();
  const home = CONTENT.families.get(familyId)?.homeRegion;
  if (home) out.add(home);
  for (const p of packs.values())
    if (p.habitats.some((h) => h.slots.some((s) => CONTENT.forms.get(s.formId)?.familyId === familyId)))
      out.add(p.id);
  return out;
}

/**
 * The distinct places of a region: per area, one tile for each (habitat, climate zone) pair,
 * and for each such tile its place on every tried day.
 */
const placeCache = new Map<RegionId, EvoPlace[]>();
function placesOf(region: RegionId): EvoPlace[] {
  const hit = placeCache.get(region);
  if (hit) return hit;
  const out: EvoPlace[] = [];
  for (const area of areas.filter((a) => a.meta.regionId === region)) {
    const seen = new Set<string>();
    for (let y = 0; y < area.height; y++)
      for (let x = 0; x < area.width; x++) {
        const key = `${evoPlaceAt(at(area, x, y, 0)).habitatId}|${weatherZoneAt(area, x, y)?.id}`;
        if (seen.has(key)) continue;
        seen.add(key);
        for (let day = 0; day < DAYS; day++) out.push(evoPlaceAt(at(area, x, y, day)));
      }
  }
  placeCache.set(region, out);
  return out;
}

const at = (area: CompiledArea, x: number, y: number, day: number) => ({
  area,
  x,
  y,
  habitats,
  day,
  period: 'day' as const,
  seed: SEED,
});

/** A probe Kindrel for the place conditions (they read only the context). */
const probe = (f: FormDef) =>
  createKindrel(
    {
      uid: 'probe' as KindrelUid,
      formId: f.id,
      level: 30,
      capture: {
        regionId: 'tidewater' as RegionId,
        gameDay: 0,
        level: 30,
        orbId: 'field-orb' as ItemId,
        originalTrainer: 'player',
        realTime: 0,
      } as never,
    },
    CONTENT,
  );

/** Item ids placed as pickups in a region's areas. */
function pickupsIn(region: RegionId): Set<string> {
  const out = new Set<string>();
  for (const a of areas)
    if (a.meta.regionId === region) for (const o of a.objects) if (o.kind === 'item') out.add(o.itemId);
  return out;
}

/** Why a condition cannot be met for this family, or null when it can. */
function problem(f: FormDef, c: EvoCondition): string | null {
  const regions = [...familyRegions(f.familyId)];
  if (regions.length === 0) return `${f.familyId} lives in no region`;
  switch (c.kind) {
    case 'habitat':
    case 'weather': {
      const k = probe(f);
      const ok = regions.some((r) =>
        placesOf(r).some((p) => conditionMet(k, c, { ...p, inventory: {} } as EvoContext)),
      );
      return ok ? null : `no place in ${regions.join(', ')} meets ${JSON.stringify(c)}`;
    }
    case 'catalyst': {
      if (!CONTENT.items.has(c.itemId)) return `unknown catalyst ${c.itemId}`;
      const dug = Object.values(REGION_EXCAVATION).every((t) =>
        t.some((e) => (e.itemIds ?? []).includes(c.itemId)),
      );
      const found = regions.some((r) => pickupsIn(r).has(c.itemId));
      return dug && found ? null : `${c.itemId}: dug everywhere ${dug}, found in its region ${found}`;
    }
    case 'expertise':
      return c.minPoints > 0 && c.minPoints <= EXPERTISE_MAX_POINTS ? null : `expertise ${c.minPoints}`;
    case 'technique':
      return CONTENT.moves.has(c.moveId) ? null : `unknown move ${c.moveId}`;
    case 'talent':
      return null;
  }
}

const edges = [...CONTENT.forms.values()].flatMap((f) => f.evolutions.map((e) => ({ f, e })));

describe('every evolution edge can be taken in play', () => {
  it('has the expected kinds of conditional edges', () => {
    const kinds = (k: EvoCondition['kind']) =>
      edges.filter(({ e }) => e.conditions.some((c) => c.kind === k)).length;
    expect(kinds('habitat')).toBe(40);
    expect(kinds('weather')).toBe(27);
    expect(kinds('catalyst')).toBe(9);
  });

  it('meets every condition of every edge somewhere the family lives', () => {
    const issues: string[] = [];
    for (const { f, e } of edges)
      for (const c of e.conditions) {
        const p = problem(f, c);
        if (p) issues.push(`${f.id} → ${e.to}: ${p}`);
      }
    expect(issues).toEqual([]);
  });

  it('gives the four versatile families six branches each, all reachable', () => {
    for (const fam of ['axomere', 'hexember', 'impkin', 'twillow']) {
      const root = CONTENT.forms.get(CONTENT.families.get(fam as FamilyId)?.root as FormId);
      expect(root?.evolutions, fam).toHaveLength(1);
      expect(root?.evolutions[0]?.conditions, fam).toEqual([]);
      const target = root?.evolutions[0]?.to;
      const middle = target && CONTENT.forms.get(target);
      if (!middle) throw new Error(`${fam} has no shared middle stage`);
      expect(middle.stage, fam).toBe(2);
      expect(middle.evolutions, fam).toHaveLength(6);
      for (const e of middle.evolutions)
        for (const c of e.conditions) expect(problem(middle, c), `${fam} → ${e.to}`).toBeNull();
    }
  });

  it('meets a habitat condition only where it holds (the probe is not vacuous)', () => {
    const axomere = CONTENT.forms.get('axomere' as FormId) as FormDef;
    const k = probe(axomere);
    const plains: EvoCondition = { kind: 'habitat', climate: 'plains' };
    const places = placesOf('first-wilds' as RegionId);
    expect(places.some((p) => conditionMet(k, plains, { ...p, inventory: {} }))).toBe(true);
    expect(places.some((p) => !conditionMet(k, plains, { ...p, inventory: {} }))).toBe(true);
  });
});
