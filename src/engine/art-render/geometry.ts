/**
 * Primitive geometry (local convention for Prim.d, see README in this folder):
 *   circle  [cx, cy, r]
 *   ellipse [cx, cy, rx, ry, rotDeg?]
 *   capsule [x1, y1, x2, y2, r1, r2?]       a stadium, tapered when r2 is given
 *   rrect   [cx, cy, w, h, r, rotDeg?]      a rounded rectangle about its centre
 *   leaf    [x1, y1, x2, y2, w, bend?]      a pointed lens from p1 to p2, width w
 *   poly    [x1, y1, x2, y2, …]             a closed polygon (≥ 3 points)
 *   path    SVG path string (M L H V C S Q T Z, absolute or relative). A path with no Z
 *           is an interior line: stroked in the outline colour, never filled.
 */
import type { Prim } from '../../contracts/art';

export type Pt = [number, number];

export interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

const ARITY: Record<Exclude<Prim['k'], 'path'>, [number, number]> = {
  circle: [3, 3],
  ellipse: [4, 5],
  capsule: [5, 6],
  rrect: [5, 6],
  leaf: [5, 6],
  poly: [6, 400],
};

/** A description of what is wrong with a primitive's data, or null. */
export function primDataError(p: Prim): string | null {
  if (p.k === 'path') {
    if (typeof p.d !== 'string') return 'path needs a string';
    if (/[^MmLlHhVvCcSsQqTtZz0-9eE.,\s+-]/.test(p.d))
      return 'path uses an unsupported command (arcs are not allowed)';
    return null;
  }
  if (!Array.isArray(p.d)) return `${p.k} needs numbers`;
  const [lo, hi] = ARITY[p.k];
  if (p.d.length < lo || p.d.length > hi) return `${p.k} needs ${lo}–${hi} numbers, got ${p.d.length}`;
  if (p.k === 'poly' && p.d.length % 2) return 'poly needs x, y pairs';
  if (p.d.some((v) => !Number.isFinite(v))) return `${p.k} has a non-finite number`;
  return null;
}

export function isInteriorLine(p: Prim): boolean {
  return p.k === 'path' && typeof p.d === 'string' && !/[Zz]/.test(p.d);
}

const nums = (p: Prim) => p.d as number[];
const rad = (deg: number) => (deg * Math.PI) / 180;

function rot([x, y]: Pt, [cx, cy]: Pt, deg: number): Pt {
  if (!deg) return [x, y];
  const c = Math.cos(rad(deg));
  const s = Math.sin(rad(deg));
  const dx = x - cx;
  const dy = y - cy;
  return [cx + dx * c - dy * s, cy + dx * s + dy * c];
}

function arcPts(cx: number, cy: number, r: number, a0: number, a1: number, n: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return out;
}

/** Tangent geometry of a (tapered) capsule. */
export function capsuleFrame(d: number[]) {
  const [x1 = 0, y1 = 0, x2 = 0, y2 = 0, r1 = 0] = d;
  const r2 = d[5] ?? r1;
  const len = Math.hypot(x2 - x1, y2 - y1) || 1e-6;
  const u: Pt = [(x2 - x1) / len, (y2 - y1) / len];
  const n: Pt = [-u[1], u[0]];
  const s = Math.max(-0.999, Math.min(0.999, (r1 - r2) / len));
  const c = Math.sqrt(1 - s * s);
  const side = (sign: number): Pt => [sign * n[0] * c + u[0] * s, sign * n[1] * c + u[1] * s];
  const pA = side(1);
  const pB = side(-1);
  return {
    x1,
    y1,
    x2,
    y2,
    r1,
    r2,
    alpha: Math.asin(s),
    a1: [x1 + r1 * pA[0], y1 + r1 * pA[1]] as Pt,
    a2: [x2 + r2 * pA[0], y2 + r2 * pA[1]] as Pt,
    b2: [x2 + r2 * pB[0], y2 + r2 * pB[1]] as Pt,
    b1: [x1 + r1 * pB[0], y1 + r1 * pB[1]] as Pt,
    angU: Math.atan2(u[1], u[0]),
  };
}

function leafCtrl(d: number[]) {
  const [x1 = 0, y1 = 0, x2 = 0, y2 = 0, w = 0] = d;
  const bend = d[5] ?? 0;
  const len = Math.hypot(x2 - x1, y2 - y1) || 1e-6;
  const n: Pt = [-(y2 - y1) / len, (x2 - x1) / len];
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const c1: Pt = [mx + n[0] * (w + bend), my + n[1] * (w + bend)];
  const c2: Pt = [mx + n[0] * (-w + bend), my + n[1] * (-w + bend)];
  return { p1: [x1, y1] as Pt, p2: [x2, y2] as Pt, c1, c2 };
}

function quad(p0: Pt, c: Pt, p1: Pt, n: number, out: Pt[]) {
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const m = 1 - t;
    out.push([
      m * m * p0[0] + 2 * m * t * c[0] + t * t * p1[0],
      m * m * p0[1] + 2 * m * t * c[1] + t * t * p1[1],
    ]);
  }
}

function cubic(p0: Pt, c1: Pt, c2: Pt, p1: Pt, n: number, out: Pt[]) {
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const m = 1 - t;
    const a = m * m * m;
    const b = 3 * m * m * t;
    const c = 3 * m * t * t;
    const e = t * t * t;
    out.push([a * p0[0] + b * c1[0] + c * c2[0] + e * p1[0], a * p0[1] + b * c1[1] + c * c2[1] + e * p1[1]]);
  }
}

/** Parses a path string into sampled subpaths (polylines). */
export function samplePath(d: string, steps = 12): Pt[][] {
  const toks = d.match(/[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) ?? [];
  const rings: Pt[][] = [];
  let cur: Pt[] = [];
  let i = 0;
  let cmd = '';
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  let lastC: Pt | null = null;
  let lastQ: Pt | null = null;
  const num = () => Number(toks[i++]);
  const isNum = () => i < toks.length && !/^[A-Za-z]$/.test(toks[i] ?? '');
  while (i < toks.length) {
    if (!isNum()) cmd = toks[i++] ?? '';
    const rel = cmd === cmd.toLowerCase();
    const C = cmd.toUpperCase();
    const ox = rel ? x : 0;
    const oy = rel ? y : 0;
    if (C === 'Z') {
      if (cur.length) rings.push(cur);
      cur = [];
      x = sx;
      y = sy;
      lastC = lastQ = null;
      continue;
    }
    if (!isNum()) break;
    if (C === 'M') {
      if (cur.length) rings.push(cur);
      x = ox + num();
      y = oy + num();
      sx = x;
      sy = y;
      cur = [[x, y]];
      cmd = rel ? 'l' : 'L';
      lastC = lastQ = null;
    } else if (C === 'L') {
      x = ox + num();
      y = oy + num();
      cur.push([x, y]);
      lastC = lastQ = null;
    } else if (C === 'H') {
      x = ox + num();
      cur.push([x, y]);
      lastC = lastQ = null;
    } else if (C === 'V') {
      y = oy + num();
      cur.push([x, y]);
      lastC = lastQ = null;
    } else if (C === 'C' || C === 'S') {
      let c1: Pt;
      if (C === 'C') c1 = [ox + num(), oy + num()];
      else c1 = lastC ? [2 * x - lastC[0], 2 * y - lastC[1]] : [x, y];
      const c2: Pt = [ox + num(), oy + num()];
      const p: Pt = [ox + num(), oy + num()];
      cubic([x, y], c1, c2, p, steps, cur);
      [x, y] = p;
      lastC = c2;
      lastQ = null;
    } else if (C === 'Q' || C === 'T') {
      let c: Pt;
      if (C === 'Q') c = [ox + num(), oy + num()];
      else c = lastQ ? [2 * x - lastQ[0], 2 * y - lastQ[1]] : [x, y];
      const p: Pt = [ox + num(), oy + num()];
      quad([x, y], c, p, steps, cur);
      [x, y] = p;
      lastQ = c;
      lastC = null;
    } else {
      break;
    }
  }
  if (cur.length) rings.push(cur);
  return rings;
}

/** Sampled outline rings of a primitive, in art units. */
export function primRings(p: Prim): Pt[][] {
  if (p.k === 'path') return samplePath(p.d as string);
  const d = nums(p);
  switch (p.k) {
    case 'circle': {
      const [cx = 0, cy = 0, r = 0] = d;
      return [arcPts(cx, cy, r, 0, 2 * Math.PI, 48).slice(0, -1)];
    }
    case 'ellipse': {
      const [cx = 0, cy = 0, rx = 0, ry = 0, rd = 0] = d;
      const out: Pt[] = [];
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * 2 * Math.PI;
        out.push(rot([cx + rx * Math.cos(a), cy + ry * Math.sin(a)], [cx, cy], rd));
      }
      return [out];
    }
    case 'capsule': {
      const f = capsuleFrame(d);
      const halfEnd = Math.PI / 2 - f.alpha;
      const end2 = arcPts(f.x2, f.y2, f.r2, f.angU + halfEnd, f.angU - halfEnd, 16);
      const end1 = arcPts(f.x1, f.y1, f.r1, f.angU - halfEnd, f.angU - 2 * Math.PI + halfEnd, 16);
      return [[...end2, ...end1]];
    }
    case 'rrect': {
      const [cx = 0, cy = 0, w = 0, h = 0, r0 = 0, rd = 0] = d;
      const r = Math.max(0, Math.min(r0, w / 2, h / 2));
      const x0 = cx - w / 2;
      const y0 = cy - h / 2;
      const corners: [number, number, number][] = [
        [x0 + w - r, y0 + r, -Math.PI / 2],
        [x0 + w - r, y0 + h - r, 0],
        [x0 + r, y0 + h - r, Math.PI / 2],
        [x0 + r, y0 + r, Math.PI],
      ];
      const out: Pt[] = [];
      for (const [ccx, ccy, a] of corners) {
        for (const q of arcPts(ccx, ccy, r, a, a + Math.PI / 2, 6)) out.push(rot(q, [cx, cy], rd));
      }
      return [out];
    }
    case 'leaf': {
      const { p1, p2, c1, c2 } = leafCtrl(d);
      const out: Pt[] = [p1];
      quad(p1, c1, p2, 16, out);
      quad(p2, c2, p1, 16, out);
      out.pop();
      return [out];
    }
    case 'poly': {
      const out: Pt[] = [];
      for (let i = 0; i + 1 < d.length; i += 2) out.push([d[i] ?? 0, d[i + 1] ?? 0]);
      return [out];
    }
  }
}

/** SVG path data for a primitive (exact curves, not samples). */
export function primPathData(p: Prim): string {
  const r2 = (v: number) => {
    const s = (Math.round(v * 100) / 100).toString();
    return s === '-0' ? '0' : s;
  };
  const P = ([x, y]: Pt) => `${r2(x)} ${r2(y)}`;
  if (p.k === 'path') return (p.d as string).trim();
  const d = nums(p);
  switch (p.k) {
    case 'circle': {
      const [cx = 0, cy = 0, r = 0] = d;
      return `M${r2(cx - r)} ${r2(cy)}a${r2(r)} ${r2(r)} 0 1 0 ${r2(2 * r)} 0a${r2(r)} ${r2(r)} 0 1 0 ${r2(-2 * r)} 0Z`;
    }
    case 'ellipse': {
      const [cx = 0, cy = 0, rx = 0, ry = 0, rd = 0] = d;
      const a = rot([cx - rx, cy], [cx, cy], rd);
      const b = rot([cx + rx, cy], [cx, cy], rd);
      return `M${P(a)}A${r2(rx)} ${r2(ry)} ${r2(rd)} 1 0 ${P(b)}A${r2(rx)} ${r2(ry)} ${r2(rd)} 1 0 ${P(a)}Z`;
    }
    case 'capsule': {
      const f = capsuleFrame(d);
      const large2 = f.alpha < 0 ? 1 : 0;
      const large1 = f.alpha > 0 ? 1 : 0;
      return `M${P(f.a1)}L${P(f.a2)}A${r2(f.r2)} ${r2(f.r2)} 0 ${large2} 0 ${P(f.b2)}L${P(f.b1)}A${r2(f.r1)} ${r2(f.r1)} 0 ${large1} 0 ${P(f.a1)}Z`;
    }
    case 'rrect': {
      const [cx = 0, cy = 0, w = 0, h = 0, r0 = 0, rd = 0] = d;
      const r = Math.max(0, Math.min(r0, w / 2, h / 2));
      const x0 = cx - w / 2;
      const y0 = cy - h / 2;
      const R = (q: Pt) => P(rot(q, [cx, cy], rd));
      const arc = (q: Pt) => `A${r2(r)} ${r2(r)} 0 0 1 ${R(q)}`;
      return (
        `M${R([x0 + r, y0])}L${R([x0 + w - r, y0])}${arc([x0 + w, y0 + r])}` +
        `L${R([x0 + w, y0 + h - r])}${arc([x0 + w - r, y0 + h])}` +
        `L${R([x0 + r, y0 + h])}${arc([x0, y0 + h - r])}` +
        `L${R([x0, y0 + r])}${arc([x0 + r, y0])}Z`
      );
    }
    case 'leaf': {
      const { p1, p2, c1, c2 } = leafCtrl(d);
      return `M${P(p1)}Q${P(c1)} ${P(p2)}Q${P(c2)} ${P(p1)}Z`;
    }
    case 'poly': {
      const pts: string[] = [];
      for (let i = 0; i + 1 < d.length; i += 2) pts.push(P([d[i] ?? 0, d[i + 1] ?? 0]));
      return `M${pts.join('L')}Z`;
    }
  }
}

export function emptyBounds(): Bounds {
  return { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
}

export function addPt(b: Bounds, [x, y]: Pt, pad = 0): void {
  b.minX = Math.min(b.minX, x - pad);
  b.minY = Math.min(b.minY, y - pad);
  b.maxX = Math.max(b.maxX, x + pad);
  b.maxY = Math.max(b.maxY, y + pad);
}

export function primBounds(p: Prim): Bounds {
  const b = emptyBounds();
  for (const ring of primRings(p)) for (const q of ring) addPt(b, q);
  return b;
}

/** Thickness implied by a primitive's parameters (null for free shapes). */
export function primParamThickness(p: Prim): number | null {
  if (p.k === 'path' || p.k === 'poly') return null;
  const d = nums(p);
  switch (p.k) {
    case 'circle':
      return 2 * (d[2] ?? 0);
    case 'ellipse':
      return 2 * Math.min(d[2] ?? 0, d[3] ?? 0);
    case 'capsule':
      return 2 * Math.min(d[4] ?? 0, d[5] ?? d[4] ?? 0);
    case 'rrect':
      return Math.min(d[2] ?? 0, d[3] ?? 0);
    case 'leaf':
      return d[4] ?? 0;
  }
}
