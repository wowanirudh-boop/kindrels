/**
 * Overworld camera maths (world-regions draft §3.1): a 2×1-tile deadzone around the view
 * centre, clamped to the area, small areas centred. Pure; the scene applies the result.
 */

export interface Bounds {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** Deadzone size in tiles. */
export const DEADZONE_TILES = { w: 2, h: 1 } as const;

function axis(prev: number, target: number, dead: number, view: number, lo: number, hi: number): number {
  let c = prev;
  if (target < c - dead / 2) c = target + dead / 2;
  else if (target > c + dead / 2) c = target - dead / 2;
  if (hi - lo <= view) return (lo + hi) / 2;
  return Math.min(Math.max(c, lo + view / 2), hi - view / 2);
}

/**
 * The next camera centre (pixels) for a target centre, given the previous centre, the view
 * size, the deadzone size and the bounds to clamp to.
 */
export function followCamera(
  prev: { x: number; y: number },
  target: { x: number; y: number },
  view: { w: number; h: number },
  dead: { w: number; h: number },
  bounds: Bounds,
): { x: number; y: number } {
  return {
    x: axis(prev.x, target.x, dead.w, view.w, bounds.x0, bounds.x1),
    y: axis(prev.y, target.y, dead.h, view.h, bounds.y0, bounds.y1),
  };
}

/** The logical view (world-regions draft §3.1), scaled by a whole number to fit the window. */
export const LOGICAL_VIEW = { w: 480, h: 270 } as const;

/** The whole-number zoom that fits the logical view in a window of w × h CSS pixels (at least 1). */
export function worldZoom(w: number, h: number): number {
  return Math.max(1, Math.floor(Math.min(w / LOGICAL_VIEW.w, h / LOGICAL_VIEW.h)));
}
