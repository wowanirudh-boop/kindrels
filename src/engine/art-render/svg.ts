/**
 * FormArt → SVG (planning/creature-design.md §3.2). Pure and deterministic: the same input gives
 * the same string. Flat fills, one coloured outline drawn under each piece, one automatic cel shade
 * on body and head pieces, interior lines at 60% of the outline width, and system-colour eyes.
 */
import type { ArtLod, EyeSpec, FormArt, PaletteSlot, Prim } from '../../contracts/art';
import { darken, outlineColour } from './colour';
import {
  addPt,
  type Bounds,
  emptyBounds,
  isInteriorLine,
  type Pt,
  primBounds,
  primPathData,
  primRings,
} from './geometry';
import { displayHeightPx, INTERIOR_LINE_FACTOR, LOD_BOX_PX, OUTLINE_L, SHADE, SYSTEM_COLOURS } from './style';

export interface SvgOptions {
  /** Square box size in px for icon and card (defaults 64 and 160). */
  boxPx?: number;
  /** Battle format for the rig level of detail. */
  format?: 'singles' | 'doubles';
  /** Draw facing left (the foe side). */
  mirror?: boolean;
  /** Solid black silhouette: no eyes, marks, lines or shade. */
  silhouette?: boolean;
  silhouetteColour?: string;
  /** Automatic cel shade (default on; owner question M2a). */
  shade?: boolean;
  /** Prefix for clip ids, so several SVGs can share one HTML page. */
  idPrefix?: string;
  /** Extra px of empty margin around the art. */
  marginPx?: number;
}

export const n2 = (v: number): string => {
  const s = (Math.round(v * 100) / 100).toString();
  return s === '-0' ? '0' : s;
};

function eyeExtent(e: EyeSpec, b: Bounds) {
  const h = e.size / 2;
  if (e.style === 'visor' && e.at.length) {
    for (const [x, y] of e.at) {
      addPt(b, [x - h, y - h]);
      addPt(b, [x + h, y + h]);
    }
    return;
  }
  for (const [x, y] of e.at) {
    addPt(b, [x - h, y - h]);
    addPt(b, [x + h, y + h]);
  }
}

/** Bounding box of a form's filled shapes and eyes, in art units. */
export function artBounds(art: FormArt): Bounds {
  const b = emptyBounds();
  for (const piece of art.pieces) {
    for (const p of piece.prims) {
      if (isInteriorLine(p)) continue;
      const pb = primBounds(p);
      addPt(b, [pb.minX, pb.minY]);
      addPt(b, [pb.maxX, pb.maxY]);
    }
  }
  eyeExtent(art.eyes, b);
  return b;
}

function clipHalfPlane(poly: Pt[], a: Pt, bpt: Pt): Pt[] {
  // keeps the points below the line a→b when a is left of b (y down)
  const side = (p: Pt) => (bpt[0] - a[0]) * (p[1] - a[1]) - (bpt[1] - a[1]) * (p[0] - a[0]);
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i] as Pt;
    const q = poly[(i + 1) % poly.length] as Pt;
    const sp = side(p);
    const sq = side(q);
    if (sp >= 0) out.push(p);
    if (sp >= 0 !== sq >= 0) {
      const t = sp / (sp - sq);
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
  }
  return out;
}

const polyPath = (pts: Pt[]) => `M${pts.map(([x, y]) => `${n2(x)} ${n2(y)}`).join('L')}Z`;

function ellipsePts(cx: number, cy: number, rx: number, ry: number, n = 28): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI;
    out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return out;
}

function eyesSvg(e: EyeSpec, colour: (s: PaletteSlot) => string, outline: string, w: number): string {
  const ink = SYSTEM_COLOURS.eyeInk;
  const parts: string[] = [];
  const s = e.size;
  const catchlight = (x: number, y: number, k = 0.17) =>
    `<circle cx="${n2(x + s * 0.14)}" cy="${n2(y - s * 0.16)}" r="${n2(s * k)}" fill="${SYSTEM_COLOURS.catchlight}"/>`;
  const iris = (x: number, y: number, r: number) =>
    e.iris ? `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r * 0.62)}" fill="${colour(e.iris)}"/>` : '';
  if (e.style === 'visor') {
    const xs = e.at.map((p) => p[0]);
    const y = e.at.reduce((t, p) => t + p[1], 0) / Math.max(1, e.at.length);
    const x0 = Math.min(...xs) - s * 0.3;
    const x1 = Math.max(...xs) + s * 0.3;
    const fill = e.iris ? colour(e.iris) : ink;
    parts.push(
      `<rect x="${n2(x0)}" y="${n2(y - s / 2)}" width="${n2(x1 - x0)}" height="${n2(s)}" rx="${n2(s / 2)}" fill="${fill}" stroke="${ink}" stroke-width="${n2(w * INTERIOR_LINE_FACTOR)}"/>`,
    );
    parts.push(catchlight(x1 - s * 0.5, y, 0.15));
    return parts.join('');
  }
  for (const [x, y] of e.at) {
    switch (e.style) {
      case 'round':
      case 'bead':
        parts.push(`<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(s / 2)}" fill="${ink}"/>`);
        parts.push(iris(x, y, s / 2));
        parts.push(catchlight(x, y, e.style === 'bead' ? 0.13 : 0.17));
        break;
      case 'oval':
        parts.push(
          `<ellipse cx="${n2(x)}" cy="${n2(y)}" rx="${n2(s * 0.37)}" ry="${n2(s / 2)}" fill="${ink}"/>`,
        );
        parts.push(iris(x, y, s * 0.37));
        parts.push(catchlight(x - s * 0.03, y, 0.15));
        break;
      case 'keen': {
        const pts = clipHalfPlane(
          ellipsePts(x, y, s * 0.48, s / 2),
          [x - s, y - s * 0.62],
          [x + s, y - s * 0.02],
        );
        parts.push(`<path d="${polyPath(pts)}" fill="${ink}"/>`);
        parts.push(iris(x, y + s * 0.08, s * 0.4));
        parts.push(catchlight(x, y + s * 0.12, 0.13));
        break;
      }
      case 'sleepy': {
        const pts = clipHalfPlane(
          ellipsePts(x, y, s * 0.48, s / 2),
          [x - s, y - s * 0.08],
          [x + s, y - s * 0.08],
        );
        parts.push(`<path d="${polyPath(pts)}" fill="${ink}"/>`);
        parts.push(catchlight(x, y + s * 0.26, 0.11));
        break;
      }
      case 'mono':
        parts.push(`<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(s / 2 + w)}" fill="${outline}"/>`);
        parts.push(
          `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(s / 2)}" fill="${SYSTEM_COLOURS.eyeWhite}"/>`,
        );
        parts.push(
          `<circle cx="${n2(x + s * 0.08)}" cy="${n2(y)}" r="${n2(s * 0.27)}" fill="${e.iris ? colour(e.iris) : ink}"/>`,
        );
        parts.push(catchlight(x + s * 0.02, y + s * 0.04, 0.1));
        break;
    }
  }
  return parts.join('');
}

export interface SvgFrame {
  viewBox: [number, number, number, number];
  widthPx: number;
  heightPx: number;
  pxPerUnit: number;
  outlineUnits: number;
}

/** Works out the viewBox and the outline width in units so that the outline is `outlinePx` on screen. */
export function svgFrame(art: FormArt, lod: ArtLod, outlinePx: number, o: SvgOptions = {}): SvgFrame {
  const b = artBounds(art);
  const bw = b.maxX - b.minX;
  const bh = b.maxY - b.minY;
  const margin = o.marginPx ?? 1;
  if (lod === 'rig') {
    const pxPerUnit = displayHeightPx(art.size.cls, art.size.scale, o.format ?? 'singles') / bh;
    const w = outlinePx / pxPerUnit;
    const pad = w + margin / pxPerUnit;
    const vb: [number, number, number, number] = [b.minX - pad, b.minY - pad, bw + 2 * pad, bh + 2 * pad];
    return {
      viewBox: vb,
      widthPx: vb[2] * pxPerUnit,
      heightPx: vb[3] * pxPerUnit,
      pxPerUnit,
      outlineUnits: w,
    };
  }
  const box = o.boxPx ?? LOD_BOX_PX[lod];
  const inner = Math.max(bw, bh);
  const pxPerUnit = (box - 2 * outlinePx - 2 * margin) / inner;
  const w = outlinePx / pxPerUnit;
  const side = box / pxPerUnit;
  const cx = (b.minX + b.maxX) / 2;
  const cy = (b.minY + b.maxY) / 2;
  return {
    viewBox: [cx - side / 2, cy - side / 2, side, side],
    widthPx: box,
    heightPx: box,
    pxPerUnit,
    outlineUnits: w,
  };
}

/**
 * Renders a form. `outlinePx` is the visible outline width in screen px at this level of detail
 * (icon and card: a square box; rig: the battle display height of the size class).
 */
export function formArtToSvg(art: FormArt, lod: ArtLod, outlinePx: number, o: SvgOptions = {}): string {
  const fr = svgFrame(art, lod, outlinePx, o);
  const w = fr.outlineUnits;
  const sil = o.silhouette === true;
  const silFill = o.silhouetteColour ?? '#000000';
  const shadeOn = o.shade !== false && !sil;
  const pre = o.idPrefix ?? `${art.formId}-${lod}`;
  const outline = sil ? silFill : outlineColour(art.palette.base, OUTLINE_L);
  const colour = (s: PaletteSlot): string => {
    if (sil) return silFill;
    const c = art.palette[s];
    return c ?? art.palette.base;
  };
  const shadeColour = (s: PaletteSlot) => darken(colour(s), SHADE.darkenL);
  const defs: string[] = [];
  const body: string[] = [];
  const order = art.pieces.map((p, i) => ({ p, i })).sort((a, b) => a.p.z - b.p.z || a.i - b.i);
  let eyesAfter = -1;
  for (const { p, i } of order) if (p.bone === 'head') eyesAfter = i;
  if (eyesAfter < 0) eyesAfter = order.length ? (order[order.length - 1] as { i: number }).i : -1;
  const sw = n2(2 * w);
  const lw = n2(w * INTERIOR_LINE_FACTOR);

  for (const { p: piece, i } of order) {
    const fills = piece.prims.filter((q) => !q.mark && !isInteriorLine(q));
    const marks = piece.prims.filter((q) => q.mark && !isInteriorLine(q));
    const lines = piece.prims.filter((q) => isInteriorLine(q));
    const g: string[] = [`<g data-piece="${piece.id}" data-bone="${piece.bone}">`];
    const outlined = fills.filter((q) => !q.noOutline);
    if (outlined.length) {
      g.push(
        `<g fill="${outline}" stroke="${outline}" stroke-width="${sw}" stroke-linejoin="round">${outlined
          .map((q) => `<path d="${primPathData(q)}"/>`)
          .join('')}</g>`,
      );
    }
    for (const q of fills) g.push(`<path d="${primPathData(q)}" fill="${colour(q.fill)}"/>`);
    if (!sil) {
      const clipId = `${pre}-c${i}`;
      if (marks.length) {
        defs.push(
          `<clipPath id="${clipId}">${fills.map((q) => `<path d="${primPathData(q)}"/>`).join('')}</clipPath>`,
        );
        g.push(
          `<g clip-path="url(#${clipId})">${marks.map((q) => `<path d="${primPathData(q)}" fill="${colour(q.fill)}"/>`).join('')}</g>`,
        );
      }
      if (shadeOn && (piece.bone === 'body' || piece.bone === 'head') && fills.length) {
        const pb = emptyBounds();
        for (const q of fills) for (const r of primRings(q)) for (const pt of r) addPt(pb, pt);
        const top = pb.maxY - (pb.maxY - pb.minY) * SHADE.fraction;
        const bandId = `${pre}-s${i}`;
        defs.push(
          `<clipPath id="${bandId}"><rect x="${n2(pb.minX - 1)}" y="${n2(top)}" width="${n2(pb.maxX - pb.minX + 2)}" height="${n2(pb.maxY - top + 1)}"/></clipPath>`,
        );
        const shadeMarks = marks.length
          ? `<g clip-path="url(#${clipId})">${marks.map((q) => `<path d="${primPathData(q)}" fill="${shadeColour(q.fill)}"/>`).join('')}</g>`
          : '';
        g.push(
          `<g clip-path="url(#${bandId})">${fills.map((q) => `<path d="${primPathData(q)}" fill="${shadeColour(q.fill)}"/>`).join('')}${shadeMarks}</g>`,
        );
      }
      if (lines.length) {
        g.push(
          `<g fill="none" stroke="${outline}" stroke-width="${lw}" stroke-linecap="round" stroke-linejoin="round">${lines
            .map((q) => `<path d="${primPathData(q)}"/>`)
            .join('')}</g>`,
        );
      }
    }
    g.push('</g>');
    body.push(g.join(''));
    if (i === eyesAfter && !sil && art.eyes.at.length) {
      body.push(`<g data-bone="eyes">${eyesSvg(art.eyes, colour, outline, w)}</g>`);
    }
  }
  const [vx, vy, vw, vh] = fr.viewBox;
  const inner = o.mirror
    ? `<g transform="translate(${n2(2 * vx + vw)} 0) scale(-1 1)">${body.join('')}</g>`
    : body.join('');
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n2(vx)} ${n2(vy)} ${n2(vw)} ${n2(vh)}" ` +
    `width="${n2(fr.widthPx)}" height="${n2(fr.heightPx)}" data-form="${art.formId}" data-lod="${lod}" ` +
    `data-outline-px="${n2(outlinePx)}" data-outline-units="${n2(w)}">` +
    (defs.length ? `<defs>${defs.join('')}</defs>` : '') +
    inner +
    '</svg>'
  );
}

/** Convenience: the primitives of a form, flattened. */
export function allPrims(art: FormArt): Prim[] {
  return art.pieces.flatMap((p) => p.prims);
}
