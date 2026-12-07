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
import type { AreaId } from '../../../contracts/ids';
import type { Capability, FlagState } from '../../../contracts/world';
import {
  type AreaLookup,
  type CompiledArea,
  type CompiledGate,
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

/** What the player wants at a step boundary. */
export interface Intent {
  dir: Direction | null;
  run: boolean;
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
  blocked?(e: { dir: Direction; reason: StepBlock | 'gate-closed'; gate?: CompiledGate }): void;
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
  listeners?: WorldSimListeners;
}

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
  private blockers: Set<number>;
  private readonly opts: WorldSimOptions;

  constructor(opts: WorldSimOptions) {
    this.opts = opts;
    const area = opts.lookup(opts.start.areaId);
    if (!area) throw new Error(`unknown start area "${opts.start.areaId}"`);
    this.area = area;
    this.x = opts.start.x;
    this.y = opts.start.y;
    this.z = elevationAt(area, this.x, this.y);
    this.facing = opts.start.facing ?? 'down';
    this.blockers = blockingObjects(area);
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
      const want = intent();
      if (!want.dir || !this.startStep(want.dir, want.run)) break;
      started++;
    }
    // Idle time is not banked: the next press starts a fresh step.
    this.clockMs += remaining;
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
    if (from !== areaId)
      this.opts.listeners?.areaChange?.({ from, to: areaId, via: 'warp', atMs: this.clockMs });
  }

  private setArea(area: CompiledArea): void {
    this.area = area;
    this.blockers = blockingObjects(area);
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
    const blockers = area === this.area ? this.blockers : blockingObjects(area);
    const r = tryStep(area, fx, fy, this.z, dir, {
      caps,
      occupied: (ox, oy) => blockers.has(oy * area.width + ox),
    });
    const listeners = this.opts.listeners;
    if (!r.ok) {
      listeners?.blocked?.({ dir, reason: r.reason });
      return false;
    }
    const gate = gateAt(area, r.x, r.y);
    if (gate && !this.isGateOpen(gate)) {
      listeners?.blocked?.({ dir, reason: 'gate-closed', gate });
      return false;
    }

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
