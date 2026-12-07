/** Silhouette and palette metrics, computed on pure rasters (no DOM). */
import type { FormArt, PaletteSlot, Prim } from '../../contracts/art';
import { bellyRings, markingShapes } from './finish';
import { type Bounds, isInteriorLine, type Pt, primBounds, primRings } from './geometry';
import { components, count, fillRings, iou, type Mask, newMask, thinPixels } from './raster';
import { artBounds } from './svg';

function sortedPieces(art: FormArt) {
  return art.pieces.map((p, i) => ({ p, i })).sort((a, b) => a.p.z - b.p.z || a.i - b.i);
}

/**
 * Solid silhouette of a form in a square grid, scaled so the largest dimension fills `gridPx - 2`,
 * centred horizontally and standing on the bottom row. Eyes and lines are ignored.
 */
export function silhouetteMask(
  art: FormArt,
  gridPx: number,
  mirror = false,
  skip?: (pieceId: string) => boolean,
): Mask {
  const b = artBounds(art);
  const k = (gridPx - 2) / Math.max(b.maxX - b.minX, b.maxY - b.minY);
  const cx = (b.minX + b.maxX) / 2;
  const tf = ([x, y]: Pt): Pt => [
    gridPx / 2 + (mirror ? -1 : 1) * (x - cx) * k,
    gridPx - 1 - (b.maxY - y) * k,
  ];
  const m = newMask(gridPx, gridPx);
  for (const piece of art.pieces) {
    if (skip?.(piece.id)) continue;
    for (const p of piece.prims) if (!isInteriorLine(p) && !p.mark) fillRings(m, primRings(p), tf);
  }
  return m;
}

/** Share of the 64 px silhouette that only the hook pieces cover (the hook must read in solid black). */
export function hookSilhouetteShare(art: FormArt, gridPx = 64): number {
  const hooks = new Set(art.pieces.filter((p) => p.role === 'hook').map((p) => p.id));
  if (!hooks.size) return 0;
  const all = silhouetteMask(art, gridPx);
  const rest = silhouetteMask(art, gridPx, false, (id) => hooks.has(id));
  let only = 0;
  for (let i = 0; i < all.data.length; i++) if (all.data[i] && !rest.data[i]) only++;
  return only / Math.max(1, count(all));
}

export interface RenderStats {
  /** Drawn shapes, outline-under copies included and volume overlays excluded (as the MVP's count). */
  shapes: number;
  colours: number;
  gradients: number;
  /** Elements with an explicit opacity (highlights, glows). */
  opacityLayers: number;
}

/** Counts a rendered SVG the way creature-design §3.1 measured the MVP. */
export function renderStats(svg: string): RenderStats {
  const defs = svg.match(/<defs>[\s\S]*?<\/defs>/)?.[0] ?? '';
  const body = svg.replace(defs, '');
  const shapes = [...body.matchAll(/<(path|circle|ellipse|rect)\b[^>]*>/g)].filter(
    (m) => !/fill="url\(#[^)]*-v(?:f)?-/.test(m[0]) && !/fill="url\(#[^)]*-p\d+\)"/.test(m[0]),
  ).length;
  const colours = new Set(
    [...svg.matchAll(/(?:fill|stroke|stop-color)="(#[0-9A-Fa-f]{6})"/g)].map((m) =>
      (m[1] as string).toUpperCase(),
    ),
  ).size;
  const gradients = (defs.match(/<(?:radial|linear)Gradient\b/g) ?? []).length;
  const opacityLayers = (body.match(/\sopacity="/g) ?? []).length;
  return { shapes, colours, gradients, opacityLayers };
}

/** Filled share of the bounding box at a given icon size (the 48 px rule: 35–75%). */
export function bboxFill(art: FormArt, gridPx = 48): number {
  const b = artBounds(art);
  const bw = b.maxX - b.minX;
  const bh = b.maxY - b.minY;
  const k = (gridPx - 2) / Math.max(bw, bh);
  return count(silhouetteMask(art, gridPx)) / Math.max(1, bw * k * (bh * k));
}

/** Silhouette IoU after scale normalisation (largest dimension, bottom-centre aligned). */
export function silhouetteIoU(a: FormArt, b: FormArt, gridPx = 64): number {
  return iou(silhouetteMask(a, gridPx), silhouetteMask(b, gridPx));
}

/** Share of the painted area per palette slot (z order respected; marks stay inside their piece). */
export function slotShares(art: FormArt, unitsPerPx = 2): Record<PaletteSlot, number> {
  const b = artBounds(art);
  const w = Math.ceil((b.maxX - b.minX) / unitsPerPx) + 2;
  const h = Math.ceil((b.maxY - b.minY) / unitsPerPx) + 2;
  const tf = ([x, y]: Pt): Pt => [(x - b.minX) / unitsPerPx + 1, (y - b.minY) / unitsPerPx + 1];
  const slotIndex: Record<PaletteSlot, number> = { base: 1, second: 2, accent: 3, extra: 4 };
  const paint = newMask(w, h);
  for (const { p: piece } of sortedPieces(art)) {
    const pieceMask = newMask(w, h);
    for (const q of piece.prims) {
      if (isInteriorLine(q) || q.mark) continue;
      fillRings(pieceMask, primRings(q), tf);
      fillRings(paint, primRings(q), tf, slotIndex[q.fill]);
    }
    const inner: { rings: Pt[][]; fill: PaletteSlot }[] = [];
    if (piece.belly) inner.push({ rings: bellyRings(piece), fill: piece.belly.fill });
    for (const q of piece.prims)
      if (!isInteriorLine(q) && q.mark) inner.push({ rings: primRings(q), fill: q.fill });
    const mk = piece.marking;
    if (mk) for (const m of markingShapes(piece)) inner.push({ rings: m.rings, fill: mk.fill });
    for (const q of inner) {
      const mm = newMask(w, h);
      fillRings(mm, q.rings, tf);
      for (let i = 0; i < mm.data.length; i++)
        if (mm.data[i] && pieceMask.data[i]) paint.data[i] = slotIndex[q.fill];
    }
  }
  const totals = new Float64Array(5);
  for (const v of paint.data) totals[v] = (totals[v] as number) + 1;
  const t = (i: number) => totals[i] as number;
  const all = Math.max(1, t(1) + t(2) + t(3) + t(4));
  return {
    base: t(1) / all,
    second: t(2) / all,
    accent: t(3) / all,
    extra: t(4) / all,
  };
}

/**
 * Parts of a free-form primitive (poly or path) thinner than `minUnits`. Pointed tips are allowed:
 * a thin region counts only when it is both long and large.
 */
export function thinRegions(p: Prim, minUnits: number): { area: number; extent: number }[] {
  if (p.k !== 'poly' && p.k !== 'path') return [];
  if (isInteriorLine(p)) return [];
  const b: Bounds = primBounds(p);
  const res = 1;
  const w = Math.ceil((b.maxX - b.minX) / res) + 4;
  const h = Math.ceil((b.maxY - b.minY) / res) + 4;
  if (w * h > 400_000) return [];
  const m = newMask(w, h);
  fillRings(m, primRings(p), ([x, y]) => [(x - b.minX) / res + 2, (y - b.minY) / res + 2]);
  if (!count(m)) return [{ area: 0, extent: 0 }];
  const thin = thinPixels(m, minUnits / 2 / res);
  return components(thin)
    .map((c) => ({ area: c.area * res * res, extent: c.extent * res }))
    .filter((c) => c.extent >= THIN_MIN_EXTENT && c.area >= THIN_MIN_AREA);
}

/** A thin region is a defect when it is at least this long and this large (units, units²). */
export const THIN_MIN_EXTENT = 24;
export const THIN_MIN_AREA = 140;

export interface FormMetrics {
  bounds: Bounds;
  width: number;
  height: number;
  aspect: number;
  bboxFill48: number;
  shares: Record<PaletteSlot, number>;
  primitives: number;
}

export function formMetrics(art: FormArt): FormMetrics {
  const b = artBounds(art);
  const width = b.maxX - b.minX;
  const height = b.maxY - b.minY;
  return {
    bounds: b,
    width,
    height,
    aspect: width / height,
    bboxFill48: bboxFill(art, 48),
    shares: slotShares(art),
    primitives: art.pieces.reduce((t, p) => t + p.prims.length, 0),
  };
}
