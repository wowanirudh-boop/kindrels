/**
 * How links between areas resolve, shared by the movement system and the validators:
 * where a seam continues and where a warp or gate puts an arriving actor.
 */
import type { AreaId } from '../../../contracts/ids';
import { type CompiledArea, type CompiledSeam, seamOn } from './compiled';
import type { Direction } from './source';
import { DIR_DELTA } from './step';

export type AreaLookup = (id: AreaId) => CompiledArea | undefined;

export interface SeamCrossing {
  seam: CompiledSeam;
  area: CompiledArea;
  /**
   * The actor's current position in the neighbour's frame: one tile outside its edge, so that
   * `tryStep(area, x, y, z, dir, …)` from there takes the step into the neighbour.
   */
  x: number;
  y: number;
  /** Add to a position in the old frame to express it in the neighbour's frame. */
  shift: { dx: number; dy: number };
}

/** The seam an actor at (x, y) crosses by walking `dir` off the area, if there is one. */
export function seamCrossing(
  area: CompiledArea,
  x: number,
  y: number,
  dir: Direction,
  lookup: AreaLookup,
): SeamCrossing | null {
  const { dx, dy } = DIR_DELTA[dir];
  const tx = x + dx;
  const ty = y + dy;
  const leaving =
    (dir === 'left' && tx < 0) ||
    (dir === 'right' && tx >= area.width) ||
    (dir === 'up' && ty < 0) ||
    (dir === 'down' && ty >= area.height);
  if (!leaving) return null;
  const along = dir === 'left' || dir === 'right' ? y : x;
  const seam = seamOn(area, dir, along);
  if (!seam) return null;
  const next = lookup(seam.areaId);
  if (!next) return null;
  const shift = seamShift(area, seam, next);
  return { seam, area: next, x: x + shift.dx, y: y + shift.dy, shift };
}

/**
 * The offset from `area`'s frame to the neighbour's frame across `seam`: a tile at (x, y) on
 * this side is (x + dx, y + dy) over there. The neighbour's origin in this frame is (−dx, −dy).
 */
export function seamShift(
  area: Pick<CompiledArea, 'width' | 'height'>,
  seam: Pick<CompiledSeam, 'edge' | 'offset'>,
  next: Pick<CompiledArea, 'width' | 'height'>,
): { dx: number; dy: number } {
  switch (seam.edge) {
    case 'right':
      return { dx: -area.width, dy: seam.offset };
    case 'left':
      return { dx: next.width, dy: seam.offset };
    case 'down':
      return { dx: seam.offset, dy: -area.height };
    case 'up':
      return { dx: seam.offset, dy: next.height };
  }
}

export interface Arrival {
  area: CompiledArea;
  x: number;
  y: number;
  facing: Direction;
}

/** Where an actor arrives through a link to `to`: one tile past the target warp, facing out. */
export function warpArrival(to: { areaId: AreaId; warpId: string }, lookup: AreaLookup): Arrival | null {
  const area = lookup(to.areaId);
  const warp = area?.warps.find((w) => w.id === to.warpId);
  if (!area || !warp) return null;
  const { dx, dy } = DIR_DELTA[warp.exit];
  return { area, x: warp.x + dx, y: warp.y + dy, facing: warp.exit };
}
