/**
 * The Map's data (track T26; ui-ux §3.5 Map, UI-5): a region's areas as a schematic laid out
 * from region data, and the player's progress over it. Pure (no DOM): unit-tested in node.
 *
 * The schematic is a grid, not a geographic map: the region's arrival town (`hubArea`) sits in
 * the first column after the University hub link, and every other area sits one column further
 * than the nearest area it is reached from (a breadth-first walk over warps and seams). Areas
 * the walk cannot reach (none in the current data) go in a last column. Lines join linked areas.
 */
import type { RegionStatus } from '../../../../contracts/bands';
import { ADVANCED_REGION_IDS, type RegionId } from '../../../../contracts/ids';
import type { RegionDef, WorldState } from '../../../../contracts/world';
import { regionStatuses } from '../../../../engine/world/travel';
import type { MapArea } from './regions';

/** What the Map knows about the player. */
export interface MapWorld {
  /** The current area, or null when unknown. */
  areaId: string | null;
  /** Areas visited (any region). */
  visited: readonly string[];
  /** Region statuses; absent means the world state is unknown (every region reads as open). */
  regionStatus?: Partial<Record<RegionId, RegionStatus>>;
  /** Habitats discovered (by id). */
  habitats?: readonly string[];
}

/** The Map's view of the `world` save slice. */
export function mapWorldFrom(ws: WorldState): MapWorld {
  const visited = new Set<string>();
  for (const r of Object.values(ws.regions)) for (const a of r?.visitedAreas ?? []) visited.add(a);
  for (const a of ws.discoveries?.area ?? []) visited.add(a);
  visited.add(ws.position.areaId);
  return {
    areaId: ws.position.areaId,
    visited: [...visited],
    regionStatus: regionStatuses(ws),
    habitats: [...(ws.discoveries?.habitat ?? [])],
  };
}

/** The hub link's node id in a region's schematic. */
export const HUB_NODE = '@hub';

export interface MapNode {
  id: string;
  /** null for the hub link. */
  area: MapArea | null;
  col: number;
  row: number;
}

export interface RegionLayout {
  regionId: RegionId;
  nodes: MapNode[];
  /** Pairs of node ids, each once. */
  edges: [string, string][];
  cols: number;
  rows: number;
}

/** Lays out a region's areas (see the file comment). */
export function regionLayout(region: RegionDef, areas: ReadonlyMap<string, MapArea>): RegionLayout {
  const own = [...areas.values()].filter((a) => a.regionId === region.id);
  const ids = new Set(own.map((a) => a.id));
  const depth = new Map<string, number>();
  const order: string[] = [];
  const start = ids.has(region.hubArea) ? region.hubArea : own[0]?.id;
  if (start) {
    depth.set(start, 1);
    order.push(start);
    for (let i = 0; i < order.length; i++) {
      const id = order[i] as string;
      const links = [...(areas.get(id)?.links ?? [])].filter((l) => ids.has(l)).sort();
      for (const l of links)
        if (!depth.has(l)) {
          depth.set(l, (depth.get(id) ?? 1) + 1);
          order.push(l);
        }
    }
  }
  const maxDepth = Math.max(1, ...depth.values());
  const stray = own.filter((a) => !depth.has(a.id)).sort((a, b) => a.id.localeCompare(b.id));
  for (const a of stray) {
    depth.set(a.id, maxDepth + 1);
    order.push(a.id);
  }
  const rowsUsed = new Map<number, number>();
  const nodes: MapNode[] = [{ id: HUB_NODE, area: null, col: 0, row: 0 }];
  rowsUsed.set(0, 1);
  for (const id of order) {
    const col = depth.get(id) as number;
    const row = rowsUsed.get(col) ?? 0;
    rowsUsed.set(col, row + 1);
    nodes.push({ id, area: areas.get(id) as MapArea, col, row });
  }
  const edges: [string, string][] = [];
  const seen = new Set<string>();
  for (const a of own)
    for (const l of a.links) {
      if (!ids.has(l)) continue;
      const key = a.id < l ? `${a.id}|${l}` : `${l}|${a.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push(a.id < l ? [a.id, l] : [l, a.id]);
    }
  if (start) edges.push([HUB_NODE, start]);
  return {
    regionId: region.id,
    nodes,
    edges,
    cols: Math.max(...nodes.map((n) => n.col)) + 1,
    rows: Math.max(...[...rowsUsed.values()]),
  };
}

export type RegionAccess = { open: true; status: RegionStatus } | { open: false; reason: 'five' | 'order' };

/** Whether a region can be viewed on the Map, and why not (advanced regions unlock in order). */
export function regionAccess(id: RegionId, world: MapWorld): RegionAccess {
  const status = world.regionStatus?.[id];
  if (!world.regionStatus) return { open: true, status: 'available' };
  if (status && status !== 'locked') return { open: true, status };
  const i = (ADVANCED_REGION_IDS as readonly string[]).indexOf(id);
  if (i < 0) return { open: true, status: status ?? 'available' };
  return { open: false, reason: i === 0 ? 'five' : 'order' };
}

/** Visited counts over a region's areas. */
export function visitedCount(layout: RegionLayout, world: MapWorld): { visited: number; total: number } {
  const v = new Set(world.visited);
  const areas = layout.nodes.filter((n) => n.area);
  return { visited: areas.filter((n) => v.has(n.id)).length, total: areas.length };
}
