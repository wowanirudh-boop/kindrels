/**
 * Props of sky-shelf's own (track E1), named by `{ paint: 'regional', variant: '<name>' }` in
 * `content/art/environment/regional/sky-shelf.ts`. Names start with the region id so they never
 * collide. Each draws one tile at (0, 0) with room to overhang (see `../props.ts`).
 *
 * The region's motif is Astra stone that floats: rocks hover as small inverted islands over
 * their shadow, pylons carry a hovering capstone, and the laboratories' machines are pale
 * panels with gold seams, glass and a violet glow.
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

/** A soft round glow (additive feel without a blend mode). */
function halo(ctx: Ctx, x: number, y: number, r: number, c: number, a = 0.45): void {
  const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, css(lighten(c, 0.45), a));
  grad.addColorStop(1, css(c, 0));
  ctx.fillStyle = grad;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

/** A small faceted crystal point standing on (x, y). */
function shard(ctx: Ctx, x: number, y: number, w: number, h: number, c: number): void {
  ctx.beginPath();
  ctx.moveTo(x - w, y);
  ctx.lineTo(x - w, y - h * 0.6);
  ctx.lineTo(x, y - h);
  ctx.lineTo(x + w, y - h * 0.6);
  ctx.lineTo(x + w, y);
  ctx.closePath();
  inked(ctx, css(c), 1.5);
  ctx.fillStyle = css(lighten(c, 0.5), 0.85);
  ctx.beginPath();
  ctx.moveTo(x - w, y - h * 0.6);
  ctx.lineTo(x, y - h);
  ctx.lineTo(x, y);
  ctx.lineTo(x - w, y);
  ctx.closePath();
  ctx.fill();
}

/**
 * A chunk of Astra stone hovering over its shadow: a flat lit top and a tapering underside,
 * like the islands themselves, with a gold vein and sometimes a crystal on top.
 */
const astraRock: PropFn = (ctx, a) => {
  const r = a.rng;
  r.next();
  const stone = mix(a.color, lighten(a.style.stone, 0.25), 0.6);
  const lift = r.range(3, 5);
  const wide = r.range(-1.5, 1.5);
  // The shadow stays on the ground, smaller and paler than a resting rock's: there is a gap.
  groundShadow(ctx, 16, 29, 12, 3.6, 0.42);
  // A pebble or two drifting under the tip: the stone is held up by nothing.
  for (let i = r.int(2) + 1; i > 0; i--) {
    ctx.beginPath();
    ctx.arc(16 + r.range(-8, 8), 25 + r.range(0, 1.5), r.range(1.2, 1.8), 0, Math.PI * 2);
    inked(ctx, css(lighten(stone, 0.1)), 1.4);
  }
  ctx.save();
  ctx.translate(0, -lift);
  const tip = 16 + r.range(-4, 4);
  const top = 7 + r.range(-2, 1);
  // Silhouette: a rounded top plane and a jagged inverted cone below it.
  const outline = (): void => {
    ctx.beginPath();
    ctx.moveTo(1 - wide, top + 6);
    ctx.quadraticCurveTo(3, top - 2, 12, top - 3);
    ctx.lineTo(22, top - 4 + r.range(-1, 1));
    ctx.quadraticCurveTo(30, top - 2, 31 + wide, top + 5);
    ctx.lineTo(28 + wide, top + 11);
    ctx.lineTo(24, top + 13);
    ctx.lineTo(tip + 4, 23);
    ctx.lineTo(tip, 26);
    ctx.lineTo(tip - 4, 22);
    ctx.lineTo(8, top + 13);
    ctx.lineTo(3 - wide, top + 11);
    ctx.closePath();
  };
  outline();
  inked(ctx, css(darken(stone, 0.12)), 2.2);
  // The lit top plane.
  ctx.beginPath();
  ctx.moveTo(2 - wide, top + 6);
  ctx.quadraticCurveTo(3, top - 1, 12, top - 2);
  ctx.lineTo(22, top - 3);
  ctx.quadraticCurveTo(29, top - 1, 30 + wide, top + 5);
  ctx.quadraticCurveTo(16, top + 9, 2 - wide, top + 6);
  ctx.closePath();
  ctx.fillStyle = css(lighten(stone, 0.28));
  ctx.fill();
  ctx.strokeStyle = css(darken(stone, 0.35), 0.8);
  ctx.lineWidth = 1;
  ctx.stroke();
  // Underside facets: a darker right half and strata lines.
  ctx.save();
  outline();
  ctx.clip();
  ctx.fillStyle = css(darken(stone, 0.3), 0.75);
  ctx.beginPath();
  ctx.moveTo(tip, top + 7);
  ctx.lineTo(34, top + 4);
  ctx.lineTo(34, 30);
  ctx.lineTo(tip, 30);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = css(darken(stone, 0.45), 0.6);
  ctx.lineWidth = 1;
  for (const dy of [11, 15]) {
    ctx.beginPath();
    ctx.moveTo(0, top + dy);
    ctx.lineTo(32, top + dy - 1);
    ctx.stroke();
  }
  // The gold vein of Astra stone.
  ctx.strokeStyle = css(a.style.trim, 0.95);
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(6, top + 9);
  ctx.lineTo(11, top + 12);
  ctx.lineTo(tip - 1, top + 14);
  ctx.lineTo(tip + 1, 22);
  ctx.stroke();
  ctx.restore();
  outline();
  volume(ctx, 0, top - 4, 32, 30, 0.7);
  glint(ctx, 9, top, 4, 0.45);
  if (r.chance(0.4)) {
    const cx = 10 + r.range(0, 12);
    halo(ctx, cx, top - 4, 9, a.style.accent, 0.35);
    shard(ctx, cx, top + 2, 3, 10, mix(a.style.accent, 0xd8ccff, 0.35));
    shard(ctx, cx + 5, top + 3, 2, 6, mix(a.style.accent, 0xd8ccff, 0.45));
  }
  ctx.restore();
};

/** Gold-seamed pale panel box (the shared body of lab machines). */
function panelBox(ctx: Ctx, x: number, y: number, w: number, h: number, wall: number, trim: number): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 2);
  inked(ctx, css(wall), 2);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 2);
  volume(ctx, x, y, w, h, 0.75);
  ctx.fillStyle = css(trim, 0.9);
  ctx.fillRect(x + 1, y + h - 5, w - 2, 1);
  ctx.fillStyle = css(darken(wall, 0.3));
  ctx.fillRect(x + 1, y + h - 4, w - 2, 3);
}

/** A specimen tank: a glass cylinder of glowing fluid on a gold-trimmed plinth. */
function tank(ctx: Ctx, rng: Rng, wall: number, trim: number, fluid: number): void {
  halo(ctx, 16, 8, 18, fluid, 0.3);
  panelBox(ctx, 3, 20, 26, 10, wall, trim);
  // Glass.
  ctx.beginPath();
  ctx.roundRect(6, -6, 20, 27, 5);
  inked(ctx, css(mix(fluid, 0xffffff, 0.35), 0.95), 2);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(6, -6, 20, 27, 5);
  ctx.clip();
  const lev = rng.range(-2, 3);
  const grad = ctx.createLinearGradient(0, lev, 0, 21);
  grad.addColorStop(0, css(lighten(fluid, 0.2)));
  grad.addColorStop(1, css(darken(fluid, 0.25)));
  ctx.fillStyle = grad;
  ctx.fillRect(6, lev, 20, 22 - lev);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(rng.range(10, 22), rng.range(lev + 3, 18), rng.range(0.8, 1.6), 0, Math.PI * 2);
    ctx.fill();
  }
  // A curled shape asleep in the fluid (only a silhouette: no species).
  ctx.fillStyle = css(darken(fluid, 0.5), 0.45);
  ctx.beginPath();
  ctx.ellipse(16, 12, 4.5, 3.5, rng.range(-0.5, 0.5), 0, Math.PI * 2);
  ctx.fill();
  // Glass shine.
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillRect(8, -3, 2, 20);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(11, -3, 1, 20);
  ctx.restore();
  // Cap.
  ctx.beginPath();
  ctx.roundRect(4, -9, 24, 5, 2);
  inked(ctx, css(wall), 1.8);
  ctx.fillStyle = css(trim);
  ctx.fillRect(5, -6, 22, 1);
}

/** A console: cabinet with a sloped glowing screen, dials and indicator lights. */
function console_(ctx: Ctx, rng: Rng, wall: number, trim: number, glow: number): void {
  groundShadow(ctx, 16, 29, 16, 4, 0.35);
  panelBox(ctx, 1, 8, 30, 22, wall, trim);
  // Sloped screen housing.
  ctx.beginPath();
  ctx.moveTo(3, 9);
  ctx.lineTo(7, -2);
  ctx.lineTo(25, -2);
  ctx.lineTo(29, 9);
  ctx.closePath();
  inked(ctx, css(darken(wall, 0.12)), 2);
  ctx.beginPath();
  ctx.moveTo(7, 7);
  ctx.lineTo(9.5, 0);
  ctx.lineTo(22.5, 0);
  ctx.lineTo(25, 7);
  ctx.closePath();
  ctx.fillStyle = css(darken(glow, 0.55));
  ctx.fill();
  halo(ctx, 16, 4, 12, glow, 0.35);
  ctx.strokeStyle = css(lighten(glow, 0.4), 0.9);
  ctx.lineWidth = 1;
  ctx.beginPath();
  let y = 3 + rng.range(-1, 1);
  ctx.moveTo(10, y);
  for (let x = 11; x <= 22; x += 2) {
    y = 3 + rng.range(-2, 2);
    ctx.lineTo(x, y);
  }
  ctx.stroke();
  // Keys and lights.
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = css(i === rng.int(4) ? 0xffd860 : lighten(glow, 0.2));
    ctx.fillRect(5 + i * 6, 13, 3, 2);
  }
  ctx.fillStyle = css(darken(wall, 0.25));
  ctx.fillRect(5, 18, 22, 1);
  ctx.fillStyle = css(trim);
  ctx.beginPath();
  ctx.arc(24, 21, 2, 0, Math.PI * 2);
  ctx.fill();
}

/** A field ring: a squat drum holding a crystal that hovers in a gold ring. */
function fieldRing(ctx: Ctx, rng: Rng, wall: number, trim: number, glow: number): void {
  groundShadow(ctx, 16, 29, 15, 4, 0.35);
  panelBox(ctx, 4, 16, 24, 14, wall, trim);
  const cy = 4 + rng.range(-1, 1);
  halo(ctx, 16, cy, 16, glow, 0.45);
  // Back half of the ring, crystal, front half.
  ctx.strokeStyle = css(INK, 0.85);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(16, cy + 4, 12, 4, 0, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = css(darken(trim, 0.2));
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(16, cy - 9);
  ctx.lineTo(21, cy + 1);
  ctx.lineTo(16, cy + 11);
  ctx.lineTo(11, cy + 1);
  ctx.closePath();
  inked(ctx, css(mix(glow, 0xe0d8ff, 0.3)), 1.6);
  ctx.fillStyle = css(lighten(glow, 0.6), 0.9);
  ctx.beginPath();
  ctx.moveTo(16, cy - 9);
  ctx.lineTo(16, cy + 11);
  ctx.lineTo(11, cy + 1);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = css(INK, 0.85);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(16, cy + 4, 12, 4, 0, 0, Math.PI);
  ctx.stroke();
  ctx.strokeStyle = css(trim);
  ctx.lineWidth = 2;
  ctx.stroke();
  glint(ctx, 14, cy - 3, 3, 0.8);
  // Struts from the drum to the ring.
  ctx.fillStyle = css(darken(wall, 0.2));
  ctx.fillRect(5, cy + 6, 2, 10);
  ctx.fillRect(25, cy + 6, 2, 10);
}

/** Laboratory machines: a specimen tank, a console or a field ring, chosen per tile. */
const labMachine: PropFn = (ctx, a) => {
  const r = a.rng;
  const wall = mix(a.style.wallColor, a.color, 0.25);
  const trim = a.style.trim;
  // The low bits: the generator's first value barely changes between nearby seeds.
  const kind = Math.floor(r.next() * 4294967296) % 3;
  if (kind === 0) {
    groundShadow(ctx, 16, 29, 14, 4, 0.35);
    tank(ctx, r, wall, trim, r.chance(0.5) ? 0x6ad8c8 : mix(a.style.accent, 0xb0a0ff, 0.4));
  } else if (kind === 1) console_(ctx, r, wall, trim, 0x58c8e8);
  else fieldRing(ctx, r, wall, trim, a.style.accent);
};

/** A pale pylon with gold bands; its capstone hovers above it with a violet glow. */
const pylon: PropFn = (ctx, a) => {
  const c = mix(a.color, a.style.wallColor, 0.45);
  const trim = a.style.trim;
  groundShadow(ctx, 16, 29, 12, 4, 0.38);
  // Plinth.
  ctx.beginPath();
  ctx.rect(5, 24, 22, 6);
  inked(ctx, css(darken(c, 0.12)), 2);
  // Shaft, tapering.
  ctx.beginPath();
  ctx.moveTo(8, 25);
  ctx.lineTo(10, -6);
  ctx.lineTo(22, -6);
  ctx.lineTo(24, 25);
  ctx.closePath();
  inked(ctx, css(c), 2);
  ctx.beginPath();
  ctx.moveTo(8, 25);
  ctx.lineTo(10, -6);
  ctx.lineTo(22, -6);
  ctx.lineTo(24, 25);
  ctx.closePath();
  const grad = ctx.createLinearGradient(8, 0, 24, 0);
  grad.addColorStop(0, 'rgba(255,255,255,0.35)');
  grad.addColorStop(0.4, 'rgba(255,255,255,0)');
  grad.addColorStop(1, css(INK, 0.35));
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.fillStyle = css(trim);
  for (const y of [0, 14]) ctx.fillRect(10, y, 13, 2);
  ctx.fillStyle = css(a.style.accent, 0.8);
  ctx.fillRect(15, 3, 2, 10);
  // The floating capstone.
  halo(ctx, 16, -15, 14, a.style.accent, 0.5);
  ctx.beginPath();
  ctx.moveTo(9, -14);
  ctx.lineTo(16, -21);
  ctx.lineTo(23, -14);
  ctx.lineTo(16, -10);
  ctx.closePath();
  inked(ctx, css(mix(a.style.accent, 0xd8d0ff, 0.4)), 1.8);
  ctx.fillStyle = css(0xffffff, 0.55);
  ctx.beginPath();
  ctx.moveTo(9, -14);
  ctx.lineTo(16, -21);
  ctx.lineTo(16, -10);
  ctx.closePath();
  ctx.fill();
  glint(ctx, 14, -16, 3, 0.8);
};

/**
 * Astra crystal growing out of a lump of core rock. The lump fills the tile, so the crystal
 * reads as rock in the hollow core's walls and as a blocked outcrop on a hall floor.
 */
const astraCrystal: PropFn = (ctx, a) => {
  const r = a.rng;
  r.next();
  // The same dark rock as the hollow core's cave walls, so the lump merges with them.
  const rock = darken(mix(0x2c2832, a.style.stone, 0.3), 0.3);
  const glow = mix(a.color, 0xc8b0ff, 0.3);
  groundShadow(ctx, 16, 30, 17, 4, 0.4);
  const lump = (): void => {
    ctx.beginPath();
    ctx.moveTo(0, 32);
    ctx.lineTo(0, 6 + r.range(-1, 1));
    ctx.quadraticCurveTo(1, 1, 8, 1 + r.range(0, 1));
    ctx.lineTo(24, 1 + r.range(0, 1));
    ctx.quadraticCurveTo(31, 1, 32, 6 + r.range(-1, 1));
    ctx.lineTo(32, 32);
    ctx.closePath();
  };
  lump();
  inked(ctx, css(rock), 2);
  ctx.save();
  ctx.clip();
  ctx.fillStyle = css(lighten(rock, 0.08));
  ctx.fillRect(0, 0, 32, 5);
  ctx.fillStyle = css(darken(rock, 0.3), 0.6);
  ctx.fillRect(22, 5, 12, 28);
  ctx.restore();
  halo(ctx, 16, 6, 20, glow, 0.5);
  const cx = 16 + r.range(-2, 2);
  shard(ctx, cx - 7, 18, 4, 16, glow);
  shard(ctx, cx + 7, 18, 4, 14, darken(glow, 0.08));
  shard(ctx, cx, 17, 5.5, 26, glow);
  shard(ctx, cx + 3, 22, 3, 9, lighten(glow, 0.1));
  // Light spilling on the rock.
  ctx.fillStyle = css(lighten(glow, 0.3), 0.35);
  ctx.beginPath();
  ctx.ellipse(cx, 21, 13, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  glint(ctx, cx - 1, -4, 4, 0.85);
};

/** A kiln vent: a basalt cone with a glowing mouth and a plume of steam. */
const kilnVent: PropFn = (ctx, a) => {
  const r = a.rng;
  r.next();
  const rock = mix(a.color, 0x4a4248, 0.7);
  groundShadow(ctx, 16, 29, 16, 4.5, 0.42);
  const lip = 6 + r.range(-1.5, 1.5);
  ctx.beginPath();
  ctx.moveTo(1, 30);
  ctx.quadraticCurveTo(5, 18, 9, lip + 2);
  ctx.lineTo(23, lip + 2);
  ctx.quadraticCurveTo(27, 18, 31, 30);
  ctx.quadraticCurveTo(16, 33, 1, 30);
  ctx.closePath();
  inked(ctx, css(rock), 2.2);
  ctx.beginPath();
  ctx.moveTo(1, 30);
  ctx.quadraticCurveTo(5, 18, 9, lip + 2);
  ctx.lineTo(23, lip + 2);
  ctx.quadraticCurveTo(27, 18, 31, 30);
  ctx.closePath();
  volume(ctx, 1, lip, 30, 24, 1);
  // Strata and a crack of heat down the side.
  ctx.strokeStyle = css(darken(rock, 0.4), 0.7);
  ctx.lineWidth = 1;
  for (const y of [lip + 10, lip + 16]) {
    ctx.beginPath();
    ctx.moveTo(6, y);
    ctx.lineTo(26, y + 1);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,150,60,0.85)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(19, lip + 4);
  ctx.lineTo(21, lip + 11);
  ctx.lineTo(19, lip + 16);
  ctx.lineTo(22, 26);
  ctx.stroke();
  // The mouth.
  ctx.beginPath();
  ctx.ellipse(16, lip + 2, 7.5, 3, 0, 0, Math.PI * 2);
  inked(ctx, css(0xffa040), 1.6);
  ctx.fillStyle = 'rgba(255,230,140,0.9)';
  ctx.beginPath();
  ctx.ellipse(16, lip + 2.5, 4, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Steam.
  for (let i = 0; i < 4; i++) {
    const rad = 5 + i * 2.5;
    const x = 16 + r.range(-2, 2) + i * 1.5;
    const y = lip - 4 - i * 6;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, rad);
    grad.addColorStop(0, `rgba(240,240,250,${(0.65 - i * 0.12).toFixed(2)})`);
    grad.addColorStop(1, 'rgba(240,240,250,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
};

export const PROPS: Readonly<Record<string, PropFn>> = {
  'sky-shelf-kiln-vent': kilnVent,
  'sky-shelf-astra-crystal': astraCrystal,
  'sky-shelf-astra-rock': astraRock,
  'sky-shelf-lab-machine': labMachine,
  'sky-shelf-pylon': pylon,
};
