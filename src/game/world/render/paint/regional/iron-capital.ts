/**
 * Props of iron-capital's own (track E1), named by `{ paint: 'regional', variant: '<name>' }` in
 * `content/art/environment/regional/iron-capital.ts`. Names start with the region id so they never
 * collide. Each draws one tile at (0, 0) with room to overhang (see `../props.ts`).
 *
 * The Iron Capital is riveted iron over soot-dark brick: banded smokestacks with a glowing throat,
 * dockside gantry cranes in hazard paint, steam standpipes, rust-red ore heaps, slag boulders and
 * riveted girder columns in the battle halls.
 */
import type { PropFn } from '../props';
import { type Ctx, css, darken, glint, groundShadow, INK, inked, lighten, mix, volume } from '../util';

/** Weathered iron, the region's base metal. */
const IRON = 0x4a5058;
/** Rust, for streaks and ore. */
const RUST = 0x9a4a26;

/** A row of rivets: a dark dot with a lit pixel. */
function rivets(ctx: Ctx, xs: readonly number[], y: number, c: number): void {
  for (const x of xs) {
    ctx.fillStyle = css(darken(c, 0.5));
    ctx.fillRect(x, y, 2, 2);
    ctx.fillStyle = css(lighten(c, 0.45));
    ctx.fillRect(x, y, 1, 1);
  }
}

/** A soft puff of smoke or steam. */
function puff(ctx: Ctx, x: number, y: number, r: number, rgb: string, a: number): void {
  const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, `rgba(${rgb},${a.toFixed(3)})`);
  grad.addColorStop(0.6, `rgba(${rgb},${(a * 0.55).toFixed(3)})`);
  grad.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

/** A beam drawn as an inked stroke: a wide ink line under the coloured one. */
function beam(ctx: Ctx, pts: readonly (readonly [number, number])[], c: number, w: number): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  pts.forEach(([x, y], i) => {
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  });
  ctx.strokeStyle = css(INK, 0.9);
  ctx.lineWidth = w + 2;
  ctx.stroke();
  ctx.strokeStyle = css(c);
  ctx.lineWidth = w;
  ctx.stroke();
}

/** A banded brick smokestack on an iron collar, with an ember-lit throat and drifting soot. */
const stack: PropFn = (ctx, a) => {
  const brick = mix(a.color, 0x8a4232, 0.55);
  const iron = mix(IRON, a.style.trim, 0.3);
  groundShadow(ctx, 17, 29, 15, 4.5, 0.42);
  // The shaft tapers as it rises.
  const shaft = (): void => {
    ctx.beginPath();
    ctx.moveTo(5, 24);
    ctx.lineTo(9, -16);
    ctx.lineTo(23, -16);
    ctx.lineTo(27, 24);
    ctx.closePath();
  };
  shaft();
  inked(ctx, css(brick), 2.2);
  ctx.save();
  shaft();
  ctx.clip();
  ctx.fillStyle = css(darken(brick, 0.3), 0.8);
  for (let y = -15; y < 24; y += 3) ctx.fillRect(0, y, 32, 1);
  ctx.fillStyle = css(lighten(brick, 0.15), 0.6);
  for (let i = 0; i < 8; i++) ctx.fillRect(Math.round(a.rng.range(8, 22)), -14 + i * 5, 3, 2);
  // Soot darkening toward the top.
  const soot = ctx.createLinearGradient(0, -16, 0, 8);
  soot.addColorStop(0, css(INK, 0.6));
  soot.addColorStop(1, css(INK, 0));
  ctx.fillStyle = soot;
  ctx.fillRect(0, -16, 32, 24);
  ctx.restore();
  shaft();
  volume(ctx, 5, -16, 22, 40, 1.1);
  // Iron hoops with rivets.
  for (const y of [10, -8]) {
    const k = (y + 16) / 40;
    const hw = 7 + k * 4 + 0.5;
    ctx.beginPath();
    ctx.rect(16 - hw, y, hw * 2, 3);
    inked(ctx, css(iron), 1.4);
    rivets(ctx, [Math.round(16 - hw + 2), 15, Math.round(16 + hw - 4)], y + 1, iron);
  }
  // Iron collar at the foot.
  ctx.beginPath();
  ctx.rect(4, 22, 24, 8);
  inked(ctx, css(iron), 2);
  ctx.fillStyle = css(lighten(iron, 0.25));
  ctx.fillRect(5, 23, 22, 1);
  rivets(ctx, [7, 12, 18, 23], 26, iron);
  // A cleanout door in the accent.
  ctx.fillStyle = css(INK, 0.9);
  ctx.fillRect(13, 16, 6, 6);
  ctx.fillStyle = css(darken(a.style.accent, 0.35));
  ctx.fillRect(14, 17, 4, 5);
  // The cap and its glowing throat.
  ctx.beginPath();
  ctx.rect(7, -20, 18, 5);
  inked(ctx, css(darken(iron, 0.1)), 2);
  ctx.fillStyle = css(lighten(iron, 0.3));
  ctx.fillRect(8, -19, 16, 1);
  ctx.fillStyle = css(0x1a1416);
  ctx.beginPath();
  ctx.ellipse(16, -20, 6, 1.6, 0, 0, Math.PI * 2);
  ctx.fill();
  puff(ctx, 16, -21, 6, '255,140,50', 0.6);
  // Soot drifting east along the top of the sprite.
  puff(ctx, 23, -17, 7, '52,48,54', 0.8);
  puff(ctx, 32, -15, 7.5, '66,62,68', 0.65);
  puff(ctx, 41, -13, 7, '84,80,86', 0.45);
};

/** A dockside gantry crane: two lattice legs, a hazard-striped jib over the water, cab and hook. */
const crane: PropFn = (ctx, a) => {
  const paint = mix(a.color, a.style.accent, 0.35);
  const dark = darken(paint, 0.35);
  groundShadow(ctx, 16, 30, 19, 3.5, 0.42);
  // Rail bogies on the quay.
  for (const x of [-1, 23]) {
    ctx.beginPath();
    ctx.rect(x, 25, 10, 5);
    inked(ctx, css(IRON), 1.6);
    ctx.fillStyle = css(INK, 0.9);
    ctx.fillRect(x + 1, 29, 3, 2);
    ctx.fillRect(x + 6, 29, 3, 2);
  }
  // Legs with cross-bracing.
  beam(
    ctx,
    [
      [4, 26],
      [8, -16],
    ],
    paint,
    3.5,
  );
  beam(
    ctx,
    [
      [28, 26],
      [24, -16],
    ],
    paint,
    3.5,
  );
  ctx.strokeStyle = css(dark);
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  for (let y = 23; y > -8; y -= 10) {
    ctx.moveTo(6, y);
    ctx.lineTo(26, y - 8);
    ctx.moveTo(26, y);
    ctx.lineTo(6, y - 8);
  }
  ctx.stroke();
  // The jib reaches west over the water; a counterweight sits east.
  ctx.beginPath();
  ctx.rect(-15, -22, 56, 7);
  inked(ctx, css(paint), 2);
  ctx.save();
  ctx.beginPath();
  ctx.rect(-15, -22, 26, 7);
  ctx.clip();
  ctx.fillStyle = css(INK, 0.85);
  for (let x = -22; x < 14; x += 7) {
    ctx.beginPath();
    ctx.moveTo(x, -15);
    ctx.lineTo(x + 3.5, -15);
    ctx.lineTo(x + 7, -22);
    ctx.lineTo(x + 3.5, -22);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = css(lighten(paint, 0.4));
  ctx.fillRect(-14, -21, 54, 1);
  ctx.beginPath();
  ctx.rect(32, -23, 11, 12);
  inked(ctx, css(IRON), 1.8);
  ctx.beginPath();
  ctx.rect(32, -23, 11, 12);
  volume(ctx, 32, -23, 11, 12, 0.9);
  // Cab under the jib.
  ctx.beginPath();
  ctx.rect(9, -15, 14, 10);
  inked(ctx, css(lighten(paint, 0.1)), 1.8);
  ctx.fillStyle = css(0x2a3a5a);
  ctx.fillRect(11, -13, 10, 5);
  ctx.fillStyle = css(0xbfe0f0);
  ctx.fillRect(11, -13, 4, 1);
  // Cable and hook over the water.
  ctx.strokeStyle = css(INK, 0.9);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-9.5, -15);
  ctx.lineTo(-9.5, 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.rect(-12.5, 7, 6, 4);
  inked(ctx, css(paint), 1.2);
  ctx.strokeStyle = css(INK, 0.9);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(-9.5, 14.5, 3, -Math.PI / 2, Math.PI * 0.9);
  ctx.stroke();
  glint(ctx, -5, -20, 3, 0.4);
  // A warning lamp on the counterweight.
  ctx.fillStyle = css(0xff5a2a);
  ctx.fillRect(36, -24, 3, 2);
  glint(ctx, 37.5, -23, 3.5, 0.55);
};

/** A steam standpipe: a flanged, riveted iron stub over a glowing grate, with a plume. */
const steampipe: PropFn = (ctx, a) => {
  const iron = mix(IRON, a.color, 0.2);
  groundShadow(ctx, 16, 28, 14, 4, 0.4);
  // Grate plate at the foot, with a glow below.
  ctx.beginPath();
  ctx.ellipse(16, 25, 14, 5.5, 0, 0, Math.PI * 2);
  inked(ctx, css(darken(iron, 0.15)), 1.8);
  ctx.fillStyle = css(0x2a1a14);
  for (let x = 5; x < 28; x += 4) ctx.fillRect(x, 23, 2, 5);
  ctx.fillStyle = css(0xff8a3a, 0.7);
  for (let x = 5; x < 28; x += 8) ctx.fillRect(x, 25, 2, 2);
  // The pipe.
  ctx.beginPath();
  ctx.rect(9, 5, 14, 20);
  inked(ctx, css(iron), 2);
  ctx.beginPath();
  ctx.rect(9, 5, 14, 20);
  volume(ctx, 9, 5, 14, 20, 1.1);
  ctx.fillStyle = css(RUST, 0.55);
  ctx.fillRect(18, 11, 2, 11);
  // Flanges, the top one in the accent.
  for (const y of [3, 15]) {
    ctx.beginPath();
    ctx.rect(7, y, 18, 3);
    inked(ctx, css(y === 3 ? a.style.accent : lighten(iron, 0.1)), 1.4);
    rivets(ctx, [9, 15, 21], y + 1, iron);
  }
  // Steam.
  const swing = a.rng.range(-2, 2);
  puff(ctx, 16, -1, 7, '255,255,255', 0.85);
  puff(ctx, 17 + swing, -9, 8.5, '245,245,250', 0.65);
  puff(ctx, 15 + swing * 2, -18, 8, '240,240,248', 0.4);
};

/** A heap of iron ore: rust-red and dark lumps with a metallic glint. */
const ore: PropFn = (ctx, a) => {
  const r = a.rng;
  const base = mix(a.color, RUST, 0.35);
  groundShadow(ctx, 16, 28, 16, 5, 0.38);
  const mound = (): void => {
    ctx.beginPath();
    ctx.moveTo(1, 28);
    ctx.quadraticCurveTo(4, 12, 12, 7 + r.range(-1, 1));
    ctx.quadraticCurveTo(17, 3, 22, 7);
    ctx.quadraticCurveTo(29, 12, 31, 28);
    ctx.quadraticCurveTo(16, 31, 1, 28);
    ctx.closePath();
  };
  mound();
  inked(ctx, css(base), 2.2);
  ctx.save();
  mound();
  ctx.clip();
  // Lumps.
  for (let i = 0; i < 11; i++) {
    const x = r.range(3, 29);
    const y = r.range(7, 27);
    const s = r.range(2.2, 4);
    const c = i % 3 === 0 ? darken(base, 0.35) : i % 3 === 1 ? lighten(base, 0.12) : mix(base, 0x5a4a4a, 0.5);
    ctx.beginPath();
    ctx.moveTo(x - s, y + s * 0.6);
    ctx.lineTo(x - s * 0.5, y - s * 0.7);
    ctx.lineTo(x + s * 0.7, y - s * 0.5);
    ctx.lineTo(x + s, y + s * 0.5);
    ctx.closePath();
    ctx.fillStyle = css(c);
    ctx.fill();
    ctx.strokeStyle = css(darken(base, 0.5), 0.7);
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }
  ctx.restore();
  mound();
  volume(ctx, 1, 4, 30, 27, 1.1);
  for (let i = 0; i < 3; i++) {
    const x = Math.round(r.range(7, 25));
    const y = Math.round(r.range(10, 22));
    ctx.fillStyle = css(0xd8dce4);
    ctx.fillRect(x, y, 1, 1);
    glint(ctx, x + 0.5, y + 0.5, 2.5, 0.45);
  }
};

/**
 * Part of a large ore stockpile (a heap tile inside a 2 × 2 block): big inked lumps that spill
 * over the tile's edges, so a yard of heaps reads as one mound rather than a grid of cones.
 */
const oreBed: PropFn = (ctx, a) => {
  const r = a.rng;
  const base = mix(a.color, RUST, 0.35);
  ctx.fillStyle = css(darken(base, 0.45));
  ctx.fillRect(0, 0, 32, 32);
  const lumps: [number, number, number][] = [];
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 3; col++)
      lumps.push([col * 12 + 4 + r.range(-3, 3), row * 11 + 3 + r.range(-2, 2), r.range(7, 9.5)]);
  for (const [x, y, s] of lumps) {
    const tone = r.next();
    const c = tone < 0.3 ? darken(base, 0.2) : tone < 0.75 ? base : mix(base, 0x5a4e52, 0.55);
    ctx.beginPath();
    ctx.moveTo(x - s, y + s * 0.5);
    ctx.quadraticCurveTo(x - s, y - s * 0.6, x - s * 0.2, y - s * 0.75);
    ctx.quadraticCurveTo(x + s * 0.8, y - s * 0.8, x + s, y + s * 0.4);
    ctx.quadraticCurveTo(x, y + s * 0.9, x - s, y + s * 0.5);
    ctx.closePath();
    inked(ctx, css(c), 1.6);
    ctx.fillStyle = css(lighten(c, 0.2));
    ctx.beginPath();
    ctx.ellipse(x - s * 0.3, y - s * 0.35, s * 0.4, s * 0.2, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = css(darken(c, 0.3), 0.8);
    ctx.fillRect(Math.round(x + s * 0.3), Math.round(y), 2, 2);
  }
  for (let i = 0; i < 2; i++) {
    const x = Math.round(r.range(4, 28));
    const y = Math.round(r.range(4, 26));
    ctx.fillStyle = css(0xd8dce4);
    ctx.fillRect(x, y, 1, 1);
    glint(ctx, x + 0.5, y + 0.5, 2.5, 0.5);
  }
};

/** A slag boulder: dark, glassy and rust-streaked. */
const slag: PropFn = (ctx, a) => {
  const r = a.rng;
  const c = mix(a.color, a.style.stone, 0.4);
  groundShadow(ctx, 17, 28, 16, 5, 0.4);
  const body = (): void => {
    ctx.beginPath();
    ctx.moveTo(1, 28);
    ctx.lineTo(2, 16);
    ctx.lineTo(8, 7 + r.range(-2, 1));
    ctx.lineTo(17, 4 + r.range(-2, 1));
    ctx.lineTo(25, 7);
    ctx.lineTo(30, 15);
    ctx.lineTo(31, 27);
    ctx.quadraticCurveTo(16, 32, 1, 28);
    ctx.closePath();
  };
  body();
  inked(ctx, css(c), 2.2);
  // Lit top plane, shaded flank.
  ctx.fillStyle = css(lighten(c, 0.18));
  ctx.beginPath();
  ctx.moveTo(4, 16);
  ctx.lineTo(9, 8);
  ctx.lineTo(17, 6);
  ctx.lineTo(24, 9);
  ctx.lineTo(15, 15);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = css(darken(c, 0.25));
  ctx.beginPath();
  ctx.moveTo(24, 9);
  ctx.lineTo(30, 15);
  ctx.lineTo(31, 27);
  ctx.lineTo(21, 29);
  ctx.lineTo(19, 16);
  ctx.closePath();
  ctx.fill();
  // Rust runs down the face; gas pits; a glassy sheen.
  ctx.save();
  body();
  ctx.clip();
  ctx.strokeStyle = css(RUST, 0.75);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  const rx = r.range(7, 13);
  ctx.moveTo(rx, 15);
  ctx.quadraticCurveTo(rx - 1, 21, rx + 1, 28);
  ctx.moveTo(rx + 8, 17);
  ctx.lineTo(rx + 7, 25);
  ctx.stroke();
  ctx.fillStyle = css(darken(c, 0.5));
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(r.range(5, 27), r.range(17, 26), r.range(0.8, 1.4), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = css(darken(c, 0.45), 0.8);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(15, 15);
  ctx.lineTo(19, 16);
  ctx.lineTo(21, 29);
  ctx.stroke();
  glint(ctx, 11, 9, 4, 0.45);
  glint(ctx, 20, 8, 2, 0.4);
};

/** A riveted iron girder column for the battle halls, tinted by the hall's theme. */
const girder: PropFn = (ctx, a) => {
  const c = mix(a.color, IRON, 0.4);
  groundShadow(ctx, 16, 29, 13, 4, 0.38);
  // Base plate.
  ctx.beginPath();
  ctx.rect(5, 24, 22, 6);
  inked(ctx, css(darken(c, 0.15)), 2);
  rivets(ctx, [7, 15, 23], 26, c);
  // Flanges and web of the I-beam.
  ctx.beginPath();
  ctx.rect(9, -12, 14, 37);
  inked(ctx, css(c), 2);
  ctx.fillStyle = css(darken(c, 0.28));
  ctx.fillRect(14, -11, 4, 35);
  ctx.fillStyle = css(lighten(c, 0.3));
  ctx.fillRect(10, -11, 1, 35);
  ctx.fillStyle = css(darken(c, 0.4));
  ctx.fillRect(21, -11, 1, 35);
  ctx.beginPath();
  ctx.rect(9, -12, 14, 37);
  volume(ctx, 9, -12, 14, 37, 1);
  for (let y = -6; y < 22; y += 7) rivets(ctx, [11, 20], y, c);
  // A band in the region's accent, and the capital plate.
  ctx.fillStyle = css(INK, 0.85);
  ctx.fillRect(9, 8, 14, 4);
  ctx.fillStyle = css(a.style.accent);
  ctx.fillRect(10, 9, 12, 2);
  ctx.beginPath();
  ctx.rect(5, -16, 22, 5);
  inked(ctx, css(lighten(c, 0.08)), 2);
  ctx.fillStyle = css(lighten(c, 0.35));
  ctx.fillRect(6, -15, 20, 1);
  rivets(ctx, [7, 15, 23], -14, c);
  glint(ctx, 11, -6, 3, 0.35);
};

export const PROPS: Readonly<Record<string, PropFn>> = {
  'iron-capital-stack': stack,
  'iron-capital-crane': crane,
  'iron-capital-steampipe': steampipe,
  'iron-capital-ore': ore,
  'iron-capital-ore-bed': oreBed,
  'iron-capital-slag': slag,
  'iron-capital-girder': girder,
};
