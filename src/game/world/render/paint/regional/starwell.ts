/**
 * Props of starwell's own (track E1), named by `{ paint: 'regional', variant: '<name>' }` in
 * `content/art/environment/regional/starwell.ts`. Names start with the region id so they never
 * collide. Each draws one tile at (0, 0) with room to overhang (see `../props.ts`).
 *
 * The Starwell Desert builds in banded red sandstone and sun-baked plaster, with lapis and gold
 * for the sky it watches: sandstone stacks along the canyon rims, sun obelisks on the dunes,
 * star stones at the lava-field gate, the observatory's facade and brass telescopes in its hall.
 */
import type { PropFn } from '../props';
import { type Ctx, css, darken, glint, groundShadow, INK, inked, lighten, mix, volume } from '../util';

const GOLD = 0xe0b04a;

/** A four-pointed star centred on (x, y). */
function starPath(ctx: Ctx, x: number, y: number, r: number, inner = 0.32): void {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 4;
    const k = i % 2 ? r * inner : r;
    const px = x + Math.cos(ang) * k;
    const py = y + Math.sin(ang) * k;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

/**
 * A banded sandstone stack: where a canyon wall is one tile thick it stands as a row (or column)
 * of weathered stacks that overlap their neighbours, so the line still reads as one blocked rim.
 * Thick walls stay the shared canyon cliff (the `cluster` rule).
 */
const butte: PropFn = (ctx, a) => {
  const r = a.rng;
  const c = mix(a.color, a.style.stone, 0.45);
  groundShadow(ctx, 18, 30, 21, 6, 0.42);
  // Three ledges of banded sandstone, each set back a little from the one below.
  const slabs: [number, number, number, number, number][] = [
    [-4 + r.range(0, 2), 36 - r.range(0, 2), 17, 31, 0],
    [-1 + r.range(-1, 3), 33 + r.range(-3, 1), 6, 18, 1],
    [2 + r.range(0, 5), 30 - r.range(0, 5), -6 + r.range(-2, 2), 7, 2],
  ];
  for (const [x0, x1, y0, y1, k] of slabs) {
    const tone = k === 1 ? lighten(c, 0.1) : k === 2 ? darken(c, 0.04) : darken(c, 0.08);
    const path = (): void => {
      ctx.beginPath();
      ctx.moveTo(x0, y1);
      ctx.lineTo(x0 + 1, y0 + 3);
      ctx.lineTo(x0 + 3, y0 + r.range(0, 1));
      ctx.lineTo((x0 + x1) / 2 + r.range(-4, 4), y0 - r.range(0, 1.5));
      ctx.lineTo(x1 - 3, y0 + r.range(0, 1));
      ctx.lineTo(x1, y0 + 3);
      ctx.lineTo(x1 + 0.5, y1);
      ctx.closePath();
    };
    path();
    inked(ctx, css(tone), 2.2);
    ctx.save();
    path();
    ctx.clip();
    // The lit top plane, a pale band through the middle, the shaded underside.
    ctx.fillStyle = css(lighten(tone, 0.3));
    ctx.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, 4);
    ctx.fillStyle = css(mix(tone, 0xf0d8a8, 0.35), 0.8);
    ctx.fillRect(x0 - 2, y0 + (y1 - y0) * 0.45, x1 - x0 + 4, 2);
    ctx.fillStyle = css(darken(tone, 0.3), 0.7);
    ctx.fillRect(x0 - 2, y1 - 3, x1 - x0 + 4, 3);
    ctx.fillStyle = css(darken(tone, 0.25), 0.55);
    ctx.fillRect(x1 - 7, y0, 8, y1 - y0);
    // A pocket or two worn into the face.
    ctx.fillStyle = css(darken(tone, 0.4), 0.8);
    ctx.beginPath();
    ctx.ellipse(r.range(x0 + 6, x1 - 8), y0 + (y1 - y0) * 0.7, r.range(1.5, 3), 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    path();
    volume(ctx, x0, y0, x1 - x0, y1 - y0, 0.6, 0.18, 0.28);
  }
  glint(ctx, 10, -4, 4, 0.3);
  // Sand drifted against the foot.
  ctx.fillStyle = css(0xe6cf94, 0.9);
  ctx.beginPath();
  ctx.ellipse(r.range(4, 28), 30.5, r.range(6, 9), 2, 0, 0, Math.PI * 2);
  ctx.fill();
};

/** A sandstone obelisk with a gold cap and a lapis sun disc. */
const sunObelisk: PropFn = (ctx, a) => {
  const stone = mix(a.color, 0xe8c890, 0.35);
  const lapis = a.style.accent;
  groundShadow(ctx, 18, 30, 13, 4, 0.4);
  // Plinth.
  ctx.beginPath();
  ctx.rect(6, 23, 20, 8);
  inked(ctx, css(darken(stone, 0.12)), 2);
  ctx.fillStyle = css(lighten(stone, 0.2));
  ctx.fillRect(7, 23, 18, 2);
  // Shaft.
  const shaft = (): void => {
    ctx.beginPath();
    ctx.moveTo(9, 23);
    ctx.lineTo(12, -12);
    ctx.lineTo(20, -12);
    ctx.lineTo(23, 23);
    ctx.closePath();
  };
  shaft();
  inked(ctx, css(stone), 2);
  ctx.fillStyle = css(darken(stone, 0.18), 0.8);
  ctx.beginPath();
  ctx.moveTo(16, -12);
  ctx.lineTo(20, -12);
  ctx.lineTo(23, 23);
  ctx.lineTo(16, 23);
  ctx.closePath();
  ctx.fill();
  shaft();
  volume(ctx, 9, -12, 14, 35, 0.9);
  // Gold pyramidion.
  ctx.beginPath();
  ctx.moveTo(11, -11);
  ctx.lineTo(16, -20);
  ctx.lineTo(21, -11);
  ctx.closePath();
  inked(ctx, css(GOLD), 1.8);
  ctx.fillStyle = css(darken(GOLD, 0.25));
  ctx.beginPath();
  ctx.moveTo(16, -20);
  ctx.lineTo(21, -11);
  ctx.lineTo(16, -11);
  ctx.closePath();
  ctx.fill();
  glint(ctx, 14, -15, 3, 0.8);
  // Lapis sun disc with gold rays.
  ctx.strokeStyle = css(GOLD);
  ctx.lineWidth = 1;
  for (let k = 0; k < 8; k++) {
    const ang = (k / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(16 + Math.cos(ang) * 4, 2 + Math.sin(ang) * 4);
    ctx.lineTo(16 + Math.cos(ang) * 6.5, 2 + Math.sin(ang) * 6.5);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(16, 2, 3.6, 0, Math.PI * 2);
  inked(ctx, css(lapis), 1.4);
  ctx.fillStyle = css(lighten(lapis, 0.5));
  ctx.fillRect(15, 0, 1, 1);
  // Carved notches below the disc.
  ctx.fillStyle = css(darken(stone, 0.4), 0.8);
  for (const y of [10, 14, 18]) ctx.fillRect(14, y, 4, 1);
};

/** A basalt star stone: one of the monoliths that frame the lava-field gate. */
const starStone: PropFn = (ctx, a) => {
  const rock = mix(a.color, 0x2a2836, 0.4);
  const glow = lighten(a.style.accent, 0.35);
  groundShadow(ctx, 17, 30, 15, 4.5, 0.45);
  const body = (): void => {
    ctx.beginPath();
    ctx.moveTo(4, 31);
    ctx.lineTo(5, -2);
    ctx.quadraticCurveTo(6, -10, 16, -11);
    ctx.quadraticCurveTo(26, -10, 27, -2);
    ctx.lineTo(28, 31);
    ctx.closePath();
  };
  body();
  inked(ctx, css(rock), 2.2);
  ctx.fillStyle = css(darken(rock, 0.3), 0.7);
  ctx.fillRect(20, -6, 8, 37);
  ctx.fillStyle = css(lighten(rock, 0.2), 0.8);
  ctx.fillRect(7, -4, 2, 30);
  body();
  volume(ctx, 4, -11, 24, 42, 0.9);
  // The glyph glows from within.
  const aura = ctx.createRadialGradient(16, 6, 1, 16, 6, 13);
  aura.addColorStop(0, css(glow, 0.55));
  aura.addColorStop(1, css(glow, 0));
  ctx.fillStyle = aura;
  ctx.fillRect(2, -8, 28, 28);
  starPath(ctx, 16, 6, 7);
  ctx.fillStyle = css(INK, 0.6);
  ctx.fill();
  starPath(ctx, 16, 6, 5.5);
  ctx.fillStyle = css(lighten(glow, 0.4));
  ctx.fill();
  ctx.fillStyle = css(glow, 0.9);
  for (const [x, y] of [
    [10, 18],
    [22, 15],
    [13, 23],
  ] as const)
    ctx.fillRect(x, y, 2, 2);
  glint(ctx, 16, 6, 4, 0.8);
};

/**
 * The observatory's front: pale ashlar with a lapis frieze of stars and a narrow arched sight
 * window per bay. Bays tile seamlessly in a row, so a run of these reads as one building.
 */
const observatory: PropFn = (ctx, a) => {
  const wall = mix(a.color, 0xece2cc, 0.5);
  const lapis = a.style.accent;
  // Wall (seamless left to right: no side ink).
  ctx.fillStyle = css(wall);
  ctx.fillRect(0, 0, 32, 30);
  ctx.fillStyle = css(darken(wall, 0.12));
  for (let y = 12; y < 28; y += 6) ctx.fillRect(0, y, 32, 1);
  for (let y = 12, k = 0; y < 28; y += 6, k++) ctx.fillRect(k % 2 ? 8 : 24, y, 1, 6);
  // Lapis frieze with gold stars.
  ctx.fillStyle = css(INK, 0.9);
  ctx.fillRect(0, 0, 32, 10);
  ctx.fillStyle = css(lapis);
  ctx.fillRect(0, 1, 32, 8);
  ctx.fillStyle = css(lighten(lapis, 0.3));
  ctx.fillRect(0, 1, 32, 1);
  starPath(ctx, 16, 5, 3.5);
  ctx.fillStyle = css(GOLD);
  ctx.fill();
  ctx.fillStyle = css(lighten(GOLD, 0.3));
  ctx.fillRect(4, 4, 1, 1);
  ctx.fillRect(27, 6, 1, 1);
  ctx.fillStyle = css(darken(wall, 0.3));
  ctx.fillRect(0, 10, 32, 2);
  // Arched sight window.
  ctx.beginPath();
  ctx.moveTo(12, 27);
  ctx.lineTo(12, 18);
  ctx.arc(16, 18, 4, Math.PI, 0);
  ctx.lineTo(20, 27);
  ctx.closePath();
  inked(ctx, css(0x1a2040), 1.6);
  ctx.fillStyle = css(lighten(lapis, 0.2), 0.8);
  ctx.fillRect(15, 16, 1, 1);
  ctx.fillRect(17, 21, 1, 1);
  // Plinth and shading toward the ground.
  const grad = ctx.createLinearGradient(0, 10, 0, 30);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, css(INK, 0.2));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 10, 32, 20);
  ctx.fillStyle = css(darken(wall, 0.35));
  ctx.fillRect(0, 27, 32, 3);
  ctx.fillStyle = css(INK, 0.85);
  ctx.fillRect(0, 30, 32, 2);
};

/** A brass telescope on a tripod, aimed at the hall's painted sky. */
const telescope: PropFn = (ctx, a) => {
  const brass = mix(GOLD, a.color, 0.2);
  const tube = a.style.accent;
  groundShadow(ctx, 16, 29, 13, 4, 0.4);
  // Tripod legs.
  ctx.lineCap = 'round';
  for (const [x0, x1] of [
    [16, 6],
    [16, 26],
    [16, 17],
  ] as const) {
    ctx.strokeStyle = css(INK, 0.9);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x0, 10);
    ctx.lineTo(x1, 29);
    ctx.stroke();
    ctx.strokeStyle = css(darken(brass, 0.15));
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // The tube, tilted up to the north-east.
  ctx.save();
  ctx.translate(16, 8);
  ctx.rotate(-0.55);
  ctx.beginPath();
  ctx.rect(-12, -4, 26, 8);
  inked(ctx, css(tube), 2);
  ctx.beginPath();
  ctx.rect(-12, -4, 26, 8);
  volume(ctx, -12, -4, 26, 8, 1);
  ctx.fillStyle = css(brass);
  ctx.fillRect(-12, -4, 3, 8);
  ctx.fillRect(2, -4, 2, 8);
  ctx.beginPath();
  ctx.rect(13, -5.5, 4, 11);
  inked(ctx, css(brass), 1.6);
  ctx.restore();
  // Mount and lens glint.
  ctx.beginPath();
  ctx.arc(16, 9, 3, 0, Math.PI * 2);
  inked(ctx, css(brass), 1.6);
  glint(ctx, 29, -2, 4, 0.9);
  glint(ctx, 15, 8, 2, 0.6);
};

export const PROPS: Readonly<Record<string, PropFn>> = {
  'starwell-butte': butte,
  'starwell-sun-obelisk': sunObelisk,
  'starwell-star-stone': starStone,
  'starwell-observatory': observatory,
  'starwell-telescope': telescope,
};
