/**
 * Prop painters (track E1): free-standing blockers drawn above the ground with the creature
 * style's finish (ink outline under the fill, volume overlay, highlights, a soft ground shadow).
 * A prop sprite is PROP_W × PROP_H; its tile sits at (PROP_OX, PROP_OY), so canopies and tall
 * structures overhang the neighbouring tiles. Props joined to their own kind (fences, counters,
 * hedges, pools) receive a neighbour mask.
 */
import type { PropPainter, RegionArtStyle } from '../../../../../content/art/environment';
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
} from './util';

export const PROP_W = 64;
export const PROP_H = 64;
/** The prop's own tile inside its sprite. */
export const PROP_OX = 16;
export const PROP_OY = 24;

/** Same-kind neighbours: bit 1 up, 2 right, 4 down, 8 left. */
export const N = 1;
export const E = 2;
export const S = 4;
export const W = 8;

export interface PropArgs {
  color: number;
  rng: Rng;
  variant: string | undefined;
  style: RegionArtStyle;
  conn: number;
}

export type PropFn = (ctx: Ctx, a: PropArgs) => void;

/** Union of circles as one path (nonzero fill joins them). */
export function circlesPath(ctx: Ctx, circles: readonly (readonly [number, number, number])[]): void {
  ctx.beginPath();
  for (const [x, y, r] of circles) {
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, r, 0, Math.PI * 2);
  }
}

/** A leafy crown: outlined union of lobes, volume overlay, lit leaf clusters, dark speckle. */
export function crown(
  ctx: Ctx,
  circles: readonly (readonly [number, number, number])[],
  c: number,
  rng: Rng,
  bounds: [number, number, number, number],
): void {
  circlesPath(ctx, circles);
  inked(ctx, css(c), 2.2);
  circlesPath(ctx, circles);
  volume(ctx, bounds[0], bounds[1], bounds[2], bounds[3], 1.1, 0.28, 0.45);
  ctx.save();
  circlesPath(ctx, circles);
  ctx.clip();
  // Leaf clusters: light on the upper left of each lobe, dark on the lower right.
  for (const [x, y, r] of circles) {
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = css(lighten(c, 0.22), 0.8);
      ctx.beginPath();
      ctx.arc(x - r * 0.35 + rng.range(-2, 2), y - r * 0.4 + rng.range(-2, 2), r * 0.32, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = css(darken(c, 0.3), 0.55);
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(x + r * rng.range(0, 0.6), y + r * rng.range(0.1, 0.7), rng.range(1, 2), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  for (const [x, y, r] of circles.slice(0, 2)) glint(ctx, x - r * 0.4, y - r * 0.5, r * 0.35, 0.35);
}

export function trunk(ctx: Ctx, x: number, top: number, bottom: number, w: number, c: number): void {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, bottom);
  ctx.lineTo(x - w / 2 + 1, top);
  ctx.lineTo(x + w / 2 - 1, top);
  ctx.lineTo(x + w / 2, bottom);
  ctx.closePath();
  inked(ctx, css(c), 2);
  ctx.fillStyle = css(darken(c, 0.3));
  ctx.fillRect(Math.round(x + w / 2 - 3), top, 2, bottom - top);
  ctx.fillStyle = css(lighten(c, 0.2));
  ctx.fillRect(Math.round(x - w / 2 + 1), top, 1, bottom - top);
}

const BARK = 0x6a4a32;

type Lobe = readonly [number, number, number];

/** Extra lobes reaching toward same-kind neighbours, so a stand of trees reads as one canopy. */
export function joinLobes(conn: number, cy: number, r: number): Lobe[] {
  const out: Lobe[] = [];
  if (conn & E) out.push([30, cy + 1, r]);
  if (conn & W) out.push([2, cy + 1, r]);
  if (conn & S) out.push([16, cy + 14, r], [6, cy + 12, r * 0.8], [26, cy + 12, r * 0.8]);
  if (conn & N) out.push([16, cy - 12, r * 0.9]);
  if (conn & E && conn & S) out.push([30, cy + 13, r * 0.9]);
  if (conn & W && conn & S) out.push([2, cy + 13, r * 0.9]);
  return out;
}

function foliageColor(a: PropArgs, base: number): number {
  return mix(base, a.style.foliage.color, a.style.foliage.mix);
}

const tree: PropFn = (ctx, a) => {
  const c = foliageColor(a, a.color);
  const r = a.rng;
  groundShadow(ctx, 16, 29, 15, 5, 0.35);
  trunk(ctx, 16, 14, 30, 6, BARK);
  const lean = r.range(-1.5, 1.5);
  crown(
    ctx,
    [
      [16 + lean, 2, 11],
      [8 + lean, 8, 8.5],
      [24 + lean, 8, 8.5],
      [16 + lean, -6, 8],
      [16 + lean, 12, 7],
      ...joinLobes(a.conn, 2, 10),
    ],
    c,
    r,
    [0, -14, 32, 34],
  );
};

const orchardTree: PropFn = (ctx, a) => {
  tree(ctx, a);
  const fruit = a.variant === 'pale' ? 0xf0d050 : 0xe04a3a;
  for (let i = 0; i < 6; i++) {
    const x = a.rng.range(6, 26);
    const y = a.rng.range(-6, 14);
    ctx.fillStyle = css(darken(fruit, 0.3));
    ctx.beginPath();
    ctx.arc(x + 0.5, y + 0.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = css(fruit);
    ctx.beginPath();
    ctx.arc(x, y, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(Math.round(x - 1), Math.round(y - 1), 1, 1);
  }
};

const pine: PropFn = (ctx, a) => {
  const c = foliageColor(a, a.color);
  groundShadow(ctx, 16, 29, 12, 4.5, 0.35);
  trunk(ctx, 16, 20, 30, 5, BARK);
  const tiers = [
    [24, 14, 12],
    [14, 12, 10],
    [4, 9.5, 9],
    [-6, 7, 8],
  ] as const;
  for (const [y, hw, h] of tiers) {
    ctx.beginPath();
    ctx.moveTo(16, y - h);
    ctx.lineTo(16 + hw, y);
    ctx.quadraticCurveTo(16, y + 3, 16 - hw, y);
    ctx.closePath();
    inked(ctx, css(c), 2);
    ctx.beginPath();
    ctx.moveTo(16, y - h);
    ctx.lineTo(16 + hw, y);
    ctx.quadraticCurveTo(16, y + 3, 16 - hw, y);
    ctx.closePath();
    volume(ctx, 16 - hw, y - h, hw * 2, h + 3, 1.1);
    ctx.fillStyle = css(lighten(c, 0.2), 0.8);
    ctx.beginPath();
    ctx.moveTo(16, y - h + 2);
    ctx.lineTo(16 - hw * 0.6, y - 1);
    ctx.lineTo(16 - hw * 0.2, y - 1);
    ctx.closePath();
    ctx.fill();
  }
  if (a.style.building === 'timber' || a.style.building === 'monastery') {
    // Cold regions: snow on the upper tiers.
    ctx.fillStyle = 'rgba(244,248,255,0.85)';
    ctx.beginPath();
    ctx.moveTo(16, -13);
    ctx.lineTo(20, -8);
    ctx.lineTo(12, -8);
    ctx.closePath();
    ctx.fill();
  }
};

const mangrove: PropFn = (ctx, a) => {
  const c = foliageColor(a, a.color);
  const r = a.rng;
  // Arched prop roots standing in the water.
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const x0 = 16 + (i - 2) * 6 + r.range(-1, 1);
    ctx.strokeStyle = css(INK, 0.85);
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(16 + (i - 2) * 1.5, 16);
    ctx.quadraticCurveTo(x0, 16, x0 + (i - 2) * 1.2, 31);
    ctx.stroke();
    ctx.strokeStyle = css(0x7a5e44);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(Math.round(x0 + (i - 2) * 1.2) - 2, 30, 4, 1);
  }
  trunk(ctx, 16, 8, 18, 5, 0x6a5038);
  crown(
    ctx,
    [[16, 0, 11], [6, 5, 8], [26, 5, 8], [11, -7, 7], [22, -6, 7], ...joinLobes(a.conn, 0, 10)],
    c,
    r,
    [0, -14, 32, 26],
  );
};

const palm: PropFn = (ctx, a) => {
  const c = foliageColor(a, a.color);
  groundShadow(ctx, 18, 29, 10, 4, 0.3);
  // Curved ringed trunk.
  ctx.lineCap = 'round';
  ctx.strokeStyle = css(INK, 0.85);
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(18, 29);
  ctx.quadraticCurveTo(13, 14, 18, -2);
  ctx.stroke();
  ctx.strokeStyle = css(0x9a7a52);
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = css(0x6a5034);
  ctx.lineWidth = 1;
  for (let y = 26; y > 0; y -= 4) {
    const x = 15 + Math.abs(y - 14) * 0.15;
    ctx.beginPath();
    ctx.moveTo(x - 2, y);
    ctx.lineTo(x + 2, y - 1);
    ctx.stroke();
  }
  // Fronds.
  for (let i = 0; i < 7; i++) {
    const ang = -Math.PI / 2 + (i - 3) * 0.55;
    const len = 15 + a.rng.range(-2, 2);
    const ex = 18 + Math.cos(ang) * len;
    const ey = -2 + Math.sin(ang) * len * 0.6 + 6;
    ctx.beginPath();
    ctx.moveTo(18, -2);
    ctx.quadraticCurveTo((18 + ex) / 2, ey - 9, ex, ey);
    ctx.quadraticCurveTo((18 + ex) / 2, ey - 3, 18, 0);
    ctx.closePath();
    inked(ctx, css(i % 2 ? c : lighten(c, 0.1)), 1.6);
  }
  ctx.fillStyle = css(0x5a4028);
  ctx.beginPath();
  ctx.arc(18, 0, 2.5, 0, Math.PI * 2);
  ctx.fill();
};

const cloudTree: PropFn = (ctx, a) => {
  const c = foliageColor(a, mix(a.color, 0x6aa08a, 0.2));
  const r = a.rng;
  groundShadow(ctx, 16, 29, 14, 5, 0.3);
  trunk(ctx, 16, 10, 30, 6, 0x5a4a3a);
  crown(
    ctx,
    [[16, 0, 12], [6, 6, 8], [26, 6, 8], [16, -9, 8], ...joinLobes(a.conn, 0, 10)],
    c,
    r,
    [0, -17, 32, 30],
  );
  // Hanging moss and a wisp of mist.
  ctx.strokeStyle = css(mix(c, 0xc0d0a0, 0.5));
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 5; i++) {
    const x = 6 + i * 5;
    ctx.beginPath();
    ctx.moveTo(x, 9);
    ctx.lineTo(x + 0.5, 9 + r.range(4, 9));
    ctx.stroke();
  }
  const mist = ctx.createLinearGradient(0, 0, 32, 0);
  mist.addColorStop(0, 'rgba(255,255,255,0)');
  mist.addColorStop(0.5, 'rgba(255,255,255,0.35)');
  mist.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = mist;
  ctx.fillRect(-6, 2, 44, 5);
};

const giantTree: PropFn = (ctx, a) => {
  // A massive trunk with buttress roots; its crown is usually the overhead canopy.
  const bark = a.variant === 'roots' ? 0x6a5a40 : mix(BARK, a.color, 0.2);
  groundShadow(ctx, 16, 30, 18, 5, 0.4);
  ctx.beginPath();
  ctx.moveTo(-4, 31);
  ctx.quadraticCurveTo(6, 26, 7, 8);
  ctx.lineTo(7, -20);
  ctx.lineTo(25, -20);
  ctx.lineTo(25, 8);
  ctx.quadraticCurveTo(26, 26, 36, 31);
  ctx.closePath();
  inked(ctx, css(bark), 2.2);
  ctx.beginPath();
  ctx.rect(7, -20, 18, 51);
  volume(ctx, 4, -20, 28, 51, 1.2);
  ctx.strokeStyle = css(darken(bark, 0.35));
  ctx.lineWidth = 1;
  for (const x of [11, 16, 21]) {
    ctx.beginPath();
    ctx.moveTo(x, -18);
    ctx.quadraticCurveTo(x + a.rng.range(-2, 2), 8, x + (x - 16) * 0.8, 29);
    ctx.stroke();
  }
  ctx.fillStyle = css(0x5a8a3a, 0.8);
  for (let i = 0; i < 6; i++)
    ctx.fillRect(Math.round(a.rng.range(8, 24)), Math.round(a.rng.range(-16, 24)), 3, 2);
  if (a.variant !== 'roots') {
    crown(
      ctx,
      [[16, -9, 12], [5, -5, 9], [27, -5, 9], ...joinLobes(a.conn, -8, 10)],
      foliageColor(a, mix(a.color, 0x2f6a3a, 0.5)),
      a.rng,
      [-6, -32, 44, 28],
    );
  }
};

const bush: PropFn = (ctx, a) => {
  const c = foliageColor(a, a.color);
  const { conn } = a;
  groundShadow(ctx, 16, 28, 16, 4, 0.3);
  const ext = (bit: number) => (conn & bit ? 6 : 0);
  // A rounded hedge block, widened toward joined neighbours so rows read as one hedge.
  const x0 = 1 - ext(W);
  const x1 = 31 + ext(E);
  const y0 = 4 - ext(N);
  const lobes: [number, number, number][] = [];
  for (let x = x0 + 6; x <= x1 - 6; x += 7) lobes.push([x, y0 + 8 + a.rng.range(-1, 1), 8]);
  for (let x = x0 + 8; x <= x1 - 8; x += 8) lobes.push([x, y0 + 17, 9]);
  crown(ctx, lobes, c, a.rng, [x0, y0, x1 - x0, 28]);
};

const flowerbed: PropFn = (ctx, a) => {
  ctx.beginPath();
  ctx.rect(1, 8, 30, 22);
  inked(ctx, css(0x8a6a4a), 2);
  ctx.fillStyle = css(0x5a3e2a);
  ctx.fillRect(3, 10, 26, 18);
  bush(ctx, { ...a, color: 0x4a8a3a, conn: 0 });
  const cols = [0xf05a6a, 0xf4d050, 0xffffff, 0xb070e0];
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = css(cols[i % cols.length] ?? 0xffffff);
    ctx.beginPath();
    ctx.arc(a.rng.range(5, 27), a.rng.range(4, 22), 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
};

function rockColor(a: PropArgs): number {
  if (a.variant === 'red') return mix(a.color, 0xb05a3a, 0.3);
  if (a.variant === 'lava') return mix(a.color, 0x3a3230, 0.4);
  return mix(a.color, a.style.stone, 0.35);
}

const boulder: PropFn = (ctx, a) => {
  const c = rockColor(a);
  const r = a.rng;
  if (a.variant === 'block' || a.variant === 'tomb') {
    // A dressed stone block.
    groundShadow(ctx, 17, 29, 16, 4, 0.35);
    ctx.beginPath();
    ctx.rect(2, 6, 28, 24);
    inked(ctx, css(darken(c, 0.15)), 2);
    ctx.fillStyle = css(lighten(c, 0.12));
    ctx.fillRect(3, 6, 26, 9);
    ctx.beginPath();
    ctx.rect(2, 6, 28, 24);
    volume(ctx, 2, 6, 28, 24, 0.8);
    ctx.fillStyle = css(darken(c, 0.35));
    ctx.fillRect(3, 15, 26, 1);
    if (a.variant === 'tomb') {
      ctx.fillStyle = css(darken(c, 0.4));
      ctx.fillRect(10, 19, 12, 2);
      ctx.fillRect(15, 17, 2, 8);
    }
    return;
  }
  groundShadow(ctx, 17, 28, 16, 5, 0.38);
  ctx.beginPath();
  ctx.moveTo(1, 28);
  ctx.lineTo(3, 14);
  ctx.lineTo(10, 5 + r.range(-2, 2));
  ctx.lineTo(21, 3 + r.range(-2, 2));
  ctx.lineTo(29, 11);
  ctx.lineTo(31, 27);
  ctx.quadraticCurveTo(16, 32, 1, 28);
  ctx.closePath();
  inked(ctx, css(c), 2.2);
  // Facets: a lit top plane and a shaded right plane.
  ctx.fillStyle = css(lighten(c, 0.2));
  ctx.beginPath();
  ctx.moveTo(4, 15);
  ctx.lineTo(10, 6);
  ctx.lineTo(21, 4);
  ctx.lineTo(26, 12);
  ctx.lineTo(14, 15);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = css(darken(c, 0.22));
  ctx.beginPath();
  ctx.moveTo(26, 12);
  ctx.lineTo(29, 11);
  ctx.lineTo(31, 27);
  ctx.lineTo(22, 29);
  ctx.lineTo(20, 16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = css(darken(c, 0.4), 0.8);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(14, 15);
  ctx.lineTo(20, 16);
  ctx.lineTo(22, 29);
  ctx.stroke();
  glint(ctx, 11, 9, 4, 0.4);
  if (a.variant === 'ore') {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = css(i % 2 ? 0xe0c050 : 0x9ad0e0);
      ctx.fillRect(Math.round(r.range(6, 24)), Math.round(r.range(10, 24)), 2, 2);
    }
  }
  if (a.variant === 'lava') {
    ctx.strokeStyle = 'rgba(255,140,40,0.9)';
    ctx.beginPath();
    ctx.moveTo(8, 24);
    ctx.lineTo(13, 19);
    ctx.lineTo(18, 22);
    ctx.stroke();
  }
  // Moss on top in green regions.
  const mossy =
    a.style.building === 'carved' || a.style.building === 'primal' || a.style.building === 'stilt';
  if (mossy && a.variant !== 'red' && a.variant !== 'lava') {
    ctx.fillStyle = css(0x5a8a3a, 0.85);
    ctx.beginPath();
    ctx.ellipse(14, 7, 6, 2.2, -0.15, 0, Math.PI * 2);
    ctx.fill();
  }
};

const menhir: PropFn = (ctx, a) => {
  const c = a.variant === 'sun' ? mix(a.color, 0xe8c070, 0.3) : mix(a.color, a.style.stone, 0.3);
  groundShadow(ctx, 17, 29, 11, 4, 0.38);
  ctx.beginPath();
  ctx.moveTo(8, 30);
  ctx.lineTo(9, -6);
  ctx.quadraticCurveTo(15, -14, 23, -6);
  ctx.lineTo(24, 30);
  ctx.closePath();
  inked(ctx, css(c), 2.2);
  ctx.beginPath();
  ctx.rect(8, -14, 16, 44);
  volume(ctx, 8, -14, 16, 44, 1.1);
  ctx.strokeStyle = css(a.variant === 'sun' ? 0xd88a30 : darken(c, 0.4), 0.85);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  if (a.variant === 'sun') ctx.arc(16, 4, 4, 0, Math.PI * 2);
  else {
    ctx.moveTo(12, 0);
    ctx.lineTo(20, 4);
    ctx.moveTo(12, 8);
    ctx.lineTo(19, 12);
  }
  ctx.stroke();
};

const pillar: PropFn = (ctx, a) => {
  const c = mix(a.color, 0xe0d8c8, a.variant === 'aqueduct' ? 0 : 0.15);
  groundShadow(ctx, 17, 29, 12, 4, 0.35);
  const twin = a.variant === 'twin';
  const cols = twin ? [9, 23] : [16];
  for (const x of cols) {
    const w = twin ? 9 : a.variant === 'aqueduct' ? 20 : 13;
    // Base, shaft, capital.
    ctx.beginPath();
    ctx.rect(x - w / 2 - 2, 25, w + 4, 5);
    inked(ctx, css(darken(c, 0.1)), 2);
    ctx.beginPath();
    ctx.rect(x - w / 2, -10, w, 36);
    inked(ctx, css(c), 2);
    ctx.beginPath();
    ctx.rect(x - w / 2, -10, w, 36);
    const grad = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    grad.addColorStop(0, 'rgba(255,255,255,0.3)');
    grad.addColorStop(0.35, 'rgba(255,255,255,0)');
    grad.addColorStop(1, css(INK, 0.35));
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = css(darken(c, 0.25), 0.7);
    ctx.lineWidth = 1;
    for (let k = 1; k < 3; k++) {
      ctx.beginPath();
      ctx.moveTo(x - w / 2 + (k * w) / 3, -8);
      ctx.lineTo(x - w / 2 + (k * w) / 3, 24);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.rect(x - w / 2 - 3, -15, w + 6, 6);
    inked(ctx, css(lighten(c, 0.1)), 2);
    if (a.variant === 'ruin') {
      ctx.fillStyle = css(0x4a7a32, 0.9);
      ctx.fillRect(x - w / 2, -14, 5, 3);
      ctx.fillRect(x - w / 2 + 2, 2, 3, 10);
    }
  }
};

const crystal: PropFn = (ctx, a) => {
  const base = a.variant === 'ice' ? 0x9ad8f0 : a.variant === 'astra' ? mix(a.color, 0xc8b0ff, 0.3) : a.color;
  groundShadow(ctx, 16, 29, 14, 4, 0.3);
  const glow = ctx.createRadialGradient(16, 12, 2, 16, 12, 22);
  glow.addColorStop(0, css(lighten(base, 0.4), 0.35));
  glow.addColorStop(1, css(base, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(-8, -12, 48, 48);
  const shards: [number, number, number, number][] =
    a.variant === 'lens'
      ? [[16, 28, 9, 30]]
      : [
          [10, 29, 6, 22],
          [20, 29, 7, 30],
          [26, 30, 5, 16],
          [15, 30, 5, 14],
        ];
  for (const [x, y, w, h] of shards) {
    ctx.beginPath();
    ctx.moveTo(x - w, y);
    ctx.lineTo(x - w, y - h * 0.7);
    ctx.lineTo(x, y - h);
    ctx.lineTo(x + w, y - h * 0.7);
    ctx.lineTo(x + w, y);
    ctx.closePath();
    inked(ctx, css(base), 1.8);
    ctx.fillStyle = css(lighten(base, 0.45), 0.85);
    ctx.beginPath();
    ctx.moveTo(x - w, y - h * 0.7);
    ctx.lineTo(x, y - h);
    ctx.lineTo(x, y);
    ctx.lineTo(x - w, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = css(darken(base, 0.2), 0.6);
    ctx.fillRect(x + 1, y - h * 0.65, w - 1, h * 0.65);
  }
  glint(ctx, 18, -2, 4, 0.8);
};

const bones: PropFn = (ctx, a) => {
  const c = mix(a.color, 0xece2c8, 0.5);
  groundShadow(ctx, 16, 28, 16, 4, 0.3);
  if (a.variant === 'ossuary') {
    // A niche wall of stacked skulls and long bones.
    ctx.beginPath();
    ctx.rect(1, 0, 30, 30);
    inked(ctx, css(darken(a.color, 0.4)), 2);
    for (let y = 4; y < 28; y += 8)
      for (let x = 5; x < 30; x += 8) {
        ctx.fillStyle = css(c);
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = css(INK, 0.7);
        ctx.fillRect(x - 2, y, 1, 1);
        ctx.fillRect(x + 1, y, 1, 1);
      }
    return;
  }
  // Great ribs arching out of the ground.
  for (let i = 0; i < 3; i++) {
    const x = 6 + i * 10;
    ctx.lineCap = 'round';
    ctx.strokeStyle = css(INK, 0.85);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x - 4, 29);
    ctx.quadraticCurveTo(x - 6, 2, x + 6, -4 + i * 2);
    ctx.stroke();
    ctx.strokeStyle = css(c);
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - 5, 22);
    ctx.quadraticCurveTo(x - 6, 5, x + 2, -1 + i * 2);
    ctx.stroke();
  }
};

const brazier: PropFn = (ctx, a) => {
  const v = a.variant;
  groundShadow(ctx, 16, 29, 9, 3, 0.35);
  const metal = mix(a.color, 0x4a4040, 0.5);
  if (v === 'candle') {
    ctx.beginPath();
    ctx.rect(13, 8, 6, 21);
    inked(ctx, css(0xf0e8d0), 1.6);
  } else {
    ctx.beginPath();
    ctx.moveTo(12, 30);
    ctx.lineTo(15, 12);
    ctx.lineTo(17, 12);
    ctx.lineTo(20, 30);
    ctx.closePath();
    inked(ctx, css(metal), 1.8);
    ctx.beginPath();
    ctx.moveTo(7, 6);
    ctx.lineTo(25, 6);
    ctx.lineTo(21, 13);
    ctx.lineTo(11, 13);
    ctx.closePath();
    inked(ctx, css(lighten(metal, 0.15)), 1.8);
  }
  const fx = 16;
  const fy = v === 'candle' ? 6 : 4;
  const glow = ctx.createRadialGradient(fx, fy, 1, fx, fy, 16);
  const flame = v === 'lamp' ? a.style.accent : 0xffa040;
  glow.addColorStop(0, css(lighten(flame, 0.5), 0.6));
  glow.addColorStop(1, css(flame, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(fx - 16, fy - 16, 32, 32);
  ctx.fillStyle = css(flame);
  ctx.beginPath();
  ctx.moveTo(fx - 4, fy + 2);
  ctx.quadraticCurveTo(fx - 3, fy - 6, fx, fy - 10);
  ctx.quadraticCurveTo(fx + 3, fy - 6, fx + 4, fy + 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = css(0xfff0b0);
  ctx.beginPath();
  ctx.ellipse(fx, fy - 1, 1.6, 3, 0, 0, Math.PI * 2);
  ctx.fill();
};

const vent: PropFn = (ctx, a) => {
  const c = mix(a.color, 0x6a6060, 0.6);
  groundShadow(ctx, 16, 28, 14, 4, 0.3);
  ctx.beginPath();
  ctx.ellipse(16, 22, 12, 7, 0, 0, Math.PI * 2);
  inked(ctx, css(c), 2);
  ctx.fillStyle = css(darken(c, 0.6));
  ctx.beginPath();
  ctx.ellipse(16, 21, 6, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    const y = 14 - i * 8;
    const x = 16 + Math.sin(i * 1.7) * 4;
    const r = 6 + i * 2.5;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(255,255,255,${0.7 - i * 0.13})`);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
};

const fence: PropFn = (ctx, a) => {
  const wood = mix(a.color, 0x8a6a48, 0.3);
  const { conn } = a;
  const horizontal = conn & (E | W) || !(conn & (N | S));
  ctx.lineCap = 'butt';
  if (horizontal) {
    groundShadow(ctx, 16, 27, 18, 3, 0.25);
    const x0 = conn & W ? 0 : 6;
    const x1 = conn & E ? 32 : 26;
    for (const y of [14, 21]) {
      ctx.beginPath();
      ctx.rect(x0, y, x1 - x0, 3);
      inked(ctx, css(wood), 1.6);
    }
    for (const x of [6, 26]) {
      if ((x === 6 && !(conn & W)) || (x === 26 && !(conn & E)) || x === 6) {
        ctx.beginPath();
        ctx.rect(x - 2, 8, 4, 20);
        inked(ctx, css(lighten(wood, 0.1)), 1.6);
      }
    }
  }
  if (conn & (N | S)) {
    const y0 = conn & N ? -8 : 8;
    const y1 = conn & S ? 32 : 26;
    for (const x of [13, 19]) {
      ctx.beginPath();
      ctx.rect(x, y0, 3, y1 - y0);
      inked(ctx, css(wood), 1.6);
    }
    ctx.beginPath();
    ctx.rect(14, 8, 4, 20);
    inked(ctx, css(lighten(wood, 0.1)), 1.6);
  }
};

const flags: PropFn = (ctx) => {
  groundShadow(ctx, 16, 29, 6, 2, 0.3);
  ctx.strokeStyle = css(INK, 0.85);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(4, 30);
  ctx.lineTo(4, -12);
  ctx.moveTo(28, 30);
  ctx.lineTo(28, -12);
  ctx.stroke();
  ctx.strokeStyle = css(0x8a6a48);
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.strokeStyle = css(0x3a3030);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(4, -10);
  ctx.quadraticCurveTo(16, -2, 28, -10);
  ctx.stroke();
  const cols = [0x3a6ad0, 0xf0f0f0, 0xd04a3a, 0x4aa05a, 0xf0c040];
  for (let i = 0; i < 5; i++) {
    const x = 6 + i * 4.5;
    const y = -10 + Math.sin(((i + 0.5) / 5) * Math.PI) * 6;
    ctx.fillStyle = css(cols[i] ?? 0xffffff);
    ctx.fillRect(Math.round(x), Math.round(y), 4, 6);
    ctx.fillStyle = css(INK, 0.25);
    ctx.fillRect(Math.round(x) + 3, Math.round(y), 1, 6);
  }
};

/** Ink along the open sides of a box only, so joined tiles read as one piece. */
function openEdges(ctx: Ctx, conn: number, x0: number, y0: number, x1: number, y1: number): void {
  ctx.fillStyle = css(INK, 0.9);
  ctx.fillRect(x0, y0 - 1, x1 - x0, 2);
  ctx.fillRect(x0, y1 - 1, x1 - x0, 2);
  if (!(conn & W)) ctx.fillRect(x0 - 1, y0, 2, y1 - y0);
  if (!(conn & E)) ctx.fillRect(x1 - 1, y0, 2, y1 - y0);
}

/** A market stall (or an indoor desk): counter, goods on top, a striped awning in the region accent. */
const counter: PropFn = (ctx, a) => {
  const wood = mix(a.color, 0x8a6040, 0.2);
  const { conn, rng } = a;
  const x0 = conn & W ? 0 : 2;
  const x1 = conn & E ? 32 : 30;
  const desk = a.variant === 'desk';
  groundShadow(ctx, 16, 29, 18, 3, 0.3);
  // Front face: boards, darker toward the ground.
  ctx.fillStyle = css(darken(wood, 0.12));
  ctx.fillRect(x0, 12, x1 - x0, 17);
  ctx.fillStyle = css(darken(wood, 0.28));
  for (let x = x0 + 5; x < x1; x += 9) ctx.fillRect(x, 14, 1, 13);
  const grad = ctx.createLinearGradient(0, 12, 0, 29);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, css(INK, 0.3));
  ctx.fillStyle = grad;
  ctx.fillRect(x0, 12, x1 - x0, 17);
  openEdges(ctx, conn, x0, 12, x1, 29);
  // Counter top.
  ctx.fillStyle = css(lighten(wood, 0.15));
  ctx.fillRect(x0, 5, x1 - x0, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fillRect(x0, 6, x1 - x0, 1);
  openEdges(ctx, conn, x0, 5, x1, 13);
  if (desk) {
    ctx.fillStyle = css(0xf4f0e4);
    ctx.fillRect(10, 6, 7, 5);
    return;
  }
  // Goods: baskets of produce, fish, pots (deterministic per tile variant).
  const goods = [0xe0503a, 0xf0c040, 0x7ab04a, 0x8ab0d0, 0xd08a4a];
  for (let i = 0; i < 3; i++) {
    const gx = 5 + i * 9 + rng.range(-1, 1);
    const kind = rng.int(3);
    ctx.fillStyle = css(INK, 0.85);
    if (kind === 0) {
      // A basket heaped with fruit.
      ctx.fillRect(gx - 4, 5, 9, 5);
      ctx.fillStyle = css(0xb08a50);
      ctx.fillRect(gx - 3, 6, 7, 3);
      const col = goods[rng.int(goods.length)] ?? 0xe0503a;
      for (let k = 0; k < 3; k++) {
        ctx.fillStyle = css(col);
        ctx.beginPath();
        ctx.arc(gx - 2 + k * 2.2, 5, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (kind === 1) {
      // A clay pot.
      ctx.beginPath();
      ctx.ellipse(gx, 6, 3.4, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = css(0xb8643a);
      ctx.beginPath();
      ctx.ellipse(gx, 6, 2.5, 3.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(Math.round(gx - 1), 4, 1, 2);
    } else {
      // A crate.
      ctx.fillRect(gx - 4, 3, 8, 7);
      ctx.fillStyle = css(0xa07a4a);
      ctx.fillRect(gx - 3, 4, 6, 5);
      ctx.fillStyle = css(0x6a4a2a);
      ctx.fillRect(gx - 3, 6, 6, 1);
    }
  }
  // Awning above, overhanging the tile behind: stripes in the accent and white, scalloped hem.
  const top = -14;
  const hem = -3;
  for (let x = x0; x < x1; x += 4) {
    ctx.fillStyle = css(Math.floor(x / 4) % 2 ? 0xf2ede2 : a.style.accent);
    ctx.fillRect(x, top, Math.min(4, x1 - x), hem - top);
  }
  for (let x = x0; x < x1; x += 4) {
    ctx.fillStyle = css(Math.floor(x / 4) % 2 ? 0xf2ede2 : a.style.accent);
    ctx.beginPath();
    ctx.arc(x + 2, hem, 2, 0, Math.PI);
    ctx.fill();
  }
  const shade = ctx.createLinearGradient(0, top, 0, hem);
  shade.addColorStop(0, 'rgba(255,255,255,0.25)');
  shade.addColorStop(1, css(INK, 0.2));
  ctx.fillStyle = shade;
  ctx.fillRect(x0, top, x1 - x0, hem - top);
  ctx.fillStyle = css(INK, 0.85);
  ctx.fillRect(x0, top - 1, x1 - x0, 2);
  if (!(conn & W)) ctx.fillRect(x0 - 1, top, 2, hem - top + 2);
  if (!(conn & E)) ctx.fillRect(x1 - 1, top, 2, hem - top + 2);
  // Poles at the ends of the stall.
  ctx.fillStyle = css(0x5a3e28);
  if (!(conn & W)) ctx.fillRect(x0, hem, 2, 9);
  if (!(conn & E)) ctx.fillRect(x1 - 2, hem, 2, 9);
};

const pool: PropFn = (ctx, a) => {
  const rim = mix(a.style.stone, 0xd8d0c0, 0.35);
  const water = a.variant === 'bog' ? mix(a.color, 0x4a5a3a, 0.4) : a.variant === 'hot' ? 0x7ad0d8 : a.color;
  const { conn } = a;
  const l = conn & W ? 0 : 2;
  const r = conn & E ? 32 : 30;
  const t = conn & N ? 0 : 2;
  const b = conn & S ? 32 : 30;
  ctx.fillStyle = css(rim);
  ctx.fillRect(l, t, r - l, b - t);
  // Ink only along the open sides, so joined tiles make one basin.
  ctx.fillStyle = css(INK, 0.9);
  if (!(conn & N)) ctx.fillRect(l, t - 1, r - l, 2);
  if (!(conn & S)) ctx.fillRect(l, b - 1, r - l, 2);
  if (!(conn & W)) ctx.fillRect(l - 1, t, 2, b - t);
  if (!(conn & E)) ctx.fillRect(r - 1, t, 2, b - t);
  const il = conn & W ? 0 : 5;
  const ir = conn & E ? 32 : 27;
  const it = conn & N ? 0 : 5;
  const ib = conn & S ? 32 : 27;
  ctx.fillStyle = css(darken(water, 0.15));
  ctx.fillRect(il, it, ir - il, ib - it);
  ctx.fillStyle = css(water);
  ctx.fillRect(il, it + (conn & N ? 0 : 2), ir - il, ib - it - (conn & N ? 0 : 2));
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.beginPath();
  ctx.moveTo(il + 3, 14);
  ctx.quadraticCurveTo(16, 11, ir - 4, 15);
  ctx.stroke();
  if (a.variant === 'fountain' && (conn === 0 || conn === (N | E | S | W))) {
    ctx.beginPath();
    ctx.rect(13, 2, 6, 16);
    inked(ctx, css(rim), 1.6);
    glint(ctx, 16, 0, 6, 0.8);
  }
  if (a.variant === 'hot') glint(ctx, 16, 8, 10, 0.4);
};

const weir: PropFn = (ctx, a) => {
  const stone = mix(a.color, a.style.stone, 0.4);
  ctx.beginPath();
  ctx.rect(0, 6, 32, 14);
  inked(ctx, css(stone), 2);
  ctx.fillStyle = css(lighten(stone, 0.2));
  ctx.fillRect(1, 7, 30, 3);
  // Water spilling over the lip.
  const grad = ctx.createLinearGradient(0, 20, 0, 30);
  grad.addColorStop(0, 'rgba(255,255,255,0.9)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 20, 32, 10);
};

const crops: PropFn = (ctx, a) => {
  const c = a.color;
  ctx.fillStyle = css(0x6a4a30);
  ctx.fillRect(0, 0, 32, 32);
  for (let y = 4; y < 32; y += 8) {
    ctx.fillStyle = css(0x4a3220);
    ctx.fillRect(0, y + 4, 32, 2);
    for (let x = 3; x < 32; x += 6) {
      ctx.fillStyle = css(darken(c, 0.25));
      ctx.beginPath();
      ctx.ellipse(x + 0.5, y + 1, 3, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = css(c);
      ctx.beginPath();
      ctx.ellipse(x, y, 2.6, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = css(lighten(c, 0.3));
      ctx.fillRect(x - 1, y - 2, 1, 2);
    }
  }
};

const ringGate: PropFn = (ctx, a) => {
  const c = mix(a.color, a.style.stone, 0.2);
  groundShadow(ctx, 16, 29, 16, 4, 0.35);
  if (a.variant === 'arch') {
    ctx.beginPath();
    ctx.rect(1, -6, 30, 36);
    inked(ctx, css(c), 2);
    ctx.fillStyle = css(darken(c, 0.6));
    ctx.beginPath();
    ctx.moveTo(8, 30);
    ctx.lineTo(8, 6);
    ctx.arc(16, 6, 8, Math.PI, 0);
    ctx.lineTo(24, 30);
    ctx.closePath();
    ctx.fill();
    return;
  }
  ctx.lineWidth = 9;
  ctx.strokeStyle = css(INK, 0.9);
  ctx.beginPath();
  ctx.arc(16, 6, 15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.strokeStyle = css(c);
  ctx.stroke();
  const glow = ctx.createRadialGradient(16, 6, 2, 16, 6, 13);
  glow.addColorStop(0, css(lighten(a.style.accent, 0.4), 0.7));
  glow.addColorStop(1, css(a.style.accent, 0.1));
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(16, 6, 12, 0, Math.PI * 2);
  ctx.fill();
  for (let k = 0; k < 8; k++) {
    const ang = (k / 8) * Math.PI * 2;
    ctx.fillStyle = css(lighten(a.style.accent, 0.3));
    ctx.fillRect(Math.round(16 + Math.cos(ang) * 15) - 1, Math.round(6 + Math.sin(ang) * 15) - 1, 2, 2);
  }
};

const machine: PropFn = (ctx, a) => {
  const c = mix(a.color, 0x5a6068, 0.4);
  groundShadow(ctx, 16, 29, 17, 4, 0.35);
  ctx.beginPath();
  ctx.rect(1, 4, 30, 26);
  inked(ctx, css(c), 2);
  ctx.beginPath();
  ctx.rect(1, 4, 30, 26);
  volume(ctx, 1, 4, 30, 26, 0.9);
  ctx.fillStyle = css(darken(c, 0.4));
  ctx.fillRect(4, 18, 24, 2);
  // A gauge, pipes, rivets.
  ctx.fillStyle = css(0xf0e8c8);
  ctx.beginPath();
  ctx.arc(10, 11, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = css(0xc03020);
  ctx.beginPath();
  ctx.moveTo(10, 11);
  ctx.lineTo(12.5, 9);
  ctx.stroke();
  ctx.fillStyle = css(a.style.accent);
  ctx.fillRect(20, 8, 7, 3);
  ctx.fillStyle = css(lighten(c, 0.3));
  for (let x = 4; x < 30; x += 6) ctx.fillRect(x, 26, 1, 1);
  ctx.beginPath();
  ctx.rect(22, -4, 5, 9);
  inked(ctx, css(darken(c, 0.15)), 1.6);
};

const chimney: PropFn = (ctx, a) => {
  const brick = mix(a.color, 0x8a4a3a, 0.4);
  groundShadow(ctx, 16, 29, 13, 4, 0.4);
  ctx.beginPath();
  ctx.moveTo(7, 30);
  ctx.lineTo(9, -18);
  ctx.lineTo(23, -18);
  ctx.lineTo(25, 30);
  ctx.closePath();
  inked(ctx, css(brick), 2.2);
  ctx.beginPath();
  ctx.rect(7, -18, 18, 48);
  volume(ctx, 7, -18, 18, 48, 1.1);
  ctx.fillStyle = css(darken(brick, 0.3));
  for (let y = -14; y < 30; y += 4) ctx.fillRect(9, y, 14, 1);
  ctx.beginPath();
  ctx.rect(7, -22, 18, 5);
  inked(ctx, css(darken(brick, 0.2)), 2);
  for (let i = 0; i < 3; i++) {
    const r = 6 + i * 3;
    const x = 20 + i * 6;
    const y = -14 - i * 3;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, 'rgba(120,120,128,0.6)');
    grad.addColorStop(1, 'rgba(120,120,128,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
};

const crane: PropFn = (ctx, a) => {
  const steel = mix(a.color, a.style.accent, 0.3);
  groundShadow(ctx, 16, 29, 12, 3, 0.35);
  ctx.strokeStyle = css(INK, 0.85);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(10, 30);
  ctx.lineTo(10, -16);
  ctx.lineTo(40, -16);
  ctx.moveTo(22, 30);
  ctx.lineTo(22, -16);
  ctx.stroke();
  ctx.strokeStyle = css(steel);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.lineWidth = 1;
  for (let y = 26; y > -14; y -= 8) {
    ctx.beginPath();
    ctx.moveTo(10, y);
    ctx.lineTo(22, y - 8);
    ctx.stroke();
  }
  ctx.strokeStyle = css(0x2a2a2a);
  ctx.beginPath();
  ctx.moveTo(36, -16);
  ctx.lineTo(36, 4);
  ctx.stroke();
  ctx.fillStyle = css(0x3a3a40);
  ctx.fillRect(33, 4, 6, 3);
};

const wheel: PropFn = (ctx, a) => {
  const wood = mix(a.color, 0x7a5a3a, 0.3);
  ctx.lineWidth = 6;
  ctx.strokeStyle = css(INK, 0.85);
  ctx.beginPath();
  ctx.arc(16, 12, 15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.strokeStyle = css(wood);
  ctx.stroke();
  ctx.lineWidth = 2;
  for (let k = 0; k < 8; k++) {
    const ang = (k / 8) * Math.PI * 2;
    ctx.strokeStyle = css(darken(wood, 0.2));
    ctx.beginPath();
    ctx.moveTo(16, 12);
    ctx.lineTo(16 + Math.cos(ang) * 14, 12 + Math.sin(ang) * 14);
    ctx.stroke();
    ctx.fillStyle = css(lighten(wood, 0.2));
    ctx.fillRect(Math.round(16 + Math.cos(ang) * 15) - 2, Math.round(12 + Math.sin(ang) * 15) - 2, 4, 4);
  }
  ctx.fillStyle = css(0x3a3a40);
  ctx.beginPath();
  ctx.arc(16, 12, 3, 0, Math.PI * 2);
  ctx.fill();
  const grad = ctx.createLinearGradient(0, 24, 0, 32);
  grad.addColorStop(0, 'rgba(255,255,255,0.8)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(4, 24, 24, 8);
};

const coil: PropFn = (ctx, a) => {
  const c = mix(a.color, 0xc8a030, 0.3);
  groundShadow(ctx, 16, 29, 10, 3, 0.35);
  ctx.beginPath();
  ctx.rect(10, 22, 12, 8);
  inked(ctx, css(0x4a4a52), 1.8);
  for (let y = 20; y > -8; y -= 5) {
    ctx.beginPath();
    ctx.ellipse(16, y, 8, 2.6, 0, 0, Math.PI * 2);
    ctx.lineWidth = 3.4;
    ctx.strokeStyle = css(INK, 0.85);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.strokeStyle = css(c);
    ctx.stroke();
  }
  glint(ctx, 16, -10, 8, 0.8);
  ctx.strokeStyle = css(0xfff4a0);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(16, -10);
  ctx.lineTo(12, -15);
  ctx.lineTo(17, -17);
  ctx.lineTo(13, -22);
  ctx.stroke();
};

const hive: PropFn = (ctx, a) => {
  const c = mix(a.color, 0xd8a040, 0.3);
  groundShadow(ctx, 16, 29, 13, 4, 0.35);
  ctx.beginPath();
  ctx.ellipse(16, 12, 13, 17, 0, 0, Math.PI * 2);
  inked(ctx, css(c), 2);
  ctx.beginPath();
  ctx.ellipse(16, 12, 13, 17, 0, 0, Math.PI * 2);
  volume(ctx, 3, -5, 26, 34, 1);
  ctx.strokeStyle = css(darken(c, 0.3));
  ctx.lineWidth = 1;
  for (let y = 0; y < 28; y += 5) {
    ctx.beginPath();
    const hw = Math.sqrt(Math.max(0, 1 - ((y - 12) / 17) ** 2)) * 13;
    ctx.moveTo(16 - hw, y);
    ctx.lineTo(16 + hw, y);
    ctx.stroke();
  }
  ctx.fillStyle = css(INK, 0.8);
  ctx.beginPath();
  ctx.ellipse(16, 20, 3, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();
};

const target: PropFn = (ctx, a) => {
  groundShadow(ctx, 16, 29, 8, 3, 0.35);
  ctx.beginPath();
  ctx.rect(14, 8, 4, 22);
  inked(ctx, css(0x8a6a48), 1.6);
  const rings = [0xf0f0f0, a.style.accent, 0xf0f0f0, 0xd04030];
  for (let i = 0; i < rings.length; i++) {
    ctx.beginPath();
    ctx.arc(16, 4, 11 - i * 2.8, 0, Math.PI * 2);
    if (i === 0) inked(ctx, css(rings[i] ?? 0xffffff), 2);
    else {
      ctx.fillStyle = css(rings[i] ?? 0xffffff);
      ctx.fill();
    }
  }
};

const curtain: PropFn = (ctx, a) => {
  const cloth = mix(a.color, a.style.accent, 0.35);
  ctx.beginPath();
  ctx.rect(0, -8, 32, 38);
  inked(ctx, css(cloth), 2);
  for (let x = 2; x < 32; x += 6) {
    const grad = ctx.createLinearGradient(x, 0, x + 6, 0);
    grad.addColorStop(0, 'rgba(255,255,255,0.2)');
    grad.addColorStop(1, css(INK, 0.3));
    ctx.fillStyle = grad;
    ctx.fillRect(x, -7, 6, 36);
  }
  ctx.fillStyle = css(a.style.trim);
  ctx.fillRect(0, -10, 32, 4);
};

const mudCone: PropFn = (ctx, a) => {
  const c = a.color;
  groundShadow(ctx, 16, 29, 15, 4, 0.35);
  ctx.beginPath();
  ctx.moveTo(1, 29);
  ctx.quadraticCurveTo(10, 10, 12, 2);
  ctx.lineTo(20, 2);
  ctx.quadraticCurveTo(22, 10, 31, 29);
  ctx.closePath();
  inked(ctx, css(c), 2.2);
  ctx.beginPath();
  ctx.rect(1, 2, 30, 28);
  volume(ctx, 1, 2, 30, 28, 1.1);
  ctx.fillStyle = css(darken(c, 0.5));
  ctx.beginPath();
  ctx.ellipse(16, 3, 4, 1.6, 0, 0, Math.PI * 2);
  ctx.fill();
  const grad = ctx.createRadialGradient(17, -6, 0, 17, -6, 9);
  grad.addColorStop(0, 'rgba(255,255,255,0.55)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(8, -15, 18, 18);
};

const lighthouse: PropFn = (ctx, a) => {
  groundShadow(ctx, 16, 29, 14, 4, 0.4);
  ctx.beginPath();
  ctx.moveTo(6, 30);
  ctx.lineTo(10, -14);
  ctx.lineTo(22, -14);
  ctx.lineTo(26, 30);
  ctx.closePath();
  inked(ctx, css(0xf0ece4), 2.2);
  ctx.save();
  ctx.clip();
  ctx.fillStyle = css(a.style.accent);
  for (let y = -6; y < 30; y += 12) ctx.fillRect(0, y, 32, 6);
  ctx.restore();
  ctx.beginPath();
  ctx.rect(6, -14, 20, 44);
  volume(ctx, 6, -14, 20, 44, 1);
  ctx.beginPath();
  ctx.rect(9, -22, 14, 8);
  inked(ctx, css(0xf8e8a0), 2);
  glint(ctx, 16, -18, 10, 0.7);
  ctx.beginPath();
  ctx.moveTo(7, -22);
  ctx.lineTo(16, -30);
  ctx.lineTo(25, -22);
  ctx.closePath();
  inked(ctx, css(0x3a3a44), 2);
};

const dome: PropFn = (ctx, a) => {
  const wall = mix(a.color, 0xe8e0d0, 0.4);
  groundShadow(ctx, 16, 29, 17, 4, 0.4);
  ctx.beginPath();
  ctx.rect(0, 10, 32, 20);
  inked(ctx, css(wall), 2);
  ctx.beginPath();
  ctx.arc(16, 11, 15, Math.PI, 0);
  ctx.closePath();
  inked(ctx, css(mix(a.color, 0xc8d0e0, 0.4)), 2);
  ctx.beginPath();
  ctx.arc(16, 11, 15, Math.PI, 0);
  ctx.closePath();
  volume(ctx, 1, -4, 30, 15, 1.2);
  ctx.fillStyle = css(INK, 0.85);
  ctx.save();
  ctx.translate(16, 11);
  ctx.rotate(-0.5);
  ctx.fillRect(-2, -15, 4, 14);
  ctx.restore();
  ctx.fillStyle = css(darken(wall, 0.5));
  ctx.fillRect(13, 19, 6, 11);
};

const PROP_FNS: Readonly<Record<Exclude<PropPainter, 'regional'>, PropFn>> = {
  tree,
  pine,
  mangrove,
  palm,
  'cloud-tree': cloudTree,
  'giant-tree': giantTree,
  'orchard-tree': orchardTree,
  bush,
  boulder,
  menhir,
  pillar,
  crystal,
  bones,
  brazier,
  vent,
  fence,
  flags,
  counter,
  pool,
  weir,
  crops,
  'ring-gate': ringGate,
  machine,
  chimney,
  crane,
  wheel,
  coil,
  hive,
  target,
  curtain,
  flowerbed,
  'mud-cone': mudCone,
  lighthouse,
  dome,
};

/** Props whose look depends on same-kind neighbours. */
export const JOINED_PROPS: ReadonlySet<PropPainter> = new Set([
  'fence',
  'counter',
  'bush',
  'pool',
  'tree',
  'mangrove',
  'cloud-tree',
  'orchard-tree',
  'giant-tree',
]);

/** Joined props whose look is fully set by the joins (no per-tile variants). */
export const PLAIN_JOINED: ReadonlySet<PropPainter> = new Set(['fence', 'counter', 'pool']);

/** Props that cover their whole tile (no ground needed beneath). */
export const FULL_PROPS: ReadonlySet<PropPainter> = new Set(['crops']);

/** Paints a prop with its tile at (PROP_OX, PROP_OY) of a PROP_W × PROP_H sprite. */
export function paintProp(ctx: Ctx, painter: PropPainter | PropFn, a: PropArgs): void {
  ctx.save();
  ctx.translate(PROP_OX, PROP_OY);
  const fn = typeof painter === 'function' ? painter : painter === 'regional' ? boulder : PROP_FNS[painter];
  fn(ctx, a);
  ctx.restore();
}
