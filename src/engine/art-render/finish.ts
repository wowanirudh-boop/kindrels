/**
 * Style v2 finish (planning/creature-design.md §3.2 v2): volume shading, gloss highlights,
 * countershading and generated markings, all derived from the palette and a per-piece surface.
 * Authors never place gradient stops. Geometry here is pure and shared by the SVG renderer and
 * the raster metrics, so palette shares count bellies and markings exactly as drawn.
 */
import type { ArtPiece, FormArt, MarkingSpec, Prim, Surface } from '../../contracts/art';
import { addPt, type Bounds, emptyBounds, isInteriorLine, type Pt, primBounds, primRings } from './geometry';

/** The colour volume shading darkens towards (a deep blue-black, as in the MVP's `darken`). */
export const SHADE_INK = '#0B1020';

export interface SurfaceFinish {
  /** Light-side white overlay alpha at the light centre. */
  light: number;
  /** Dark-side overlay alpha at the rim. */
  dark: number;
  /** Where the overlay is clear, as a gradient offset 0–1. */
  mid: number;
  /** 'radial' lights from the upper back; 'linear' lights from the top (stone, metal bands). */
  kind: 'radial' | 'linear';
  /** Gloss highlight drawn on the largest shape of the piece. */
  highlight: 'none' | 'streak' | 'spot' | 'band';
  /** Highlight alpha. */
  gloss: number;
}

/**
 * Surface table. The numbers sit between pilot A (flat) and the MVP (light 30% white mix, dark 20%
 * blue-black mix, gloss strokes at 40–45% white).
 */
export const SURFACE_FINISH: Record<Surface, SurfaceFinish> = {
  matte: { light: 0.2, dark: 0.24, mid: 0.5, kind: 'radial', highlight: 'none', gloss: 0 },
  fur: { light: 0.18, dark: 0.26, mid: 0.56, kind: 'radial', highlight: 'none', gloss: 0 },
  glossy: { light: 0.3, dark: 0.26, mid: 0.5, kind: 'radial', highlight: 'streak', gloss: 0.5 },
  chitin: { light: 0.2, dark: 0.42, mid: 0.42, kind: 'radial', highlight: 'streak', gloss: 0.55 },
  stone: { light: 0.14, dark: 0.3, mid: 0.45, kind: 'linear', highlight: 'none', gloss: 0 },
  gel: { light: 0.42, dark: 0.16, mid: 0.6, kind: 'radial', highlight: 'spot', gloss: 0.7 },
  metal: { light: 0.36, dark: 0.34, mid: 0.4, kind: 'linear', highlight: 'band', gloss: 0.55 },
};

/** Far-side pieces (legFF, armF, …) get this extra blue-black tint, as the MVP's `far` gradients. */
export const FAR_TINT = 0.2;

/** Ground shadow: a soft ellipse under every form (width share of the form, height ÷ width, alpha). */
export const GROUND_SHADOW = { widthShare: 0.84, flat: 0.16, alpha: 0.26 } as const;

/** Countershading default depth (share of the piece's height). */
export const BELLY_DEPTH = 0.4;

/** Marking defaults per kind: count and size (share of the piece's smaller side). */
export const MARKING_DEFAULTS: Record<MarkingSpec['kind'], { n: number; size: number }> = {
  stripes: { n: 4, size: 0.16 },
  bands: { n: 3, size: 0.14 },
  spots: { n: 5, size: 0.1 },
  dapples: { n: 8, size: 0.07 },
  rings: { n: 4, size: 0.11 },
};

const r1 = (v: number) => Math.round(v * 100) / 100;

/** Bounds of the piece's own filled primitives (not marks, lines or sub-parts). */
export function pieceBounds(piece: ArtPiece): Bounds {
  const b = emptyBounds();
  for (const q of piece.prims) {
    if (q.mark || isInteriorLine(q) || q.inner !== undefined) continue;
    const pb = primBounds(q);
    addPt(b, [pb.minX, pb.minY]);
    addPt(b, [pb.maxX, pb.maxY]);
  }
  return b;
}

export const pieceSurface = (art: FormArt, piece: ArtPiece): Surface =>
  piece.surface ?? art.surface ?? 'matte';

/**
 * Overlay gradient for a surface: white at the light centre, clear in the middle, blue-black at
 * the rim. Drawn over the flat slot colour, it equals the MVP's light/base/dark colour stops.
 */
export function overlayGradient(id: string, s: Surface, far: boolean, user?: Bounds): string {
  const f = SURFACE_FINISH[s];
  const light = far ? 0 : f.light;
  const dark = Math.min(0.75, f.dark + (far ? FAR_TINT : 0));
  const base = far ? FAR_TINT * 0.8 : 0;
  const stops =
    `<stop offset="0" stop-color="${light > 0 ? '#FFFFFF' : SHADE_INK}" stop-opacity="${r1(light > 0 ? light : base)}"/>` +
    `<stop offset="${f.mid}" stop-color="${SHADE_INK}" stop-opacity="${r1(base)}"/>` +
    `<stop offset="1" stop-color="${SHADE_INK}" stop-opacity="${r1(dark)}"/>`;
  let units = '';
  if (user) {
    const w = user.maxX - user.minX;
    const h = user.maxY - user.minY;
    units = ` gradientUnits="userSpaceOnUse" gradientTransform="translate(${r1(user.minX)} ${r1(user.minY)}) scale(${r1(Math.max(1, w))} ${r1(Math.max(1, h))})"`;
  }
  if (f.kind === 'linear')
    return `<linearGradient id="${id}" x1="0.2" y1="0" x2="0.35" y2="1"${units}>${stops}</linearGradient>`;
  return `<radialGradient id="${id}" cx="0.38" cy="0.32" r="0.8" fx="0.32" fy="0.24"${units}>${stops}</radialGradient>`;
}

/** The soft ground shadow's gradient (black, alpha falling to zero at the rim). */
export function shadowGradient(id: string): string {
  return `<radialGradient id="${id}"><stop offset="0" stop-color="${SHADE_INK}" stop-opacity="${GROUND_SHADOW.alpha}"/><stop offset="0.6" stop-color="${SHADE_INK}" stop-opacity="${r1(GROUND_SHADOW.alpha * 0.6)}"/><stop offset="1" stop-color="${SHADE_INK}" stop-opacity="0"/></radialGradient>`;
}

/** The largest filled primitive of a piece (the one that carries the gloss highlight). */
export function mainPrim(piece: ArtPiece): Prim | undefined {
  let best: Prim | undefined;
  let area = 0;
  for (const q of piece.prims) {
    if (q.mark || isInteriorLine(q) || q.inner !== undefined) continue;
    const b = primBounds(q);
    const a = (b.maxX - b.minX) * (b.maxY - b.minY);
    if (a > area) {
      area = a;
      best = q;
    }
  }
  return best;
}

/**
 * Highlight geometry for a shape box, in art units: a streak along the upper back of the inscribed
 * ellipse (glossy, chitin), a spot (gel) or a slanted band (metal). Returns SVG markup.
 */
export function highlightSvg(b: Bounds, s: Surface): { markup: string; minPx: number } | null {
  const f = SURFACE_FINISH[s];
  if (f.highlight === 'none') return null;
  const w = b.maxX - b.minX;
  const h = b.maxY - b.minY;
  const cx = (b.minX + b.maxX) / 2;
  const cy = (b.minY + b.maxY) / 2;
  const m = Math.min(w, h);
  if (f.highlight === 'spot') {
    return {
      markup:
        `<ellipse cx="${r1(cx - w * 0.2)}" cy="${r1(cy - h * 0.26)}" rx="${r1(w * 0.13)}" ry="${r1(h * 0.08)}" transform="rotate(-24 ${r1(cx - w * 0.2)} ${r1(cy - h * 0.26)})" fill="#FFFFFF" opacity="${f.gloss}"/>` +
        `<circle cx="${r1(cx - w * 0.04)}" cy="${r1(cy - h * 0.33)}" r="${r1(m * 0.035)}" fill="#FFFFFF" opacity="${f.gloss}"/>`,
      minPx: m * 0.07,
    };
  }
  const sw = m * (f.highlight === 'band' ? 0.1 : 0.075);
  const pts: Pt[] = [];
  const [a0, a1] = f.highlight === 'band' ? [200, 240] : [196, 252];
  for (let i = 0; i <= 6; i++) {
    const t = ((a0 + ((a1 - a0) * i) / 6) * Math.PI) / 180;
    pts.push([cx + w * 0.36 * Math.cos(t), cy + h * 0.36 * Math.sin(t)]);
  }
  const d = `M${pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L')}`;
  return {
    markup: `<path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="${r1(sw)}" stroke-linecap="round" stroke-linejoin="round" opacity="${f.gloss}"/>`,
    minPx: sw,
  };
}

/** Countershading shape: the lower `depth` of the piece's box with a gently arched top edge. */
export function bellyRings(piece: ArtPiece): Pt[][] {
  if (!piece.belly) return [];
  const b = pieceBounds(piece);
  const w = b.maxX - b.minX;
  const h = b.maxY - b.minY;
  const depth = piece.belly.depth ?? BELLY_DEPTH;
  const top = b.maxY - h * depth;
  const out: Pt[] = [];
  const n = 16;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    // A shallow arch: a little higher in the middle, like a chest or belly patch.
    out.push([b.minX - 2 + (w + 4) * t, top - Math.sin(Math.PI * t) * h * 0.06]);
  }
  out.push([b.maxX + 2, b.maxY + 2], [b.minX - 2, b.maxY + 2]);
  return [out];
}

/** A small deterministic hash in [0, 1). */
function hash01(i: number, seed: number): number {
  let x = (i + 1) * 374761393 + (seed + 7) * 668265263;
  x = (x ^ (x >>> 13)) * 1274126177;
  x ^= x >>> 16;
  return ((x >>> 0) % 100000) / 100000;
}

function circleRing(cx: number, cy: number, r: number, n = 20, rev = false): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = ((rev ? -i : i) / n) * 2 * Math.PI;
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return out;
}

/** Each generated marking shape as rings (one entry per shape; rings marks have a hole). */
export function markingShapes(piece: ArtPiece): { rings: Pt[][]; minSide: number }[] {
  const m = piece.marking;
  if (!m) return [];
  const pb = pieceBounds(piece);
  const [ax0, ay0, ax1, ay1] =
    m.area ?? (m.kind === 'spots' || m.kind === 'dapples' ? [0, 0, 1, 0.7] : [0, 0, 1, 1]);
  const W = pb.maxX - pb.minX;
  const H = pb.maxY - pb.minY;
  const b = {
    minX: pb.minX + W * ax0,
    maxX: pb.minX + W * ax1,
    minY: pb.minY + H * ay0,
    maxY: pb.minY + H * ay1,
  };
  const w = b.maxX - b.minX;
  const h = b.maxY - b.minY;
  const side = Math.min(W, H);
  const def = MARKING_DEFAULTS[m.kind];
  const n = Math.max(1, Math.min(12, m.n ?? def.n));
  const size = (m.size ?? def.size) * side;
  const seed = m.seed ?? 1;
  const ang = ((m.angle ?? 0) * Math.PI) / 180;
  const cx = (b.minX + b.maxX) / 2;
  const cy = (b.minY + b.maxY) / 2;
  const rotate = ([x, y]: Pt): Pt => {
    const dx = x - cx;
    const dy = y - cy;
    return [cx + dx * Math.cos(ang) - dy * Math.sin(ang), cy + dx * Math.sin(ang) + dy * Math.cos(ang)];
  };
  const out: { rings: Pt[][]; minSide: number }[] = [];
  if (m.kind === 'stripes' || m.kind === 'bands') {
    // Stripes come down from the back and taper; bands cross the whole piece at an even width.
    const span = Math.max(w, h) * 1.6;
    for (let i = 0; i < n; i++) {
      const x = b.minX + (w * (i + 0.5)) / n;
      const half = size / 2;
      const ring: Pt[] =
        m.kind === 'bands'
          ? [
              [x - half, cy - span / 2],
              [x + half, cy - span / 2],
              [x + half, cy + span / 2],
              [x - half, cy + span / 2],
            ]
          : [
              [x - half * 1.1, b.minY - h],
              [x + half * 1.1, b.minY - h],
              [x + half * 0.5, b.minY + h * 0.55],
              [x, b.minY + h * 0.72],
              [x - half * 0.5, b.minY + h * 0.55],
            ];
      out.push({ rings: [ring.map(rotate)], minSide: size });
    }
    return out;
  }
  // Spots, dapples and rings: a sunflower spread inside the area's inscribed ellipse.
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const t = Math.sqrt((i + 0.5) / n) * 0.86;
    const a = i * golden + seed * 1.7;
    const jitter = 0.75 + 0.5 * hash01(i, seed);
    const r = size * (m.kind === 'dapples' ? jitter : 1);
    const x = cx + Math.cos(a) * t * (w / 2);
    const y = cy + Math.sin(a) * t * (h / 2);
    const rings =
      m.kind === 'rings' ? [circleRing(x, y, r), circleRing(x, y, r * 0.5, 16, true)] : [circleRing(x, y, r)];
    out.push({ rings, minSide: m.kind === 'rings' ? r * 0.5 : 2 * r });
  }
  return out;
}

/** Rings of every filled primitive of a piece (its clip region). */
export function pieceRings(piece: ArtPiece): Pt[][] {
  return piece.prims
    .filter((q) => !q.mark && !isInteriorLine(q) && q.inner === undefined)
    .flatMap((q) => primRings(q));
}
