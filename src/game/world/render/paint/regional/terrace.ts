/**
 * Props of terrace's own (track E1), named by `{ paint: 'regional', variant: '<name>' }` in
 * `content/art/environment/regional/terrace.ts`. Names start with the region id so they never
 * collide. Each draws one tile at (0, 0) with room to overhang (see `../props.ts`).
 *
 * The Terrace Highlands: dry-stone terrace walls that read as a drop, flag masts on stone cairns,
 * lichened boulders and stacked cairns, climbable rock bands, and lacquered monastery columns.
 */
import type { PropFn } from '../props';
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

/** The five flag colours, in order along every string. */
const FLAG_COLORS = [0x3a6ad0, 0xf2efe6, 0xd04a3a, 0x4aa05a, 0xf0c040] as const;
const MAST = 0x8a6040;
const LACQUER = 0xa8322a;

/** A flat, rounded stone (cairn course or wall stone) with the ink finish. */
function stone(ctx: Ctx, x: number, y: number, w: number, h: number, c: number): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(h / 2, 3));
  inked(ctx, css(c), 1.8);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(h / 2, 3));
  volume(ctx, x, y, w, h, 0.9);
  ctx.fillStyle = css(lighten(c, 0.28), 0.9);
  ctx.fillRect(x + 2, y + 1, Math.max(1, w - 5), 1);
}

/**
 * A well-spread 0–1 choice from the prop's generator. The first draw of generators seeded
 * from neighbouring sprite keys is correlated, so mix three draws.
 */
function pick(r: Rng): number {
  return (r.next() * 9301 + r.next() * 49297 + r.next() * 233) % 1;
}

/** A few lichen spots on rock: the high-country orange and pale green. */
function lichen(ctx: Ctx, rng: Rng, x0: number, y0: number, w: number, h: number, n: number): void {
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = css(i % 2 ? 0xd89a3a : 0xb8c890, 0.85);
    ctx.beginPath();
    ctx.ellipse(
      rng.range(x0, x0 + w),
      rng.range(y0, y0 + h),
      rng.range(0.8, 1.8),
      rng.range(0.6, 1.2),
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
}

/**
 * A one-way terrace ledge: the grass ends in a lip, a dry-stone retaining wall drops away
 * below it and casts a shadow onto the lower step. Walkable; you hop off southward.
 */
const ledge: PropFn = (ctx, a) => {
  const r = a.rng;
  const rock = lighten(mix(a.style.stone, a.color, 0.35), 0.08);
  const top = 8;
  // Shadow cast onto the lower terrace.
  const shade = ctx.createLinearGradient(0, 32, 0, 40);
  shade.addColorStop(0, css(INK, 0.5));
  shade.addColorStop(1, css(INK, 0));
  ctx.fillStyle = shade;
  ctx.fillRect(0, 32, 32, 8);
  // The wall face: dark joints, then courses of stones.
  ctx.fillStyle = css(darken(rock, 0.45));
  ctx.fillRect(0, top, 32, 32 - top);
  // Each course: a stone straddling the tile edge at a fixed place (so neighbouring tiles
  // continue the bond), and stones of varied width between.
  const rows = [
    [top + 2, 4, 5],
    [top + 8, 9, 2],
    [top + 14, 3, 7],
    [top + 20, 7, 4],
  ] as const;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, top, 32, 32 - top);
  ctx.clip();
  for (const [y, left, right] of rows) {
    const depth = (y - top) / (32 - top);
    const base = darken(rock, depth * 0.35);
    const block = (x0: number, x1: number, tone: number) => {
      ctx.fillStyle = css(tone);
      ctx.beginPath();
      ctx.roundRect(x0, y, x1 - x0, 5, 1.5);
      ctx.fill();
      ctx.fillStyle = css(lighten(tone, 0.25), 0.9);
      ctx.fillRect(x0 + 1, y, Math.max(0, x1 - x0 - 2), 1);
    };
    block(-4, left - 0.5, base);
    block(32 - right + 0.5, 36, base);
    let x = left;
    const end = 32 - right;
    while (x < end - 1) {
      let w = r.range(6, 11);
      if (end - (x + w) < 5) w = end - x;
      block(x + 0.5, x + w - 0.5, mix(base, r.next() < 0.5 ? 0xffffff : INK, r.range(0.02, 0.12)));
      x += w;
    }
  }
  ctx.restore();
  // Overall depth: darker toward the foot of the wall.
  const grad = ctx.createLinearGradient(0, top, 0, 32);
  grad.addColorStop(0, 'rgba(255,255,255,0.05)');
  grad.addColorStop(1, css(INK, 0.35));
  ctx.fillStyle = grad;
  ctx.fillRect(0, top, 32, 32 - top);
  ctx.fillStyle = css(INK, 0.9);
  ctx.fillRect(0, 31, 32, 1);
  // The lip: turf hanging over the drop in soft scallops (the same on every tile, so a ledge
  // runs on unbroken), with the ink line under it.
  const turf = 0x8cb452;
  const lip = (x: number) => top + 2 + Math.abs(Math.sin((x / 32) * Math.PI * 4)) * 2.5;
  ctx.beginPath();
  ctx.moveTo(0, top - 3);
  ctx.lineTo(32, top - 3);
  for (let x = 32; x >= 0; x -= 1) ctx.lineTo(x, lip(x));
  ctx.closePath();
  ctx.fillStyle = css(turf);
  ctx.fill();
  ctx.beginPath();
  for (let x = 0; x <= 32; x += 1) {
    if (x === 0) ctx.moveTo(x, lip(x));
    else ctx.lineTo(x, lip(x));
  }
  ctx.strokeStyle = css(INK, 0.9);
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = css(darken(turf, 0.25));
  for (let x = 2; x < 32; x += 4) ctx.fillRect(x, top + 1, 1, 2);
  // Grass trailing down over the stones here and there.
  for (let i = 0; i < 3; i++) {
    const x = Math.round(r.range(2, 29));
    const h = Math.round(r.range(3, 7));
    ctx.fillStyle = css(INK, 0.7);
    ctx.fillRect(x - 1, lip(x), 3, h + 1);
    ctx.fillStyle = css(darken(turf, 0.1));
    ctx.fillRect(x, lip(x) - 1, 1, h);
  }
};

/** A flag mast on a stone cairn, strings of flags running down to pegs on either side. */
const flags: PropFn = (ctx, a) => {
  const r = a.rng;
  const rock = mix(a.style.stone, 0x9a9488, 0.4);
  const topY = -20;
  groundShadow(ctx, 16, 29, 14, 4, 0.32);
  // The strings, behind the mast.
  const string = (x1: number, y1: number, sag: number, flip: number) => {
    const cx = (16 + x1) / 2;
    const cy = (topY + 2 + y1) / 2 + sag;
    ctx.strokeStyle = css(0x3a3030, 0.9);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(16, topY + 2);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
    const n = 7;
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1);
      const x = (1 - t) * (1 - t) * 16 + 2 * (1 - t) * t * cx + t * t * x1;
      const y = (1 - t) * (1 - t) * (topY + 2) + 2 * (1 - t) * t * cy + t * t * y1;
      const col = FLAG_COLORS[(i + flip) % FLAG_COLORS.length] ?? 0xffffff;
      const sway = r.range(-0.6, 0.6);
      ctx.fillStyle = css(INK, 0.8);
      ctx.fillRect(Math.round(x - 2.5), Math.round(y), 5, 6);
      ctx.fillStyle = css(col);
      ctx.fillRect(Math.round(x - 2 + sway), Math.round(y), 4, 5);
      ctx.fillStyle = css(INK, 0.22);
      ctx.fillRect(Math.round(x + 1 + sway), Math.round(y), 1, 5);
    }
  };
  string(-15, 24, 7, 0);
  string(46, 24, 7, 2);
  // Pegs where the strings meet the ground.
  for (const x of [-15, 46]) {
    ctx.fillStyle = css(INK, 0.85);
    ctx.fillRect(x - 1, 21, 3, 6);
    ctx.fillStyle = css(MAST);
    ctx.fillRect(x, 22, 1, 4);
  }
  // The mast.
  ctx.beginPath();
  ctx.rect(14.5, topY, 3, 44);
  inked(ctx, css(MAST), 2);
  ctx.fillStyle = css(lighten(MAST, 0.3));
  ctx.fillRect(14.5, topY, 1, 44);
  // A gilded finial in the region's accent.
  ctx.beginPath();
  ctx.arc(16, topY - 2, 2.6, 0, Math.PI * 2);
  inked(ctx, css(a.style.accent), 1.6);
  glint(ctx, 15, topY - 3, 1.6, 0.8);
  // A tall streamer down the mast.
  ctx.fillStyle = css(INK, 0.8);
  ctx.fillRect(17, topY + 3, 6, 13);
  ctx.fillStyle = css(FLAG_COLORS[r.int(5)] ?? 0xffffff);
  ctx.fillRect(17.5, topY + 3.5, 5, 12);
  // The cairn at its foot.
  stone(ctx, 4, 22, 24, 8, rock);
  stone(ctx, 7, 16, 18, 7, lighten(rock, 0.06));
  stone(ctx, 10, 11, 12, 6, lighten(rock, 0.12));
  lichen(ctx, r, 6, 18, 20, 10, 4);
};

/** A lichened highland boulder, or now and then a stacked cairn. */
const rock: PropFn = (ctx, a) => {
  const r = a.rng;
  const c = mix(a.color, a.style.stone, 0.45);
  if (pick(r) < 0.22) {
    groundShadow(ctx, 16, 29, 14, 4.5, 0.36);
    const courses: [number, number, number][] = [
      [2, 22, 28],
      [5, 15, 22],
      [8, 9, 16],
      [11, 3, 10],
    ];
    for (const [x, y, w] of courses) {
      const jx = Math.round(r.range(-1.5, 1.5));
      stone(ctx, x + jx, y, w, 8, mix(c, r.next() < 0.5 ? 0xffffff : INK, r.range(0, 0.12)));
    }
    lichen(ctx, r, 4, 14, 24, 14, 5);
    return;
  }
  groundShadow(ctx, 17, 28, 16, 5, 0.38);
  const h1 = r.range(-3, 2);
  const h2 = r.range(-3, 2);
  const outline = () => {
    ctx.beginPath();
    ctx.moveTo(1, 27);
    ctx.quadraticCurveTo(0, 15, 6, 9 + h1);
    ctx.quadraticCurveTo(13, 2 + h1, 20, 3 + h2);
    ctx.quadraticCurveTo(29, 6 + h2, 31, 16);
    ctx.quadraticCurveTo(33, 25, 30, 28);
    ctx.quadraticCurveTo(16, 32, 1, 27);
    ctx.closePath();
  };
  outline();
  inked(ctx, css(c), 2.2);
  ctx.save();
  outline();
  ctx.clip();
  // Lit top plane, shaded flank, a split.
  ctx.fillStyle = css(lighten(c, 0.18));
  ctx.beginPath();
  ctx.ellipse(13, 9 + h1 / 2, 11, 6, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = css(darken(c, 0.25));
  ctx.beginPath();
  ctx.moveTo(22, 14);
  ctx.quadraticCurveTo(28, 12, 33, 14);
  ctx.lineTo(33, 32);
  ctx.lineTo(19, 32);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  outline();
  volume(ctx, 0, 2, 32, 28, 0.9);
  ctx.strokeStyle = css(darken(c, 0.45), 0.8);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(14, 15);
  ctx.quadraticCurveTo(18, 20, 17, 28);
  ctx.stroke();
  lichen(ctx, r, 5, 6, 18, 10, 6);
  glint(ctx, 10, 8, 4, 0.4);
};

/**
 * A climbable rock band: steep broken rock, each slab lit on its top and falling into shadow
 * below, with hand-holds and iron pegs left by climbers.
 */
const crag: PropFn = (ctx, a) => {
  const r = a.rng;
  const c = mix(a.style.stone, a.color, 0.4);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 32, 32);
  ctx.clip();
  ctx.fillStyle = css(darken(c, 0.62));
  ctx.fillRect(0, 0, 32, 32);
  // Slabs in three staggered tiers; each tier's row repeats across tiles at the same height.
  for (const [y0, h, off] of [
    [-3, 13, -6],
    [8, 13, 3],
    [19, 15, -2],
  ] as const) {
    for (let x0 = off; x0 < 34; ) {
      const w = r.range(9, 15);
      const top = y0 + r.range(-1, 1.5);
      const bot = y0 + h + r.range(-1.5, 0.5);
      const tilt = r.range(-2.5, 2.5);
      const path = () => {
        ctx.beginPath();
        ctx.moveTo(x0 + 1, top + 2 + tilt);
        ctx.lineTo(x0 + w * 0.45, top - tilt * 0.3);
        ctx.lineTo(x0 + w - 1, top + 2 - tilt);
        ctx.lineTo(x0 + w, bot - 2);
        ctx.lineTo(x0 + w * 0.55, bot);
        ctx.lineTo(x0, bot - 1);
        ctx.closePath();
      };
      const tone = mix(c, r.next() < 0.5 ? 0xffffff : INK, r.range(0, 0.14));
      path();
      inked(ctx, css(tone), 1.6);
      // The lit top of the slab, then the face dropping into shadow beneath it.
      ctx.save();
      path();
      ctx.clip();
      ctx.fillStyle = css(lighten(tone, 0.28));
      ctx.fillRect(x0, top - 4, w, 6 + Math.abs(tilt) * 0.5);
      const face = ctx.createLinearGradient(0, top + 3, 0, bot);
      face.addColorStop(0, 'rgba(255,255,255,0)');
      face.addColorStop(1, css(INK, 0.45));
      ctx.fillStyle = face;
      ctx.fillRect(x0, top + 3, w, bot - top);
      ctx.fillStyle = css(darken(tone, 0.25), 0.8);
      ctx.fillRect(x0 + w * 0.6, top + 3, w * 0.4, bot - top);
      ctx.restore();
      x0 += w + r.range(0.5, 2);
    }
  }
  lichen(ctx, r, 2, 2, 28, 28, 5);
  ctx.restore();
  // Shadow at the foot of the band (covered where the band runs on).
  const shade = ctx.createLinearGradient(0, 32, 0, 38);
  shade.addColorStop(0, css(INK, 0.4));
  shade.addColorStop(1, css(INK, 0));
  ctx.fillStyle = shade;
  ctx.fillRect(0, 32, 32, 6);
  // Iron pegs with rings, driven into the seams.
  for (let i = 0; i < 2; i++) {
    const x = Math.round(r.range(4, 26));
    const y = [9, 20][i] ?? 9;
    ctx.fillStyle = css(INK, 0.9);
    ctx.fillRect(x - 1, y - 1, 4, 3);
    ctx.fillStyle = css(0xc0c4cc);
    ctx.fillRect(x, y, 2, 1);
    ctx.strokeStyle = css(0xc0c4cc);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x + 1, y + 3, 1.6, 0, Math.PI * 2);
    ctx.stroke();
  }
};

/** A monastery column: lacquered red shaft, gilded bands and a carved bracket capital. */
const pillar: PropFn = (ctx, a) => {
  const gold = a.style.accent;
  const red = mix(LACQUER, a.color, 0.15);
  groundShadow(ctx, 17, 29, 12, 4, 0.38);
  // Stone plinth.
  ctx.beginPath();
  ctx.rect(7, 24, 18, 6);
  inked(ctx, css(mix(a.style.stone, 0xd8d0c0, 0.4)), 2);
  // Shaft.
  ctx.beginPath();
  ctx.rect(10, -8, 12, 33);
  inked(ctx, css(red), 2);
  ctx.beginPath();
  ctx.rect(10, -8, 12, 33);
  const grad = ctx.createLinearGradient(10, 0, 22, 0);
  grad.addColorStop(0, 'rgba(255,255,255,0.32)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0)');
  grad.addColorStop(1, css(INK, 0.4));
  ctx.fillStyle = grad;
  ctx.fill();
  for (const y of [-4, 19]) {
    ctx.fillStyle = css(INK, 0.8);
    ctx.fillRect(10, y - 1, 12, 4);
    ctx.fillStyle = css(gold);
    ctx.fillRect(10, y, 12, 2);
  }
  // Bracket capital: a wide carved block, painted.
  ctx.beginPath();
  ctx.moveTo(3, -13);
  ctx.lineTo(29, -13);
  ctx.lineTo(25, -8);
  ctx.lineTo(7, -8);
  ctx.closePath();
  inked(ctx, css(gold), 2);
  ctx.beginPath();
  ctx.rect(1, -18, 30, 5);
  inked(ctx, css(red), 2);
  ctx.fillStyle = css(0x3a7a6a);
  ctx.fillRect(4, -17, 24, 1);
  ctx.fillStyle = css(lighten(gold, 0.3));
  for (let x = 4; x < 28; x += 5) ctx.fillRect(x, -16, 2, 2);
  glint(ctx, 13, -2, 3, 0.45);
};

export const PROPS: Readonly<Record<string, PropFn>> = {
  'terrace-ledge': ledge,
  'terrace-flags': flags,
  'terrace-rock': rock,
  'terrace-crag': crag,
  'terrace-pillar': pillar,
};
