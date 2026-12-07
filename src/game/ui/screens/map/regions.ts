/**
 * Region data for the Map and the Catalog (track T26). The regions are plain data modules
 * (`content/regions/<id>/region.ts`, habitats under `habitats/`), not registry packs, so
 * `CONTENT.regions` and `CONTENT.habitats` are empty; this module collects them the way the
 * game's area registration does (`import.meta.glob`), picking exports by shape. The areas come
 * from `contentAreaSources()`.
 */
import { REGION_IDS, type RegionId } from '../../../../contracts/ids';
import type { AreaKind, Climate, HabitatDef, RegionDef } from '../../../../contracts/world';
import type { AreaSource } from '../../../../engine/world/format';
import { contentAreaSources } from '../../../world/areas';

/** Play order on the world view: the five standard regions, then the three advanced ones. */
export const REGION_ORDER: readonly RegionId[] = REGION_IDS;

/** One area as the Map draws it: metadata plus its links to other areas. */
export interface MapArea {
  id: string;
  regionId: string;
  kind: AreaKind;
  name: string;
  climate?: Climate;
  /** Areas reachable from here by a warp or a seam (both directions are listed). */
  links: string[];
  /** Habitat ids placed in the area. */
  habitats: string[];
}

export interface WorldData {
  regions: ReadonlyMap<RegionId, RegionDef>;
  areas: ReadonlyMap<string, MapArea>;
  habitats: ReadonlyMap<string, HabitatDef>;
}

const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;

const isRegionDef = (x: unknown): x is RegionDef =>
  isRecord(x) && typeof x.id === 'string' && typeof x.hubArea === 'string' && isRecord(x.climateMap);

const isHabitatDef = (x: unknown): x is HabitatDef =>
  isRecord(x) && typeof x.id === 'string' && typeof x.biome === 'string' && Array.isArray(x.slots);

/** Builds the map areas from area sources: links come from warps and seams, made symmetric. */
export function mapAreas(sources: ReadonlyMap<string, AreaSource>): Map<string, MapArea> {
  const out = new Map<string, MapArea>();
  for (const a of sources.values())
    out.set(a.id, {
      id: a.id,
      regionId: a.regionId,
      kind: a.kind,
      name: a.name,
      ...(a.climate ? { climate: a.climate } : {}),
      links: [],
      habitats: [...new Set((a.habitats ?? []).map((x) => x.habitatId))],
    });
  const link = (from: string, to: string) => {
    if (from === to) return;
    const a = out.get(from);
    const b = out.get(to);
    if (!a || !b) return;
    if (!a.links.includes(to)) a.links.push(to);
    if (!b.links.includes(from)) b.links.push(from);
  };
  for (const a of sources.values()) {
    for (const w of a.warps ?? []) link(a.id, w.to.areaId);
    for (const s of a.seams ?? []) link(a.id, s.areaId);
  }
  return out;
}

let cached: WorldData | null = null;

/** The regions, areas and habitats authored under content/ (collected once). */
export function worldData(): WorldData {
  if (cached) return cached;
  const regions = new Map<RegionId, RegionDef>();
  const habitats = new Map<string, HabitatDef>();
  const regionMods = import.meta.glob('../../../../../content/regions/*/region.ts', { eager: true });
  for (const path of Object.keys(regionMods).sort())
    for (const v of Object.values(regionMods[path] as Record<string, unknown>))
      if (isRegionDef(v)) regions.set(v.id, v);
  const habitatMods = import.meta.glob('../../../../../content/regions/*/habitats/*.ts', { eager: true });
  for (const path of Object.keys(habitatMods).sort())
    for (const v of Object.values(habitatMods[path] as Record<string, unknown>))
      if (Array.isArray(v))
        for (const x of v) if (isHabitatDef(x) && !habitats.has(x.id)) habitats.set(x.id, x);
  cached = { regions, areas: mapAreas(contentAreaSources()), habitats };
  return cached;
}

/** Region ids in world-view order: the known order first, then any others alphabetically. */
export function orderedRegions(regions: ReadonlyMap<RegionId, RegionDef>): RegionDef[] {
  const known = REGION_ORDER.flatMap((id) => {
    const r = regions.get(id);
    return r ? [r] : [];
  });
  const rest = [...regions.values()]
    .filter((r) => !REGION_ORDER.includes(r.id))
    .sort((a, b) => a.id.localeCompare(b.id));
  return [...known, ...rest];
}
