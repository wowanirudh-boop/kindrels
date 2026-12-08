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

/**
 * Whether a view centred at `c` shows only space inside one of `areas` (pixel rects), sampled
 * every `step` pixels and along the view's far edges.
 */
export function viewCovered(
  c: { x: number; y: number },
  view: { w: number; h: number },
  areas: readonly Bounds[],
  step: number,
): boolean {
  const x0 = c.x - view.w / 2;
  const y0 = c.y - view.h / 2;
  const xs: number[] = [];
  const ys: number[] = [];
  for (let x = x0 + 0.5; x < x0 + view.w; x += step) xs.push(x);
  for (let y = y0 + 0.5; y < y0 + view.h; y += step) ys.push(y);
  xs.push(x0 + view.w - 0.5);
  ys.push(y0 + view.h - 0.5);
  for (const y of ys)
    for (const x of xs) if (!areas.some((a) => x >= a.x0 && x < a.x1 && y >= a.y0 && y < a.y1)) return false;
  return true;
}

/**
 * Keeps the empty space beside a seam neighbour out of view (track FIX1; playtest human-1: a
 * black void beside the Stiltmoor pier). Areas joined by a seam rarely line up edge to edge, and
 * the camera, clamped to all the areas on screen, could show a corner that no area covers. When
 * the view at `c` shows any, the camera is held inside the current area on one axis (the one
 * that moves it least and clears the void), else on both.
 */
export function avoidVoid(
  c: { x: number; y: number },
  view: { w: number; h: number },
  current: Bounds,
  areas: readonly Bounds[],
  step: number,
): { x: number; y: number } {
  if (viewCovered(c, view, areas, step)) return c;
  const clamp = (v: number, size: number, lo: number, hi: number) =>
    hi - lo <= size ? (lo + hi) / 2 : Math.min(Math.max(v, lo + size / 2), hi - size / 2);
  const x = clamp(c.x, view.w, current.x0, current.x1);
  const y = clamp(c.y, view.h, current.y0, current.y1);
  const options = [
    { x, y: c.y },
    { x: c.x, y },
  ].sort((a, b) => Math.abs(a.x - c.x) + Math.abs(a.y - c.y) - (Math.abs(b.x - c.x) + Math.abs(b.y - c.y)));
  return options.find((o) => viewCovered(o, view, areas, step)) ?? { x, y };
}

/**
 * Eases a camera move longer than `jump` pixels in one frame (the void clamp letting go) over a
 * few frames: each frame closes a share of the gap, at least `jump / 4`. Shorter moves (the
 * camera following a walk or a run) pass through unchanged.
 */
export function easeJump(
  prev: { x: number; y: number },
  next: { x: number; y: number },
  jump: number,
): { x: number; y: number } {
  const ax = (p: number, n: number) => {
    const d = n - p;
    if (Math.abs(d) <= jump) return n;
    return p + Math.sign(d) * Math.max(jump / 4, Math.abs(d) * 0.18);
  };
  return { x: ax(prev.x, next.x), y: ax(prev.y, next.y) };
}
