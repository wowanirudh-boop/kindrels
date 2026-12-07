/**
 * The step rule (world-regions draft §3.1): whether an actor standing at (x, y) on elevation z
 * may take one grid step in a direction, where it lands and how long the step takes. The
 * movement system and the reachability validator both use it, so what the player can walk and
 * what the validator believes reachable never drift apart.
 *
 * Elevation: an actor's z is the elevation of the tile it stands on. A step keeps z, except
 * onto or off a STAIRS tile (z changes by one) and over a ledge (the landing may be lower).
 * A BRIDGE tile is a deck at its elevation (≥ 1): floor for an actor at that elevation, with
 * whatever lies beneath (water, rock) ignored; solid for anyone lower.
 */
import type { Capability } from '../../../contracts/world';
import { type CompiledArea, elevationAt, flagsAt, inBounds } from './compiled';
import { TILE_FLAGS } from './flags';
import type { Direction } from './source';

export const DIR_DELTA: Readonly<Record<Direction, { readonly dx: number; readonly dy: number }>> = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

export const OPPOSITE: Readonly<Record<Direction, Direction>> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

/** The ledge flag crossed moving in each direction. */
const LEDGE_FOR: Readonly<Record<Direction, number>> = {
  up: TILE_FLAGS.LEDGE_N,
  down: TILE_FLAGS.LEDGE_S,
  left: TILE_FLAGS.LEDGE_W,
  right: TILE_FLAGS.LEDGE_E,
};
const ANY_LEDGE = TILE_FLAGS.LEDGE_N | TILE_FLAGS.LEDGE_E | TILE_FLAGS.LEDGE_S | TILE_FLAGS.LEDGE_W;

/** Flags that describe what lies beneath a bridge deck; ignored on the deck. */
const BENEATH_DECK =
  TILE_FLAGS.SOLID | TILE_FLAGS.WATER | TILE_FLAGS.DIVE | TILE_FLAGS.CLIMB | TILE_FLAGS.DEEP_SAND | ANY_LEDGE;

/** Flags that need a capability, in the order they are checked. */
const NEEDS: readonly { flag: number; cap: Capability }[] = [
  { flag: TILE_FLAGS.WATER, cap: 'water' },
  { flag: TILE_FLAGS.DIVE, cap: 'dive' },
  { flag: TILE_FLAGS.CLIMB, cap: 'climb' },
  { flag: TILE_FLAGS.DARK, cap: 'light' },
];

export interface StepContext {
  /** Capabilities the actor holds (from travel items). */
  caps: ReadonlySet<Capability>;
  /** True when another actor stands on or has reserved the tile. */
  occupied?: (x: number, y: number) => boolean;
}

export type StepKind = 'walk' | 'stairs' | 'ledge';

export type StepBlock = 'edge' | 'solid' | 'elevation' | 'ledge' | 'capability' | 'occupied';

export type StepResult =
  | { ok: true; kind: StepKind; x: number; y: number; z: number; tiles: 1 | 2 }
  | { ok: false; reason: StepBlock; capability?: Capability };

const block = (reason: StepBlock, capability?: Capability): StepResult =>
  capability ? { ok: false, reason, capability } : { ok: false, reason };

/** The effective flags of a tile for an actor arriving at elevation z (bridge decks resolved). */
function effectiveFlags(
  area: CompiledArea,
  x: number,
  y: number,
  z: number,
): { flags: number; deck: boolean } {
  const f = flagsAt(area, x, y);
  if ((f & TILE_FLAGS.BRIDGE) !== 0) {
    const e = elevationAt(area, x, y);
    if (z === e) return { flags: f & ~BENEATH_DECK, deck: true };
    if (z < e) return { flags: f | TILE_FLAGS.SOLID, deck: false };
  }
  return { flags: f, deck: false };
}

function capabilityBlock(flags: number, caps: ReadonlySet<Capability>): Capability | null {
  for (const n of NEEDS) if ((flags & n.flag) !== 0 && !caps.has(n.cap)) return n.cap;
  return null;
}

/**
 * Whether one step from (x, y, z) towards `dir` is allowed. Out of bounds is reported as
 * 'edge'; the caller decides whether a seam continues there.
 */
export function tryStep(
  area: CompiledArea,
  x: number,
  y: number,
  z: number,
  dir: Direction,
  ctx: StepContext,
): StepResult {
  const { dx, dy } = DIR_DELTA[dir];
  const tx = x + dx;
  const ty = y + dy;
  if (!inBounds(area, tx, ty)) return block('edge');

  const here = flagsAt(area, x, y);
  const te = elevationAt(area, tx, ty);
  const target = effectiveFlags(area, tx, ty, z);
  const tf = target.flags;

  // Ledges: crossed only in their direction, landing on the tile beyond.
  if (!target.deck && (tf & ANY_LEDGE) !== 0) {
    if ((tf & LEDGE_FOR[dir]) === 0) return block('ledge');
    const lx = tx + dx;
    const ly = ty + dy;
    if (!inBounds(area, lx, ly)) return block('edge');
    const le = elevationAt(area, lx, ly);
    if (le > z) return block('elevation');
    const landing = effectiveFlags(area, lx, ly, le);
    if ((landing.flags & (TILE_FLAGS.SOLID | ANY_LEDGE)) !== 0) return block('solid');
    const cap = capabilityBlock(landing.flags, ctx.caps);
    if (cap) return block('capability', cap);
    if (ctx.occupied?.(lx, ly)) return block('occupied');
    return { ok: true, kind: 'ledge', x: lx, y: ly, z: le, tiles: 2 };
  }

  if ((tf & TILE_FLAGS.SOLID) !== 0) return block('solid');

  let kind: StepKind = 'walk';
  let nz = target.deck ? z : te;
  if (!target.deck && te !== z) {
    const stairs = ((here | tf) & TILE_FLAGS.STAIRS) !== 0;
    if (!stairs || Math.abs(te - z) !== 1) return block('elevation');
    kind = 'stairs';
    nz = te;
  }

  const cap = capabilityBlock(tf, ctx.caps);
  if (cap) return block('capability', cap);
  if (ctx.occupied?.(tx, ty)) return block('occupied');
  return { ok: true, kind, x: tx, y: ty, z: nz, tiles: 1 };
}

// Movement speeds (world-regions draft §3.1), tiles per second.
export const WALK_TILES_PER_S = 4;
export const RUN_TILES_PER_S = 8;
export const SKATE_TILES_PER_S = 12;
/** Speed multiplier on DEEP_SAND without the `sand` capability (no running there either). */
export const DEEP_SAND_SPEED = 0.5;

export type MoveMode = 'walk' | 'run' | 'skate';

/**
 * The speed actually used for a step: the wanted mode, held back to walking by NO_RUN on
 * either tile and slowed further by deep sand without Dune Treads. Skating needs `skate`.
 */
export function stepSpeed(
  wanted: MoveMode,
  fromFlags: number,
  toFlags: number,
  caps: ReadonlySet<Capability>,
): { mode: MoveMode; tilesPerS: number } {
  const both = fromFlags | toFlags;
  let mode: MoveMode = wanted === 'skate' && !caps.has('skate') ? 'run' : wanted;
  if ((both & TILE_FLAGS.NO_RUN) !== 0) mode = 'walk';
  if ((toFlags & TILE_FLAGS.DEEP_SAND) !== 0 && !caps.has('sand'))
    return { mode: 'walk', tilesPerS: WALK_TILES_PER_S * DEEP_SAND_SPEED };
  const tilesPerS = mode === 'walk' ? WALK_TILES_PER_S : mode === 'run' ? RUN_TILES_PER_S : SKATE_TILES_PER_S;
  return { mode, tilesPerS };
}
