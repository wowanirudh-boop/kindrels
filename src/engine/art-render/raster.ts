/** A tiny pure rasteriser for silhouette metrics: masks, IoU, fill ratio and thin-feature search. */
import type { Pt } from './geometry';

export interface Mask {
  w: number;
  h: number;
  data: Uint8Array;
}

export function newMask(w: number, h: number): Mask {
  return { w, h, data: new Uint8Array(w * h) };
}

/** Fills rings (even-odd) into `mask` with value `v`, sampling pixel centres. `tf` maps units to pixels. */
export function fillRings(mask: Mask, rings: Pt[][], tf: (p: Pt) => Pt, v = 1): void {
  const edges: [number, number, number, number][] = [];
  let minY = Infinity;
  let maxY = -Infinity;
  for (const ring of rings) {
    const pts = ring.map(tf);
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i] as Pt;
      const b = pts[(i + 1) % pts.length] as Pt;
      if (a[1] === b[1]) continue;
      edges.push([a[0], a[1], b[0], b[1]]);
      minY = Math.min(minY, a[1], b[1]);
      maxY = Math.max(maxY, a[1], b[1]);
    }
  }
  const y0 = Math.max(0, Math.floor(minY));
  const y1 = Math.min(mask.h - 1, Math.ceil(maxY));
  const xs: number[] = [];
  for (let py = y0; py <= y1; py++) {
    const sy = py + 0.5;
    xs.length = 0;
    for (const [ax, ay, bx, by] of edges) {
      if (sy >= Math.min(ay, by) && sy < Math.max(ay, by)) xs.push(ax + ((sy - ay) / (by - ay)) * (bx - ax));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const xa = Math.max(0, Math.ceil((xs[k] as number) - 0.5));
      const xb = Math.min(mask.w - 1, Math.floor((xs[k + 1] as number) - 0.5));
      for (let px = xa; px <= xb; px++) mask.data[py * mask.w + px] = v;
    }
  }
}

export function count(m: Mask): number {
  let n = 0;
  for (const v of m.data) if (v) n++;
  return n;
}

export function iou(a: Mask, b: Mask): number {
  if (a.w !== b.w || a.h !== b.h) throw new Error('iou: masks differ in size');
  let inter = 0;
  let uni = 0;
  for (let i = 0; i < a.data.length; i++) {
    const p = a.data[i] ? 1 : 0;
    const q = b.data[i] ? 1 : 0;
    inter += p & q;
    uni += p | q;
  }
  return uni ? inter / uni : 1;
}

export function maskBounds(m: Mask): { x0: number; y0: number; x1: number; y1: number } | null {
  let x0 = m.w;
  let y0 = m.h;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < m.h; y++) {
    for (let x = 0; x < m.w; x++) {
      if (!m.data[y * m.w + x]) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  return x1 < 0 ? null : { x0, y0, x1, y1 };
}

/** Chamfer (3-4) distance to the nearest zero pixel, in pixels. */
function distanceToOutside(m: Mask): Float32Array {
  const { w, h, data } = m;
  const INF = 1e9;
  const d = new Float32Array(w * h);
  for (let i = 0; i < d.length; i++) d[i] = data[i] ? INF : 0;
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : (d[y * w + x] as number));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!d[i]) continue;
      d[i] = Math.min(
        d[i] as number,
        at(x - 1, y) + 3,
        at(x, y - 1) + 3,
        at(x - 1, y - 1) + 4,
        at(x + 1, y - 1) + 4,
      );
    }
  }
  for (let y = h - 1; y >= 0; y--) {
    for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x;
      if (!d[i]) continue;
      d[i] = Math.min(
        d[i] as number,
        at(x + 1, y) + 3,
        at(x, y + 1) + 3,
        at(x + 1, y + 1) + 4,
        at(x - 1, y + 1) + 4,
      );
    }
  }
  for (let i = 0; i < d.length; i++) d[i] = (d[i] as number) / 3;
  return d;
}

/**
 * Pixels that a disc of radius `r` px cannot reach while staying inside the mask (a morphological
 * opening). They are the parts of the shape thinner than 2r.
 */
export function thinPixels(m: Mask, r: number): Mask {
  const dist = distanceToOutside(m);
  const centres = newMask(m.w, m.h);
  for (let i = 0; i < dist.length; i++) centres.data[i] = (dist[i] as number) >= r ? 1 : 0;
  const inv = newMask(m.w, m.h);
  for (let i = 0; i < inv.data.length; i++) inv.data[i] = centres.data[i] ? 0 : 1;
  const toCentre = distanceToOutside(inv);
  const out = newMask(m.w, m.h);
  for (let i = 0; i < out.data.length; i++) {
    out.data[i] = m.data[i] && (toCentre[i] as number) > r + 0.5 ? 1 : 0;
  }
  return out;
}

/** Connected components (4-neighbour) with their pixel counts and extents. */
export function components(m: Mask): { area: number; extent: number }[] {
  const seen = new Uint8Array(m.w * m.h);
  const out: { area: number; extent: number }[] = [];
  const stack: number[] = [];
  for (let s = 0; s < m.data.length; s++) {
    if (!m.data[s] || seen[s]) continue;
    let area = 0;
    let x0 = m.w;
    let x1 = 0;
    let y0 = m.h;
    let y1 = 0;
    stack.push(s);
    seen[s] = 1;
    while (stack.length) {
      const i = stack.pop() as number;
      area++;
      const x = i % m.w;
      const y = (i - x) / m.w;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
      for (const j of [i - 1, i + 1, i - m.w, i + m.w]) {
        if (j < 0 || j >= m.data.length || seen[j] || !m.data[j]) continue;
        if ((j === i - 1 && x === 0) || (j === i + 1 && x === m.w - 1)) continue;
        seen[j] = 1;
        stack.push(j);
      }
    }
    out.push({ area, extent: Math.max(x1 - x0, y1 - y0) + 1 });
  }
  return out;
}
