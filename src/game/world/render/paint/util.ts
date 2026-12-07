/**
 * Drawing helpers of the environment art kit (track E1): colour maths, a seeded generator for
 * deterministic detail, small canvases, and the creature style's finish (ink outline under the
 * fill, a white-to-ink volume overlay, a soft ground shadow; planning/creature-design.md §3.2).
 */

/** The creature style's ink: outlines and the dark end of volume overlays. */
export const INK = 0x0b1020;
/** Tile side in pixels (the world grid). */
export const T = 32;

export type Ctx = CanvasRenderingContext2D;

const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));

export function rgbOf(c: number): [number, number, number] {
  return [(c >> 16) & 0xff, (c >> 8) & 0xff, c & 0xff];
}

export function toNum(r: number, g: number, b: number): number {
  return (clamp(r) << 16) | (clamp(g) << 8) | clamp(b);
}

export function css(c: number, a = 1): string {
  const [r, g, b] = rgbOf(c);
  return a >= 1 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${a.toFixed(3)})`;
}

/** Linear mix from a (t = 0) to b (t = 1). */
export function mix(a: number, b: number, t: number): number {
  const [ar, ag, ab] = rgbOf(a);
  const [br, bg, bb] = rgbOf(b);
  return toNum(ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t);
}

export const lighten = (c: number, t: number): number => mix(c, 0xffffff, t);
export const darken = (c: number, t: number): number => mix(c, INK, t);

/** Shifts a colour's warmth: t > 0 warmer, t < 0 cooler. */
export function warm(c: number, t: number): number {
  const [r, g, b] = rgbOf(c);
  return toNum(r + 40 * t, g + 8 * t, b - 40 * t);
}

/** Perceived lightness 0–1. */
export function luma(c: number): number {
  const [r, g, b] = rgbOf(c);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

/** A 32-bit hash of integers, for per-tile choices. */
export function hash(...n: number[]): number {
  let h = 0x811c9dc5;
  for (const v of n) {
    h ^= v | 0;
    h = Math.imul(h, 0x01000193);
    h ^= h >>> 13;
    h = Math.imul(h, 0x5bd1e995);
  }
  return (h ^ (h >>> 15)) >>> 0;
}

/** Hash of a string, for seeding by key. */
export function hashStr(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return h >>> 0;
}

/** A small seeded generator (mulberry32): detail is the same on every run. */
export class Rng {
  private s: number;
  constructor(seed: number) {
    // Re-hash the seed and drop two values: small nearby seeds otherwise start almost alike.
    this.s = hash(seed, 0x9e3779b9) || 1;
    this.next();
    this.next();
  }
  next(): number {
    this.s = (this.s + 0x6d2b79f5) >>> 0;
    let t = this.s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  range(a: number, b: number): number {
    return a + (b - a) * this.next();
  }
  int(n: number): number {
    return Math.floor(this.next() * n);
  }
  chance(p: number): boolean {
    return this.next() < p;
  }
}

export interface Surface {
  canvas: HTMLCanvasElement;
  ctx: Ctx;
}

export function surface(w: number, h: number): Surface {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no 2d context');
  return { canvas, ctx };
}

/** Calls `draw` at the tile and its eight wrapped copies, so detail tiles seamlessly. */
export function wrapped(ctx: Ctx, draw: () => void): void {
  for (const dy of [-T, 0, T])
    for (const dx of [-T, 0, T]) {
      ctx.save();
      ctx.translate(dx, dy);
      draw();
      ctx.restore();
    }
}

/** An irregular closed blob path around (cx, cy). */
export function blobPath(
  ctx: Ctx,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rng: Rng,
  wobble = 0.15,
  n = 9,
): void {
  const pts: [number, number][] = [];
  const phase = rng.range(0, Math.PI * 2);
  for (let i = 0; i < n; i++) {
    const a = phase + (i / n) * Math.PI * 2;
    const k = 1 + rng.range(-wobble, wobble);
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  ctx.beginPath();
  const last = pts[n - 1] ?? [cx, cy];
  const first = pts[0] ?? [cx, cy];
  ctx.moveTo((last[0] + first[0]) / 2, (last[1] + first[1]) / 2);
  for (let i = 0; i < n; i++) {
    const a = pts[i] ?? first;
    const b = pts[(i + 1) % n] ?? first;
    ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  }
  ctx.closePath();
}

/**
 * The creature style's volume overlay on the current path: white at low alpha in the upper
 * left, clear in the middle, ink at low alpha in the lower right.
 */
export function volume(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  strength = 1,
  light = 0.32,
  dark = 0.38,
): void {
  const grad = ctx.createLinearGradient(x, y, x + w * 0.45, y + h);
  grad.addColorStop(0, `rgba(255,255,255,${(light * strength).toFixed(3)})`);
  grad.addColorStop(0.45, 'rgba(255,255,255,0)');
  grad.addColorStop(1, css(INK, dark * strength));
  ctx.fillStyle = grad;
  ctx.fill();
}

/** Fills the current path with an ink outline under it (outline-under technique). */
export function inked(ctx: Ctx, fill: string, width = 2): void {
  ctx.lineJoin = 'round';
  ctx.lineWidth = width;
  ctx.strokeStyle = css(INK, 0.9);
  ctx.stroke();
  ctx.fillStyle = fill;
  ctx.fill();
}

/** A soft elliptical ground shadow. */
export function groundShadow(ctx: Ctx, cx: number, cy: number, rx: number, ry: number, a = 0.3): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  const grad = ctx.createRadialGradient(0, 0, rx * 0.2, 0, 0, rx);
  grad.addColorStop(0, css(INK, a));
  grad.addColorStop(1, css(INK, 0));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A small round highlight (catchlight) with a soft edge. */
export function glint(ctx: Ctx, x: number, y: number, r: number, a = 0.6): void {
  const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, `rgba(255,255,255,${a})`);
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
