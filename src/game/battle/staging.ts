/**
 * Sprite staging (ui-ux draft §3.4; REVIEW N13): how big a Kindrel is drawn and where it stands.
 *
 * creature-design owns relative heights: a class's display height is `64 × 1.25^k` px on a 720 px
 * reference screen (× 0.85 in doubles, × the form's in-class scale), read through T11's
 * `displayHeightOf`. The battle layout is in dp of a 540 dp tall frame, which is exactly the
 * 720 px reference at k = 4/3, so a class height in dp is its px height × 540/720. The ui-ux
 * stage box then caps the result: a form is scaled down, keeping its proportions and its ground
 * point, only when it would leave its box (the box is the room the layout reserved for it, clear
 * of every plate). The colossal class (196 px = 147 dp) and xl at scale 1.1 (173 px = 130 dp) fit
 * the 170 dp foe box in singles; the cap binds only for very wide shapes and narrow boxes
 * (portrait doubles). A form is never drawn shorter than `SPRITE_MIN_DP`.
 */
import type { BattleFormat } from '../../contracts/battle';
import type { ManifestEntry } from '../art/bake/manifest';
import { displayHeightOf } from '../art/kindrel/display';
import type { Rect, StageBox } from './layout';

/** The battle frame's height in dp (ui-ux §3.3); a class height in px at 720 maps onto it. */
export const FRAME_H_DP = 540;
/** No sprite is drawn shorter than this (ui-ux §3.4: XS never vanishes). */
export const SPRITE_MIN_DP = 28;
/**
 * The player's Kindrels stand nearer the camera than the foe's: drawn this much taller, as the
 * draft's larger player boxes (340×200 against 300×170) imply. Minor layout decision.
 */
export const PLAYER_NEAR = 1.15;
/** Headroom kept above the art inside its box for idle motion (hover bob 4%, breathing 3%). */
export const IDLE_HEADROOM = 0.05;

export type StageSide = 'foe' | 'player';

export type StageArt = Pick<ManifestEntry, 'cls' | 'scale' | 'bbox' | 'anchor'>;

export interface Placement {
  /** dp per art unit. */
  s: number;
  /** The art's drawn height and width, dp. */
  heightDp: number;
  widthDp: number;
  /** Where the art's ground point stands, dp. */
  ground: { x: number; y: number };
  /** The art's bounding box on screen, dp (mirrored for the foe). */
  rect: Rect;
  /** The class height before the box cap, dp. */
  classDp: number;
  /** What set the size: the class table, the box, or the minimum. */
  by: 'class' | 'box' | 'min';
}

/** 1 = facing right as drawn (the player's side); -1 = mirrored (the foe's, M2 b). */
export const facingOf = (side: StageSide): 1 | -1 => (side === 'player' ? 1 : -1);

/** The class height of a form in dp, before the box cap. */
export function classHeightDp(art: StageArt, format: BattleFormat, side: StageSide): number {
  const px = displayHeightOf(art, format, FRAME_H_DP);
  return side === 'player' ? px * PLAYER_NEAR : px;
}

/** Sizes and places a form in a stage box. */
export function stageSprite(art: StageArt, box: StageBox, side: StageSide, format: BattleFormat): Placement {
  const [bw, bh] = art.bbox;
  const [ax, ay] = art.anchor;
  const w = Math.max(1, bw);
  const h = Math.max(1, bh);
  const classDp = classHeightDp(art, format, side);
  const byClass = classDp / h;
  // Horizontally the ground point stays at the box's centre, so the wider side of the anchor binds.
  const half = Math.max(ax, w - ax, 1);
  const byWidth = box.w / 2 / half;
  // Vertically: the art's full height (or its top above a floating anchor) plus idle headroom.
  const byHeight = box.h / ((1 + IDLE_HEADROOM) * Math.max(ay, h));
  let s = Math.min(byClass, byWidth, byHeight);
  let by: Placement['by'] = s < byClass ? 'box' : 'class';
  if (s * h < SPRITE_MIN_DP) {
    s = SPRITE_MIN_DP / h;
    by = 'min';
  }
  // Art that reaches below its ground point is lifted so its bottom stands on the box floor.
  const below = Math.max(0, (h - ay) * s);
  const ground = { x: box.ground.x, y: box.ground.y - below };
  const facing = facingOf(side);
  const left = facing === 1 ? ax * s : (w - ax) * s;
  const rect: Rect = { x: ground.x - left, y: ground.y - ay * s, w: w * s, h: h * s };
  return { s, heightDp: h * s, widthDp: w * s, ground, rect, classDp, by };
}

/** The rect a sprite may reach while idling: its art rect plus the idle headroom on top. */
export function idleRect(p: Placement): Rect {
  const pad = p.heightDp * IDLE_HEADROOM;
  return { x: p.rect.x, y: p.rect.y - pad, w: p.rect.w, h: p.rect.h + pad };
}
