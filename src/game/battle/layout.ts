/**
 * The battle screen's zones (ui-ux draft §3.4): plates, trainer strips, the command panel (with
 * the log ticker) and the stage boxes the sprites stand in, for singles and doubles in the three
 * layout classes. Pure: everything is in dp, relative to the top-left of the safe area, for the
 * area the viewport really has (it is larger or smaller than the 960×540 / 540×960 frame when
 * `k` is clamped or the aspect differs).
 *
 * The draft's numbers are the starting point. Two changes keep every box clear of every plate at
 * every size: the player's trainer strip and the log ticker share the panel's top row, and each
 * stage box is shrunk (keeping its ground point) where a plate or strip would cut into it.
 */
import type { BattleFormat } from '../../contracts/battle';
import type { LayoutClass, Viewport } from '../../contracts/ui';
import { safeSizeDp } from '../../platform/viewport/compute';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** A stage box; the sprite's ground point stands at `ground` (the box's bottom centre). */
export interface StageBox extends Rect {
  ground: { x: number; y: number };
}

export interface BattleLayout {
  cls: LayoutClass;
  format: BattleFormat;
  /** The usable area in dp. */
  w: number;
  h: number;
  k: number;
  /** The whole command panel, ticker row included. */
  panel: Rect;
  ticker: Rect;
  playerStrip: Rect;
  /** The panel below the ticker row, where the commands go. */
  commands: Rect;
  foeStrip: Rect;
  plates: { foe: Rect[]; player: Rect[] };
  /** Doubles plates merge the name and type rows. */
  compact: boolean;
  stages: { foe: StageBox[]; player: StageBox[] };
}

/** Margins and gaps, dp. */
export const MARGIN = 12;
export const GAP = 6;
/** Panel heights (dp): landscape on desktop, landscape on phones, and the portrait range. */
export const PANEL_H = { wide: 150, phoneLandscape: 130, portraitMin: 400, portraitMax: 480 } as const;
/** Portrait keeps at least this much field above the panel when it can. */
export const PORTRAIT_FIELD_H = 600;
/** The panel's top row (log ticker and the player's trainer strip). */
export const TICKER_H = 32;
export const STRIP_H = 28;
/** Plate sizes (dp) at scale 1; phones in landscape draw plates at 0.9×. */
export const PLATE = {
  foe: { w: 300, h: 92 },
  player: { w: 300, h: 100 },
  compact: { w: 290, h: 66 },
  portraitPlayerW: 210,
} as const;
export const PHONE_PLATE_SCALE = 0.9;
/**
 * Plates never get shorter than this many CSS px, so their rows stay readable at the 13 px text
 * floor when `k` is small (phones).
 */
export const PLATE_MIN_CSS = { foe: 64, player: 72, compact: 52 } as const;
/** Stage boxes at scale 1 (w × h, dp) and their ground points in the reference frames. */
export const BOX = {
  landscape: {
    singles: { foe: { w: 300, h: 170 }, player: { w: 340, h: 200 } },
    doubles: { foe: { w: 220, h: 150 }, player: { w: 250, h: 170 } },
  },
  portrait: {
    singles: { foe: { w: 260, h: 190 }, player: { w: 300, h: 220 } },
    /** Portrait doubles: the singles boxes at 0.75×, side by side. */
    doublesScale: 0.75,
  },
} as const;

const right = (r: Rect) => r.x + r.w;
const bottom = (r: Rect) => r.y + r.h;

export function overlaps(a: Rect, b: Rect): boolean {
  return a.x < right(b) && b.x < right(a) && a.y < bottom(b) && b.y < bottom(a);
}

/** A box of size w×h whose bottom centre is (gx, gy). */
export function boxAt(gx: number, gy: number, w: number, h: number): StageBox {
  return { x: gx - w / 2, y: gy - h, w, h, ground: { x: gx, y: gy } };
}

/**
 * Shrinks a box, keeping its ground point, until it is clear of every obstacle and of the
 * screen edges: an obstacle above the ground line lowers the top; one beside it narrows the box
 * symmetrically about the ground point.
 */
export function fitBox(box: StageBox, obstacles: readonly Rect[], area: { w: number; h: number }): StageBox {
  let { w, h } = box;
  const { x: gx, y: gy } = box.ground;
  // Inside the screen.
  w = Math.min(w, 2 * Math.max(0, gx - 2), 2 * Math.max(0, area.w - 2 - gx));
  h = Math.min(h, Math.max(0, gy - 2));
  for (let pass = 0; pass < 4; pass++) {
    let changed = false;
    for (const o of obstacles) {
      const b = boxAt(gx, gy, w, h);
      if (!overlaps(b, o)) continue;
      changed = true;
      if (bottom(o) <= gy - 1) h = Math.max(0, gy - bottom(o) - GAP);
      else if (right(o) <= gx) w = Math.max(0, 2 * (gx - right(o) - GAP));
      else if (o.x >= gx) w = Math.max(0, 2 * (o.x - gx - GAP));
      else h = 0;
    }
    if (!changed) break;
  }
  return boxAt(gx, gy, w, h);
}

const plateScale = (cls: LayoutClass) => (cls === 'phoneLandscape' ? PHONE_PLATE_SCALE : 1);
const plateH = (base: number, cls: LayoutClass, k: number, minCss: number) =>
  Math.max(base * plateScale(cls), minCss / k);

/** The battle layout for a viewport and format. */
export function battleLayout(v: Viewport, format: BattleFormat): BattleLayout {
  const { w: W, h: H } = safeSizeDp(v);
  return v.layout === 'portrait' ? portrait(v, W, H, format) : landscape(v, W, H, format);
}

/** The ticker row's height: it holds the Log button, so it is never under a touch target. */
export const tickerH = (k: number): number => Math.max(TICKER_H, (TOUCH_CSS + 4) / k);
/** The smallest touch target, CSS px (ui-ux §3.3). */
export const TOUCH_CSS = 44;

/** Panel inset from the screen edges (dp): floating rounded panel like the MVP. */
const PANEL_INSET_X = 10;
const PANEL_INSET_BOTTOM = 8;

function panelRows(W: number, H: number, panelH: number, k: number, cls: LayoutClass) {
  const th = tickerH(k);
  const ix = cls === 'phoneLandscape' ? 6 : PANEL_INSET_X;
  const ib = cls === 'phoneLandscape' ? 4 : PANEL_INSET_BOTTOM;
  const panel: Rect = { x: ix, y: H - panelH, w: W - ix * 2, h: panelH - ib };
  if (cls === 'wide') {
    const splitW = Math.round(panel.w * 0.42);
    const pad = 10;
    const playerStrip: Rect = {
      x: panel.x + pad,
      y: panel.y + panel.h - STRIP_H - 8,
      w: splitW - pad * 2,
      h: STRIP_H,
    };
    const ticker: Rect = {
      x: panel.x + pad,
      y: panel.y + 8,
      w: splitW - pad * 2,
      h: Math.max(th - 4, playerStrip.y - panel.y - 12),
    };
    const commands: Rect = {
      x: panel.x + splitW,
      y: panel.y,
      w: panel.w - splitW,
      h: panel.h,
    };
    return { panel, playerStrip, ticker, commands };
  }
  const stripW = Math.min(240, Math.max(140, panel.w * 0.36));
  const stripY = panel.y + (th - STRIP_H) / 2;
  const playerStrip: Rect = { x: panel.x + panel.w - 8 - stripW, y: stripY, w: stripW, h: STRIP_H };
  const ticker: Rect = { x: panel.x + 8, y: panel.y + 2, w: playerStrip.x - GAP - (panel.x + 8), h: th - 4 };
  const commands: Rect = { x: panel.x, y: panel.y + th, w: panel.w, h: panel.h - th };
  return { panel, playerStrip, ticker, commands };
}

function landscape(v: Viewport, W: number, H: number, format: BattleFormat): BattleLayout {
  const cls = v.layout;
  const s = plateScale(cls);
  // At least one row of touch-sized commands under the ticker row.
  const base = cls === 'phoneLandscape' ? PANEL_H.phoneLandscape : PANEL_H.wide;
  const panelH = Math.max(base, tickerH(v.k) + (TOUCH_CSS + 12) / v.k);
  const rows = panelRows(W, H, panelH, v.k, cls);
  const fieldH = H - panelH;
  const area = { w: W, h: fieldH };
  if (format === 'singles') {
    const fh = plateH(PLATE.foe.h, cls, v.k, PLATE_MIN_CSS.foe);
    const ph = plateH(PLATE.player.h, cls, v.k, PLATE_MIN_CSS.player);
    const foePlate: Rect = { x: MARGIN, y: MARGIN, w: PLATE.foe.w * s, h: fh };
    const foeStrip: Rect = { x: MARGIN, y: bottom(foePlate) + GAP, w: foePlate.w, h: STRIP_H };
    const playerPlate: Rect = {
      x: W - MARGIN - PLATE.player.w * s,
      y: fieldH - 8 - ph,
      w: PLATE.player.w * s,
      h: ph,
    };
    const fb = BOX.landscape.singles.foe;
    const pb = BOX.landscape.singles.player;
    const obstacles = [foePlate, foeStrip, playerPlate];
    const foeBox = fitBox(boxAt(Math.min(W - 240, W - 10 - fb.w / 2), 230, fb.w, fb.h), obstacles, area);
    const pw = Math.min(pb.w, playerPlate.x - GAP - MARGIN);
    const playerBox = fitBox(boxAt(Math.max(250, MARGIN + pw / 2), fieldH - 10, pw, pb.h), obstacles, area);
    return {
      cls,
      format,
      w: W,
      h: H,
      k: v.k,
      ...rows,
      foeStrip,
      plates: { foe: [foePlate], player: [playerPlate] },
      compact: false,
      stages: { foe: [foeBox], player: [playerBox] },
    };
  }
  const ch = plateH(PLATE.compact.h, cls, v.k, PLATE_MIN_CSS.compact);
  const pw = PLATE.compact.w * s;
  const foe0: Rect = { x: MARGIN, y: MARGIN, w: pw, h: ch };
  const foe1: Rect = { x: MARGIN, y: bottom(foe0) + GAP, w: pw, h: ch };
  const foeStrip: Rect = { x: MARGIN, y: bottom(foe1) + GAP, w: pw, h: STRIP_H };
  const pl1: Rect = { x: W - MARGIN - pw, y: fieldH - 8 - ch, w: pw, h: ch };
  const pl0: Rect = { x: pl1.x, y: pl1.y - GAP - ch, w: pw, h: ch };
  const obstacles = [foe0, foe1, foeStrip, pl0, pl1];
  const fb = BOX.landscape.doubles.foe;
  const pb = BOX.landscape.doubles.player;
  // The foe's second slot stands nearer (lower and to the right), as in the draft.
  // Both foe grounds stay above the player's plates, which sit under them on the right.
  const gy1 = Math.min(228, pl0.y - GAP);
  const gy0 = Math.min(205, gy1 - 10);
  const foeBoxes = [
    fitBox(boxAt(W - 320, gy0, fb.w, fb.h), obstacles, area),
    fitBox(boxAt(W - 10 - fb.w / 2, gy1, fb.w, fb.h), obstacles, area),
  ];
  const playerBoxes = [
    fitBox(boxAt(190, fieldH - 10, pb.w, pb.h), obstacles, area),
    fitBox(boxAt(400, fieldH - 25, pb.w, pb.h), obstacles, area),
  ];
  return {
    cls,
    format,
    w: W,
    h: H,
    k: v.k,
    ...rows,
    foeStrip,
    plates: { foe: [foe0, foe1], player: [pl0, pl1] },
    compact: true,
    stages: { foe: foeBoxes, player: playerBoxes },
  };
}

function portrait(v: Viewport, W: number, H: number, format: BattleFormat): BattleLayout {
  const cls = v.layout;
  const panelH = Math.min(PANEL_H.portraitMax, Math.max(PANEL_H.portraitMin, H - PORTRAIT_FIELD_H));
  const rows = panelRows(W, H, panelH, v.k, cls);
  const fieldH = H - panelH;
  const area = { w: W, h: fieldH };
  const sb = BOX.portrait.singles;
  if (format === 'singles') {
    const fh = plateH(PLATE.foe.h, cls, v.k, PLATE_MIN_CSS.foe);
    const ph = plateH(PLATE.player.h, cls, v.k, PLATE_MIN_CSS.player);
    const foePlate: Rect = { x: MARGIN, y: MARGIN, w: Math.min(PLATE.foe.w, W * 0.56), h: fh };
    const foeStrip = stripBeside(foePlate, W);
    const ppw = Math.min(PLATE.portraitPlayerW, W * 0.4);
    const playerPlate: Rect = { x: W - MARGIN - ppw, y: fieldH - 8 - ph, w: ppw, h: ph };
    const obstacles = [foePlate, foeStrip, playerPlate];
    const foeBox = fitBox(boxAt(W - 10 - sb.foe.w / 2, 300, sb.foe.w, sb.foe.h), obstacles, area);
    const pw = Math.min(sb.player.w, playerPlate.x - GAP - MARGIN);
    const playerBox = fitBox(boxAt(MARGIN + pw / 2, fieldH - 10, pw, sb.player.h), obstacles, area);
    return {
      cls,
      format,
      w: W,
      h: H,
      k: v.k,
      ...rows,
      foeStrip,
      plates: { foe: [foePlate], player: [playerPlate] },
      compact: false,
      stages: { foe: [foeBox], player: [playerBox] },
    };
  }
  const ch = plateH(PLATE.compact.h, cls, v.k, PLATE_MIN_CSS.compact);
  const fpw = Math.min(PLATE.compact.w, W * 0.56);
  const foe0: Rect = { x: MARGIN, y: MARGIN, w: fpw, h: ch };
  const foe1: Rect = { x: MARGIN, y: bottom(foe0) + GAP, w: fpw, h: ch };
  const foeStrip = stripBeside(foe0, W);
  const half = (W - 3 * MARGIN) / 2;
  const pl0: Rect = { x: MARGIN, y: fieldH - 8 - ch, w: half, h: ch };
  const pl1: Rect = { x: 2 * MARGIN + half, y: pl0.y, w: half, h: ch };
  const obstacles = [foe0, foe1, foeStrip, pl0, pl1];
  const f = BOX.portrait.doublesScale;
  const fw = Math.min(sb.foe.w * f, (W - 2 * 10 - 4) / 2);
  const fhh = sb.foe.h * f;
  const foeGround = bottom(foe1) + GAP + fhh;
  const foeBoxes = [
    fitBox(boxAt(W - 10 - fw * 1.5 - 4, foeGround, fw, fhh), obstacles, area),
    fitBox(boxAt(W - 10 - fw / 2, foeGround, fw, fhh), obstacles, area),
  ];
  const pw = Math.min(sb.player.w * f, W / 2 - MARGIN);
  const playerGround = pl0.y - GAP;
  const playerBoxes = [
    fitBox(boxAt(W / 4, playerGround, pw, sb.player.h * f), obstacles, area),
    fitBox(boxAt((3 * W) / 4, playerGround, pw, sb.player.h * f), obstacles, area),
  ];
  return {
    cls,
    format,
    w: W,
    h: H,
    k: v.k,
    ...rows,
    foeStrip,
    plates: { foe: [foe0, foe1], player: [pl0, pl1] },
    compact: true,
    stages: { foe: foeBoxes, player: playerBoxes },
  };
}

/** The foe's strip: beside its first plate when there is room, else under the plates. */
function stripBeside(plate: Rect, W: number): Rect {
  const x = right(plate) + 8;
  const w = W - MARGIN - x;
  return w >= 140
    ? { x, y: MARGIN, w, h: STRIP_H }
    : { x: MARGIN, y: bottom(plate) + GAP, w: plate.w, h: STRIP_H };
}

/** Every rect a sprite must stay clear of: plates, strips and the panel. */
export function hudRects(l: BattleLayout): Rect[] {
  return [...l.plates.foe, ...l.plates.player, l.foeStrip, l.playerStrip, l.ticker, l.panel];
}
