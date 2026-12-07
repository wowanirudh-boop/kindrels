/**
 * The six-climate rule (design document §4 v0.55; world-regions draft §3.3, decision D8).
 * Every climate needs at least one Area of that climate, or climate zones with at least
 * `MIN_ZONE_WALKABLE_TILES` walkable tiles, and at least one Habitat of that climate. The
 * coast always has a water Habitat, so every region supplies water Kindrels.
 */
import type { AreaId, RegionId } from '../../../contracts/ids';
import {
  CLIMATES,
  type Climate,
  type HabitatDef,
  type HabitatMethod,
  missingClimates,
  type RegionDef,
} from '../../../contracts/world';
import { type CompiledArea, inRect, TILE_FLAGS } from '../format';
import type { ValidationIssue } from './issues';

/** Draft decision D8: a climate held only by zones needs this many walkable tiles. */
export const MIN_ZONE_WALKABLE_TILES = 600;

/** Habitat methods that count as the coast's water Habitat. */
export const WATER_METHODS: readonly HabitatMethod[] = ['water', 'fish', 'dive'];

/** Walkable (non-solid) tiles of an area inside its zones of `climate`. */
export function zoneWalkableTiles(area: CompiledArea, climate: Climate): number {
  const zones = (area.meta.climateZones ?? []).filter((z) => z.climate === climate);
  if (zones.length === 0) return 0;
  let n = 0;
  for (let y = 0; y < area.height; y++)
    for (let x = 0; x < area.width; x++) {
      if (((area.flags[y * area.width + x] ?? 0) & TILE_FLAGS.SOLID) !== 0) continue;
      if (zones.some((z) => inRect(z.rect, x, y))) n++;
    }
  return n;
}

export function checkClimates(
  region: RegionDef,
  areas: ReadonlyMap<AreaId, CompiledArea>,
  habitats: readonly HabitatDef[],
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const regionId: RegionId = region.id;
  const missing = new Set(missingClimates(region));

  for (const climate of CLIMATES) {
    let hasArea = false;
    let zoneTiles = 0;
    for (const id of region.climateMap[climate] ?? []) {
      const area = areas.get(id);
      if (!area) {
        issues.push({
          code: 'unknown-area',
          regionId,
          areaId: id,
          message: `climate map lists unknown area "${id}"`,
        });
        continue;
      }
      const zones = zoneWalkableTiles(area, climate);
      if (area.meta.climate === climate) hasArea = true;
      else if (zones === 0)
        issues.push({
          code: 'climate-area-mismatch',
          regionId,
          areaId: id,
          message: `listed as ${climate}, but the area is ${area.meta.climate ?? 'without a climate'} and has no ${climate} zone`,
        });
      zoneTiles += zones;
    }
    if (!missing.has(climate) && !hasArea && zoneTiles < MIN_ZONE_WALKABLE_TILES) missing.add(climate);
  }

  for (const climate of CLIMATES) {
    if (missing.has(climate))
      issues.push({
        code: 'missing-climate',
        regionId,
        message: `no ${climate} area, nor ${MIN_ZONE_WALKABLE_TILES} walkable tiles of ${climate} zones`,
      });
    const own = habitats.filter((h) => h.regionId === regionId && h.climate === climate);
    if (own.length === 0)
      issues.push({ code: 'climate-no-habitat', regionId, message: `no ${climate} habitat` });
    if (climate === 'coast' && own.length > 0 && !own.some((h) => WATER_METHODS.includes(h.method)))
      issues.push({ code: 'coast-no-water-habitat', regionId, message: 'the coast has no water habitat' });
  }
  return issues;
}
