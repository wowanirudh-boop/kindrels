/**
 * Walking routes for the goal line (track FIX3a; blind playtests speedrun-f and -g: "Win the
 * crest at Stiltmoor Hall" gave no steps or direction once the player was in the region, and
 * two testers searched 13+ minutes for a hall that stands across water).
 *
 * A breadth-first search over tiles, across seams, warps and gates, by the same step rule the
 * movement system and the reachability validator use (`tryStep`, `seamCrossing`,
 * `warpArrival`). It answers:
 *
 * - how many real steps (around walls, not as the crow flies) lie between the player and a
 *   target spot, and the first place where the route leaves the player's area (a door or an
 *   edge), with its step count; and
 * - when the target is out of reach with the capabilities held, which travel item lying within
 *   reach opens the way (the Reed Skiff before a hall across water).
 *
 * Pure: no Phaser, no DOM. The game binds it to its compiled areas (`src/game/slice/play.ts`).
 */
import type { AreaId, ItemId } from '../../../contracts/ids';
import type { Capability } from '../../../contracts/world';
import {
  type AreaLookup,
  type CompiledArea,
  type CompiledGate,
  DIRECTIONS,
  elevationAt,
  gateAt,
  seamCrossing,
  tryStep,
  warpArrival,
  warpAt,
} from '../format';
import type { TravelItemRef } from './capabilities';

/** A place to walk to: a tile (reached when standing on it or beside it), or a whole area. */
export interface RouteTarget {
  areaId: AreaId | string;
  x?: number;
  y?: number;
}

export interface RouteStart {
  areaId: AreaId | string;
  x: number;
  y: number;
}

/** Where the route first leaves the start area. */
export interface RouteExit {
  /** The door, gate or edge tile the player walks to (an edge tile, for a seam). */
  x: number;
  y: number;
  /** Steps from the start to leave the area there. */
  steps: number;
  /** The area on the other side. */
  toAreaId: AreaId;
  kind: 'door' | 'edge';
}

export interface Route {
  /** Steps from the start to the target. */
  steps: number;
  /** The first exit from the start area; null when the target is in the start area. */
  exit: RouteExit | null;
  /** The tile the route ends on. */
  end: { areaId: AreaId; x: number; y: number };
}

export interface RouteOptions {
  caps: ReadonlySet<Capability>;
  /** Areas the search may enter (normally the start area's region). */
  inScope: (a: CompiledArea) => boolean;
  /** A gate the player may pass now; all are open when absent. */
  gateOpen?: (gate: CompiledGate, area: CompiledArea) => boolean;
  /** Stops the search after this many tiles (a safety bound). */
  maxTiles?: number;
}

/** Tiles the search never enters: people and signs stand there. */
function blockersOf(area: CompiledArea): Set<number> {
  const s = new Set<number>();
  for (const o of area.objects) if (o.kind === 'npc' || o.kind === 'sign') s.add(o.y * area.width + o.x);
  return s;
}

interface Node {
  area: CompiledArea;
  x: number;
  y: number;
  steps: number;
  exit: RouteExit | null;
}

/**
 * The shortest walking route from `start` to the first tile `goal` accepts, or null when none
 * is reachable with `o.caps`.
 */
export function findRoute(
  start: RouteStart,
  goal: (area: CompiledArea, x: number, y: number) => boolean,
  lookup: AreaLookup,
  o: RouteOptions,
): Route | null {
  const scoped: AreaLookup = (id) => {
    const a = lookup(id);
    return a && o.inScope(a) ? a : undefined;
  };
  const first = scoped(start.areaId as AreaId);
  if (!first) return null;
  const seen = new Map<AreaId, Uint8Array>();
  const blockers = new Map<AreaId, Set<number>>();
  const mark = (area: CompiledArea, x: number, y: number): boolean => {
    let s = seen.get(area.meta.id);
    if (!s) {
      s = new Uint8Array(area.width * area.height);
      seen.set(area.meta.id, s);
    }
    const i = y * area.width + x;
    if (s[i]) return false;
    s[i] = 1;
    return true;
  };
  const blockedIn = (area: CompiledArea): Set<number> => {
    let b = blockers.get(area.meta.id);
    if (!b) {
      b = blockersOf(area);
      blockers.set(area.meta.id, b);
    }
    return b;
  };
  const max = o.maxTiles ?? 200_000;
  const queue: Node[] = [];
  let head = 0;
  const done = (n: Node): Route => ({
    steps: n.steps,
    exit: n.exit,
    end: { areaId: n.area.meta.id, x: n.x, y: n.y },
  });
  mark(first, start.x, start.y);
  const origin: Node = { area: first, x: start.x, y: start.y, steps: 0, exit: null };
  if (goal(first, start.x, start.y)) return done(origin);
  queue.push(origin);

  while (head < queue.length && head < max) {
    const cur = queue[head++] as Node;
    const { area, x, y } = cur;
    const z = elevationAt(area, x, y);
    for (const dir of DIRECTIONS) {
      let target = area;
      let fx = x;
      let fy = y;
      const crossing = seamCrossing(area, x, y, dir, scoped);
      if (crossing) {
        target = crossing.area;
        fx = crossing.x;
        fy = crossing.y;
      }
      const blocked = blockedIn(target);
      const r = tryStep(target, fx, fy, z, dir, {
        caps: o.caps,
        occupied: (ox, oy) => blocked.has(oy * target.width + ox),
      });
      if (!r.ok) continue;
      const steps = cur.steps + r.tiles;
      // Leaving the start area by a seam: the exit is the edge tile stepped from.
      let exit = cur.exit;
      if (!exit && target !== first) exit = { x, y, steps, toAreaId: target.meta.id, kind: 'edge' as const };
      const gate = gateAt(target, r.x, r.y);
      if (gate && o.gateOpen && !o.gateOpen(gate, target)) continue;
      if (!mark(target, r.x, r.y)) continue;
      const here: Node = { area: target, x: r.x, y: r.y, steps, exit };
      if (goal(target, r.x, r.y)) return done(here);
      const warp = gate ? undefined : warpAt(target, r.x, r.y);
      const link = gate?.to ?? warp?.to;
      if (link) {
        // A door or gate moves the player on; the tile itself leads nowhere else.
        const arrival = warpArrival(link, scoped);
        if (!arrival || !mark(arrival.area, arrival.x, arrival.y)) continue;
        const via =
          exit ??
          (arrival.area !== first
            ? { x: r.x, y: r.y, steps, toAreaId: arrival.area.meta.id, kind: 'door' as const }
            : null);
        const next: Node = { area: arrival.area, x: arrival.x, y: arrival.y, steps, exit: via };
        if (goal(arrival.area, arrival.x, arrival.y)) return done(next);
        queue.push(next);
        continue;
      }
      queue.push(here);
    }
  }
  return null;
}

/** A goal test for a target: its tile or one beside it, or anywhere in its area. */
export function reaches(t: RouteTarget): (area: CompiledArea, x: number, y: number) => boolean {
  return (area, x, y) =>
    area.meta.id === t.areaId &&
    (t.x === undefined || t.y === undefined || Math.abs(x - t.x) + Math.abs(y - t.y) <= 1);
}

/** What the goal line shows: a route, or the travel item to fetch first and the route to it. */
export type Guidance =
  | { kind: 'route'; route: Route }
  | {
      kind: 'item';
      itemId: ItemId;
      capability: Capability;
      /** Where the item lies. */
      at: { areaId: AreaId; x: number; y: number };
      route: Route;
    };

/**
 * The way to `target` from `start`: the route if it is walkable now; otherwise the nearest
 * travel item lying within reach whose capability opens a route (else the nearest such item
 * at all); null when neither exists. `taken(areaId, objectId)` says an item is already gone.
 */
export function guideTo(
  start: RouteStart,
  target: RouteTarget,
  lookup: AreaLookup,
  o: RouteOptions & {
    travelItems: readonly TravelItemRef[];
    taken?: (areaId: AreaId, objectId: string) => boolean;
  },
): Guidance | null {
  const direct = findRoute(start, reaches(target), lookup, o);
  if (direct) return { kind: 'route', route: direct };
  const capOf = new Map<string, Capability>(o.travelItems.map((t) => [t.itemId as string, t.capability]));
  // Travel items the player lacks, nearest first, each only once.
  const tried = new Set<string>();
  let nearest: Guidance | null = null;
  for (let i = 0; i < 6; i++) {
    const r = findRoute(
      start,
      (area, x, y) =>
        area.objects.some(
          (ob) =>
            ob.kind === 'item' &&
            !tried.has(`${area.meta.id}/${ob.id}`) &&
            Math.abs(ob.x - x) + Math.abs(ob.y - y) <= 1 &&
            capOf.has(ob.itemId) &&
            !o.caps.has(capOf.get(ob.itemId) as Capability) &&
            !(o.taken?.(area.meta.id, ob.id) ?? false),
        ),
      lookup,
      o,
    );
    if (!r) break;
    const area = lookup(r.end.areaId);
    const item = area?.objects.find(
      (ob) =>
        ob.kind === 'item' &&
        !tried.has(`${r.end.areaId}/${ob.id}`) &&
        Math.abs(ob.x - r.end.x) + Math.abs(ob.y - r.end.y) <= 1 &&
        capOf.has(ob.itemId) &&
        !o.caps.has(capOf.get(ob.itemId) as Capability),
    );
    if (item?.kind !== 'item') break;
    tried.add(`${r.end.areaId}/${item.id}`);
    const capability = capOf.get(item.itemId) as Capability;
    const g: Guidance = {
      kind: 'item',
      itemId: item.itemId as ItemId,
      capability,
      at: { areaId: r.end.areaId, x: item.x, y: item.y },
      route: r,
    };
    nearest ??= g;
    const widened = new Set(o.caps);
    widened.add(capability);
    if (findRoute(start, reaches(target), lookup, { ...o, caps: widened })) return g;
  }
  return nearest;
}
