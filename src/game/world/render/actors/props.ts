/**
 * Props for interaction points authored as NPC objects (track C1b): an inscription, a lab core,
 * a survey tent, a venue gate and the like. They stand where the NPC object stands, block like
 * it and are talked to like it; only the drawing differs. Painted once per kind into a 32 × 48
 * cell with the environment kit's finish (ink outline under the fill, volume overlay, ground
 * shadow; planning/art-review/environment/CONVENTIONS.md).
 */
import type Phaser from 'phaser';
import { css, darken, groundShadow, INK, inked, lighten, volume } from '../paint/util';
import { CELL_H, CELL_W } from './paint';
import { BAKE_SCALE } from './sheet';

export type PropKind = 'slab' | 'machine' | 'tent' | 'gate' | 'statue' | 'altar' | 'board' | 'crate';

/** The last word of an NPC id names the thing; these words map to a prop. */
const WORD_TO_PROP: Readonly<Record<string, PropKind>> = {
  inscription: 'slab',
  plaque: 'slab',
  tablet: 'slab',
  stone: 'slab',
  monument: 'slab',
  core: 'machine',
  console: 'machine',
  terminal: 'machine',
  tent: 'tent',
  gate: 'gate',
  statue: 'statue',
  altar: 'altar',
  board: 'board',
  crate: 'crate',
};

/** The prop an NPC id names (by its last word), or null for a person. */
export function propKindOf(npcId: string): PropKind | null {
  const words = npcId
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  return WORD_TO_PROP[words[words.length - 1] ?? ''] ?? null;
}

type Ctx = CanvasRenderingContext2D;
const OUT = 1.5;

function fillShape(ctx: Ctx, colour: number, x: number, y: number, w: number, h: number, k = 0.8): void {
  inked(ctx, css(colour), OUT);
  volume(ctx, x, y, w, h, k);
}

function rrPath(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function seam(ctx: Ctx, pts: readonly number[], colour: number, a = 0.6, w = 0.8): void {
  ctx.beginPath();
  for (let i = 0; i + 1 < pts.length; i += 2) {
    if (i === 0) ctx.moveTo(pts[i] ?? 0, pts[i + 1] ?? 0);
    else ctx.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  }
  ctx.strokeStyle = css(colour, a);
  ctx.lineWidth = w;
  ctx.stroke();
}

const PAINTERS: Readonly<Record<PropKind, (ctx: Ctx) => void>> = {
  // A carved standing stone with glyph rows.
  slab: (ctx) => {
    const stone = 0x8e939a;
    rrPath(ctx, 6, 40, 20, 5, 1.5);
    fillShape(ctx, darken(stone, 0.15), 6, 40, 20, 5);
    ctx.beginPath();
    ctx.moveTo(9, 41);
    ctx.lineTo(9, 22);
    ctx.quadraticCurveTo(9, 13, 16, 13);
    ctx.quadraticCurveTo(23, 13, 23, 22);
    ctx.lineTo(23, 41);
    ctx.closePath();
    fillShape(ctx, stone, 9, 13, 14, 28);
    for (let y = 21; y < 38; y += 4) seam(ctx, [12, y, 20, y], INK, 0.45, 0.9);
    for (let y = 21; y < 38; y += 4) seam(ctx, [12, y + 1, 20, y + 1], lighten(stone, 0.5), 0.5, 0.5);
  },
  // A lab machine: a metal housing with a glowing core in a glass column.
  machine: (ctx) => {
    const metal = 0x9aa4b0;
    rrPath(ctx, 6, 30, 20, 15, 2);
    fillShape(ctx, metal, 6, 30, 20, 15);
    for (const x of [10, 14, 18, 22]) {
      ctx.fillStyle = css(x === 14 ? 0x7ad0a0 : 0xf0c060);
      ctx.fillRect(x - 0.8, 39, 1.6, 1.6);
    }
    rrPath(ctx, 11, 12, 10, 19, 3);
    fillShape(ctx, 0x6fd6e6, 11, 12, 10, 19, 0.6);
    rrPath(ctx, 13.5, 15, 5, 13, 2.5);
    ctx.fillStyle = css(0xe8fbff, 0.85);
    ctx.fill();
    rrPath(ctx, 10, 9.5, 12, 3.5, 1);
    fillShape(ctx, darken(metal, 0.2), 10, 9.5, 12, 3.5);
  },
  // A canvas survey tent with an open flap.
  tent: (ctx) => {
    const canvas = 0xd8c8a0;
    ctx.beginPath();
    ctx.moveTo(2, 44);
    ctx.lineTo(16, 16);
    ctx.lineTo(30, 44);
    ctx.closePath();
    fillShape(ctx, canvas, 2, 16, 28, 28);
    ctx.beginPath();
    ctx.moveTo(12, 44);
    ctx.lineTo(16, 30);
    ctx.lineTo(20, 44);
    ctx.closePath();
    ctx.fillStyle = css(0x3a2e24);
    ctx.fill();
    seam(ctx, [16, 16, 16, 30], darken(canvas, 0.35), 0.8, 0.9);
    seam(ctx, [6, 36, 26, 36], 0xb8603a, 0.9, 1.4);
    seam(ctx, [16, 16, 16, 12], 0x6b4a2e, 1, 1.2);
  },
  // Two posts and a lintel with a banner: a venue gate.
  gate: (ctx) => {
    const wood = 0x8a5a3a;
    for (const x of [3, 25]) {
      rrPath(ctx, x, 14, 4, 31, 1);
      fillShape(ctx, wood, x, 14, 4, 31);
    }
    rrPath(ctx, 1, 11, 30, 5, 1.5);
    fillShape(ctx, darken(wood, 0.1), 1, 11, 30, 5);
    rrPath(ctx, 9, 16, 14, 9, 1);
    fillShape(ctx, 0xc0503a, 9, 16, 14, 9, 0.6);
    seam(ctx, [12, 20.5, 20, 20.5], 0xf0d070, 0.9, 1.2);
  },
  // A small figure on a pedestal.
  statue: (ctx) => {
    const stone = 0xa8a49a;
    rrPath(ctx, 8, 36, 16, 9, 1.5);
    fillShape(ctx, darken(stone, 0.12), 8, 36, 16, 9);
    ctx.beginPath();
    ctx.ellipse(16, 27, 5.5, 9, 0, 0, Math.PI * 2);
    fillShape(ctx, stone, 10.5, 18, 11, 18);
    ctx.beginPath();
    ctx.arc(16, 15, 4.5, 0, Math.PI * 2);
    fillShape(ctx, stone, 11.5, 10.5, 9, 9);
  },
  // A low stone table.
  altar: (ctx) => {
    const stone = 0x9a9488;
    for (const x of [8, 21]) {
      rrPath(ctx, x, 34, 3.5, 11, 0.8);
      fillShape(ctx, darken(stone, 0.15), x, 34, 3.5, 11);
    }
    rrPath(ctx, 4, 29, 24, 6, 1.5);
    fillShape(ctx, stone, 4, 29, 24, 6);
  },
  // A notice board on two legs.
  board: (ctx) => {
    const wood = 0x8a5a3a;
    for (const x of [7, 23]) {
      rrPath(ctx, x, 30, 2.5, 15, 0.6);
      fillShape(ctx, darken(wood, 0.15), x, 30, 2.5, 15);
    }
    rrPath(ctx, 4, 16, 24, 16, 1.5);
    fillShape(ctx, wood, 4, 16, 24, 16);
    for (const [x, y, w, h] of [
      [7, 19, 7, 6],
      [16, 18, 8, 9],
      [8, 26, 6, 4],
    ] as const) {
      rrPath(ctx, x, y, w, h, 0.4);
      ctx.fillStyle = css(0xf2ead6);
      ctx.fill();
    }
  },
  // A wooden crate.
  crate: (ctx) => {
    const wood = 0xb07a48;
    rrPath(ctx, 7, 28, 18, 17, 1.5);
    fillShape(ctx, wood, 7, 28, 18, 17);
    for (const y of [33.5, 39]) seam(ctx, [8, y, 24, y], darken(wood, 0.4), 0.7, 0.9);
    seam(ctx, [8, 29, 24, 44], darken(wood, 0.4), 0.6, 1.1);
  },
};

/** Paints a prop into a cell at `scale` pixels per unit (top-left at x, y). */
export function paintProp(ctx: Ctx, kind: PropKind, x: number, y: number, scale: number): void {
  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, x, y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  groundShadow(ctx, 16.6, 44.4, 11, 3.2, 0.3);
  PAINTERS[kind](ctx);
  ctx.restore();
}

/** Bakes (once) and returns the texture key of a prop. */
export function ensurePropTexture(scene: Phaser.Scene, kind: PropKind): string {
  const key = `prop:${kind}`;
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, CELL_W * BAKE_SCALE, CELL_H * BAKE_SCALE);
  if (!tex) return key;
  paintProp(tex.getContext(), kind, 0, 0, BAKE_SCALE);
  tex.refresh();
  return key;
}
