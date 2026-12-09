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
  DIR_DELTA,
  type Direction,
  elevationAt,
  flagsAt,
  gateAt,
  inBounds,
  type StepBlock,
  stepSpeed,
  tryStep,
  warpAt,
} from '../../../engine/world/format';

/** How long a scripted actor waits before retrying a step another actor blocks (ms). */
export const SCRIPTED_RETRY_MS = 250;
/** Retries of a step another actor blocks, before the step is skipped. */
export const SCRIPTED_RETRIES = 4;

/** After a blocked scripted step: retry while another actor is in the way (it may move on), else skip. */
export function afterBlockedStep(
  reason: StepBlock | 'gate-closed' | 'board',
  tries: number,
): 'retry' | 'skip' {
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

// ---- Wandering (track NPC-CORE) -------------------------------------------------------------

/** A wanderer's pause between strolls, in ms: from `WANDER_IDLE_MS[0]` up to `[1]`. */
export const WANDER_IDLE_MS = [1600, 4200] as const;
const WANDER_DIRS: readonly Direction[] = ['up', 'down', 'left', 'right'];

/**
 * A deterministic roll (an unsigned 32-bit integer) for the `n`-th decision of NPC `id` in
 * `areaId`, from the session's `seed`: the same seed walks every wanderer the same way, so tests
 * can replay it. FNV-1a over the key, then a final avalanche.
 */
export function wanderRoll(seed: number, areaId: string, id: string, n: number): number {
  let h = 0x811c9dc5 ^ (seed >>> 0);
  const key = `${areaId}/${id}/${n}`;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 0x01000193);
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/**
 * Tiles a wanderer never steps onto: every warp and gate tile, and the tile in front of each
 * warp or gate (where an arriving player steps out, and where a player walks to use it). Keyed
 * `y * width + x`.
 */
export function wanderForbidden(area: CompiledArea): Set<number> {
  const out = new Set<number>();
  const add = (x: number, y: number) => {
    if (inBounds(area, x, y)) out.add(y * area.width + x);
  };
  const around = (x: number, y: number) => {
    add(x, y);
    for (const d of WANDER_DIRS) add(x + DIR_DELTA[d].dx, y + DIR_DELTA[d].dy);
  };
  for (const w of area.warps) around(w.x, w.y);
  for (const g of area.gates) {
    const [gx, gy, gw, gh] = g.rect;
    for (let y = gy; y < gy + gh; y++) for (let x = gx; x < gx + gw; x++) around(x, y);
  }
  return out;
}

/** Whether a wanderer with home `home` and `radius` may step onto (x, y) of `area`. */
export function wanderAllowed(
  area: CompiledArea,
  forbidden: ReadonlySet<number>,
  home: { x: number; y: number },
  radius: number,
  x: number,
  y: number,
): boolean {
  if (!inBounds(area, x, y)) return false;
  if (Math.abs(x - home.x) > radius || Math.abs(y - home.y) > radius) return false;
  if (forbidden.has(y * area.width + x)) return false;
  return !warpAt(area, x, y) && !gateAt(area, x, y);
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
  /** Wanderers hold still while this holds (a dialogue, a script, a battle). */
  paused?(): boolean;
  /** The seed of the wanderers' rolls (default 0). */
  seed?: number;
  /**
   * Whether the standing NPC `id` steps aside for the player like a wanderer (PERFBAL; speedrun-g:
   * a beaten trainer stood on a 1-tile beach path). The scene answers true for beaten trainers.
   */
  mayYield?(areaId: AreaId, id: string): boolean;
  /**
   * Whether the authored NPC `id` is there now (track TOWNLIFE-CORE: an NPC with a `when`).
   * Absent: every NPC is there.
   */
  present?(areaId: AreaId, id: string): boolean;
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
  /** Set for an NPC with `wander`: its home tile, radius and the time to its next stroll. */
  wander?: { home: { x: number; y: number }; radius: number; idleMs: number; n: number };
}

/** Safety bound on steps started per NPC in one update. */
const MAX_STEPS_PER_UPDATE = 8;

/** Every NPC moved or turned by a script, per area, in this session. */
export class NpcWalks {
  private readonly live = new Map<AreaId, Map<string, LiveNpc>>();
  private readonly walking = new Set<LiveNpc>();
  /** Wandering NPCs of the areas on screen, and each area's forbidden tiles. */
  private readonly wanderers = new Set<LiveNpc>();
  private readonly forbidden = new Map<AreaId, Set<number>>();

  constructor(private readonly world: NpcWalkWorld) {}

  /**
   * Starts the wanderers (NPCs with `wander`) of the given areas, the ones on screen; those of
   * other areas stop (and `retain` sends them home). Safe to call every time the views change.
   */
  wanderIn(areaIds: Iterable<AreaId>): void {
    const keep = new Set(areaIds);
    for (const n of this.wanderers) if (!keep.has(n.area.meta.id)) this.wanderers.delete(n);
    for (const areaId of keep) {
      const area = this.world.lookup(areaId);
      if (!area) continue;
      for (const o of area.objects) {
        if (o.kind !== 'npc' || !o.wander || o.wander.radius < 1) continue;
        const n = this.npc(areaId, o.id);
        if (!n || this.wanderers.has(n)) continue;
        n.wander ??= { home: { x: o.x, y: o.y }, radius: o.wander.radius, idleMs: 0, n: 0 };
        n.wander.idleMs = this.idleFor(n);
        this.wanderers.add(n);
      }
    }
  }

  /** Whether NPC `id` of `areaId` wanders (and is wandering now). */
  isWandering(areaId: AreaId, id: string): boolean {
    const n = this.live.get(areaId)?.get(id);
    return !!n && this.wanderers.has(n);
  }

  /**
   * The player pushes into a wanderer (or an NPC `mayYield` lets step aside, such as a beaten
   * trainer) standing at (x, y) of `areaId` from (fromX, fromY): the NPC swaps places with the player, walking to the player's tile over `durationMs` (the
   * playtest complaint "NPCs block the road"). False, and nothing changes, when no idle
   * wanderer stands there.
   */
  yieldTo(areaId: AreaId, x: number, y: number, fromX: number, fromY: number, durationMs: number): boolean {
    let n = [...(this.live.get(areaId)?.values() ?? [])].find((m) => m.x === x && m.y === y);
    if (!n) {
      // An NPC not yet moved stands on its authored tile.
      const o = this.world.lookup(areaId)?.objects.find((m) => m.kind === 'npc' && m.x === x && m.y === y);
      const at = o ? this.npc(areaId, o.id) : undefined;
      if (at && at.x === x && at.y === y) n = at;
    }
    if (!n || n.walk) return false;
    if (!this.wanderers.has(n) && !this.world.mayYield?.(areaId, n.id)) return false;
    const dx = fromX - x;
    const dy = fromY - y;
    if (Math.abs(dx) + Math.abs(dy) !== 1) return false;
    const dir = WANDER_DIRS.find((d) => DIR_DELTA[d].dx === dx && DIR_DELTA[d].dy === dy) as Direction;
    this.world.release(n.area, x, y);
    this.world.claim(n.area, fromX, fromY);
    n.facing = dir;
    n.walking = true;
    n.walk = {
      path: [],
      i: 0,
      tries: 0,
      waitMs: 0,
      step: {
        fromX: x,
        fromY: y,
        toX: fromX,
        toY: fromY,
        toZ: elevationAt(n.area, fromX, fromY),
        tiles: 1,
        dist0: n.dist,
      },
      elapsedMs: 0,
      durationMs: Math.max(1, durationMs),
      done: () => undefined,
    };
    this.walking.add(n);
    if (n.wander) n.wander.idleMs = this.idleFor(n);
    this.world.pose?.(n.area.meta.id, n.id, n);
    return true;
  }

  private idleFor(n: LiveNpc): number {
    const w = n.wander;
    if (!w) return 0;
    const r = wanderRoll(this.world.seed ?? 0, n.area.meta.id, n.id, w.n++);
    return WANDER_IDLE_MS[0] + (r % (WANDER_IDLE_MS[1] - WANDER_IDLE_MS[0]));
  }

  private forbiddenOf(area: CompiledArea): Set<number> {
    let f = this.forbidden.get(area.meta.id);
    if (!f) {
      f = wanderForbidden(area);
      this.forbidden.set(area.meta.id, f);
    }
    return f;
  }

  /** One wanderer's idle time passes; at its end it tries one step in a rolled direction. */
  private stroll(n: LiveNpc, dtMs: number): void {
    const w = n.wander;
    if (!w || n.walk) return;
    w.idleMs -= dtMs;
    if (w.idleMs > 0) return;
    const r = wanderRoll(this.world.seed ?? 0, n.area.meta.id, n.id, w.n++);
    // Strays drift home: past half the radius, half the rolls point back.
    const off = { dx: n.x - w.home.x, dy: n.y - w.home.y };
    let dir = WANDER_DIRS[r % 4] as Direction;
    if ((r >>> 8) % 2 === 0 && Math.max(Math.abs(off.dx), Math.abs(off.dy)) * 2 > w.radius)
      dir =
        Math.abs(off.dx) >= Math.abs(off.dy) ? (off.dx > 0 ? 'left' : 'right') : off.dy > 0 ? 'up' : 'down';
    w.idleMs = this.idleFor(n);
    const tx = n.x + DIR_DELTA[dir].dx;
    const ty = n.y + DIR_DELTA[dir].dy;
    if (!wanderAllowed(n.area, this.forbiddenOf(n.area), w.home, w.radius, tx, ty)) {
      // A blocked stroll only turns the NPC, as a person looking around.
      n.facing = dir;
      this.world.pose?.(n.area.meta.id, n.id, n);
      return;
    }
    if (this.world.occupied(n.area, tx, ty)) return;
    const s = npcStep(n.area, n.x, n.y, n.z, dir, (x, y) => this.world.occupied(n.area, x, y));
    if (!s.ok || s.tiles !== 1) {
      n.facing = dir;
      this.world.pose?.(n.area.meta.id, n.id, n);
      return;
    }
    n.walk = {
      path: [dir],
      i: 0,
      tries: 0,
      waitMs: 0,
      step: null,
      elapsedMs: 0,
      durationMs: 0,
      done: () => undefined,
    };
    this.walking.add(n);
    this.advance(n, 0);
    // A stroll never waits on a blocked tile: drop the rest if it did not start.
    if (n.walk && !n.walk.step) {
      n.walk = null;
      this.walking.delete(n);
    }
  }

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

  /** Whether NPC `id` of `areaId` is mid-walk now. */
  isWalking(areaId: AreaId, id: string): boolean {
    return Boolean(this.live.get(areaId)?.get(id)?.walk);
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
    const o = area?.objects.find(
      (o) =>
        o.kind === 'npc' &&
        o.x === x &&
        o.y === y &&
        !byId?.has(o.id) &&
        (this.world.present?.(areaId, o.id) ?? true),
    );
    return o?.id;
  }

  /** Where NPC `id` of `areaId` stands now, and its own facing. */
  place(areaId: AreaId, id: string): { x: number; y: number; facing: Direction } | undefined {
    const n = this.live.get(areaId)?.get(id);
    if (n) return { x: n.x, y: n.y, facing: n.facing };
    const o = this.world.lookup(areaId)?.objects.find((o) => o.kind === 'npc' && o.id === id);
    return o?.kind === 'npc' ? { x: o.x, y: o.y, facing: o.facing ?? 'down' } : undefined;
  }

  /** Advances every walk by `dtMs`, and the wanderers' strolls unless paused. */
  update(dtMs: number): void {
    for (const n of this.walking) this.advance(n, dtMs);
    if (this.wanderers.size === 0 || this.world.paused?.()) return;
    for (const n of this.wanderers) this.stroll(n, dtMs);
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
        this.wanderers.delete(n);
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
