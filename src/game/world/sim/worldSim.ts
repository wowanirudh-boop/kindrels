/**
 * The overworld movement system (world-regions draft §3.1): grid-locked, tweened steps for the
 * player, sampled at each step boundary; seams, warps (doors) and region gates. Pure and
 * clock-free: the scene passes elapsed milliseconds in, so tests drive it frame by frame.
 *
 * Time left over when a step ends goes into the next step, so frame timing never slows a
 * held run, and no transition resets the movement mode or a step in progress: a seam is
 * crossed mid-step, and a warp or gate places the player and lets the next step start in
 * the same update.
 */
import { TILE_FLAGS } from '../../../contracts/area';
import type { AreaId } from '../../../contracts/ids';
import type { Capability, FlagState } from '../../../contracts/world';
import { evalScriptExpr } from '../../../engine/script/expr';
import {
  type AreaLookup,
  type CompiledArea,
  type CompiledGate,
  DIR_DELTA,
  type Direction,
  elevationAt,
  flagsAt,
  gateAt,
  type MoveMode,
  type StepBlock,
  type StepKind,
  seamCrossing,
  stepSpeed,
  tryStep,
  warpArrival,
  warpAt,
} from '../../../engine/world/format';
import { blockingObjects } from '../../../engine/world/validate';
import { afterBlockedStep, SCRIPTED_RETRY_MS } from './npcWalk';

/** Why a step did not start: the step rule's reasons, a closed gate, or a boarding to confirm. */
export type WorldBlock = StepBlock | 'gate-closed' | 'board';

/** A step from a dry tile onto water (boarding the skiff). */
export function boards(
  from: CompiledArea,
  fx: number,
  fy: number,
  to: CompiledArea,
  tx: number,
  ty: number,
): boolean {
  return (flagsAt(from, fx, fy) & TILE_FLAGS.WATER) === 0 && (flagsAt(to, tx, ty) & TILE_FLAGS.WATER) !== 0;
}

/** What the player wants at a step boundary. */
export interface Intent {
  dir: Direction | null;
  run: boolean;
  /** Other held directions, taken in order when `dir` is blocked (track FIX-MOVEMENT). */
  alt?: readonly Direction[];
}

export type TransitionKind = 'seam' | 'warp' | 'gate';

export interface StepStartEvent {
  areaId: AreaId;
  from: { x: number; y: number };
  to: { x: number; y: number };
  kind: StepKind;
  mode: MoveMode;
  durationMs: number;
  /** Simulation time when the step started (ms since the sim was created). */
  atMs: number;
}

export interface AreaChangeEvent {
  from: AreaId;
  to: AreaId;
  via: TransitionKind;
  /** For a seam: add to an old-frame position to get the new frame's. */
  shift?: { dx: number; dy: number };
  atMs: number;
}

export interface WorldSimListeners {
  stepStart?(e: StepStartEvent): void;
  /** A finished step (the `step` world event: distance in tiles). */
  stepEnd?(e: { areaId: AreaId; x: number; y: number; distance: number }): void;
  areaChange?(e: AreaChangeEvent): void;
  /** `capability`: the travel capability a `capability` block needs (FIX-PROGRESS: the block says why). */
  blocked?(e: { dir: Direction; reason: WorldBlock; gate?: CompiledGate; capability?: Capability }): void;
}

export interface WorldSimOptions {
  lookup: AreaLookup;
  start: { areaId: AreaId; x: number; y: number; facing?: Direction };
  /** The player's capabilities (from travel items); read at every step. */
  caps?: () => ReadonlySet<Capability>;
  /** The `flags` save slice, for gates that open on a flag. */
  flags?: () => FlagState;
  /** Overrides gate openness (the travel system's expedition lock); defaults to the gate's flag. */
  gateOpen?: (gate: CompiledGate) => boolean;
  /** Skate mode when running and the `skate` capability is held. */
  skates?: () => boolean;
  /**
   * Ask before boarding (PERFBAL, integrator ruling; speedrun-g bug 6: a Down step off a pier
   * silently put the player in open water). When it returns true, a step by input from a dry
   * tile onto water is blocked with reason `board`, so the host can ask "Board the skiff?". A
   * scripted walk (`walkPath`, which the host uses after Yes) is never asked. Absent: board at once.
   */
  askBoard?: () => boolean;
  /**
   * The player has pushed into an NPC at (x, y) of `area` for `YIELD_AFTER_MS` (track NPC-CORE):
   * a wandering NPC may swap places, walking to the player's tile over `durationMs`. True when
   * it did (the tile is free now).
   */
  yieldTile?: (
    area: CompiledArea,
    x: number,
    y: number,
    from: { x: number; y: number },
    durationMs: number,
  ) => boolean;
  /**
   * The exit brake (track FIX-MOVEMENT; speedrun-iron-capital: "running overshoots map exits").
   * When set, a run held from earlier steps stops on the last tile before it would leave the
   * area (a seam, a region gate, or a warp on the map edge) for this many ms; still held, it
   * goes on, and a fresh press crosses at once. Doors inside a map and walks are never braked.
   * Absent or 0: no brake (the engine default; held runs carry across every transition).
   */
  exitPauseMs?: () => number;
  listeners?: WorldSimListeners;
}

/**
 * How long the player pushes into a wandering NPC before it swaps places (ms): long enough that
 * a tap only turns the player to face it (to talk), short enough that a road is never blocked.
 */
export const YIELD_AFTER_MS = 300;

/**
 * Boarding from a carried walk (track FIX-MOVEMENT; speedrun-tidewater: "Board the skiff?" opened
 * on every walk out of Stiltmoor's healer and along the boardwalk edge): a walk or run that
 * reaches the water's edge stops there silently, and asks only if the player keeps pushing toward
 * the water this long (ms). A fresh press or tap toward the water from standing still asks at once.
 */
export const BOARD_PUSH_MS = 450;

interface Step {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  toZ: number;
  fromZ: number;
  kind: StepKind;
  mode: MoveMode;
  durationMs: number;
  elapsedMs: number;
  tiles: number;
}

/** A walk a script gives the player (`moveActor { actor: 'player' }`), in place of input. */
interface ScriptedWalk {
  path: readonly Direction[];
  i: number;
  tries: number;
  waitMs: number;
  done: () => void;
}

/** Safety bound on steps started in one update (a long frame at skate speed). */
const MAX_STEPS_PER_UPDATE = 16;
const NO_CAPS: ReadonlySet<Capability> = new Set();

export class WorldSim {
  area: CompiledArea;
  x: number;
  y: number;
  z: number;
  facing: Direction;
  /** The mode of the current or last step. */
  mode: MoveMode = 'walk';
  private step: Step | null = null;
  private clockMs = 0;
  /**
   * Tiles taken by NPCs and signs, per area (from `blockingObjects`, built on first use). A
   * walking NPC moves its entry (`claimTile` / `releaseTile`); `retainBlockers` drops an area,
   * which brings it back to its authored state.
   */
  private readonly blockerSets = new Map<AreaId, { area: CompiledArea; tiles: Set<number> }>();
  private blockers: Set<number>;
  private scripted: ScriptedWalk | null = null;
  private lastBlock: WorldBlock = 'solid';
  /** Where the player said No to boarding (`area:x,y:dir`); not asked again there. */
  private boardDeclined: string | null = null;
  /** The NPC tile the player is pushing into, and since when (sim ms). */
  private pushing: { areaId: AreaId; x: number; y: number; sinceMs: number } | null = null;
  private readonly opts: WorldSimOptions;
  /** Input steps taken since the player last stood idle (no direction wanted). */
  private chain = 0;
  /** A push toward the water: where, since when, and whether it came from a carried walk. */
  private boardPush: { key: string; sinceMs: number; carried: boolean } | null = null;
  /** Where a run is held at an exit, and since when (sim ms). */
  private exitWait: { key: string; sinceMs: number } | null = null;

  constructor(opts: WorldSimOptions) {
    this.opts = opts;
    const area = opts.lookup(opts.start.areaId);
    if (!area) throw new Error(`unknown start area "${opts.start.areaId}"`);
    this.area = area;
    this.x = opts.start.x;
    this.y = opts.start.y;
    this.z = elevationAt(area, this.x, this.y);
    this.facing = opts.start.facing ?? 'down';
    this.blockers = this.blockersOf(area);
  }

  /** Whether an NPC with a `when` is present now (track TOWNLIFE-CORE). */
  private present(area: CompiledArea, o: CompiledArea['objects'][number]): boolean {
    if (o.kind !== 'npc' || o.when === undefined) return true;
    return evalScriptExpr(o.when, this.opts.flags?.() ?? {}, area.meta.regionId);
  }

  /**
   * Re-reads the NPCs with a `when` (track TOWNLIFE-CORE): one that has stepped aside frees its
   * tile, one that has arrived takes it. The scene calls this a few times a second.
   */
  refreshPresence(): void {
    for (const { area, tiles } of this.blockerSets.values())
      for (const o of area.objects) {
        if (o.kind !== 'npc' || o.when === undefined) continue;
        const i = o.y * area.width + o.x;
        if (this.present(area, o)) tiles.add(i);
        else tiles.delete(i);
      }
  }

  private blockersOf(area: CompiledArea): Set<number> {
    const e = this.blockerSets.get(area.meta.id);
    if (e && e.area === area) return e.tiles;
    const tiles = blockingObjects(area, (o) => this.present(area, o));
    this.blockerSets.set(area.meta.id, { area, tiles });
    return tiles;
  }

  /** Whether an NPC or a sign takes the tile (x, y) of `area`. */
  blockedAt(area: CompiledArea, x: number, y: number): boolean {
    return this.blockersOf(area).has(y * area.width + x);
  }

  /** A walking NPC takes the tile (x, y) of `area`: the player may not step there. */
  claimTile(area: CompiledArea, x: number, y: number): void {
    this.blockersOf(area).add(y * area.width + x);
  }

  /** A walking NPC has left the tile (x, y) of `area`. */
  releaseTile(area: CompiledArea, x: number, y: number): void {
    this.blockersOf(area).delete(y * area.width + x);
  }

  /** Forgets the blockers of areas not kept (they are rebuilt from the authored objects). */
  retainBlockers(keep: (id: AreaId) => boolean): void {
    for (const id of this.blockerSets.keys())
      if (!keep(id) && id !== this.area.meta.id) this.blockerSets.delete(id);
  }

  /** Whether the player stands on, or is stepping onto or off, the tile (x, y) of `areaId`. */
  occupies(areaId: AreaId, x: number, y: number): boolean {
    if (this.area.meta.id !== areaId) return false;
    if (x === this.x && y === this.y) return true;
    const s = this.step;
    return s !== null && ((s.toX === x && s.toY === y) || (s.fromX === x && s.fromY === y));
  }

  /** Turns the player (a script's `face`); ignored mid-step. */
  turn(dir: Direction): void {
    if (!this.step) this.facing = dir;
  }

  /**
   * Walks the player along `path` in place of input (a script's `moveActor`), at walk speed.
   * A step blocked by another actor is retried a few times, then skipped, like an NPC's; any
   * other blocked step is skipped at once. `done` is called when the path is over (or the
   * walk is replaced or cut short by `place`).
   */
  walkPath(path: readonly Direction[], done: () => void): void {
    const before = this.scripted;
    this.scripted = { path, i: 0, tries: 0, waitMs: 0, done };
    before?.done();
  }

  /** The player said No to boarding facing `dir` here: holding the key does not ask again. */
  declineBoard(dir: Direction): void {
    this.boardDeclined = this.boardKey(dir);
  }

  private boardKey(dir: Direction): string {
    return `${this.area.meta.id}:${this.x},${this.y}:${dir}`;
  }

  get scriptedWalk(): boolean {
    return this.scripted !== null;
  }

  get timeMs(): number {
    return this.clockMs;
  }

  get moving(): boolean {
    return this.step !== null;
  }

  /** The player's position in tiles, interpolated through the current step. */
  position(): { x: number; y: number; z: number } {
    const s = this.step;
    if (!s) return { x: this.x, y: this.y, z: this.z };
    const t = Math.min(1, s.elapsedMs / s.durationMs);
    // Elevation follows the step: up at its start onto higher ground, down at its end.
    const z = s.toZ > s.fromZ ? s.toZ : t < 1 ? s.fromZ : s.toZ;
    return { x: s.fromX + (s.toX - s.fromX) * t, y: s.fromY + (s.toY - s.fromY) * t, z };
  }

  /** Advances by `dtMs`, asking `intent` for input at each step boundary. */
  update(dtMs: number, intent: () => Intent): void {
    let remaining = Math.max(0, dtMs);
    let started = 0;
    for (;;) {
      const s = this.step;
      if (s) {
        const need = s.durationMs - s.elapsedMs;
        if (remaining < need) {
          s.elapsedMs += remaining;
          this.clockMs += remaining;
          return;
        }
        remaining -= need;
        this.clockMs += need;
        this.finishStep(s);
        continue;
      }
      if (started >= MAX_STEPS_PER_UPDATE) break;
      const sc = this.scripted;
      if (sc) {
        if (sc.waitMs > 0) {
          const w = Math.min(sc.waitMs, remaining);
          sc.waitMs -= w;
          remaining -= w;
          this.clockMs += w;
          if (sc.waitMs > 0) break;
        }
        const dir = sc.path[sc.i];
        if (dir === undefined) {
          this.scripted = null;
          sc.done();
          continue;
        }
        if (this.startStep(dir, false)) {
          sc.i++;
          sc.tries = 0;
          started++;
        } else if (afterBlockedStep(this.lastBlock, sc.tries) === 'retry') {
          sc.tries++;
          sc.waitMs = SCRIPTED_RETRY_MS;
        } else {
          sc.i++;
          sc.tries = 0;
        }
        continue;
      }
      const want = intent();
      if (!want.dir) {
        this.chain = 0;
        this.exitWait = null;
        this.boardPush = null;
        break;
      }
      const dir = this.pickDir(want);
      if (this.holdAtExit(dir, want.run)) break;
      if (!this.startStep(dir, want.run)) {
        this.chain = 0;
        break;
      }
      this.chain++;
      started++;
    }
    // Idle time is not banked: the next press starts a fresh step.
    this.clockMs += remaining;
  }

  /**
   * The wanted direction, or the first alternative held with it when that one is blocked and
   * the alternative is open (a hold along a wall slides instead of stopping).
   */
  private pickDir(want: Intent): Direction {
    const dir = want.dir as Direction;
    if (!want.alt?.length || this.stepOpen(dir)) return dir;
    return want.alt.find((d) => this.stepOpen(d)) ?? dir;
  }

  /** Would a step `dir` start now? No side effects (no turn, no listener, no NPC push). */
  private stepOpen(dir: Direction): boolean {
    let area = this.area;
    let fx = this.x;
    let fy = this.y;
    const crossing = seamCrossing(area, fx, fy, dir, this.opts.lookup);
    if (crossing) {
      area = crossing.area;
      fx = crossing.x;
      fy = crossing.y;
    }
    const blockers = area === this.area ? this.blockers : this.blockersOf(area);
    const occupied = (ox: number, oy: number) => blockers.has(oy * area.width + ox);
    const r = tryStep(area, fx, fy, this.z, dir, { caps: this.caps(), occupied });
    if (!r.ok) return false;
    const gate = gateAt(area, r.x, r.y);
    if (gate && !this.isGateOpen(gate)) return false;
    return !(this.opts.askBoard?.() && boards(this.area, this.x, this.y, area, r.x, r.y));
  }

  /** Does the step `dir` leave the area by an exit (a seam, a gate, a warp on the map edge)? */
  private leavesArea(dir: Direction): boolean {
    if (seamCrossing(this.area, this.x, this.y, dir, this.opts.lookup)) return true;
    const tx = this.x + DIR_DELTA[dir].dx;
    const ty = this.y + DIR_DELTA[dir].dy;
    if (gateAt(this.area, tx, ty)) return true;
    if (!warpAt(this.area, tx, ty)) return false;
    return tx <= 0 || ty <= 0 || tx >= this.area.width - 1 || ty >= this.area.height - 1;
  }

  /**
   * The exit brake (`exitPauseMs`): true while a run carried from earlier steps waits on the
   * last tile before an exit. The player faces the exit meanwhile.
   */
  private holdAtExit(dir: Direction, run: boolean): boolean {
    const pause = this.opts.exitPauseMs?.() ?? 0;
    if (pause <= 0 || !run || this.chain === 0 || !this.leavesArea(dir) || !this.stepOpen(dir)) {
      this.exitWait = null;
      return false;
    }
    const key = `${this.area.meta.id}:${this.x},${this.y}:${dir}`;
    if (this.exitWait?.key !== key) {
      this.exitWait = { key, sinceMs: this.clockMs };
      this.facing = dir;
      return true;
    }
    if (this.clockMs - this.exitWait.sinceMs < pause) return true;
    this.exitWait = null;
    return false;
  }

  /** Places the player (new game, respawn, script warp) and cancels any step. */
  place(areaId: AreaId, x: number, y: number, facing?: Direction): void {
    const area = this.opts.lookup(areaId);
    if (!area) throw new Error(`unknown area "${areaId}"`);
    const from = this.area.meta.id;
    this.setArea(area);
    this.x = x;
    this.y = y;
    this.z = elevationAt(area, x, y);
    if (facing) this.facing = facing;
    this.step = null;
    this.chain = 0;
    this.exitWait = null;
    const sc = this.scripted;
    this.scripted = null;
    sc?.done();
    if (from !== areaId)
      this.opts.listeners?.areaChange?.({ from, to: areaId, via: 'warp', atMs: this.clockMs });
  }

  private setArea(area: CompiledArea): void {
    this.area = area;
    this.blockers = this.blockersOf(area);
  }

  private caps(): ReadonlySet<Capability> {
    return this.opts.caps?.() ?? NO_CAPS;
  }

  private isGateOpen(gate: CompiledGate): boolean {
    if (this.opts.gateOpen) return this.opts.gateOpen(gate);
    if (!gate.opensWhen) return true;
    return Boolean(this.opts.flags?.()[gate.opensWhen]);
  }

  private startStep(dir: Direction, run: boolean): boolean {
    this.facing = dir;
    const caps = this.caps();
    let area = this.area;
    let fx = this.x;
    let fy = this.y;
    const crossing = seamCrossing(area, fx, fy, dir, this.opts.lookup);
    if (crossing) {
      area = crossing.area;
      fx = crossing.x;
      fy = crossing.y;
    }
    const blockers = area === this.area ? this.blockers : this.blockersOf(area);
    const occupied = (ox: number, oy: number) => blockers.has(oy * area.width + ox);
    let r = tryStep(area, fx, fy, this.z, dir, { caps, occupied });
    const listeners = this.opts.listeners;
    if (!r.ok && r.reason === 'occupied' && this.opts.yieldTile && !crossing && this.scripted === null) {
      const tx = fx + DIR_DELTA[dir].dx;
      const ty = fy + DIR_DELTA[dir].dy;
      const p = this.pushing;
      if (!p || p.areaId !== area.meta.id || p.x !== tx || p.y !== ty)
        this.pushing = { areaId: area.meta.id, x: tx, y: ty, sinceMs: this.clockMs };
      else if (this.clockMs - p.sinceMs >= YIELD_AFTER_MS) {
        const walkMs = 1000 / stepSpeed('walk', flagsAt(area, fx, fy), flagsAt(area, tx, ty), caps).tilesPerS;
        if (this.opts.yieldTile(area, tx, ty, { x: fx, y: fy }, walkMs)) {
          this.pushing = null;
          r = tryStep(area, fx, fy, this.z, dir, { caps, occupied });
        }
      }
    }
    if (!r.ok) {
      this.lastBlock = r.reason;
      listeners?.blocked?.(
        r.capability ? { dir, reason: r.reason, capability: r.capability } : { dir, reason: r.reason },
      );
      return false;
    }
    const gate = gateAt(area, r.x, r.y);
    if (gate && !this.isGateOpen(gate)) {
      this.lastBlock = 'gate-closed';
      listeners?.blocked?.({ dir, reason: 'gate-closed', gate });
      return false;
    }

    if (
      this.scripted === null &&
      this.opts.askBoard?.() &&
      boards(this.area, this.x, this.y, area, r.x, r.y)
    ) {
      this.lastBlock = 'board';
      const key = this.boardKey(dir);
      if (this.boardPush?.key !== key)
        this.boardPush = { key, sinceMs: this.clockMs, carried: this.chain > 0 };
      const push = this.boardPush;
      const asks = !push.carried || this.clockMs - push.sinceMs >= BOARD_PUSH_MS;
      if (this.boardDeclined !== key && asks) listeners?.blocked?.({ dir, reason: 'board' });
      return false;
    }
    this.boardDeclined = null;
    this.boardPush = null;

    if (crossing) {
      const from = this.area.meta.id;
      this.setArea(area);
      this.x = fx;
      this.y = fy;
      listeners?.areaChange?.({
        from,
        to: area.meta.id,
        via: 'seam',
        shift: crossing.shift,
        atMs: this.clockMs,
      });
    }

    this.pushing = null;
    const wanted: MoveMode = run ? (this.opts.skates?.() ? 'skate' : 'run') : 'walk';
    const speed = stepSpeed(wanted, flagsAt(area, this.x, this.y), flagsAt(area, r.x, r.y), caps);
    const durationMs = (1000 / speed.tilesPerS) * r.tiles;
    this.mode = speed.mode;
    this.step = {
      fromX: this.x,
      fromY: this.y,
      toX: r.x,
      toY: r.y,
      fromZ: this.z,
      toZ: r.z,
      kind: r.kind,
      mode: speed.mode,
      durationMs,
      elapsedMs: 0,
      tiles: r.tiles,
    };
    listeners?.stepStart?.({
      areaId: area.meta.id,
      from: { x: this.x, y: this.y },
      to: { x: r.x, y: r.y },
      kind: r.kind,
      mode: speed.mode,
      durationMs,
      atMs: this.clockMs,
    });
    return true;
  }

  private finishStep(s: Step): void {
    this.step = null;
    this.x = s.toX;
    this.y = s.toY;
    this.z = s.toZ;
    const listeners = this.opts.listeners;
    listeners?.stepEnd?.({ areaId: this.area.meta.id, x: this.x, y: this.y, distance: s.tiles });

    const gate = gateAt(this.area, this.x, this.y);
    const warp = gate ? undefined : warpAt(this.area, this.x, this.y);
    const link = gate?.to ?? warp?.to;
    if (!link) return;
    const arrival = warpArrival(link, this.opts.lookup);
    if (!arrival) return;
    const from = this.area.meta.id;
    this.setArea(arrival.area);
    this.x = arrival.x;
    this.y = arrival.y;
    this.z = elevationAt(arrival.area, arrival.x, arrival.y);
    // Facing and the movement mode carry over (world-regions draft §3.1).
    listeners?.areaChange?.({
      from,
      to: arrival.area.meta.id,
      via: gate ? 'gate' : 'warp',
      atMs: this.clockMs,
    });
  }
}
