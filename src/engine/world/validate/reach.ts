/**
 * Reachability with local items (world-regions draft §3.5, rule D3). A flood fill from the
 * region's start walks every step the step rule allows, through seams, warps and in-region
 * gates, with the capabilities of the travel items picked up so far; each newly reached
 * travel item widens the fill until nothing changes. Everything must then be reached: every
 * area, item, habitat zone and climate zone. A travel item that is reachable only with
 * capabilities the region cannot yet give is an item deadlock.
 */
import type { AreaId, RegionId } from '../../../contracts/ids';
import type { Capability, RegionDef } from '../../../contracts/world';
import {
  type CompiledArea,
  DIRECTIONS,
  elevationAt,
  FLAG_CAPABILITY,
  flagNames,
  gateAt,
  inRect,
  type Rect,
  seamCrossing,
  tryStep,
  warpArrival,
  warpAt,
} from '../format';
import type { ValidationIssue } from './issues';

export interface ReachStart {
  areaId: AreaId;
  x: number;
  y: number;
}

/** Tiles reached, per area, as a set of `y * width + x`. */
export type Reached = Map<AreaId, Set<number>>;

/** Objects that block movement (people and signs); items are walked over and picked up. */
export function blockingObjects(
  area: CompiledArea,
  present?: (o: CompiledArea['objects'][number]) => boolean,
): Set<number> {
  const s = new Set<number>();
  for (const o of area.objects) {
    // An NPC with a `when` (track TOWNLIFE-CORE) blocks only while present; without `present`
    // (the checks, which assume every story flag in time) it is taken to have stepped aside.
    const blocks =
      o.kind === 'sign' || (o.kind === 'npc' && (o.when === undefined || (present?.(o) ?? false)));
    if (blocks) s.add(o.y * area.width + o.x);
  }
  return s;
}

/** Flood-fills from `start` with fixed capabilities, staying inside `inRegion`. */
export function floodFill(
  start: ReachStart,
  areas: ReadonlyMap<AreaId, CompiledArea>,
  caps: ReadonlySet<Capability>,
  inRegion: (a: CompiledArea) => boolean,
): Reached {
  const reached: Reached = new Map();
  const blockers = new Map<AreaId, Set<number>>();
  const lookup = (id: AreaId) => {
    const a = areas.get(id);
    return a && inRegion(a) ? a : undefined;
  };
  const queue: { area: CompiledArea; x: number; y: number }[] = [];
  const visit = (area: CompiledArea, x: number, y: number) => {
    let set = reached.get(area.meta.id);
    if (!set) {
      set = new Set();
      reached.set(area.meta.id, set);
    }
    const i = y * area.width + x;
    if (set.has(i)) return;
    set.add(i);
    queue.push({ area, x, y });
  };
  const first = lookup(start.areaId);
  if (!first) return reached;
  visit(first, start.x, start.y);

  while (queue.length > 0) {
    const cur = queue.pop();
    if (!cur) break;
    const { area, x, y } = cur;
    const z = elevationAt(area, x, y);
    for (const dir of DIRECTIONS) {
      let target = area;
      let fx = x;
      let fy = y;
      const crossing = seamCrossing(area, x, y, dir, lookup);
      if (crossing) {
        target = crossing.area;
        fx = crossing.x;
        fy = crossing.y;
      }
      let occ = blockers.get(target.meta.id);
      if (!occ) {
        occ = blockingObjects(target);
        blockers.set(target.meta.id, occ);
      }
      const blocked = occ;
      const r = tryStep(target, fx, fy, z, dir, {
        caps,
        occupied: (ox, oy) => blocked.has(oy * target.width + ox),
      });
      if (!r.ok) continue;
      // A link on the landing tile moves the actor on; a closed or out-of-region link is a wall end.
      const gate = gateAt(target, r.x, r.y);
      const warp = gate ? undefined : warpAt(target, r.x, r.y);
      const link = gate?.to ?? warp?.to;
      if (link) {
        visit(target, r.x, r.y);
        const arrival = warpArrival(link, lookup);
        if (arrival) visit(arrival.area, arrival.x, arrival.y);
        continue;
      }
      visit(target, r.x, r.y);
    }
  }
  return reached;
}

/** True when the tile or an orthogonal neighbour was reached (an item can be taken from beside it). */
function touched(set: Set<number> | undefined, area: CompiledArea, x: number, y: number): boolean {
  if (!set) return false;
  const at = (ax: number, ay: number) =>
    ax >= 0 && ay >= 0 && ax < area.width && ay < area.height && set.has(ay * area.width + ax);
  return at(x, y) || at(x + 1, y) || at(x - 1, y) || at(x, y + 1) || at(x, y - 1);
}

function rectReached(set: Set<number> | undefined, area: CompiledArea, r: Rect): boolean {
  if (!set) return false;
  for (const i of set) if (inRect(r, i % area.width, Math.floor(i / area.width))) return true;
  return false;
}

export interface ReachResult {
  issues: ValidationIssue[];
  /** Capabilities acquired, in the order the fill found them. */
  acquired: Capability[];
  reached: Reached;
}

export function checkReachability(
  region: RegionDef,
  areas: ReadonlyMap<AreaId, CompiledArea>,
  start?: ReachStart,
): ReachResult {
  const regionId: RegionId = region.id;
  const issues: ValidationIssue[] = [];
  const own = [...areas.values()].filter((a) => a.meta.regionId === regionId);
  const inRegion = (a: CompiledArea) => a.meta.regionId === regionId;
  const hub = areas.get(region.hubArea);
  const from = start ?? (hub ? { areaId: hub.meta.id, x: hub.spawn.x, y: hub.spawn.y } : undefined);
  if (!from) {
    issues.push({ code: 'unknown-area', regionId, message: `hub area "${region.hubArea}" is not compiled` });
    return { issues, acquired: [], reached: new Map() };
  }

  const capOfItem = new Map<string, Capability>(region.travelItems.map((t) => [t.itemId, t.capability]));
  const items = own.flatMap((area) =>
    area.objects.flatMap((o) => (o.kind === 'item' ? [{ area, o, cap: capOfItem.get(o.itemId) }] : [])),
  );

  // Fixpoint: fill, pick up travel items, fill again.
  const caps = new Set<Capability>();
  const acquired: Capability[] = [];
  let reached = floodFill(from, areas, caps, inRegion);
  for (;;) {
    let grew = false;
    for (const it of items)
      if (it.cap && !caps.has(it.cap) && touched(reached.get(it.area.meta.id), it.area, it.o.x, it.o.y)) {
        caps.add(it.cap);
        acquired.push(it.cap);
        grew = true;
      }
    if (!grew) break;
    reached = floodFill(from, areas, caps, inRegion);
  }

  // What the region's tiles need, and what it gives.
  const needed = new Set<Capability>();
  for (const area of own)
    for (const f of new Set(area.flags))
      for (const n of flagNames(f)) {
        const c = FLAG_CAPABILITY[n];
        if (c) needed.add(c);
      }
  const placed = new Set(items.flatMap((i) => (i.cap ? [i.cap] : [])));
  for (const c of needed)
    if (!placed.has(c))
      issues.push({
        code: 'missing-travel-item',
        regionId,
        message: `tiles need the "${c}" capability, but no item in the region gives it`,
      });

  // Items that only a fill with every capability reaches: deadlocked behind capabilities.
  const all = floodFill(from, areas, new Set([...caps, ...needed, ...placed]), inRegion);
  for (const it of items) {
    const id = it.area.meta.id;
    if (touched(reached.get(id), it.area, it.o.x, it.o.y)) continue;
    const at = { x: it.o.x, y: it.o.y };
    if (it.cap && touched(all.get(id), it.area, it.o.x, it.o.y))
      issues.push({
        code: 'item-deadlock',
        regionId,
        areaId: id,
        at,
        message: `"${it.o.itemId}" (gives ${it.cap}) lies behind tiles that need capabilities not obtainable before it`,
      });
    else
      issues.push({
        code: 'unreachable-pickup',
        regionId,
        areaId: id,
        at,
        message: `item "${it.o.id}" cannot be reached`,
      });
  }

  for (const area of own) {
    const id = area.meta.id;
    const set = reached.get(id);
    if (!set || set.size === 0) {
      issues.push({ code: 'unreachable-area', regionId, areaId: id, message: 'the area cannot be reached' });
      continue;
    }
    for (const h of area.habitats)
      if (!rectReached(set, area, h.rect))
        issues.push({
          code: 'unreachable-zone',
          regionId,
          areaId: id,
          message: `habitat zone "${h.habitatId}" cannot be reached`,
        });
    for (const z of area.meta.climateZones ?? [])
      if (!rectReached(set, area, z.rect))
        issues.push({
          code: 'unreachable-zone',
          regionId,
          areaId: id,
          message: `the ${z.climate} climate zone cannot be reached`,
        });
  }
  return { issues, acquired, reached };
}
