/**
 * Props of canopy's own (track E1), named by `{ paint: 'regional', variant: '<name>' }` in
 * `content/art/environment/regional/canopy.ts`. Names start with the region id so they never
 * collide. Each draws one tile at (0, 0) with room to overhang (see `../props.ts`).
 */
import type { PropArgs, PropFn } from '../props';
import { crown } from '../props';
import {
  type Ctx,
  css,
  darken,
  glint,
  groundShadow,
  INK,
  inked,
  lighten,
  mix,
  type Rng,
  volume,
} from '../util';

type Lobe = readonly [number, number, number];

/** Pale rainforest bark, a little different on every sprite. */
function barkOf(rng: Rng): number {
  return mix(0x8a7a60, rng.chance(0.5) ? 0x6e6a58 : 0x9a8466, rng.range(0, 0.6));
}

/** Plank buttress roots flaring from the trunk foot (drawn before the bole, which covers their tops). */
function buttresses(ctx: Ctx, cx: number, foot: number, w: number, bark: number, rng: Rng): void {
  const roots: [number, number][] = [
    [-1, rng.range(10, 14)],
    [1, rng.range(10, 14)],
    [-1, rng.range(4, 7)],
    [1, rng.range(4, 7)],
  ];
  for (const [side, reach] of roots) {
    const x0 = cx + side * (w / 2 - 3);
    const top = foot - (reach > 8 ? rng.range(13, 17) : rng.range(7, 9));
    const tip = foot + (reach > 8 ? 0 : 2);
    ctx.beginPath();
    ctx.moveTo(x0, top);
    ctx.quadraticCurveTo(x0 + side * reach * 0.35, tip - 4, x0 + side * reach, tip);
    ctx.lineTo(x0 + side * reach * 0.2, tip + 1);
    ctx.lineTo(x0 - side * 3, tip);
    ctx.closePath();
    const fill = reach > 8 ? darken(bark, 0.12) : bark;
    inked(ctx, css(fill), 2);
    ctx.beginPath();
    ctx.moveTo(x0, top);
    ctx.quadraticCurveTo(x0 + side * reach * 0.35, tip - 4, x0 + side * reach, tip);
    ctx.strokeStyle = css(lighten(fill, 0.22), 0.9);
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

/** The trunk: slightly tapered, inked, shaded on the right, with bark grooves. */
function bole(ctx: Ctx, cx: number, top: number, foot: number, w: number, bark: number, rng: Rng): void {
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, foot);
    ctx.lineTo(cx - w / 2 + 2, top);
    ctx.lineTo(cx + w / 2 - 2, top);
    ctx.lineTo(cx + w / 2, foot);
    ctx.closePath();
  };
  path();
  inked(ctx, css(bark), 2.2);
  path();
  volume(ctx, cx - w / 2, top, w, foot - top, 1.2);
  ctx.strokeStyle = css(darken(bark, 0.3), 0.8);
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    const x = cx - w / 2 + 3 + i * ((w - 6) / 2);
    ctx.beginPath();
    ctx.moveTo(x, top + 2);
    ctx.quadraticCurveTo(x + rng.range(-1.5, 1.5), (top + foot) / 2, x + (x - cx) * 0.3, foot - 1);
    ctx.stroke();
  }
  // Moss patches on the shaded side.
  ctx.fillStyle = css(0x5a8a3a, 0.85);
  for (let i = 0; i < 4; i++)
    ctx.fillRect(
      Math.round(cx + rng.range(-w / 2 + 2, w / 2 - 3)),
      Math.round(rng.range(top + 2, foot - 4)),
      3,
      2,
    );
}

/** A liana: a drooping inked vine with a few leaves, from (x, y) down by `len`. */
function liana(ctx: Ctx, x: number, y: number, len: number, c: number, rng: Rng): void {
  const sway = rng.range(-3, 3);
  ctx.lineCap = 'round';
  ctx.strokeStyle = css(INK, 0.75);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + sway, y + len * 0.6, x + sway * 0.4, y + len);
  ctx.stroke();
  ctx.strokeStyle = css(c);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  for (let i = 1; i <= 3; i++) {
    const t = i / 3.4;
    const lx = x + sway * t * 0.9;
    const ly = y + len * t;
    ctx.fillStyle = css(lighten(c, 0.15));
    ctx.beginPath();
    ctx.ellipse(lx + (i % 2 ? 1.6 : -1.6), ly, 1.8, 1.1, i % 2 ? 0.6 : -0.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Crown lobes of an emergent rainforest tree: broad, flat-topped, umbrella-like. */
function emergentLobes(rng: Rng, shape: number): Lobe[] {
  const j = () => rng.range(-1.5, 1.5);
  if (shape === 0)
    // Wide umbrella.
    return [
      [16 + j(), -9, 13],
      [1 + j(), -4, 10],
      [31 + j(), -4, 10],
      [8 + j(), -14, 8],
      [25 + j(), -14, 8],
      [-8, -2, 7],
      [40, -2, 7],
      [16, -2, 9],
    ];
  if (shape === 1)
    // Tall, lopsided, two tiers.
    return [
      [13 + j(), -11, 11],
      [26 + j(), -6, 10],
      [3 + j(), -4, 9],
      [18 + j(), -2, 9],
      [34, -2, 7],
      [6 + j(), -15, 7],
    ];
  // Rounded cluster of many small heads.
  return [
    [16 + j(), -8, 10],
    [5 + j(), -10, 8],
    [27 + j(), -10, 8],
    [-3, -1, 8],
    [35, -1, 8],
    [10, 1, 8],
    [23, 1, 8],
    [16, -15, 7],
  ];
}

function crownColor(a: PropArgs, tone: number): number {
  const base = mix(mix(a.color, 0x2a8a3a, 0.6), a.style.foliage.color, a.style.foliage.mix);
  // Slight hue shift per sprite: some crowns yellow-green, some blue-green.
  return tone < 0.33 ? mix(base, 0x6a9a2a, 0.22) : tone < 0.66 ? base : mix(base, 0x1a5a4a, 0.25);
}

/**
 * The giant rainforest tree: plank buttresses, a pale bole, a broad crown and hanging lianas.
 * Three shapes and three tones break up the long rows at area edges; some carry blossoms.
 */
const giant: PropFn = (ctx, a) => {
  const r = a.rng;
  const shape = r.int(3);
  const tone = r.next();
  const bark = barkOf(r);
  const c = crownColor(a, tone);
  groundShadow(ctx, 16, 30, 20, 6, 0.42);
  const cx = 16 + r.range(-1.5, 1.5);
  const w = r.range(12, 15);
  buttresses(ctx, cx, 30, w, bark, r);
  bole(ctx, cx, -4, 30, w, bark, r);
  const lobes = emergentLobes(r, shape);
  crown(ctx, lobes, c, r, [-12, -24, 56, 36]);
  // Under-crown shade on the bole.
  ctx.fillStyle = css(INK, 0.25);
  ctx.fillRect(Math.round(cx - w / 2 + 2), 5, Math.round(w - 4), 4);
  // Lianas hanging from the crown's underside.
  const vine = mix(c, 0x4a7a2a, 0.5);
  const n = 2 + r.int(2);
  for (let i = 0; i < n; i++) liana(ctx, r.range(-6, 38), r.range(1, 5), r.range(10, 20), vine, r);
  // Blossoms (a flowering tree) or bromeliads (epiphytes) on some crowns.
  if (r.chance(0.3)) {
    const bloom = r.chance(0.6) ? mix(a.style.accent, 0xf06a3a, 0.4) : 0xe878b0;
    for (let i = 0; i < 7; i++) {
      const [lx, ly, lr] = lobes[i % lobes.length] ?? [16, -8, 10];
      const x = lx + r.range(-lr * 0.6, lr * 0.5);
      const y = ly + r.range(-lr * 0.7, lr * 0.2);
      ctx.fillStyle = css(darken(bloom, 0.35));
      ctx.beginPath();
      ctx.arc(x + 0.6, y + 0.6, 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = css(bloom);
      ctx.beginPath();
      ctx.arc(x, y, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fillRect(Math.round(x - 1), Math.round(y - 1), 1, 1);
    }
  } else if (r.chance(0.5)) {
    // A bromeliad in the fork of a buttress.
    {
      const x = cx - w / 2 + 1;
      const y = r.range(12, 16);
      ctx.beginPath();
      ctx.moveTo(x, y + 3);
      ctx.lineTo(x - 4, y - 2);
      ctx.lineTo(x - 1, y);
      ctx.lineTo(x, y - 4);
      ctx.lineTo(x + 1, y);
      ctx.lineTo(x + 4, y - 2);
      ctx.closePath();
      inked(ctx, css(0x8ab040), 1.4);
    }
  }
  glint(ctx, 6, -16, 6, 0.18);
};

/**
 * Inside a sinkhole: the void stays dark (it is solid), with a faint breath of mist rising from
 * far below and, now and then, a firefly.
 */
const sinkhole: PropFn = (ctx, a) => {
  const r = a.rng;
  if (r.chance(0.5)) {
    const y = r.range(10, 24);
    const mist = ctx.createLinearGradient(0, 0, 32, 0);
    mist.addColorStop(0, 'rgba(200,230,210,0)');
    mist.addColorStop(0.5, 'rgba(200,230,210,0.07)');
    mist.addColorStop(1, 'rgba(200,230,210,0)');
    ctx.fillStyle = mist;
    ctx.beginPath();
    ctx.ellipse(16 + r.range(-8, 8), y, r.range(10, 15), 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (r.chance(0.6)) {
    const x = r.range(5, 27);
    const y = r.range(5, 27);
    glint(ctx, x, y, 3, 0.35);
    ctx.fillStyle = css(0xd8f080);
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
};

export const PROPS: Readonly<Record<string, PropFn>> = {
  'canopy-giant': giant,
  'canopy-sinkhole': sinkhole,
};
