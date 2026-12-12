/**
 * Rig layers (creature-design §3.3: `rig` is per-piece rasters at the battle DPR). The form's SVG
 * from `formArtToSvg` is split into one layer per piece plus one for the eyes, each cropped to its
 * own bounds, and laid out on a small sheet so a form bakes with a single image decode.
 * Pure: no DOM, no Phaser.
 */
import type { BoneId, FormArt, SocketId } from '../../../contracts/art';
import {
  addPt,
  type Bounds,
  emptyBounds,
  eyeReach,
  formArtToSvg,
  isInteriorLine,
  n2,
  OUTLINE_PX,
  primBounds,
  svgFrame,
} from '../../../engine/art-render';

/** Where a layer's bone rotates and scales from, in px within the form frame. */
export type Pivot = [number, number];

export interface RigLayer {
  /** Piece id, or 'eyes'. */
  id: string;
  bone: BoneId | 'eyes';
  /** Position of the layer's top-left corner in the form frame, px at bake scale 1. */
  x: number;
  y: number;
  w: number;
  h: number;
  pivot: Pivot;
  /** Position on the bake sheet, px at bake scale 1. */
  sx: number;
  sy: number;
}

export interface RigLayout {
  /** The form frame (whole SVG) in px at bake scale 1. */
  frameW: number;
  frameH: number;
  /** Px per art unit at bake scale 1 (singles display height ÷ art height). */
  pxPerUnit: number;
  /** Height of the art's bounding box (outline excluded) in frame px. */
  artH: number;
  /** Ground point (0, 0) in frame px. */
  ground: [number, number];
  /** Sockets in frame px. */
  sockets: Record<SocketId, [number, number]>;
  layers: RigLayer[];
  sheetW: number;
  sheetH: number;
}

export interface RigSheet {
  layout: RigLayout;
  /** One SVG holding every layer at its sheet position; render it at `scale`. */
  svg(scale: number): string;
}

/** Top-level elements of an SVG string: [start, end) spans of each child of the root. */
export function topLevelElements(markup: string, from: number, to: number): [number, number][] {
  const out: [number, number][] = [];
  const re = /<(\/?)([a-zA-Z]+)[^>]*?(\/?)>/g;
  re.lastIndex = from;
  let depth = 0;
  let start = -1;
  for (let m = re.exec(markup); m && m.index < to; m = re.exec(markup)) {
    const closing = m[1] === '/';
    const selfClosing = m[3] === '/';
    if (closing) {
      depth--;
      if (depth === 0) out.push([start, m.index + m[0].length]);
    } else {
      if (depth === 0) start = m.index;
      if (selfClosing) {
        if (depth === 0) out.push([start, m.index + m[0].length]);
      } else depth++;
    }
  }
  return out;
}

/** Splits `formArtToSvg` output into its defs (by id) and its top-level drawing groups. */
export function splitFormSvg(svg: string): { defs: Map<string, string>; groups: string[] } {
  const open = svg.indexOf('>') + 1;
  const close = svg.lastIndexOf('</svg>');
  const defs = new Map<string, string>();
  const groups: string[] = [];
  for (const [a, b] of topLevelElements(svg, open, close)) {
    const el = svg.slice(a, b);
    if (el.startsWith('<defs')) {
      const inner = el.indexOf('>') + 1;
      for (const [c, d] of topLevelElements(el, inner, el.length - '</defs>'.length)) {
        const def = el.slice(c, d);
        const id = /\sid="([^"]+)"/.exec(def)?.[1];
        if (id) defs.set(id, def);
      }
    } else groups.push(el);
  }
  return { defs, groups };
}

const TAIL = /^tail/;
const LEG = /^leg/;
const HEAD_CHILD = /^(?:jaw|eyes|earN|earF|crest)$/;

/** The point of a box nearest to `p`. */
function nearestInBox(b: Bounds, p: [number, number]): [number, number] {
  return [Math.min(b.maxX, Math.max(b.minX, p[0])), Math.min(b.maxY, Math.max(b.minY, p[1]))];
}

/**
 * Pivot of a layer in art units, derived from geometry: bodies scale from their base, heads turn
 * at the neck, ears and crests from their base, legs from the hip, tails, arms and wings where
 * they meet the body.
 */
export function pivotOf(bone: BoneId | 'eyes', b: Bounds, art: FormArt): [number, number] {
  const center = art.sockets.center;
  const head = art.sockets.head;
  const midX = (b.minX + b.maxX) / 2;
  if (bone === 'root' || bone === 'body') return [midX, b.maxY];
  if (bone === 'eyes') return [midX, (b.minY + b.maxY) / 2];
  if (bone === 'head' || bone === 'jaw') {
    // The neck: from the head centre towards the body centre, at the piece's edge.
    const toward: [number, number] = [
      head[0] + (center[0] - head[0]) * 0.6,
      head[1] + (center[1] - head[1]) * 0.6,
    ];
    return nearestInBox(b, toward);
  }
  if (bone === 'earN' || bone === 'earF' || bone === 'crest') return [midX, b.maxY];
  if (LEG.test(bone)) return [midX, b.minY];
  if (TAIL.test(bone) || bone.startsWith('arm') || bone.startsWith('wing')) return nearestInBox(b, center);
  return [midX, (b.minY + b.maxY) / 2];
}

/** Whether a bone follows the head (turns with it). */
export const followsHead = (bone: BoneId | 'eyes'): boolean => HEAD_CHILD.test(bone);

const LAYER_GAP_PX = 2;
const SHEET_MAX_W_PX = 512;

/**
 * Builds the rig sheet of a form at the singles display height (bake scale 1). Layers keep the
 * renderer's draw order; each is cropped to its piece's bounds plus the outline.
 */
export function buildRigSheet(art: FormArt): RigSheet {
  const outlinePx = OUTLINE_PX.rig;
  const svg = formArtToSvg(art, 'rig', outlinePx);
  const fr = svgFrame(art, 'rig', outlinePx);
  const { defs, groups } = splitFormSvg(svg);
  const k = fr.pxPerUnit;
  const [vx, vy] = fr.viewBox;
  const padUnits = fr.outlineUnits + 1.5 / k;
  const order = art.pieces.map((p, i) => ({ p, i })).sort((a, b) => a.p.z - b.p.z || a.i - b.i);

  const boxes: { id: string; bone: BoneId | 'eyes'; b: Bounds; markup: string }[] = [];
  let gi = 0;
  for (const { p } of order) {
    const markup = groups[gi++];
    if (markup === undefined || !markup.includes(`data-piece="${p.id}"`))
      throw new Error(`rig ${art.formId}: renderer groups out of step at piece ${p.id}`);
    const b = emptyBounds();
    for (const q of p.prims) {
      if (q.mark) continue;
      const pb = primBounds(q);
      const pad = isInteriorLine(q) ? padUnits * 0.5 : 0;
      addPt(b, [pb.minX - pad, pb.minY - pad]);
      addPt(b, [pb.maxX + pad, pb.maxY + pad]);
    }
    boxes.push({ id: p.id, bone: p.bone, b, markup });
    // The renderer draws the eyes right after the last head piece.
    const next = groups[gi];
    if (next?.startsWith('<g data-bone="eyes"')) {
      const eb = emptyBounds();
      const e = art.eyes;
      const r = eyeReach(e);
      for (const [x, y] of e.at) {
        addPt(eb, [x - r, y - r]);
        addPt(eb, [x + r, y + r]);
      }
      boxes.push({ id: 'eyes', bone: 'eyes', b: eb, markup: next });
      gi++;
    }
  }
  if (gi !== groups.length) throw new Error(`rig ${art.formId}: ${groups.length - gi} unmatched groups`);

  // Shelf-pack the layers on a sheet.
  const layers: RigLayer[] = [];
  let cx = 0;
  let cy = 0;
  let shelfH = 0;
  let sheetW = 0;
  const parts: string[] = [];
  for (const box of boxes) {
    const b = box.b;
    // A narrow silhouette can put the extra layer padding outside the source frame.
    const ux0 = Math.max(vx, b.minX - padUnits);
    const uy0 = Math.max(vy, b.minY - padUnits);
    const uw = b.maxX + padUnits - ux0;
    const uh = b.maxY + padUnits - uy0;
    const w = Math.ceil(uw * k);
    const h = Math.ceil(uh * k);
    if (cx > 0 && cx + w > SHEET_MAX_W_PX) {
      cy += shelfH + LAYER_GAP_PX;
      cx = 0;
      shelfH = 0;
    }
    const pv = pivotOf(box.bone, b, art);
    layers.push({
      id: box.id,
      bone: box.bone,
      x: (ux0 - vx) * k,
      y: (uy0 - vy) * k,
      w,
      h,
      pivot: [(pv[0] - vx) * k, (pv[1] - vy) * k],
      sx: cx,
      sy: cy,
    });
    const refs = new Set<string>();
    for (const m of box.markup.matchAll(/url\(#([^)]+)\)/g)) refs.add(m[1] as string);
    parts.push(
      `<svg x="${cx}" y="${cy}" width="${w}" height="${h}" viewBox="${n2(ux0)} ${n2(uy0)} ${n2(w / k)} ${n2(h / k)}" overflow="hidden">${
        refs.size ? `<defs>${[...refs].map((r) => defs.get(r) ?? '').join('')}</defs>` : ''
      }${box.markup}</svg>`,
    );
    cx += w + LAYER_GAP_PX;
    shelfH = Math.max(shelfH, h);
    sheetW = Math.max(sheetW, cx);
  }
  const sheetH = cy + shelfH;
  const toFrame = ([x, y]: [number, number]): [number, number] => [(x - vx) * k, (y - vy) * k];
  const sockets = Object.fromEntries(
    Object.entries(art.sockets).map(([s, p]) => [s, toFrame(p as [number, number])]),
  ) as Record<SocketId, [number, number]>;
  const layout: RigLayout = {
    frameW: fr.widthPx,
    frameH: fr.heightPx,
    pxPerUnit: k,
    artH: (fr.viewBox[3] - 2 * (fr.outlineUnits + 1 / k)) * k,
    ground: toFrame([0, 0]),
    sockets,
    layers,
    sheetW,
    sheetH,
  };
  const body = parts.join('');
  return {
    layout,
    svg: (scale: number) =>
      `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(sheetW * scale)}" height="${Math.ceil(sheetH * scale)}" viewBox="0 0 ${sheetW} ${sheetH}">${body}</svg>`,
  };
}
