/**
 * Heal coverage (track FIX-GUIDANCE; owner decision v0.73: each region adds a roadside healer on
 * every long route stretch between mending houses). For every walkable route tile of a region,
 * the walking distance to the nearest heal point (a mending house healer or a roadside healer),
 * by the same step rule as the walking router (`findRoute`: `tryStep`, seams, warps, gates).
 *
 * - One breadth-first search per region, started from every heal point at once (the tiles beside
 *   each healer), so each tile gets the distance to its nearest heal and which heal that is.
 * - Steps are counted from the heal outward. The step rule is symmetric except for one-way
 *   ledges, so a tile below a ledge can read a few steps shorter than the walk back up; the
 *   measure is for finding long stretches, not for exact counts.
 * - Only tiles the player can reach from the region's arrival town count (a tile nobody can
 *   stand on is no stretch), with every gate open and every travel capability held, as at the
 *   region's end.
 */
import type { AreaId } from '../../contracts/ids';
import { CAPABILITIES, type Capability } from '../../contracts/world';
import {
  type AreaLookup,
  type CompiledArea,
  DIRECTIONS,
  elevationAt,
  gateAt,
  seamCrossing,
  tryStep,
  warpArrival,
  warpAt,
} from '../../engine/world/format';
import type { HealPoint } from './healPoints';

/**
 * A route stretch is "long" when some tile on it is more than this many steps from the nearest
 * heal point (owner decision v0.73). Rationale (planning/DECISIONS.md): the median walk between
 * neighbouring mending houses over the eight regions was 107 steps (49 houses, 2026-12-09),
 * rounded to 110. A tile farther than that from any heal is a longer walk than a typical
 * town-to-town leg. Per-region data: `planning/fix-guidance/STATUS.md`.
 */
export const LONG_STRETCH_STEPS = 110;

type Seed = { areaId: string; x: number; y: number };

interface Walk {
  /** Distance per area, per tile (y * width + x); -1 where not reached. */
  dist: Map<string, Int32Array>;
  /** The heal point each tile is nearest to (index into the points), per area. */
  from: Map<string, Int32Array>;
}

/** Tiles the search never enters: people and signs stand there. */
function blockersOf(area: CompiledArea): Set<number> {
  const s = new Set<number>();
  for (const o of area.objects) if (o.kind === 'npc' || o.kind === 'sign') s.add(o.y * area.width + o.x);
  return s;
}

/** A breadth-first walk over the region from every seed at once. */
function walk(
  seeds: readonly (Seed & { src: number })[],
  lookup: AreaLookup,
  inScope: (a: CompiledArea) => boolean,
  caps: ReadonlySet<Capability>,
): Walk {
  const scoped: AreaLookup = (id) => {
    const a = lookup(id);
    return a && inScope(a) ? a : undefined;
  };
  const dist = new Map<string, Int32Array>();
  const from = new Map<string, Int32Array>();
  const blockers = new Map<string, Set<number>>();
  const arrays = (a: CompiledArea) => {
    let d = dist.get(a.meta.id);
    let f = from.get(a.meta.id);
    if (!d || !f) {
      d = new Int32Array(a.width * a.height).fill(-1);
      f = new Int32Array(a.width * a.height).fill(-1);
      dist.set(a.meta.id, d);
      from.set(a.meta.id, f);
    }
    return { d, f };
  };
  const blockedIn = (a: CompiledArea) => {
    let b = blockers.get(a.meta.id);
    if (!b) {
      b = blockersOf(a);
      blockers.set(a.meta.id, b);
    }
    return b;
  };
  type Node = { area: CompiledArea; x: number; y: number; steps: number; src: number };
  const queue: Node[] = [];
  const visit = (area: CompiledArea, x: number, y: number, steps: number, src: number): boolean => {
    const { d, f } = arrays(area);
    const i = y * area.width + x;
    if ((d[i] as number) >= 0) return false;
    d[i] = steps;
    f[i] = src;
    return true;
  };
  for (const s of seeds) {
    const a = scoped(s.areaId as AreaId);
    if (a && visit(a, s.x, s.y, 0, s.src)) queue.push({ area: a, x: s.x, y: s.y, steps: 0, src: s.src });
  }
  // Steps are added per hop, and a hop is 1 or 2 tiles (a ledge jump): a plain queue keeps the
  // order close enough for the measure (see the header).
  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head] as Node;
    const z = elevationAt(cur.area, cur.x, cur.y);
    for (const dir of DIRECTIONS) {
      let target = cur.area;
      let fx = cur.x;
      let fy = cur.y;
      const crossing = seamCrossing(cur.area, cur.x, cur.y, dir, scoped);
      if (crossing) {
        target = crossing.area;
        fx = crossing.x;
        fy = crossing.y;
      }
      const blocked = blockedIn(target);
      const r = tryStep(target, fx, fy, z, dir, {
        caps,
        occupied: (ox, oy) => blocked.has(oy * target.width + ox),
      });
      if (!r.ok) continue;
      const steps = cur.steps + r.tiles;
      if (!visit(target, r.x, r.y, steps, cur.src)) continue;
      const gate = gateAt(target, r.x, r.y);
      const link = gate?.to ?? (gate ? undefined : warpAt(target, r.x, r.y)?.to);
      if (link) {
        const arrival = warpArrival(link, scoped);
        if (!arrival || !visit(arrival.area, arrival.x, arrival.y, steps, cur.src)) continue;
        queue.push({ area: arrival.area, x: arrival.x, y: arrival.y, steps, src: cur.src });
        continue;
      }
      queue.push({ area: target, x: r.x, y: r.y, steps, src: cur.src });
    }
  }
  return { dist, from };
}

/** The tiles beside each heal point's person, as seeds (index = the point). */
function seedsOf(points: readonly HealPoint[], lookup: AreaLookup): (Seed & { src: number })[] {
  const out: (Seed & { src: number })[] = [];
  points.forEach((p, src) => {
    const a = lookup(p.areaId as AreaId);
    const o = a?.objects.find((x) => x.kind === 'npc' && x.id === p.npc);
    if (!a || !o) return;
    for (const [dx, dy] of [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ] as const) {
      const x = o.x + dx;
      const y = o.y + dy;
      if (x >= 0 && y >= 0 && x < a.width && y < a.height) out.push({ areaId: p.areaId, x, y, src });
    }
  });
  return out;
}

/** One area's worst tiles. */
export interface Stretch {
  areaId: string;
  areaName: string;
  /** The farthest tile's distance to its nearest heal. */
  steps: number;
  /** The farthest tile. */
  x: number;
  y: number;
  /** Reachable route tiles in the area farther than the threshold. */
  over: number;
  /** Reachable route tiles in the area. */
  tiles: number;
  /** The nearest heal of the farthest tile: who and where. */
  nearest: string;
}

/** A region's heal coverage over its route tiles. */
export interface Coverage {
  regionId: string;
  /** The longest walk from a reachable route tile to its nearest heal. */
  worst: number;
  /** Per route area, its worst tile (areas in content order). */
  areas: Stretch[];
  /** Reachable route tiles no heal point reaches (with every gate open). */
  uncovered: number;
  /** Walks between neighbouring mending houses (each house to its nearest other house). */
  houseSpacing: number[];
}

/**
 * The heal coverage of `regionId`: `areas` are the compiled areas, `points` the heal points,
 * `start` the arrival town (the reachable tiles are those the player can walk to from it).
 */
export function healCoverage(
  regionId: string,
  areas: ReadonlyMap<string, CompiledArea>,
  points: readonly HealPoint[],
  start: string,
  threshold = LONG_STRETCH_STEPS,
): Coverage {
  const lookup: AreaLookup = (id) => areas.get(id);
  const inScope = (a: CompiledArea) => a.meta.regionId === regionId;
  const caps = new Set<Capability>(CAPABILITIES);
  const local = points.filter((p) => areas.get(p.areaId)?.meta.regionId === regionId);
  const near = walk(seedsOf(local, lookup), lookup, inScope, caps);
  // What the player can reach from the arrival town.
  const town = areas.get(start);
  const reach = town
    ? walk([{ areaId: start, x: town.spawn.x, y: town.spawn.y, src: 0 }], lookup, inScope, caps)
    : { dist: new Map<string, Int32Array>(), from: new Map<string, Int32Array>() };
  const out: Stretch[] = [];
  let worst = 0;
  let uncovered = 0;
  for (const a of areas.values()) {
    if (a.meta.regionId !== regionId || a.meta.kind !== 'route') continue;
    const r = reach.dist.get(a.meta.id);
    if (!r) continue;
    const d = near.dist.get(a.meta.id);
    const f = near.from.get(a.meta.id);
    let best: Stretch | null = null;
    let tiles = 0;
    let over = 0;
    for (let i = 0; i < r.length; i++) {
      if ((r[i] as number) < 0) continue;
      tiles++;
      const v = d ? (d[i] as number) : -1;
      if (v < 0) {
        uncovered++;
        continue;
      }
      if (v > threshold) over++;
      if (!best || v > best.steps) {
        const p = local[(f?.[i] as number) ?? -1];
        const where = p ? (areas.get(p.areaId)?.meta.name ?? p.areaId) : '?';
        best = {
          areaId: a.meta.id,
          areaName: a.meta.name,
          steps: v,
          x: i % a.width,
          y: Math.floor(i / a.width),
          over: 0,
          tiles: 0,
          nearest: p ? `${p.speaker} (${where})` : '?',
        };
      }
    }
    if (!best) continue;
    best.over = over;
    best.tiles = tiles;
    worst = Math.max(worst, best.steps);
    out.push(best);
  }
  // Mending house spacing: from each house, the walk to the nearest other house.
  const houses = local.filter((p) => !p.roadside);
  const houseSpacing: number[] = [];
  houses.forEach((h, i) => {
    const others = houses.filter((_, j) => j !== i);
    if (!others.length) return;
    const w = walk(
      seedsOf([h], lookup).map((s) => ({ ...s, src: 0 })),
      lookup,
      inScope,
      caps,
    );
    let min = Number.POSITIVE_INFINITY;
    for (const s of seedsOf(others, lookup)) {
      const a = areas.get(s.areaId);
      const v = a ? (w.dist.get(s.areaId)?.[s.y * a.width + s.x] ?? -1) : -1;
      if (v >= 0) min = Math.min(min, v);
    }
    if (Number.isFinite(min)) houseSpacing.push(min);
  });
  return { regionId, worst, areas: out, uncovered, houseSpacing };
}

/** The median of a list (0 for none). */
export function median(xs: readonly number[]): number {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? (s[m] as number) : ((s[m - 1] as number) + (s[m] as number)) / 2;
}
