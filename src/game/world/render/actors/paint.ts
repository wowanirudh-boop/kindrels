/**
 * The character painter (track C1): draws one frame of a look into a 32 × 48 cell with Canvas
 * 2D, in the creature style's finish (planning/creature-design.md §3.2): flat fills, a white-to-ink
 * volume overlay per piece, fine ink lines between pieces and the ink outline drawn under the
 * whole figure. Coordinates are cell units (1 unit = 1 world pixel); `scale` bakes more pixels
 * per unit so the figure stays sharp under the camera's zoom.
 *
 * Three views are drawn: front (`down`), back (`up`) and profile facing left; `right` is the
 * left profile mirrored.
 */
import { outfitOf } from '../../../../../content/art/characters/parts';
import type { CharacterLook, HeadwearId, OutfitDef } from '../../../../../content/art/characters/types';
import { css, darken, groundShadow, INK, lighten, volume } from '../paint/util';

export const CELL_W = 32;
export const CELL_H = 48;

export type Facing = 'down' | 'up' | 'left' | 'right';

/** One frame's pose: stride phase (-1..1), body bob (units, negative is up) and lean. */
export interface Pose {
  /** +1: the left leg leads (and the right arm). */
  stride: number;
  /** Stride length multiplier: 1 walk, 1.6 run. */
  reach: number;
  bob: number;
  /** Forward lean in units (run). */
  lean: number;
  /** Idle breath: shoulders rise by this much. */
  breath: number;
}

export const STILL: Pose = { stride: 0, reach: 1, bob: 0, lean: 0, breath: 0 };

type Ctx = CanvasRenderingContext2D;
type Box = [number, number, number, number];

interface Body {
  headCy: number;
  headRx: number;
  headRy: number;
  shoulderY: number;
  hipY: number;
  footY: number;
  shoulder: number;
  hip: number;
  leg: number;
  arm: number;
}

const BODIES: Record<CharacterLook['body'], Body> = {
  adult: {
    headCy: 13,
    headRx: 6.6,
    headRy: 6.4,
    shoulderY: 21,
    hipY: 33,
    footY: 45,
    shoulder: 7,
    hip: 6,
    leg: 4.4,
    arm: 3.6,
  },
  tall: {
    headCy: 11,
    headRx: 6.4,
    headRy: 6.3,
    shoulderY: 19,
    hipY: 32,
    footY: 45,
    shoulder: 7,
    hip: 5.8,
    leg: 4.4,
    arm: 3.6,
  },
  stout: {
    headCy: 13.5,
    headRx: 7,
    headRy: 6.5,
    shoulderY: 21.5,
    hipY: 34,
    footY: 45,
    shoulder: 8.6,
    hip: 8.2,
    leg: 4.8,
    arm: 4,
  },
  youth: {
    headCy: 15,
    headRx: 7.2,
    headRy: 6.9,
    shoulderY: 23.5,
    hipY: 34.5,
    footY: 45,
    shoulder: 6.2,
    hip: 5.4,
    leg: 4.2,
    arm: 3.4,
  },
  elder: {
    headCy: 14.5,
    headRx: 6.5,
    headRy: 6.2,
    shoulderY: 22.5,
    hipY: 34,
    footY: 45,
    shoulder: 7,
    hip: 6.4,
    leg: 4.4,
    arm: 3.6,
  },
};

const CX = 16;
/** Fine interior lines (between pieces): ink at this alpha. */
const LINE_ALPHA = 0.5;
/** The outline under the figure, in world pixels (CONVENTIONS.md: 1.5–1.8 px for small parts). */
export const OUTLINE_PX = 1.5;

// ---- path helpers: each adds a subpath and returns its bounds --------------------------------

function rr(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): Box {
  const k = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.moveTo(x + k, y);
  ctx.arcTo(x + w, y, x + w, y + h, k);
  ctx.arcTo(x + w, y + h, x, y + h, k);
  ctx.arcTo(x, y + h, x, y, k);
  ctx.arcTo(x, y, x + w, y, k);
  ctx.closePath();
  return [x, y, x + w, y + h];
}

function ell(ctx: Ctx, cx: number, cy: number, rx: number, ry: number): Box {
  ctx.moveTo(cx + rx, cy);
  ctx.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2);
  ctx.closePath();
  return [cx - rx, cy - ry, cx + rx, cy + ry];
}

function poly(ctx: Ctx, pts: readonly number[]): Box {
  const b: Box = [Infinity, Infinity, -Infinity, -Infinity];
  for (let i = 0; i + 1 < pts.length; i += 2) {
    const x = pts[i] ?? 0;
    const y = pts[i + 1] ?? 0;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
    b[0] = Math.min(b[0], x);
    b[1] = Math.min(b[1], y);
    b[2] = Math.max(b[2], x);
    b[3] = Math.max(b[3], y);
  }
  ctx.closePath();
  return b;
}

/** A capsule (limb) from (x0, y0) to (x1, y1) of width w. */
function cap(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, w: number): Box {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * (w / 2);
  const ny = (dx / len) * (w / 2);
  const a = Math.atan2(dy, dx);
  ctx.moveTo(x0 + nx, y0 + ny);
  ctx.lineTo(x1 + nx, y1 + ny);
  ctx.arc(x1, y1, w / 2, a + Math.PI / 2, a - Math.PI / 2, true);
  ctx.lineTo(x0 - nx, y0 - ny);
  ctx.arc(x0, y0, w / 2, a - Math.PI / 2, a + Math.PI / 2, true);
  ctx.closePath();
  const r = w / 2;
  return [Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r];
}

const union = (boxes: Box[]): Box =>
  boxes.reduce<Box>(
    (u, b) => [Math.min(u[0], b[0]), Math.min(u[1], b[1]), Math.max(u[2], b[2]), Math.max(u[3], b[3])],
    [Infinity, Infinity, -Infinity, -Infinity],
  );

interface PieceOpts {
  /** Darker overlay for far-side pieces (profile). */
  far?: boolean;
  /** Draw the fine interior line around the piece. Default true. */
  line?: boolean;
  /** Overlay strength multiplier (0 = flat). */
  shade?: number;
}

/**
 * Fills one piece flat, then the same path with the volume overlay (white upper-left → clear →
 * ink lower-right), then the fine line. `build` adds the subpaths and returns their bounds.
 */
function piece(ctx: Ctx, colour: number, build: (c: Ctx) => Box | Box[], o: PieceOpts = {}): void {
  ctx.beginPath();
  const r = build(ctx);
  const b = Array.isArray(r[0]) ? union(r as Box[]) : (r as Box);
  ctx.fillStyle = css(o.far ? darken(colour, 0.14) : colour);
  ctx.fill();
  const k = o.shade ?? 1;
  // The environment kit's volume overlay (planning/art-review/environment/CONVENTIONS.md),
  // a little softer on these small pieces; far-side pieces darker.
  if (k > 0 && Number.isFinite(b[0]))
    volume(ctx, b[0], b[1], b[2] - b[0], b[3] - b[1], 0.8 * k, 0.32, o.far ? 0.5 : 0.38);
  if (o.line !== false) {
    ctx.strokeStyle = css(INK, LINE_ALPHA);
    ctx.stroke();
  }
}

/** A plain ink or colour stroke (seams, straps, mouths). */
function line(ctx: Ctx, pts: readonly number[], colour: number, alpha = 1, width?: number): void {
  ctx.beginPath();
  for (let i = 0; i + 1 < pts.length; i += 2) {
    if (i === 0) ctx.moveTo(pts[i] ?? 0, pts[i + 1] ?? 0);
    else ctx.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  }
  ctx.strokeStyle = css(colour, alpha);
  const w = ctx.lineWidth;
  if (width !== undefined) ctx.lineWidth = width;
  ctx.stroke();
  ctx.lineWidth = w;
}

// ---- the figure ----------------------------------------------------------------------------

interface Frame {
  look: CharacterLook;
  body: Body;
  outfit: OutfitDef;
  pose: Pose;
  /** Upper-body offset (bob, breath, lean) applied to torso, arms and head. */
  ux: number;
  uy: number;
  /** Interior line width in units. */
  fine: number;
}

const HEMS: Record<OutfitDef['hem'], number> = { waist: -2, hip: 1.5, knee: 7, ankle: 10.5 };

/** Paints the fills of one frame (no outline): `left` profiles only; the caller mirrors right. */
function paintFigure(ctx: Ctx, f: Frame, view: 'down' | 'up' | 'left'): void {
  if (view === 'left') paintProfile(ctx, f);
  else paintFrontBack(ctx, f, view);
}

/** Leg and foot placement for one leg: `d` is its stride (-1..1, + leads). */
function legEnds(f: Frame, side: -1 | 1, d: number, view: 'down' | 'up' | 'left') {
  const b = f.body;
  const reach = f.pose.reach;
  if (view === 'left') {
    const fx = CX - d * 3.2 * reach + f.ux * 0.4;
    const lift = d < 0 ? Math.min(2.5, -d * 1.8 * reach) : 0;
    return { hx: CX + side * 0.8 + f.ux * 0.6, hy: b.hipY + f.uy * 0.5, fx, fy: b.footY - 1.5 - lift };
  }
  // Front and back: the leading leg comes towards the viewer when facing down.
  const toward = view === 'down' ? d : -d;
  const fy = b.footY - 1.5 + (toward > 0 ? 0.6 * toward : 1.6 * toward * reach);
  const hx = CX + side * (b.hip * 0.48);
  return { hx, hy: b.hipY + f.uy * 0.5, fx: hx + side * 0.3, fy };
}

function paintLeg(ctx: Ctx, f: Frame, side: -1 | 1, d: number, view: 'down' | 'up' | 'left', far: boolean) {
  const p = f.look.palette;
  const o = f.outfit;
  const e = legEnds(f, side, d, view);
  const w = f.body.leg;
  const legColour = o.legs === 'wraps' ? lighten(p.second, 0.08) : p.second;
  piece(ctx, o.legs === 'shorts' ? p.skin : legColour, (c) => cap(c, e.hx, e.hy, e.fx, e.fy - 1, w), { far });
  if (o.legs === 'shorts') {
    piece(
      ctx,
      p.second,
      (c) => cap(c, e.hx, e.hy, e.hx + (e.fx - e.hx) * 0.35, e.hy + (e.fy - e.hy) * 0.38, w + 0.6),
      {
        far,
      },
    );
  }
  if (o.legs === 'wraps') {
    for (const t of [0.55, 0.72]) {
      const y = e.hy + (e.fy - e.hy) * t;
      const x = e.hx + (e.fx - e.hx) * t;
      line(ctx, [x - w / 2, y, x + w / 2, y + 0.8], darken(legColour, 0.3), 0.8, f.fine);
    }
  }
  // Shoe or boot.
  const boot = o.legs === 'boots';
  if (view === 'left') {
    piece(
      ctx,
      p.shoes,
      (c) => [
        rr(c, e.fx - 3.4, e.fy - (boot ? 4.5 : 2.2), 5, boot ? 5 : 2.7, 1.2),
        ell(c, e.fx - 2.6, e.fy - 0.4, 2.4, 1.6),
      ],
      { far },
    );
  } else {
    piece(
      ctx,
      p.shoes,
      (c) => [rr(c, e.fx - w / 2 - 0.3, e.fy - (boot ? 4.5 : 2), w + 0.6, boot ? 5 : 2.6, 1.2)],
      { far },
    );
  }
}

function hemY(f: Frame): number {
  return f.body.hipY + HEMS[f.outfit.hem];
}

/** Torso and skirt outline (front/back): shoulders to hem, flaring below the waist. */
function torsoPath(ctx: Ctx, f: Frame, cx: number): Box {
  const b = f.body;
  const sy = b.shoulderY + f.uy - f.pose.breath;
  const wy = b.hipY - 2 + f.uy;
  const hy = hemY(f) + f.uy * 0.4;
  const s = b.shoulder;
  const wHalf = b.hip;
  const flare =
    f.outfit.hem === 'waist' || f.outfit.hem === 'hip' ? f.outfit.flare * 0.6 : f.outfit.flare * 1.6;
  const hHalf = wHalf + flare;
  return poly(ctx, [
    cx - s + 1.5,
    sy,
    cx + s - 1.5,
    sy,
    cx + s,
    sy + 2.2,
    cx + wHalf,
    wy,
    cx + hHalf,
    hy - 0.5,
    cx + hHalf - 0.6,
    hy,
    cx - hHalf + 0.6,
    hy,
    cx - hHalf,
    hy - 0.5,
    cx - wHalf,
    wy,
    cx - s,
    sy + 2.2,
  ]);
}

function paintFrontBack(ctx: Ctx, f: Frame, view: 'down' | 'up'): void {
  const { look, body: b, pose } = f;
  const p = look.palette;
  const cx = CX + f.ux;
  const back = view === 'up';
  const sy = b.shoulderY + f.uy - pose.breath;

  // Behind the figure: cape (front view: its edges show), backpack straps come later.
  if (look.rank) paintRankCape(ctx, f, view, 'behind');
  if (look.accessory === 'cape' && !look.rank && !back) {
    piece(ctx, darken(p.accent, 0.1), (c) =>
      poly(c, [
        cx - b.shoulder,
        sy + 1,
        cx + b.shoulder,
        sy + 1,
        cx + b.shoulder + 3,
        hemY(f) + 3,
        cx - b.shoulder - 3,
        hemY(f) + 3,
      ]),
    );
  }
  if (look.accessory === 'staff') paintStaff(ctx, f, cx + b.shoulder + 3.2, sy);

  // Legs: the leading leg is drawn last when it comes towards the viewer.
  const legs: [-1 | 1, number][] = [
    [-1, pose.stride],
    [1, -pose.stride],
  ];
  legs.sort((a, c) => (back ? -1 : 1) * (a[1] - c[1]));
  for (const [side, d] of legs) paintLeg(ctx, f, side, d, view, false);

  // Torso and skirt.
  piece(ctx, p.main, (c) => torsoPath(c, f, cx));
  paintOutfitDetail(ctx, f, cx, view);

  // Arms: swing shows as the hand rising or falling.
  for (const side of [-1, 1] as const) {
    const swing = (side === -1 ? -pose.stride : pose.stride) * (back ? -1 : 1);
    paintArmFront(ctx, f, cx, side, swing);
  }

  if (look.rank) paintRankCape(ctx, f, view, 'over');
  if (look.accessory === 'cape' && !look.rank && back) {
    piece(ctx, p.accent, (c) =>
      poly(c, [
        cx - b.shoulder + 0.5,
        sy,
        cx + b.shoulder - 0.5,
        sy,
        cx + b.shoulder + 2.5,
        hemY(f) + 3,
        cx - b.shoulder - 2.5,
        hemY(f) + 3,
      ]),
    );
    line(ctx, [cx, sy + 3, cx, hemY(f) + 2], darken(p.accent, 0.35), 0.5, f.fine);
  }
  paintAccessoryBody(ctx, f, cx, view);

  // Head.
  const hy = b.headCy + f.uy;
  paintHair(ctx, f, cx, hy, view, 'behind');
  // The neck as its own piece, so its line does not cross the chin.
  piece(ctx, darken(p.skin, 0.12), (c) => ell(c, cx, hy + 5.6, 2.2, 2), { shade: 0.5 });
  piece(ctx, p.skin, (c) => ell(c, cx, hy, b.headRx, b.headRy), { shade: 0.8 });
  if (!back) {
    // Ears.
    piece(
      ctx,
      p.skin,
      (c) => [ell(c, cx - b.headRx + 0.2, hy + 1, 1.2, 1.7), ell(c, cx + b.headRx - 0.2, hy + 1, 1.2, 1.7)],
      {
        shade: 0.6,
      },
    );
    paintFace(ctx, f, cx, hy);
  }
  paintHair(ctx, f, cx, hy, view, 'over');
  paintHeadwear(ctx, f, cx, hy, view);
  if (!back && look.accessory === 'glasses') {
    ctx.lineWidth = f.fine * 1.4;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ell(ctx, cx + s * 2.9, hy + 1, 1.9, 1.6);
      ctx.strokeStyle = css(p.trim, 0.95);
      ctx.stroke();
    }
    line(ctx, [cx - 1, hy + 0.8, cx + 1, hy + 0.8], p.trim, 0.95, f.fine * 1.2);
    ctx.lineWidth = f.fine;
  }
}

function paintArmFront(ctx: Ctx, f: Frame, cx: number, side: -1 | 1, swing: number): void {
  const { body: b, outfit: o, look } = f;
  const p = look.palette;
  const sx = cx + side * (b.shoulder - 1);
  const sy = b.shoulderY + f.uy - f.pose.breath + 1.6;
  const hx = cx + side * (b.shoulder + 0.6);
  const hy = b.hipY - 1 + f.uy - swing * 1.4 * f.pose.reach;
  const sleeve = o.sleeves;
  const w = b.arm + (sleeve === 'wide' ? 1.4 : 0);
  if (sleeve === 'none') {
    piece(ctx, p.skin, (c) => cap(c, sx, sy, hx, hy, b.arm - 0.4));
  } else {
    const t = sleeve === 'short' ? 0.45 : 0.86;
    const ex = sx + (hx - sx) * t;
    const ey = sy + (hy - sy) * t;
    if (sleeve === 'short') piece(ctx, p.skin, (c) => cap(c, ex, ey, hx, hy, b.arm - 0.5));
    piece(ctx, p.main, (c) =>
      sleeve === 'wide'
        ? poly(c, [
            sx - 1.6,
            sy - 1.4,
            sx + 1.6,
            sy - 1.4,
            ex + side * 2.4,
            ey + 1.2,
            ex - side * 1.6,
            ey + 1.6,
          ])
        : cap(c, sx, sy, ex, ey, w),
    );
  }
  piece(ctx, p.skin, (c) => ell(c, hx, hy + 0.8, 1.9, 1.9), { shade: 0.7 });
  if (look.accessory === 'lantern' && side === 1) paintLantern(ctx, f, hx, hy + 2.5);
}

function paintFace(ctx: Ctx, f: Frame, cx: number, hy: number): void {
  const elder = f.look.body === 'elder';
  // Eyes snap to the world-pixel grid (1 × 2 px), so the 2× bake downsamples to solid dark
  // pixels at zoom 1 instead of a grey smudge.
  const ey = Math.round(hy + 0.4);
  for (const s of [-1, 1]) {
    const ex = Math.round(cx + s * 2.7 - 0.5);
    if (elder) {
      line(ctx, [ex - 0.3, ey + 0.5, ex + 1.3, ey + 0.5], INK, 0.95, 1);
      continue;
    }
    eye(ctx, ex, ey);
    brow(ctx, f, ex, ey, s);
  }
  line(ctx, [cx - 0.8, hy + 3.7, cx + 0.8, hy + 3.7], darken(f.look.palette.skin, 0.45), 0.8, f.fine);
}

/**
 * A brow above an eye, in the hair's colour darkened (or the skin's, for pale hair): it gives the
 * face expression at zoom 2 and fades to a faint shade at zoom 1. `side` -1 is the figure's right.
 */
function brow(ctx: Ctx, f: Frame, ex: number, ey: number, side: number): void {
  const { hair, skin } = f.look.palette;
  const pale = (((hair >> 16) & 0xff) + ((hair >> 8) & 0xff) + (hair & 0xff)) / 3 > 170;
  const colour = pale ? darken(skin, 0.4) : darken(hair, 0.3);
  const inner = side < 0 ? ex + 1.2 : ex - 0.2;
  const outer = side < 0 ? ex - 0.4 : ex + 1.6;
  line(ctx, [inner, ey - 1.35, outer, ey - 1.7], colour, 0.95, 0.7);
}

/** Hair in front and back views. Drawn inside the head outline (clipped) plus style extras. */
/** A grid-aligned eye: 1 × 2 world px of ink with a small catchlight at the top. */
function eye(ctx: Ctx, x: number, y: number): void {
  ctx.fillStyle = css(INK);
  ctx.fillRect(x, y - 0.5, 1, 2.5);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillRect(x + 0.5, y - 0.2, 0.5, 0.5);
}

function paintHair(
  ctx: Ctx,
  f: Frame,
  cx: number,
  hy: number,
  view: 'down' | 'up',
  phase: 'behind' | 'over',
): void {
  const { look, body: b } = f;
  const h = look.hair;
  const col = look.palette.hair;
  const rx = b.headRx + 0.6;
  const ry = b.headRy + 0.6;
  const top = hy - ry;
  const covered = look.headwear === 'hood' || look.headwear === 'headwrap' || look.headwear === 'helmet';
  if (h === 'bald' || covered) {
    if (h === 'bald' && view === 'up') return;
    if (covered) return;
  }
  const back = view === 'up';
  // Long falls and buns sit behind the head in the front view, over it in the back view.
  const fallsNow = back ? phase === 'over' : phase === 'behind';
  if (fallsNow && (h === 'long' || h === 'braids' || (h === 'ponytail' && back) || h === 'curls')) {
    const len = h === 'long' ? 10 : h === 'curls' ? 5 : 8;
    if (h === 'braids') {
      for (const s of [-1, 1])
        piece(ctx, col, (c) => cap(c, cx + s * (rx - 0.8), hy + 1, cx + s * (rx - 0.2), hy + 1 + len, 2.6));
    } else if (h === 'ponytail') {
      piece(ctx, col, (c) => cap(c, cx, hy + 1, cx + 0.6, hy + 9, 3));
    } else {
      piece(ctx, col, (c) => rr(c, cx - rx, hy - 1, rx * 2, len + 1.5, 3));
    }
  }
  if (fallsNow && (h === 'bun' || h === 'topknot')) {
    const r = h === 'bun' ? 3.2 : 2.3;
    piece(ctx, col, (c) => ell(c, cx, top - r * 0.5 + (back ? 1.2 : 0.4), r, r * 0.9));
  }
  if (h === 'bald' || phase === 'behind') return;
  // The cap: clip to the head ellipse grown by 0.6 and fill above a fringe line.
  ctx.save();
  ctx.beginPath();
  ell(ctx, cx, hy, rx, ry);
  ctx.clip();
  const fringe = back
    ? h === 'crop' || h === 'spiky' || h === 'swept'
      ? hy + 2.8
      : hy + ry
    : h === 'swept'
      ? hy - 2.4
      : h === 'crop' || h === 'spiky'
        ? hy - 3.4
        : hy - 2;
  piece(ctx, col, (c) => {
    const pts = [
      cx - rx - 1,
      top - 2,
      cx + rx + 1,
      top - 2,
      cx + rx + 1,
      fringe + (h === 'bob' && !back ? 4.5 : 0),
    ];
    if (!back && h === 'swept') pts.push(cx - 1, fringe + 1.2, cx - rx - 1, fringe - 1.6);
    else if (!back && (h === 'tousled' || h === 'curls' || h === 'spiky')) {
      for (let i = 4; i >= -4; i--) pts.push(cx + (i * rx) / 4.4, fringe + (i % 2 === 0 ? 1 : -0.4));
    } else pts.push(cx + rx * 0.4, fringe + 0.6, cx - rx * 0.4, fringe + 0.6);
    pts.push(cx - rx - 1, fringe + (h === 'bob' && !back ? 4.5 : 0));
    return poly(c, pts);
  });
  ctx.restore();
  if (h === 'spiky') {
    piece(ctx, col, (c) =>
      poly(c, [
        cx - 5,
        top + 2.4,
        cx - 3.6,
        top - 2.2,
        cx - 1.6,
        top + 0.8,
        cx,
        top - 2.8,
        cx + 1.8,
        top + 0.8,
        cx + 3.8,
        top - 2,
        cx + 5,
        top + 2.4,
      ]),
    );
  }
  if (h === 'curls') {
    for (const s of [-1, 1]) piece(ctx, col, (c) => ell(c, cx + s * (rx - 0.6), hy - 1.6, 2, 2.2));
  }
  if (h === 'bob' || h === 'long') {
    for (const s of [-1, 1])
      piece(ctx, col, (c) =>
        rr(c, cx + (s < 0 ? -rx - 0.4 : rx - 2.2), hy - 2.5, 2.6, h === 'bob' ? 7 : 9, 1.2),
      );
  }
  if (h === 'ponytail' && !back) {
    piece(ctx, col, (c) => ell(c, cx + rx - 0.4, hy - 3, 1.6, 1.6));
  }
}

/** Headwear over the hair. Shapes are symmetric across front and back unless noted. */
function paintHeadwear(ctx: Ctx, f: Frame, cx: number, hy: number, view: 'down' | 'up' | 'left'): void {
  const { look, body: b } = f;
  const hw: HeadwearId = look.headwear;
  if (hw === 'none') return;
  const p = look.palette;
  const a = p.accent;
  const rx = b.headRx;
  const ry = b.headRy;
  const top = hy - ry;
  const prof = view === 'left';
  const fwd = prof ? -1 : 0;
  switch (hw) {
    case 'straw-hat':
    case 'wide-hat':
    case 'pith-hat':
    case 'sou-wester': {
      const brim = hw === 'straw-hat' ? 11 : hw === 'wide-hat' ? 10 : hw === 'pith-hat' ? 9 : 9.5;
      const by = top + (hw === 'pith-hat' ? 4.2 : 3.6);
      const back = hw === 'sou-wester' && view === 'up' ? 1.6 : 0;
      piece(ctx, darken(a, 0.06), (c) => ell(c, cx + fwd * 0.5, by + back, brim, 2.6 + back));
      piece(ctx, a, (c) =>
        hw === 'pith-hat' || hw === 'sou-wester'
          ? ell(c, cx, by - 1, rx - 0.2, 4.6)
          : rr(c, cx - rx + 1.2, top - 2.6, (rx - 1.2) * 2, 6, hw === 'straw-hat' ? 3 : 1.6),
      );
      if (hw !== 'sou-wester')
        line(ctx, [cx - rx + 1.4, by - 0.6, cx + rx - 1.4, by - 0.6], p.trim, 0.95, 1.1);
      break;
    }
    case 'cap':
    case 'peaked-cap':
    case 'visor': {
      if (hw !== 'visor') {
        const wide = hw === 'peaked-cap' ? 1.2 : 0;
        piece(ctx, a, (c) => ell(c, cx, top + 2.6, rx + 0.4 + wide, 3.4 + wide * 0.3));
        if (hw === 'peaked-cap')
          piece(ctx, p.trim, (c) => rr(c, cx - rx + 0.2, top + 3.6, (rx - 0.2) * 2, 1.8, 0.6));
      } else {
        piece(ctx, a, (c) => rr(c, cx - rx - 0.2, top + 2.4, (rx + 0.2) * 2, 2.2, 1));
      }
      if (view === 'down') piece(ctx, darken(a, 0.2), (c) => ell(c, cx, top + 5.4, rx - 1, 1.4));
      if (prof) piece(ctx, darken(a, 0.2), (c) => ell(c, cx - rx - 1, top + 5, 3.2, 1.1));
      break;
    }
    case 'beanie':
    case 'helmet': {
      piece(ctx, a, (c) => ell(c, cx, top + 3.6, rx + 0.7, 4.8));
      piece(ctx, hw === 'helmet' ? p.trim : darken(a, 0.12), (c) =>
        rr(c, cx - rx - 0.8, top + 4, (rx + 0.8) * 2, 2.2, 1),
      );
      if (hw === 'beanie') piece(ctx, lighten(a, 0.25), (c) => ell(c, cx, top - 0.8, 1.6, 1.5));
      break;
    }
    case 'hood': {
      if (view === 'down') {
        piece(ctx, a, (c) => ell(c, cx, hy - 0.6, rx + 1.4, ry + 1.2));
        piece(ctx, p.skin, (c) => ell(c, cx, hy + 1.2, rx - 1.6, ry - 1.4), { shade: 0.5 });
        paintFace(ctx, f, cx, hy);
      } else if (view === 'up') {
        piece(ctx, a, (c) => [
          ell(c, cx, hy - 0.4, rx + 1.4, ry + 1.2),
          poly(c, [cx - 3, hy + 4, cx + 3, hy + 4, cx, hy + 9]),
        ]);
      } else {
        piece(ctx, a, (c) => ell(c, cx + 1.4, hy - 0.6, rx + 1.2, ry + 1.2));
        piece(ctx, p.skin, (c) => ell(c, cx - 2.2, hy + 1.2, rx - 2.8, ry - 1.8), { shade: 0.5 });
        paintProfileFace(ctx, f, cx, hy);
      }
      break;
    }
    case 'headwrap': {
      // In front the wrap stops above the brow so the eyes show; behind, it covers the head.
      const front = view === 'down';
      const wy = front ? hy - 3.7 : prof ? hy - 2.6 : hy - 2;
      const wry = front ? 3.6 : prof ? ry - 1 : ry - 0.4;
      piece(ctx, a, (c) => ell(c, cx + (prof ? 0.8 : 0), wy, rx + 1.2, wry));
      line(ctx, [cx - rx, wy - 0.4, cx + rx * 0.6, wy - 3], darken(a, 0.3), 0.6, f.fine);
      line(ctx, [cx - rx * 0.6, wy + 1.6, cx + rx, wy - 1.2], darken(a, 0.3), 0.6, f.fine);
      if (view !== 'down')
        piece(ctx, a, (c) =>
          cap(c, cx + (prof ? rx - 1 : 0), hy + 1, cx + (prof ? rx + 1.5 : 0.5), hy + 7, 2.6),
        );
      break;
    }
    case 'headband':
    case 'circlet': {
      const col = hw === 'circlet' ? p.trim : a;
      piece(ctx, col, (c) => rr(c, cx - rx - 0.3, hy - 3.6, (rx + 0.3) * 2, hw === 'circlet' ? 1.3 : 2, 0.8));
      if (hw === 'circlet' && view === 'down') piece(ctx, a, (c) => ell(c, cx, hy - 3, 1.2, 1.2));
      if (hw === 'headband' && view !== 'down') {
        piece(ctx, a, (c) =>
          poly(c, [
            cx + (prof ? rx : 0),
            hy - 3,
            cx + (prof ? rx + 3.5 : 2),
            hy - 1,
            cx + (prof ? rx + 3 : 1),
            hy + 1.6,
          ]),
        );
      }
      break;
    }
    case 'kerchief': {
      piece(ctx, a, (c) => [
        ell(c, cx, top + 3, rx + 0.6, 3.8),
        view === 'down'
          ? ell(c, cx, top + 3, 0.1, 0.1)
          : poly(c, [cx - 2, hy, cx + 2, hy, cx + (prof ? 3 : 0), hy + 4]),
      ]);
      line(ctx, [cx - rx, top + 5, cx + rx, top + 5], darken(a, 0.3), 0.55, f.fine);
      break;
    }
    case 'goggles': {
      piece(ctx, p.trim, (c) => rr(c, cx - rx - 0.3, hy - 4.2, (rx + 0.3) * 2, 1.6, 0.8));
      if (view === 'down') {
        for (const s of [-1, 1]) piece(ctx, a, (c) => ell(c, cx + s * 2.6, hy - 3.6, 2, 1.7));
      } else if (prof) piece(ctx, a, (c) => ell(c, cx - rx + 1, hy - 3.6, 1.8, 1.7));
      break;
    }
  }
}

/** Front-of-body detail: panels, belts, collars, epaulettes. */
function paintOutfitDetail(ctx: Ctx, f: Frame, cx: number, view: 'down' | 'up'): void {
  const { body: b, outfit: o, look } = f;
  const p = look.palette;
  const sy = b.shoulderY + f.uy - f.pose.breath;
  const wy = b.hipY - 2 + f.uy;
  const hy = hemY(f) + f.uy * 0.4;
  const back = view === 'up';
  if (!back) {
    switch (o.panel) {
      case 'apron':
      case 'bib':
        piece(ctx, p.accent, (c) =>
          o.panel === 'bib'
            ? rr(c, cx - 3.6, sy + 2.5, 7.2, wy - sy + (hy - wy) * 0.6, 1)
            : poly(c, [cx - 3.4, sy + 3, cx + 3.4, sy + 3, cx + 4.6, hy - 0.5, cx - 4.6, hy - 0.5]),
        );
        break;
      case 'striped-apron': {
        // The shopkeeper's apron: vertical stripes and a front pocket, the same in every region.
        const apron = (c: Ctx) =>
          poly(c, [cx - 4, sy + 2.6, cx + 4, sy + 2.6, cx + 5, hy - 0.4, cx - 5, hy - 0.4]);
        piece(ctx, p.accent, apron);
        ctx.save();
        ctx.beginPath();
        apron(ctx);
        ctx.clip();
        for (const x of [-3, -1, 1, 3]) {
          ctx.fillStyle = css(lighten(p.accent, 0.75), 0.9);
          ctx.fillRect(cx + x - 0.45, sy + 2, 0.9, hy - sy);
        }
        ctx.restore();
        piece(ctx, darken(p.accent, 0.15), (c) => rr(c, cx - 2.6, wy + 0.8, 5.2, 2.6, 0.5), { shade: 0.3 });
        break;
      }
      case 'vest':
        for (const s of [-1, 1]) {
          piece(ctx, p.accent, (c) =>
            poly(c, [
              cx + s * 1,
              sy + 0.5,
              cx + s * (b.shoulder - 0.6),
              sy + 1.6,
              cx + s * b.hip,
              wy + 1.5,
              cx + s * 1.2,
              wy + 1.5,
            ]),
          );
        }
        break;
      case 'stripe':
        for (const t of [0.35, 0.65]) {
          const y = sy + (wy - sy) * t;
          piece(ctx, p.accent, (c) => rr(c, cx - b.shoulder + 0.6, y, (b.shoulder - 0.6) * 2, 1.5, 0.3), {
            shade: 0.3,
          });
        }
        break;
      case 'cross':
        piece(
          ctx,
          p.accent,
          (c) =>
            poly(c, [
              cx - b.shoulder + 1.5,
              sy,
              cx - b.shoulder + 4,
              sy,
              cx + b.hip,
              wy,
              cx + b.hip - 2.6,
              wy + 1.4,
            ]),
          {
            shade: 0.5,
          },
        );
        break;
      case 'buttons':
        line(ctx, [cx, sy + 2, cx, hy - 0.6], darken(p.main, 0.4), 0.7, f.fine);
        for (const y of [sy + 4, sy + 7.5, wy + 1]) {
          ctx.beginPath();
          ell(ctx, cx + 1.2, y, 0.7, 0.7);
          ctx.fillStyle = css(p.trim);
          ctx.fill();
        }
        break;
      case 'zip':
        line(ctx, [cx, sy + 1.5, cx, hy - 0.6], p.trim, 0.9, f.fine * 1.4);
        for (const s of [-1, 1]) {
          piece(
            ctx,
            p.accent,
            (c) =>
              poly(c, [
                cx + s * (b.shoulder - 0.2),
                sy + 2.4,
                cx + s * b.hip,
                wy,
                cx + s * (b.hip - 1.6),
                wy,
                cx + s * (b.shoulder - 2),
                sy + 2,
              ]),
            {
              shade: 0.4,
            },
          );
        }
        break;
      case 'hem-band':
        piece(ctx, p.accent, (c) => rr(c, cx - b.hip - 1.4, hy - 2.2, (b.hip + 1.4) * 2, 2, 0.5), {
          shade: 0.4,
        });
        break;
      case 'none':
        break;
    }
  } else if (o.panel === 'hem-band') {
    piece(ctx, p.accent, (c) => rr(c, cx - b.hip - 1.4, hy - 2.2, (b.hip + 1.4) * 2, 2, 0.5), { shade: 0.4 });
  } else if (o.panel === 'stripe') {
    const y = sy + (wy - sy) * 0.5;
    piece(ctx, p.accent, (c) => rr(c, cx - b.shoulder + 0.6, y, (b.shoulder - 0.6) * 2, 1.5, 0.3), {
      shade: 0.3,
    });
  }
  // Collar.
  if (o.collar === 'v' && !back) {
    piece(ctx, p.skin, (c) => poly(c, [cx - 2.2, sy - 0.2, cx + 2.2, sy - 0.2, cx, sy + 3]), { shade: 0.3 });
  } else if (o.collar === 'high' || o.collar === 'cowl' || o.collar === 'hood') {
    const col = o.collar === 'high' ? darken(p.main, 0.08) : p.accent;
    piece(ctx, col, (c) => rr(c, cx - 3.4, sy - 1.6, 6.8, o.collar === 'high' ? 2.6 : 3.2, 1.4));
  }
  // Belt.
  if (o.belt) {
    piece(ctx, p.trim, (c) => rr(c, cx - b.hip - 0.4, wy - 0.2, (b.hip + 0.4) * 2, 1.8, 0.4), { shade: 0.4 });
    if (!back)
      piece(ctx, lighten(p.trim, 0.35), (c) => rr(c, cx - 0.9, wy - 0.1, 1.8, 1.6, 0.3), { shade: 0 });
  }
  if (o.epaulettes) {
    for (const s of [-1, 1])
      piece(ctx, p.trim, (c) => rr(c, cx + s * (b.shoulder - 1.2) - 1.8, sy - 0.4, 3.6, 1.6, 0.6), {
        shade: 0.4,
      });
  }
}

/** Accessories on the body (front/back views). */
function paintAccessoryBody(ctx: Ctx, f: Frame, cx: number, view: 'down' | 'up'): void {
  const { body: b, look } = f;
  const p = look.palette;
  const sy = b.shoulderY + f.uy - f.pose.breath;
  const wy = b.hipY - 2 + f.uy;
  const back = view === 'up';
  switch (look.accessory) {
    case 'satchel': {
      line(ctx, [cx - b.shoulder + 1.5, sy + 0.5, cx + b.hip, wy + 1], darken(p.accent, 0.25), 1, 1.4);
      piece(ctx, p.accent, (c) => rr(c, cx + (back ? -b.hip - 3.4 : b.hip - 1.6), wy - 0.6, 5, 4.2, 1));
      break;
    }
    case 'backpack': {
      if (back) {
        piece(ctx, p.accent, (c) => rr(c, cx - 4.6, sy + 1.2, 9.2, wy - sy + 1, 2));
        piece(ctx, darken(p.accent, 0.15), (c) => rr(c, cx - 3.4, wy - 4.2, 6.8, 3.2, 1));
      } else {
        for (const s of [-1, 1])
          line(ctx, [cx + s * 3.6, sy + 0.4, cx + s * 3.2, wy - 0.5], darken(p.accent, 0.2), 1, 1.4);
      }
      break;
    }
    case 'scarf':
      piece(ctx, p.accent, (c) => [
        rr(c, cx - 4, sy - 1.6, 8, 3, 1.4),
        back ? rr(c, cx + 1, sy, 2.4, 6, 1) : rr(c, cx - 3, sy + 0.5, 2.4, 6.5, 1),
      ]);
      break;
    case 'mantle':
      piece(ctx, p.accent, (c) =>
        poly(c, [
          cx - b.shoulder - 1,
          sy + 3.5,
          cx - 3,
          sy - 1.2,
          cx + 3,
          sy - 1.2,
          cx + b.shoulder + 1,
          sy + 3.5,
          cx + b.shoulder - 1,
          sy + 6,
          cx,
          sy + 7.5,
          cx - b.shoulder + 1,
          sy + 6,
        ]),
      );
      if (!back) piece(ctx, p.trim, (c) => ell(c, cx, sy + 1.4, 1.1, 1.1), { shade: 0 });
      break;
    case 'sash':
      piece(
        ctx,
        p.accent,
        (c) =>
          poly(c, [
            cx + b.shoulder - 3,
            sy,
            cx + b.shoulder - 0.5,
            sy + 1,
            cx - b.hip + 1,
            wy + 2,
            cx - b.hip - 0.5,
            wy,
          ]),
        { shade: 0.5 },
      );
      break;
    case 'rope-coil':
      paintCoil(ctx, f, cx - b.shoulder + 0.4, sy + 4.6);
      break;
    case 'tool-belt':
      for (const s of [-1, 1])
        piece(ctx, p.accent, (c) => rr(c, cx + s * (b.hip - 1.5) - 1.6, wy + 0.6, 3.2, 3.4, 0.8));
      break;
    case 'badge':
      if (!back) piece(ctx, p.trim, (c) => ell(c, cx - 3, sy + 4, 1.3, 1.3), { shade: 0.2 });
      break;
    case 'book':
      if (!back) piece(ctx, p.accent, (c) => rr(c, cx - 3.4, wy - 5, 5.4, 4.2, 0.6));
      break;
    case 'net':
      line(ctx, [cx - b.shoulder - 1, wy + 2, cx + b.shoulder + 1, sy - 9], p.trim, 1, 1.2);
      ctx.beginPath();
      ell(ctx, cx + b.shoulder + 2, sy - 10.5, 2.6, 2.2);
      ctx.strokeStyle = css(p.accent);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.lineWidth = f.fine;
      break;
    default:
      break;
  }
}

/**
 * The rank cape of hall masters and the council: long, flared past the body outline, with a
 * trimmed hem and shoulder pieces, so a leader reads at a glance in every region.
 */
function paintRankCape(ctx: Ctx, f: Frame, view: 'down' | 'up' | 'left', phase: 'behind' | 'over'): void {
  const { look, body: b } = f;
  const p = look.palette;
  const fill = look.rank === 'council' ? p.second : p.accent;
  const edge = p.trim;
  const cx = CX + f.ux;
  const sy = b.shoulderY + f.uy - f.pose.breath;
  const hem = b.footY - (look.rank === 'council' ? 2 : 3.5);
  const flare = look.rank === 'council' ? 6.5 : 6;
  if (view === 'left') {
    if (phase !== 'behind') return;
    const half = b.shoulder * 0.62;
    const sway = f.pose.reach * Math.abs(f.pose.stride) * 1.2;
    piece(ctx, darken(fill, 0.06), (c) =>
      poly(c, [
        cx - 1,
        sy - 0.5,
        cx + half + 1.5,
        sy + 0.5,
        cx + half + flare + 1 + sway,
        hem,
        cx - 1.5,
        hem,
      ]),
    );
    piece(
      ctx,
      edge,
      (c) =>
        poly(c, [
          cx - 1.5,
          hem - 1.4,
          cx + half + flare + 0.8 + sway,
          hem - 1.4,
          cx + half + flare + 1 + sway,
          hem,
          cx - 1.5,
          hem,
        ]),
      {
        shade: 0.3,
      },
    );
    return;
  }
  const shape = (c: Ctx, inset: number) =>
    poly(c, [
      cx - b.shoulder - 0.5 + inset,
      sy - 0.5,
      cx + b.shoulder + 0.5 - inset,
      sy - 0.5,
      cx + b.shoulder + flare - inset,
      hem,
      cx - b.shoulder - flare + inset,
      hem,
    ]);
  if (view === 'down' && phase === 'behind') {
    // Seen from the front, the cape's lining shows dark against the body.
    piece(ctx, darken(fill, 0.35), (c) => shape(c, 0));
    piece(ctx, edge, (c) => rr(c, cx - b.shoulder - flare, hem - 1.4, (b.shoulder + flare) * 2, 1.4, 0.4), {
      shade: 0.3,
    });
  }
  if (view === 'up' && phase === 'over') {
    piece(ctx, fill, (c) => shape(c, 0));
    for (const s of [-1, 1])
      line(ctx, [cx + s * 2, sy + 3, cx + s * 3.4, hem - 2], darken(fill, 0.35), 0.5, f.fine);
    piece(ctx, edge, (c) => rr(c, cx - b.shoulder - flare, hem - 1.6, (b.shoulder + flare) * 2, 1.6, 0.4), {
      shade: 0.3,
    });
  }
  if (phase === 'over') {
    // Shoulder pieces over the arms, in the cape colour, with a trim clasp in front.
    for (const s of [-1, 1]) piece(ctx, fill, (c) => ell(c, cx + s * (b.shoulder - 0.6), sy + 1.2, 3, 2.1));
    if (view === 'down')
      for (const s of [-1, 1])
        piece(ctx, edge, (c) => ell(c, cx + s * 3.2, sy + 0.8, 0.9, 0.9), { shade: 0 });
  }
}

/** A coiled rope worn over one shoulder: two inked loops. */
function paintCoil(ctx: Ctx, f: Frame, x: number, y: number): void {
  const col = f.look.palette.accent;
  for (const [rx, ry, dx] of [
    [2.5, 3.4, 0],
    [1.9, 2.8, 0.5],
  ] as const) {
    ctx.beginPath();
    ell(ctx, x + dx, y, rx, ry);
    ctx.strokeStyle = css(INK, 0.75);
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.strokeStyle = css(col);
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
  ctx.lineWidth = f.fine;
}

function paintStaff(ctx: Ctx, f: Frame, x: number, sy: number): void {
  const p = f.look.palette;
  piece(ctx, p.trim, (c) => rr(c, x - 0.8, sy - 9, 1.6, f.body.footY - sy + 8, 0.8), { shade: 0.4 });
  piece(ctx, p.accent, (c) => ell(c, x, sy - 9.5, 1.9, 1.9));
}

function paintLantern(ctx: Ctx, f: Frame, x: number, y: number): void {
  const p = f.look.palette;
  line(ctx, [x, y - 1.6, x, y], p.trim, 1, 0.8);
  piece(ctx, 0xf5d77a, (c) => rr(c, x - 1.6, y, 3.2, 3.6, 0.8), { shade: 0.3 });
  piece(
    ctx,
    p.trim,
    (c) => [rr(c, x - 1.9, y - 0.4, 3.8, 0.9, 0.3), rr(c, x - 1.9, y + 3.4, 3.8, 0.9, 0.3)],
    { shade: 0 },
  );
}

// ---- profile (facing left) -------------------------------------------------------------------

function paintProfileFace(ctx: Ctx, f: Frame, cx: number, hy: number): void {
  const ex = Math.round(cx - f.body.headRx + 2.1);
  const ey = Math.round(hy + 0.4);
  if (f.look.body === 'elder') {
    line(ctx, [ex - 0.3, ey + 0.5, ex + 1.3, ey + 0.5], INK, 0.95, 1);
    return;
  }
  eye(ctx, ex, ey);
  brow(ctx, f, ex, ey, 1);
}

function paintProfile(ctx: Ctx, f: Frame): void {
  const { look, body: b, outfit: o, pose } = f;
  const p = look.palette;
  const cx = CX + f.ux;
  const sy = b.shoulderY + f.uy - pose.breath;
  const wy = b.hipY - 2 + f.uy;
  const hy0 = hemY(f) + f.uy * 0.4;
  const half = b.shoulder * 0.62;

  if (look.rank) paintRankCape(ctx, f, 'left', 'behind');
  if ((look.accessory === 'cape' && !look.rank) || look.accessory === 'backpack') {
    piece(ctx, look.accessory === 'cape' ? darken(p.accent, 0.05) : p.accent, (c) =>
      look.accessory === 'cape'
        ? poly(c, [
            cx + 1,
            sy,
            cx + half + 1.5,
            sy + 1,
            cx + half + 4 + pose.reach * 0.6,
            hy0 + 3,
            cx,
            hy0 + 3,
          ])
        : rr(c, cx + half - 0.6, sy + 1.2, 4.4, wy - sy + 1, 1.6),
    );
  }
  // Far arm, far leg (darker), then the near leg.
  paintArmProfile(ctx, f, cx, -pose.stride, true);
  paintLeg(ctx, f, 1, -pose.stride, 'left', true);
  paintLeg(ctx, f, -1, pose.stride, 'left', false);

  // Torso, profile width.
  const flare = o.hem === 'waist' || o.hem === 'hip' ? o.flare * 0.5 : o.flare * 1.3;
  piece(ctx, p.main, (c) =>
    poly(c, [
      cx - half + 0.6,
      sy,
      cx + half - 0.4,
      sy,
      cx + half + 0.4,
      sy + 3,
      cx + half - 0.2,
      wy,
      cx + half + flare,
      hy0,
      cx - half - flare - 0.4,
      hy0,
      cx - half - 0.4,
      wy,
      cx - half - 0.6,
      sy + 3,
    ]),
  );
  // Profile details: belt, hem band, panel edge, collar.
  if (o.panel === 'apron' || o.panel === 'bib' || o.panel === 'striped-apron')
    piece(
      ctx,
      p.accent,
      (c) =>
        poly(c, [
          cx - half - 0.4,
          sy + 3,
          cx - half + 1.4,
          sy + 3,
          cx - half + 1.4,
          hy0 - 1,
          cx - half - flare - 0.6,
          hy0 - 1,
        ]),
      { shade: 0.4 },
    );
  if (o.panel === 'stripe')
    for (const t of [0.35, 0.65])
      piece(ctx, p.accent, (c) => rr(c, cx - half - 0.4, sy + (wy - sy) * t, half * 2 + 0.8, 1.5, 0.3), {
        shade: 0.3,
      });
  if (o.panel === 'hem-band')
    piece(
      ctx,
      p.accent,
      (c) => rr(c, cx - half - flare - 0.4, hy0 - 2.2, half * 2 + flare * 2 + 0.6, 2, 0.5),
      { shade: 0.4 },
    );
  if (o.belt)
    piece(ctx, p.trim, (c) => rr(c, cx - half - 0.5, wy - 0.2, half * 2 + 0.6, 1.8, 0.4), { shade: 0.4 });
  if (o.collar === 'high' || o.collar === 'cowl' || o.collar === 'hood')
    piece(ctx, o.collar === 'high' ? darken(p.main, 0.08) : p.accent, (c) =>
      rr(c, cx - 2.8, sy - 1.6, 5.4, o.collar === 'high' ? 2.6 : 3.2, 1.4),
    );
  if (o.epaulettes) piece(ctx, p.trim, (c) => rr(c, cx - 1.8, sy - 0.4, 3.8, 1.6, 0.6), { shade: 0.4 });
  if (look.accessory === 'satchel') {
    piece(ctx, p.accent, (c) => rr(c, cx - 1.5, wy - 1, 4.6, 4.2, 1));
    line(ctx, [cx - 0.5, sy + 0.5, cx + 0.6, wy - 0.8], darken(p.accent, 0.25), 1, 1.3);
  }
  if (look.accessory === 'tool-belt') piece(ctx, p.accent, (c) => rr(c, cx - 1.6, wy + 0.6, 3.2, 3.4, 0.8));
  if (look.accessory === 'sash')
    piece(ctx, p.accent, (c) => rr(c, cx - half - 0.4, wy - 1.4, half * 2 + 0.6, 2.2, 0.5), { shade: 0.5 });
  if (look.accessory === 'book') piece(ctx, p.accent, (c) => rr(c, cx - half - 1.6, wy - 5, 3, 4.4, 0.6));
  if (look.accessory === 'rope-coil') paintCoil(ctx, f, cx + 0.6, sy + 4.6);
  if (look.accessory === 'staff') paintStaff(ctx, f, cx - half - 2.6, sy);
  if (look.accessory === 'net') {
    line(ctx, [cx + half + 2, wy + 2, cx - half - 3, sy - 9], p.trim, 1, 1.2);
    ctx.beginPath();
    ell(ctx, cx - half - 4.4, sy - 10.5, 2.6, 2.2);
    ctx.strokeStyle = css(p.accent);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.lineWidth = f.fine;
  }

  // Head: skull, a small nose bump at the front, the ear.
  const hy = b.headCy + f.uy;
  piece(ctx, darken(p.skin, 0.12), (c) => ell(c, cx + 0.4, hy + 5.6, 2, 2), { shade: 0.5 });
  piece(
    ctx,
    p.skin,
    (c) => [ell(c, cx, hy, b.headRx - 0.3, b.headRy), ell(c, cx - b.headRx + 0.6, hy + 2.2, 1.3, 1.1)],
    { shade: 0.8 },
  );
  if (look.accessory === 'scarf')
    piece(ctx, p.accent, (c) => [rr(c, cx - 3.2, sy - 1.6, 6.6, 3, 1.4), rr(c, cx + 1.4, sy, 2.4, 6, 1)]);
  if (look.accessory === 'mantle')
    piece(ctx, p.accent, (c) =>
      poly(c, [
        cx - half - 1.4,
        sy + 5,
        cx - 2.6,
        sy - 1.2,
        cx + 2.6,
        sy - 1.2,
        cx + half + 1.4,
        sy + 5,
        cx,
        sy + 7,
      ]),
    );
  piece(ctx, p.skin, (c) => ell(c, cx + 1.6, hy + 1, 1.2, 1.7), { shade: 0.6 });
  paintProfileFace(ctx, f, cx, hy);
  paintHairProfile(ctx, f, cx, hy);
  paintHeadwear(ctx, f, cx, hy, 'left');
  if (look.accessory === 'glasses') {
    ctx.beginPath();
    ell(ctx, cx - b.headRx + 2.4, hy + 1, 1.8, 1.5);
    ctx.strokeStyle = css(p.trim, 0.95);
    ctx.lineWidth = f.fine * 1.4;
    ctx.stroke();
    line(ctx, [cx - b.headRx + 4.2, hy + 0.8, cx + 1, hy + 0.4], p.trim, 0.95, f.fine * 1.2);
    ctx.lineWidth = f.fine;
  }
  // Near arm last.
  paintArmProfile(ctx, f, cx, pose.stride, false);
}

function paintArmProfile(ctx: Ctx, f: Frame, cx: number, d: number, far: boolean): void {
  const { body: b, outfit: o, look } = f;
  const p = look.palette;
  const sx = cx + (far ? 0.6 : 0) + 0.4;
  const sy = b.shoulderY + f.uy - f.pose.breath + 1.6;
  // d > 0: this arm swings forward (left, towards the facing).
  const hx = cx - d * 3 * f.pose.reach + (far ? 0.6 : 0);
  const hy = b.hipY - 1.4 + f.uy - Math.abs(d) * 0.8 * f.pose.reach;
  const w = b.arm + (o.sleeves === 'wide' ? 1.2 : 0);
  if (o.sleeves === 'none') piece(ctx, p.skin, (c) => cap(c, sx, sy, hx, hy, b.arm - 0.4), { far });
  else {
    const t = o.sleeves === 'short' ? 0.45 : 0.86;
    const ex = sx + (hx - sx) * t;
    const ey = sy + (hy - sy) * t;
    if (o.sleeves === 'short') piece(ctx, p.skin, (c) => cap(c, ex, ey, hx, hy, b.arm - 0.5), { far });
    piece(ctx, p.main, (c) => cap(c, sx, sy, ex, ey, w), { far });
  }
  piece(ctx, p.skin, (c) => ell(c, hx, hy + 0.8, 1.8, 1.8), { far, shade: 0.7 });
  if (!far && look.accessory === 'lantern') paintLantern(ctx, f, hx, hy + 2.5);
}

function paintHairProfile(ctx: Ctx, f: Frame, cx: number, hy: number): void {
  const { look, body: b } = f;
  const h = look.hair;
  const hw = look.headwear;
  if (hw === 'hood' || hw === 'headwrap' || hw === 'helmet' || h === 'bald') return;
  const col = look.palette.hair;
  const rx = b.headRx + 0.5;
  const ry = b.headRy + 0.6;
  const top = hy - ry;
  if (h === 'long' || h === 'braids' || h === 'ponytail' || h === 'curls') {
    const len = h === 'long' ? 10 : h === 'curls' ? 5 : 8;
    if (h === 'ponytail') piece(ctx, col, (c) => cap(c, cx + rx - 1, hy - 2.4, cx + rx + 1.6, hy + 6, 3));
    else if (h === 'braids') piece(ctx, col, (c) => cap(c, cx + 1.6, hy + 1, cx + 2.4, hy + 1 + len, 2.6));
    else piece(ctx, col, (c) => rr(c, cx - 1, hy - 1, rx + 1, len + 1.5, 2.4));
  }
  if (h === 'bun' || h === 'topknot') {
    const r = h === 'bun' ? 3 : 2.2;
    piece(ctx, col, (c) =>
      ell(c, cx + (h === 'bun' ? rx - 1.8 : 0.6), top + (h === 'bun' ? 1.6 : -0.6), r, r * 0.9),
    );
  }
  ctx.save();
  ctx.beginPath();
  ell(ctx, cx, hy, rx, ry);
  ctx.clip();
  const fringe = h === 'crop' || h === 'spiky' ? hy - 3.4 : h === 'swept' ? hy - 2.6 : hy - 2;
  const nape = h === 'crop' || h === 'spiky' || h === 'swept' || h === 'topknot' ? hy + 2.6 : hy + 4.6;
  piece(ctx, col, (c) =>
    poly(c, [
      cx - rx - 1,
      top - 2,
      cx + rx + 1,
      top - 2,
      cx + rx + 1,
      nape,
      cx + 1.4,
      nape,
      cx + 0.2,
      hy - 0.6,
      cx - rx * 0.4,
      fringe,
      cx - rx - 1,
      fringe + 0.4,
    ]),
  );
  ctx.restore();
  if (h === 'spiky')
    piece(ctx, col, (c) =>
      poly(c, [
        cx - 4,
        top + 2.4,
        cx - 3.6,
        top - 1.8,
        cx - 1,
        top + 0.8,
        cx + 0.8,
        top - 2.6,
        cx + 2.4,
        top + 0.8,
        cx + 5.4,
        top - 1,
        cx + 5,
        top + 3.4,
      ]),
    );
  if (h === 'bob' || h === 'curls')
    piece(ctx, col, (c) => rr(c, cx - 1.2, hy - 2.4, rx + 0.6, h === 'bob' ? 7 : 6, 2));
}

// ---- frames ---------------------------------------------------------------------------------

/** Pixels per cell unit in the drawing context for `scale`. */
export interface PaintTarget {
  /** A context whose transform is identity; the cell's top-left is at (x, y) pixels. */
  ctx: Ctx;
  x: number;
  y: number;
  scale: number;
  /** The ink outline's width in output pixels (default `OUTLINE_PX` cell units × `scale`). */
  outlinePx?: number;
}

/** Scratch canvases for the outline pass, reused across frames. */
interface Scratch {
  fill: HTMLCanvasElement | OffscreenCanvas;
  ink: HTMLCanvasElement | OffscreenCanvas;
}

const scratchByScale = new Map<number, Scratch>();

function makeCanvas(w: number, h: number): HTMLCanvasElement | OffscreenCanvas {
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  return new OffscreenCanvas(w, h);
}

function scratchFor(scale: number): Scratch {
  let s = scratchByScale.get(scale);
  if (!s) {
    s = { fill: makeCanvas(CELL_W * scale, CELL_H * scale), ink: makeCanvas(CELL_W * scale, CELL_H * scale) };
    scratchByScale.set(scale, s);
  }
  return s;
}

const ctx2d = (c: HTMLCanvasElement | OffscreenCanvas): Ctx => c.getContext('2d') as Ctx;

/**
 * Paints one frame of `look` facing `facing` in `pose` into the target cell: ground shadow,
 * ink outline under the figure, then the figure.
 */
export function paintFrame(t: PaintTarget, look: CharacterLook, facing: Facing, pose: Pose): void {
  const S = t.scale;
  const W = CELL_W * S;
  const H = CELL_H * S;
  const { fill, ink } = scratchFor(S);
  const fc = ctx2d(fill);
  fc.setTransform(1, 0, 0, 1, 0, 0);
  fc.clearRect(0, 0, W, H);
  const mirror = facing === 'right';
  if (mirror) fc.setTransform(-S, 0, 0, S, W, 0);
  else fc.setTransform(S, 0, 0, S, 0, 0);
  fc.lineJoin = 'round';
  fc.lineCap = 'round';
  const fine = Math.max(1, S * 0.5) / S;
  fc.lineWidth = fine;
  const view = facing === 'right' ? 'left' : facing;
  const dir = view === 'left' ? -1 : 0;
  const frame: Frame = {
    look,
    body: BODIES[look.body],
    outfit: outfitOf(look.outfit),
    pose,
    ux: dir * pose.lean,
    uy: pose.bob + (look.body === 'elder' ? 0.4 : 0),
    fine,
  };
  paintFigure(fc, frame, view);

  // Ink silhouette of the fills, for the outline under the figure.
  const ic = ctx2d(ink);
  ic.setTransform(1, 0, 0, 1, 0, 0);
  ic.clearRect(0, 0, W, H);
  ic.globalCompositeOperation = 'source-over';
  ic.drawImage(fill as CanvasImageSource, 0, 0);
  ic.globalCompositeOperation = 'source-in';
  ic.fillStyle = css(INK);
  ic.fillRect(0, 0, W, H);
  ic.globalCompositeOperation = 'source-over';

  const out = t.ctx;
  out.save();
  out.setTransform(1, 0, 0, 1, 0, 0);
  // Ground shadow: the kit's soft ellipse, slightly right of centre (light from the upper left).
  const b = frame.body;
  groundShadow(out, t.x + (CX + 0.6 + frame.ux * 0.5) * S, t.y + (b.footY - 0.8) * S, 9.5 * S, 3 * S, 0.3);
  // Outline: the ink silhouette at eight offsets of OUTLINE_PX.
  const o = Math.max(1, Math.round(t.outlinePx ?? S * OUTLINE_PX));
  for (const [dx, dy] of [
    [-o, 0],
    [o, 0],
    [0, -o],
    [0, o],
    [-o, -o],
    [o, -o],
    [-o, o],
    [o, o],
  ] as const) {
    out.drawImage(ink as CanvasImageSource, t.x + dx, t.y + dy);
  }
  out.drawImage(fill as CanvasImageSource, t.x, t.y);
  out.restore();
}
