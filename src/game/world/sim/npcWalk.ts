/**
 * Walking NPCs (track C1): a script's `moveActor` walks an NPC of the area one tile per step,
 * at the player's walk speed, facing each step's direction. Pure and clock-free like the
 * movement system: the scene passes elapsed milliseconds in.
 *
 * Collision: an NPC steps by the player's step rule (`tryStep`, no capabilities), stays in
 * its area (no seams, doors or gates), and may not step onto a tile another NPC, a sign or the
 * player takes. While stepping it holds both tiles; when the step ends it lets go of the one
 * behind, so the player may walk there and not onto its new tile. A step blocked by another
 * actor is retried every `SCRIPTED_RETRY_MS` up to `SCRIPTED_RETRIES` times (the actor may move
 * on), then skipped; a step into a wall is skipped at once. Scripts never hang on a blocked path.
 *
 * Positions are session state, never saved: they live as long as the area stays on screen.
 * When the scene drops an area (`retain`), its NPCs go back to their authored tiles.
 */
import type { AreaId } from '../../../contracts/ids';
import type { Capability } from '../../../contracts/world';
import {
  type AreaLookup,
  type CompiledArea,
  type Direction,
  elevationAt,
  flagsAt,
  type StepBlock,
  stepSpeed,
  tryStep,
} from '../../../engine/world/format';

/** How long a scripted actor waits before retrying a step another actor blocks (ms). */
export const SCRIPTED_RETRY_MS = 250;
/** Retries of a step another actor blocks, before the step is skipped. */
export const SCRIPTED_RETRIES = 4;

/** After a blocked scripted step: retry while another actor is in the way (it may move on), else skip. */
export function afterBlockedStep(reason: StepBlock | 'gate-closed', tries: number): 'retry' | 'skip' {
  return reason === 'occupied' && tries < SCRIPTED_RETRIES ? 'retry' : 'skip';
}

const NO_CAPS: ReadonlySet<Capability> = new Set();

export type NpcStep =
  | { ok: true; x: number; y: number; z: number; tiles: 1 | 2; durationMs: number }
  | { ok: false; reason: StepBlock };

/** One NPC step from (x, y, z) towards `dir`: where it lands and how long it takes, or why not. */
export function npcStep(
  area: CompiledArea,
  x: number,
  y: number,
  z: number,
  dir: Direction,
  occupied: (x: number, y: number) => boolean,
): NpcStep {
  const r = tryStep(area, x, y, z, dir, { caps: NO_CAPS, occupied });
  if (!r.ok) return { ok: false, reason: r.reason };
  const speed = stepSpeed('walk', flagsAt(area, x, y), flagsAt(area, r.x, r.y), NO_CAPS);
  return { ok: true, x: r.x, y: r.y, z: r.z, tiles: r.tiles, durationMs: (1000 / speed.tilesPerS) * r.tiles };
}

/** How an NPC is drawn: read by the actor stage. */
export interface NpcPose {
  /** The tile it stands on (the one it is leaving, mid-step). */
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** Its position in tiles, through the current step. */
  readonly px: number;
  readonly py: number;
  readonly facing: Direction;
  /** Mid-step (shows the walk cycle). */
  readonly walking: boolean;
  /** Distance walked in tiles, for the walk cycle frame. */
  readonly dist: number;
}

/** What the walks need from the world: the movement system's blockers and the player. */
export interface NpcWalkWorld {
  lookup: AreaLookup;
  /** An NPC, a sign or the player takes the tile. */
  occupied(area: CompiledArea, x: number, y: number): boolean;
  claim(area: CompiledArea, x: number, y: number): void;
  release(area: CompiledArea, x: number, y: number): void;
  /** The NPC's pose changed (the stage redraws it). */
  pose?(areaId: AreaId, id: string, pose: NpcPose): void;
}

interface Walk {
  path: readonly Direction[];
  i: number;
  tries: number;
  waitMs: number;
  step: {
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
    toZ: number;
    tiles: number;
    /** `dist` when the step started. */
    dist0: number;
  } | null;
  elapsedMs: number;
  durationMs: number;
  done: () => void;
}

interface LiveNpc {
  id: string;
  area: CompiledArea;
  x: number;
  y: number;
  z: number;
  px: number;
  py: number;
  facing: Direction;
  walking: boolean;
  dist: number;
  walk: Walk | null;
}

/** Safety bound on steps started per NPC in one update. */
const MAX_STEPS_PER_UPDATE = 8;

/** Every NPC moved or turned by a script, per area, in this session. */
export class NpcWalks {
  private readonly live = new Map<AreaId, Map<string, LiveNpc>>();
  private readonly walking = new Set<LiveNpc>();

  constructor(private readonly world: NpcWalkWorld) {}

  /** The live record of an NPC, made from its authored object on first use. */
  private npc(areaId: AreaId, id: string): LiveNpc | undefined {
    let byId = this.live.get(areaId);
    const known = byId?.get(id);
    if (known) return known;
    const area = this.world.lookup(areaId);
    const o = area?.objects.find((x) => x.kind === 'npc' && x.id === id);
    if (!area || o?.kind !== 'npc') return undefined;
    const n: LiveNpc = {
      id,
      area,
      x: o.x,
      y: o.y,
      z: elevationAt(area, o.x, o.y),
      px: o.x,
      py: o.y,
      facing: o.facing ?? 'down',
      walking: false,
      dist: 0,
      walk: null,
    };
    if (!byId) {
      byId = new Map();
      this.live.set(areaId, byId);
    }
    byId.set(id, n);
    return n;
  }

  /**
   * Walks NPC `id` of `areaId` along `path`; resolves when it is done. Null when the area has
   * no such NPC. A walk given to an NPC already walking replaces the rest of its path (its
   * step under way finishes first), and the earlier walk resolves.
   */
  move(areaId: AreaId, id: string, path: readonly Direction[]): Promise<void> | null {
    const n = this.npc(areaId, id);
    if (!n) return null;
    return new Promise<void>((done) => {
      const w = n.walk;
      if (w) {
        const before = w.done;
        w.path = path;
        w.i = 0;
        w.tries = 0;
        w.waitMs = 0;
        w.done = done;
        before();
        return;
      }
      n.walk = { path, i: 0, tries: 0, waitMs: 0, step: null, elapsedMs: 0, durationMs: 0, done };
      this.walking.add(n);
      this.advance(n, 0);
    });
  }

  /**
   * Adds a story actor (track STORY2: a rival who walks in) to `areaId` at (x, y): a live NPC
   * with no authored object, which then walks like any other. It holds its tile until `remove`.
   */
  spawn(area: CompiledArea, id: string, x: number, y: number, facing: Direction): void {
    let byId = this.live.get(area.meta.id);
    if (!byId) {
      byId = new Map();
      this.live.set(area.meta.id, byId);
    }
    const old = byId.get(id);
    if (old) this.remove(area.meta.id, id);
    const n: LiveNpc = {
      id,
      area,
      x,
      y,
      z: elevationAt(area, x, y),
      px: x,
      py: y,
      facing,
      walking: false,
      dist: 0,
      walk: null,
    };
    byId.set(id, n);
    this.world.claim(area, x, y);
    this.world.pose?.(area.meta.id, id, n);
  }

  /** Takes a spawned story actor away again (its walk, if any, ends at once). */
  remove(areaId: AreaId, id: string): boolean {
    const byId = this.live.get(areaId);
    const n = byId?.get(id);
    if (!byId || !n) return false;
    const w = n.walk;
    n.walk = null;
    this.walking.delete(n);
    if (w?.step) this.world.release(n.area, w.step.toX, w.step.toY);
    this.world.release(n.area, n.x, n.y);
    byId.delete(id);
    w?.done();
    return true;
  }

  /** Turns NPC `id` of `areaId` (its own facing, kept after talk turns end). */
  face(areaId: AreaId, id: string, dir: Direction): boolean {
    const n = this.npc(areaId, id);
    if (!n) return false;
    n.facing = dir;
    this.world.pose?.(areaId, id, n);
    return true;
  }

  /** The id of the NPC standing at (x, y) of `areaId` now: a moved NPC at its new tile. */
  at(areaId: AreaId, x: number, y: number): string | undefined {
    const byId = this.live.get(areaId);
    if (byId) for (const n of byId.values()) if (n.x === x && n.y === y) return n.id;
    const area = this.world.lookup(areaId);
    const o = area?.objects.find((o) => o.kind === 'npc' && o.x === x && o.y === y && !byId?.has(o.id));
    return o?.id;
  }

  /** Where NPC `id` of `areaId` stands now, and its own facing. */
  place(areaId: AreaId, id: string): { x: number; y: number; facing: Direction } | undefined {
    const n = this.live.get(areaId)?.get(id);
    if (n) return { x: n.x, y: n.y, facing: n.facing };
    const o = this.world.lookup(areaId)?.objects.find((o) => o.kind === 'npc' && o.id === id);
    return o?.kind === 'npc' ? { x: o.x, y: o.y, facing: o.facing ?? 'down' } : undefined;
  }

  /** Advances every walk by `dtMs`. */
  update(dtMs: number): void {
    for (const n of this.walking) this.advance(n, dtMs);
  }

  /** Sends every NPC's pose to the world again (the stage rebuilt an area). */
  repose(): void {
    const pose = this.world.pose;
    if (!pose) return;
    for (const [areaId, byId] of this.live) for (const n of byId.values()) pose(areaId, n.id, n);
  }

  /**
   * Forgets the NPCs of areas not kept: they are back at their authored tiles when the area
   * is built again. Their walks end at once (the scripts waiting on them go on).
   */
  retain(keep: (id: AreaId) => boolean): void {
    for (const [areaId, byId] of this.live) {
      if (keep(areaId)) continue;
      this.live.delete(areaId);
      for (const n of byId.values()) {
        const w = n.walk;
        n.walk = null;
        this.walking.delete(n);
        w?.done();
      }
    }
  }

  private advance(n: LiveNpc, dtMs: number): void {
    let remaining = dtMs;
    let started = 0;
    for (;;) {
      const w = n.walk;
      if (!w) break;
      const s = w.step;
      if (s) {
        const need = w.durationMs - w.elapsedMs;
        if (remaining < need) {
          w.elapsedMs += remaining;
          const t = w.elapsedMs / w.durationMs;
          n.px = s.fromX + (s.toX - s.fromX) * t;
          n.py = s.fromY + (s.toY - s.fromY) * t;
          n.dist = s.dist0 + t * s.tiles;
          break;
        }
        remaining -= need;
        w.step = null;
        this.world.release(n.area, s.fromX, s.fromY);
        n.x = n.px = s.toX;
        n.y = n.py = s.toY;
        n.z = s.toZ;
        n.dist = s.dist0 + s.tiles;
        n.walking = false;
        continue;
      }
      if (w.waitMs > 0) {
        const t = Math.min(w.waitMs, remaining);
        w.waitMs -= t;
        remaining -= t;
        if (w.waitMs > 0) break;
      }
      const dir = w.path[w.i];
      if (dir === undefined || started >= MAX_STEPS_PER_UPDATE) {
        if (dir !== undefined) break;
        n.walk = null;
        this.walking.delete(n);
        w.done();
        break;
      }
      n.facing = dir;
      const r = npcStep(n.area, n.x, n.y, n.z, dir, (x, y) => this.world.occupied(n.area, x, y));
      if (r.ok) {
        this.world.claim(n.area, r.x, r.y);
        w.step = { fromX: n.x, fromY: n.y, toX: r.x, toY: r.y, toZ: r.z, tiles: r.tiles, dist0: n.dist };
        w.elapsedMs = 0;
        w.durationMs = r.durationMs;
        w.i++;
        w.tries = 0;
        n.walking = true;
        started++;
      } else if (afterBlockedStep(r.reason, w.tries) === 'retry') {
        w.tries++;
        w.waitMs = SCRIPTED_RETRY_MS;
      } else {
        w.i++;
        w.tries = 0;
      }
    }
    this.world.pose?.(n.area.meta.id, n.id, n);
  }
}

/** Where a story actor appears and the walk that brings it next to the player (`entryPlan`). */
export interface EntryPlan {
  x: number;
  y: number;
  /** The way it faces when it appears (towards the player). */
  facing: Direction;
  /** Steps towards the player; it ends beside the player, facing them. */
  path: Direction[];
  /** The side it comes from (the player turns that way). */
  from: Direction;
}

const BACK: Readonly<Record<Direction, Direction>> = { up: 'down', down: 'up', left: 'right', right: 'left' };

/**
 * Plans a story actor's entrance (track STORY2): it appears up to `steps` tiles from the player
 * on the side `from` and walks straight to the tile beside the player. When that side is
 * blocked sooner, the other sides are tried and the longest clear line wins (`from` first on
 * ties). Never null: with every side blocked it appears beside the player on the `from` side.
 */
export function entryPlan(
  area: CompiledArea,
  player: { x: number; y: number },
  from: Direction,
  steps: number,
  occupied: (x: number, y: number) => boolean,
): EntryPlan {
  const order: Direction[] = [
    from,
    ...(['down', 'left', 'right', 'up'] as Direction[]).filter((d) => d !== from),
  ];
  let best: { dir: Direction; tiles: { x: number; y: number; z: number }[] } | null = null;
  for (const dir of order) {
    const tiles: { x: number; y: number; z: number }[] = [];
    let x = player.x;
    let y = player.y;
    let z = elevationAt(area, x, y);
    for (let i = 0; i < Math.max(1, steps); i++) {
      const r = npcStep(area, x, y, z, dir, occupied);
      // One tile per step only: a ledge hop would make the walk back impossible.
      if (!r.ok || r.tiles !== 1) break;
      x = r.x;
      y = r.y;
      z = r.z;
      tiles.push({ x, y, z });
    }
    if (!best || tiles.length > best.tiles.length) best = { dir, tiles };
    if (tiles.length >= Math.max(1, steps)) break;
  }
  const dir = best?.dir ?? from;
  const tiles = best?.tiles ?? [];
  const last = tiles.at(-1);
  if (!last) {
    const d = DIR_STEP[from];
    return { x: player.x + d.dx, y: player.y + d.dy, facing: BACK[from], path: [], from };
  }
  return {
    x: last.x,
    y: last.y,
    facing: BACK[dir],
    path: Array.from({ length: tiles.length - 1 }, () => BACK[dir]),
    from: dir,
  };
}

const DIR_STEP: Readonly<Record<Direction, { dx: number; dy: number }>> = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};
