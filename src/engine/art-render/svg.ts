/**
 * FormArt → SVG (planning/creature-design.md §3.2 v2). Pure and deterministic: the same input gives
 * the same string. Style v2: flat slot colours under a volume overlay derived from each piece's
 * surface (the MVP's light/base/dark stops), far-side pieces tinted darker, gloss highlights,
 * countershading and generated markings clipped to their piece, interior lines of varying weight,
 * the house eye, and a soft ground shadow. One coloured outline is drawn under each piece at a fixed
 * screen width.
 */
import type { ArtLod, EyeSpec, FormArt, PaletteSlot, Prim, Surface } from '../../contracts/art';
import { outlineColour } from './colour';
import { eyeReach, eyesSvg, MIN_DETAIL_PX } from './eyes';
import {
  bellyRings,
  GROUND_SHADOW,
  highlightSvg,
  mainPrim,
  markingShapes,
  overlayGradient,
  pieceBounds,
  pieceSurface,
  shadowGradient,
} from './finish';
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
import {
  displayHeightPx,
  INTERIOR_LINE_FACTOR,
  INTERIOR_LINE_MIN_PX,
  LOD_BOX_PX,
  OUTLINE_L,
  OUTLINE_MIN_PX,
  OUTLINE_SHARE,
} from './style';

/** Far-side bones (N = near, F = far) are drawn darker for depth. */
const FAR_SIDE = /^(?:legFF|legBF|armF|wingF|earF)$/;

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
  /** Volume shading, gloss and far-side tint (default on). */
  shade?: boolean;
  /** Soft ground shadow (default: card only). */
  shadow?: boolean;
  /** Prefix for clip ids, so several SVGs can share one HTML page. */
  idPrefix?: string;
  /** Extra px of empty margin around the art. */
  marginPx?: number;
}

export const n2 = (v: number): string => {
  const s = (Math.round(v * 100) / 100).toString();
  return s === '-0' ? '0' : s;
};

/**
 * An eye counts as its half-size; with `drawn`, as far as its drawing reaches (`eyeReach`: its
 * outline ring and lid edge too), which is what a frame must hold.
 */
function eyeExtent(e: EyeSpec, b: Bounds, drawn = false) {
  const h = drawn ? eyeReach(e) : e.size / 2;
  for (const [x, y] of e.at) {
    addPt(b, [x - h, y - h]);
    addPt(b, [x + h, y + h]);
  }
}

/**
 * Bounding box of a form's filled shapes and eyes, in art units (marks are clipped, so they never
 * count). This is the art's measured size (lint, metrics, the bake manifest). With `drawnEyes`,
 * eyes count as far as their drawing reaches, which is the box a frame must hold.
 */
export function artBounds(art: FormArt, drawnEyes = false): Bounds {
  const b = emptyBounds();
  for (const piece of art.pieces) {
    for (const p of piece.prims) {
      if (isInteriorLine(p) || p.mark) continue;
      const pb = primBounds(p);
      addPt(b, [pb.minX, pb.minY]);
      addPt(b, [pb.maxX, pb.maxY]);
    }
  }
  eyeExtent(art.eyes, b, drawnEyes);
  return b;
}

export interface SvgFrame {
  viewBox: [number, number, number, number];
  widthPx: number;
  heightPx: number;
  pxPerUnit: number;
  /** The outline drawn, in screen px (icon: as asked; card and rig: a share of the art height). */
  outlinePx: number;
  outlineUnits: number;
}

/**
 * The outline width drawn for an art `artPx` tall: `OUTLINE_SHARE` of it, between
 * `OUTLINE_MIN_PX` and the cap `outlinePx` (style v3). Icons keep `outlinePx` exactly.
 */
export function outlineForHeight(lod: ArtLod, outlinePx: number, artPx: number): number {
  if (lod === 'icon') return outlinePx;
  return Math.max(Math.min(OUTLINE_MIN_PX, outlinePx), Math.min(outlinePx, artPx * OUTLINE_SHARE));
}

/**
 * Works out the viewBox and the outline width in units: `outlinePx` on screen at icon size, and
 * `outlineForHeight` (a share of the drawn height, capped at `outlinePx`) on cards and the rig.
 */
export function svgFrame(art: FormArt, lod: ArtLod, outlinePx: number, o: SvgOptions = {}): SvgFrame {
  // The scale comes from the art's measured size; the frame holds everything drawn, eyes included.
  const b0 = artBounds(art);
  const b = artBounds(art, true);
  if (o.shadow) {
    // Room for the ground shadow below the ground line and beside narrow forms.
    const rx = ((b0.maxX - b0.minX) * GROUND_SHADOW.widthShare) / 2;
    b.maxY = Math.max(b.maxY, rx * GROUND_SHADOW.flat);
  }
  const bw = b.maxX - b.minX;
  const bh = b.maxY - b.minY;
  const margin = o.marginPx ?? 1;
  if (lod === 'rig') {
    const pxPerUnit =
      displayHeightPx(art.size.cls, art.size.scale, o.format ?? 'singles') / (b0.maxY - b0.minY);
    const opx = outlineForHeight(lod, outlinePx, (b0.maxY - b0.minY) * pxPerUnit);
    const w = opx / pxPerUnit;
    const pad = w + margin / pxPerUnit;
    const vb: [number, number, number, number] = [b.minX - pad, b.minY - pad, bw + 2 * pad, bh + 2 * pad];
    return {
      viewBox: vb,
      widthPx: vb[2] * pxPerUnit,
      heightPx: vb[3] * pxPerUnit,
      pxPerUnit,
      outlinePx: opx,
      outlineUnits: w,
    };
  }
  const box = o.boxPx ?? LOD_BOX_PX[lod];
  const inner = Math.max(bw, bh);
  const pxPerUnit = (box - 2 * outlinePx - 2 * margin) / inner;
  const opx = outlineForHeight(lod, outlinePx, (b0.maxY - b0.minY) * pxPerUnit);
  const w = opx / pxPerUnit;
  const side = box / pxPerUnit;
  const cx = (b.minX + b.maxX) / 2;
  const cy = (b.minY + b.maxY) / 2;
  return {
    viewBox: [cx - side / 2, cy - side / 2, side, side],
    widthPx: box,
    heightPx: box,
    pxPerUnit,
    outlinePx: opx,
    outlineUnits: w,
  };
}

/** Screen px rules for the level of detail (style v2). */
export const LOD_PX = {
  /** Markings whose smallest side is below this are dropped. */
  mark: 2,
  /** Gloss highlights on shapes smaller than this are dropped. */
  highlightShape: 14,
  /** Interior lines shorter than this are dropped. */
  lineLength: 6,
} as const;

/** Interior line width in screen px: never below the level of detail's floor (1.5 px at icon size). */
export function interiorLinePx(outlinePx: number, weight = 1, lod: ArtLod = 'icon'): number {
  return Math.max(INTERIOR_LINE_MIN_PX[lod], outlinePx * INTERIOR_LINE_FACTOR * weight);
}

/** Default outline weight of a sub-part (`Prim.inner`), as a fraction of the outline. */
export const SUBPART_LINE = 0.5;
/** A sub-part's own outline in screen px; none at icon size, where sub-parts merge into their piece. */
export function subpartLinePx(outlinePx: number, weight: number, lod: ArtLod): number {
  if (lod === 'icon') return 0;
  return Math.max(INTERIOR_LINE_MIN_PX[lod], outlinePx * weight);
}

const ringsPath = (rings: Pt[][]) =>
  rings.map((ring) => `M${ring.map(([x, y]) => `${n2(x)} ${n2(y)}`).join('L')}Z`).join('');

function lineLength(p: Prim): number {
  let t = 0;
  for (const ring of primRings(p))
    for (let i = 1; i < ring.length; i++) {
      const a = ring[i - 1] as Pt;
      const b = ring[i] as Pt;
      t += Math.hypot(b[0] - a[0], b[1] - a[1]);
    }
  return t;
}

/**
 * Renders a form. `outlinePx` is the visible outline width in screen px at this level of detail
 * (icon and card: a square box; rig: the battle display height of the size class).
 *
 * Style v2 paint order per piece: outline under, then each shape in its flat slot colour with the
 * surface's volume overlay, then countershading and markings (clipped to the piece, shaded over the
 * piece's box), the gloss highlight, and interior lines. Eyes follow the last head piece.
 */
export function formArtToSvg(art: FormArt, lod: ArtLod, outlinePx: number, o: SvgOptions = {}): string {
  const shadowOn = (o.shadow ?? lod === 'card') && o.silhouette !== true;
  const fr = svgFrame(art, lod, outlinePx, { ...o, shadow: shadowOn });
  const w = fr.outlineUnits;
  const k = fr.pxPerUnit;
  const opx = fr.outlinePx;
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
  const defs: string[] = [];
  const body: string[] = [];
  const order = art.pieces.map((p, i) => ({ p, i })).sort((a, b) => a.p.z - b.p.z || a.i - b.i);
  let eyesAfter = -1;
  for (const { p, i } of order) if (p.bone === 'head') eyesAfter = i;
  if (eyesAfter < 0) eyesAfter = order.length ? (order[order.length - 1] as { i: number }).i : -1;
  const sw = n2(2 * w);
  const overlays = new Set<string>();
  const overlay = (s: Surface, far: boolean) => {
    const id = `${pre}-v${far ? 'f' : ''}-${s}`;
    if (!overlays.has(id)) {
      overlays.add(id);
      defs.push(overlayGradient(id, s, far));
    }
    return `url(#${id})`;
  };

  if (shadowOn) {
    const b = artBounds(art);
    const id = `${pre}-shadow`;
    defs.push(shadowGradient(id));
    const rx = ((b.maxX - b.minX) * GROUND_SHADOW.widthShare) / 2;
    body.push(
      `<g data-shadow="1"><ellipse cx="${n2((b.minX + b.maxX) / 2)}" cy="0" rx="${n2(rx)}" ry="${n2(rx * GROUND_SHADOW.flat)}" fill="url(#${id})"/></g>`,
    );
  }

  for (const { p: piece, i } of order) {
    const far = FAR_SIDE.test(piece.bone) && shadeOn;
    const surf = pieceSurface(art, piece);
    const solid = piece.prims.filter((q) => !q.mark && !isInteriorLine(q));
    const fills = solid.filter((q) => q.inner === undefined);
    const subs = solid.filter((q) => q.inner !== undefined);
    const marks = piece.prims.filter((q) => q.mark && !isInteriorLine(q));
    const lines = piece.prims.filter((q) => isInteriorLine(q));
    const g: string[] = [`<g data-piece="${piece.id}" data-bone="${piece.bone}">`];
    const outlined = solid.filter((q) => !q.noOutline);
    if (outlined.length) {
      g.push(
        `<g fill="${outline}" stroke="${outline}" stroke-width="${sw}" stroke-linejoin="round">${outlined
          .map((q) => `<path d="${primPathData(q)}"/>`)
          .join('')}</g>`,
      );
    }
    for (const q of fills) {
      const d = primPathData(q);
      g.push(`<path d="${d}" fill="${colour(q.fill)}"/>`);
      if (shadeOn) g.push(`<path d="${d}" fill="${overlay(surf, far)}"/>`);
    }
    if (!sil && fills.length) {
      const pb = pieceBounds(piece);
      const clipId = `${pre}-c${i}`;
      let clipped = false;
      const clip = () => {
        if (!clipped)
          defs.push(
            `<clipPath id="${clipId}">${fills.map((q) => `<path d="${primPathData(q)}"/>`).join('')}</clipPath>`,
          );
        clipped = true;
        return `url(#${clipId})`;
      };
      // Countershading, patches and generated markings, shaded over the piece's box.
      const inner: { d: string; fill: string }[] = [];
      const belly = bellyRings(piece);
      if (belly.length && piece.belly) inner.push({ d: ringsPath(belly), fill: colour(piece.belly.fill) });
      for (const q of marks) {
        const mb = primBounds(q);
        if (Math.min(mb.maxX - mb.minX, mb.maxY - mb.minY) * k >= LOD_PX.mark)
          inner.push({ d: primPathData(q), fill: colour(q.fill) });
      }
      if (piece.marking) {
        const shapes = markingShapes(piece);
        if (shapes.length && Math.min(...shapes.map((m) => m.minSide)) * k >= LOD_PX.mark)
          inner.push({ d: shapes.map((m) => ringsPath(m.rings)).join(''), fill: colour(piece.marking.fill) });
      }
      if (inner.length) {
        const parts = inner.map((m) => `<path d="${m.d}" fill="${m.fill}" fill-rule="evenodd"/>`);
        if (shadeOn) {
          const gid = `${pre}-p${i}`;
          defs.push(overlayGradient(gid, surf, far, pb));
          parts.push(`<path d="${inner.map((m) => m.d).join('')}" fill="url(#${gid})" fill-rule="evenodd"/>`);
        }
        g.push(`<g clip-path="${clip()}">${parts.join('')}</g>`);
      }
      // Gloss highlight on the largest shape.
      const main = mainPrim(piece);
      if (shadeOn && !far && main) {
        const mb = primBounds(main);
        const hl = highlightSvg(mb, surf);
        if (
          hl &&
          Math.min(mb.maxX - mb.minX, mb.maxY - mb.minY) * k >= LOD_PX.highlightShape &&
          hl.minPx * k >= MIN_DETAIL_PX
        )
          g.push(`<g clip-path="${clip()}">${hl.markup}</g>`);
      }
    }
    // Sub-parts (thighs, toes, tufts, feathers, muzzles) over the piece, each with a finer outline.
    for (const q of subs) {
      const d = primPathData(q);
      const sp = sil || q.noOutline ? 0 : subpartLinePx(opx, q.inner ?? SUBPART_LINE, lod);
      if (sp > 0)
        g.push(
          `<path d="${d}" fill="${outline}" stroke="${outline}" stroke-width="${n2((2 * sp) / k)}" stroke-linejoin="round"/>`,
        );
      g.push(`<path d="${d}" fill="${colour(q.fill)}"/>`);
      if (shadeOn) g.push(`<path d="${d}" fill="${overlay(surf, far)}"/>`);
    }
    if (!sil && lines.length) {
      for (const q of lines) {
        if (lineLength(q) * k < LOD_PX.lineLength) continue;
        const lw = interiorLinePx(opx, q.w ?? 1, lod) / k;
        g.push(
          `<path d="${primPathData(q)}" fill="none" stroke="${outline}" stroke-width="${n2(lw)}" stroke-linecap="round" stroke-linejoin="round"/>`,
        );
      }
    }
    g.push('</g>');
    body.push(g.join(''));
    if (i === eyesAfter && !sil && art.eyes.at.length) {
      body.push(`<g data-bone="eyes">${eyesSvg(art.eyes, { colour, outline, k, pre, defs })}</g>`);
    }
  }
  const [vx, vy, vw, vh] = fr.viewBox;
  const inner = o.mirror
    ? `<g transform="translate(${n2(2 * vx + vw)} 0) scale(-1 1)">${body.join('')}</g>`
    : body.join('');
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n2(vx)} ${n2(vy)} ${n2(vw)} ${n2(vh)}" ` +
    `width="${n2(fr.widthPx)}" height="${n2(fr.heightPx)}" data-form="${art.formId}" data-lod="${lod}" ` +
    `data-outline-px="${n2(opx)}" data-outline-units="${n2(w)}">` +
    (defs.length ? `<defs>${defs.join('')}</defs>` : '') +
    inner +
    '</svg>'
  );
}

/** Convenience: the primitives of a form, flattened. */
export function allPrims(art: FormArt): Prim[] {
  return art.pieces.flatMap((p) => p.prims);
}
