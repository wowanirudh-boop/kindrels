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

/** An active side quest pinned to a map area (WoW-style quest marker, v0.81). */
export interface MapQuestPin {
  id: string;
  title: string;
  step?: string;
  areaId: string;
  giver?: string;
}

/** The active main objective pinned to a map area (MVP + v0.81). */
export interface MapGoalPin {
  text: string;
  areaId?: string;
}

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
  /** Current main objective, shown in the top banner and marked on its target area. */
  goal?: MapGoalPin;
  /** Active side quests, marked on their areas with a golden quest badge. */
  quests?: readonly MapQuestPin[];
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
  /** Interior rooms folded into this parent location (v0.81: keeps the map readable). */
  buildings?: readonly MapArea[];
}

export interface RegionLayout {
  regionId: RegionId;
  nodes: MapNode[];
  /** Pairs of node ids, each once. */
  edges: [string, string][];
  cols: number;
  rows: number;
  /** Maps any folded interior areaId to its parent plotted node id. */
  parentOf: ReadonlyMap<string, string>;
}

/** Resolves an areaId (which may be a folded town interior) to its plotted node id on the map. */
export function resolveMapNodeId(layout: RegionLayout, areaId: string | null | undefined): string | null {
  if (!areaId) return null;
  return layout.parentOf.get(areaId) ?? areaId;
}

/** Lays out a region's overworld areas, folding interior rooms into their parent town/area (v0.81). */
export function regionLayout(region: RegionDef, areas: ReadonlyMap<string, MapArea>): RegionLayout {
  const ownAll = [...areas.values()].filter((a) => a.regionId === region.id);
  const ownIds = new Set(ownAll.map((a) => a.id));
  const parentOf = new Map<string, string>();
  const buildingsByParent = new Map<string, MapArea[]>();

  // Fold interior rooms (mending house, store, bakery, granary, etc.) into their linked exterior parent.
  const own: MapArea[] = [];
  for (const a of ownAll) {
    if (a.kind === 'interior') {
      const parent = a.links.find((l) => {
        const t = areas.get(l);
        return t && t.regionId === region.id && t.kind !== 'interior';
      });
      if (parent) {
        parentOf.set(a.id, parent);
        const list = buildingsByParent.get(parent) ?? [];
        list.push(a);
        buildingsByParent.set(parent, list);
        continue;
      }
    }
    own.push(a);
  }
  const ids = new Set(own.map((a) => a.id));
  const resolve = (id: string): string => parentOf.get(id) ?? id;

  const depth = new Map<string, number>();
  const order: string[] = [];
  const start = ids.has(region.hubArea) ? region.hubArea : own[0]?.id;
  if (start) {
    depth.set(start, 1);
    order.push(start);
    for (let i = 0; i < order.length; i++) {
      const id = order[i] as string;
      const rawLinks = [...(areas.get(id)?.links ?? [])];
      for (const b of buildingsByParent.get(id) ?? []) rawLinks.push(...b.links);
      const links = [...new Set(rawLinks.filter((l) => ownIds.has(l)).map(resolve))]
        .filter((l) => l !== id && ids.has(l))
        .sort();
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
    const buildings = buildingsByParent.get(id);
    nodes.push({
      id,
      area: areas.get(id) as MapArea,
      col,
      row,
      ...(buildings?.length ? { buildings: buildings.sort((x, y) => x.name.localeCompare(y.name)) } : {}),
    });
  }
  const edges: [string, string][] = [];
  const seen = new Set<string>();
  for (const a of ownAll) {
    const u = resolve(a.id);
    if (!ids.has(u)) continue;
    for (const l of a.links) {
      if (!ownIds.has(l)) continue;
      const v = resolve(l);
      if (!ids.has(v) || u === v) continue;
      const key = u < v ? `${u}|${v}` : `${v}|${u}`;
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push(u < v ? [u, v] : [v, u]);
    }
  }
  if (start) edges.push([HUB_NODE, start]);
  return {
    regionId: region.id,
    nodes,
    edges,
    cols: Math.max(...nodes.map((n) => n.col)) + 1,
    rows: Math.max(...[...rowsUsed.values()]),
    parentOf,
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
