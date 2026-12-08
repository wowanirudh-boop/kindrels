/**
 * The whole game's world inputs (track I6), for the play loop: every region's habitats,
 * triggers, travel items and dig tables, and the region trainers laid over the areas.
 */
import { REGION_EXCAVATION } from '../../../content/items/excavation';
import type { RegionId } from '../../contracts/ids';
import type { RegionDef } from '../../contracts/world';
import { type CompiledArea, compileArea } from '../../engine/world/format';
import type { DigTable } from '../../engine/world/traversal';
import { championshipPlacements, isAreaSource, registrarTile } from './championship';
import { regionPacks } from './regions';
import { campaignPlacements } from './trainers';

type AreaSourceLike = { objects?: readonly unknown[] };

/** The area sources with every placed region trainer added (sources are not changed in place). */
export function withCampaignPlacements<S extends AreaSourceLike>(sources: Map<string, S>): Map<string, S> {
  const compiled = new Map<string, CompiledArea | null>();
  const areaOf = (id: string) => {
    if (!compiled.has(id)) {
      const src = sources.get(id) as unknown;
      compiled.set(id, isAreaSource(src) ? (compileArea(src).area ?? null) : null);
    }
    return compiled.get(id) ?? null;
  };
  // Trainers placed by area only (the Fjord Isles) stand on a free tile found like the registrar's.
  const extra = campaignPlacements((areaId, taken) => {
    const area = areaOf(areaId);
    return area ? (registrarTile(area, taken) ?? registrarTile(area, taken, true)) : undefined;
  });
  for (const [area, list] of championshipPlacements(sources, extra))
    extra.set(area, [...(extra.get(area) ?? []), ...list]);
  const out = new Map<string, S>();
  for (const [id, src] of sources) {
    const add = extra.get(id);
    out.set(id, add ? { ...src, objects: [...(src.objects ?? []), ...add] } : src);
  }
  return out;
}

/** Every region's travel items, once per item and capability. */
export function allTravelItems(): RegionDef['travelItems'] {
  return [
    ...new Map(
      [...regionPacks().values()]
        .flatMap((p) => p.def.travelItems)
        .map((t) => [`${t.itemId}:${t.capability}`, t]),
    ).values(),
  ];
}

/**
 * Every region's own world triggers: the interact triggers of `world/scripts.ts`, then its route
 * beats, set-pieces and roadblocks (`*_BEATS`, track TOWNLIFE-CORE).
 */
export function allRegionTriggers() {
  return [...regionPacks().values()].flatMap((p) => [...p.triggers, ...p.beats]);
}

/** The dig table of a region (Tidewater's when the region has none). */
export function digTableOf(regionId: RegionId | string | undefined): DigTable {
  const t = (REGION_EXCAVATION as Record<string, unknown>)[regionId ?? ''] ?? REGION_EXCAVATION.tidewater;
  return t as DigTable;
}
