/**
 * Encounter tufts (track E1): what an `ENCOUNTER` tile carries on top of its ground. Every
 * region draws them with one motif (dense clumps, taller than anything walkable, with a dark
 * base and lit tips), so "wild creatures here" reads the same in every biome. The sprite is
 * one tile wide and `TUFT_RISE` px taller, so blades poke up into the tile above.
 */
import type { Tuft } from '../../../../../content/art/environment';
import { type Ctx, css, darken, glint, INK, lighten, mix, type Rng, warm } from './util';

export const TUFT_RISE = 8;

function clumpShadow(ctx: Ctx, x: number, y: number, w: number): void {
  ctx.fillStyle = css(INK, 0.28);
  ctx.beginPath();
  ctx.ellipse(x, y, w, w * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** A fan of pointed blades rooted at (x, y). */
function bladeFan(
  ctx: Ctx,
  x: number,
  y: number,
  h: number,
  spread: number,
  n: number,
  body: number,
  rng: Rng,
  width = 2.2,
): void {
  const dark = darken(body, 0.32);
  const lit = lighten(body, 0.3);
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1);
      const lean = (t - 0.5) * spread + rng.range(-1, 1);
      const hh = h * rng.range(0.75, 1.05) * (pass === 0 ? 0.9 : 1);
      const bx = x + (t - 0.5) * width * 2.4;
      ctx.beginPath();
      ctx.moveTo(bx - width / 2, y);
      ctx.quadraticCurveTo(bx + lean * 0.3, y - hh * 0.6, bx + lean, y - hh);
      ctx.quadraticCurveTo(bx + lean * 0.4, y - hh * 0.5, bx + width / 2, y);
      ctx.closePath();
      if (pass === 0) {
        // Back blades: darker, also the outline mass behind the front ones.
        ctx.fillStyle = css(dark);
        ctx.fill();
      } else if (i % 2 === 1) {
        ctx.fillStyle = css(body);
        ctx.fill();
        ctx.fillStyle = css(lit);
        ctx.fillRect(Math.round(bx + lean) - 1, Math.round(y - hh), 1, 2);
      }
    }
  }
}

function grassTuft(ctx: Ctx, c: number, rng: Rng, dry = false): void {
  const body = dry ? warm(c, 0.2) : c;
  const spots: [number, number][] = [
    [8, 19],
    [23, 17],
    [15, 30],
    [27, 33],
    [5, 35],
  ];
  for (const [x, y] of spots) {
    const jx = x + rng.range(-1.5, 1.5);
    clumpShadow(ctx, jx, y, 6);
    bladeFan(ctx, jx, y, rng.range(11, 14), 9, 5, body, rng);
  }
}

function reedTuft(ctx: Ctx, c: number, rng: Rng): void {
  const spots: [number, number][] = [
    [7, 22],
    [20, 18],
    [28, 30],
    [13, 35],
  ];
  for (const [x, y] of spots) {
    clumpShadow(ctx, x, y, 5);
    for (let i = 0; i < 4; i++) {
      const bx = x + (i - 1.5) * 2.4 + rng.range(-0.5, 0.5);
      const h = rng.range(14, 19);
      const lean = rng.range(-2, 2);
      ctx.strokeStyle = css(darken(c, 0.35));
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx, y);
      ctx.quadraticCurveTo(bx, y - h * 0.6, bx + lean, y - h);
      ctx.stroke();
      ctx.strokeStyle = css(lighten(c, 0.1));
      ctx.lineWidth = 1;
      ctx.stroke();
      if (i % 2 === 0) {
        // Seed head (cattail-like brown spike).
        ctx.fillStyle = css(0x6a4528);
        ctx.fillRect(Math.round(bx + lean) - 1, Math.round(y - h) - 1, 2, 5);
        ctx.fillStyle = css(0x9a6a40);
        ctx.fillRect(Math.round(bx + lean) - 1, Math.round(y - h) - 1, 1, 2);
      }
    }
    bladeFan(ctx, x, y, 8, 10, 4, mix(c, 0x8aa84a, 0.3), rng, 1.8);
  }
}

function fernTuft(ctx: Ctx, c: number, rng: Rng): void {
  const spots: [number, number][] = [
    [9, 22],
    [24, 20],
    [16, 35],
  ];
  for (const [x, y] of spots) {
    clumpShadow(ctx, x, y, 8);
    for (let f = 0; f < 5; f++) {
      const a = -Math.PI / 2 + (f - 2) * 0.55 + rng.range(-0.1, 0.1);
      const len = rng.range(10, 13);
      const ex = x + Math.cos(a) * len;
      const ey = y + Math.sin(a) * len;
      ctx.strokeStyle = css(darken(c, 0.3));
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      // Leaflets along the frond.
      for (let k = 1; k <= 4; k++) {
        const t = k / 5;
        const px = x + (ex - x) * t;
        const py = y + (ey - y) * t;
        const s = 3.2 * (1 - t * 0.5);
        ctx.fillStyle = css(k % 2 ? c : lighten(c, 0.15));
        ctx.beginPath();
        ctx.ellipse(px, py, s, 1.3, a + Math.PI / 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function scrubTuft(ctx: Ctx, c: number, rng: Rng): void {
  const spots: [number, number][] = [
    [8, 21],
    [24, 23],
    [15, 35],
  ];
  for (const [x, y] of spots) {
    clumpShadow(ctx, x, y, 7);
    // Wiry twigs with small leaf dots.
    ctx.strokeStyle = css(darken(warm(c, 0.3), 0.4));
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + rng.range(-1, 1);
      const len = rng.range(7, 11);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
      ctx.stroke();
    }
    for (let i = 0; i < 12; i++) {
      const px = x + rng.range(-7, 7);
      const py = y - rng.range(2, 11);
      ctx.fillStyle = css(i % 3 ? c : lighten(c, 0.25));
      ctx.beginPath();
      ctx.arc(px, py, rng.range(1.3, 2.2), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function flowerTuft(ctx: Ctx, c: number, rng: Rng): void {
  grassTuft(ctx, c, rng);
  const cols = [0xf4e070, 0xffffff, 0xe880b0, 0xa0b0f0, 0xf09a50];
  for (let i = 0; i < 7; i++) {
    const x = rng.range(3, 29);
    const y = rng.range(10, 32);
    const col = cols[rng.int(cols.length)] ?? 0xffffff;
    ctx.fillStyle = css(darken(col, 0.35));
    ctx.fillRect(Math.round(x) - 1, Math.round(y), 3, 2);
    ctx.fillStyle = css(col);
    ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 2);
    ctx.fillStyle = css(0xf8d040);
    ctx.fillRect(Math.round(x), Math.round(y) - 1, 1, 1);
  }
}

function snowTuft(ctx: Ctx, c: number, rng: Rng): void {
  // Frosted grass stalks above snow mounds.
  const stalk = 0x8a9a78;
  const spots: [number, number][] = [
    [8, 21],
    [23, 19],
    [15, 33],
    [28, 34],
  ];
  for (const [x, y] of spots) {
    bladeFan(ctx, x, y - 1, rng.range(10, 13), 8, 4, stalk, rng, 1.6);
    ctx.fillStyle = css(mix(c, 0x7a9ad0, 0.3));
    ctx.beginPath();
    ctx.ellipse(x, y + 1, 7, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = css(lighten(c, 0.5));
    ctx.beginPath();
    ctx.ellipse(x - 1, y - 0.5, 6, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function duneTuft(ctx: Ctx, c: number, rng: Rng): void {
  // Wind-combed dune grass over a sand crest.
  const spots: [number, number][] = [
    [9, 22],
    [24, 26],
    [14, 36],
  ];
  for (const [x, y] of spots) {
    ctx.fillStyle = css(lighten(c, 0.18));
    ctx.beginPath();
    ctx.ellipse(x, y + 1, 8, 3, 0, Math.PI, 0);
    ctx.fill();
    bladeFan(ctx, x, y, rng.range(10, 13), 14, 5, mix(c, 0x8a9a4a, 0.55), rng, 1.6);
  }
}

function rubbleTuft(ctx: Ctx, c: number, rng: Rng): void {
  // Loose stones with weeds between: "something lives in here".
  const stone = mix(c, 0x9a948a, 0.4);
  const spots: [number, number][] = [
    [8, 20],
    [22, 18],
    [14, 31],
    [27, 33],
    [5, 34],
  ];
  for (const [x, y] of spots) {
    clumpShadow(ctx, x + 1, y + 2, 5);
    ctx.beginPath();
    ctx.moveTo(x - 4.5, y + 2);
    ctx.lineTo(x - 3, y - 3);
    ctx.lineTo(x + 1.5, y - 4.5);
    ctx.lineTo(x + 4.5, y - 1);
    ctx.lineTo(x + 3.5, y + 2.5);
    ctx.closePath();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = css(INK, 0.75);
    ctx.stroke();
    ctx.fillStyle = css(stone);
    ctx.fill();
    ctx.fillStyle = css(lighten(stone, 0.3));
    ctx.fillRect(Math.round(x - 2), Math.round(y - 3), 3, 1);
    if (rng.next() < 0.7) bladeFan(ctx, x + 5, y + 2, 7, 6, 3, mix(c, 0x6a8a3a, 0.5), rng, 1.4);
  }
}

function kelpTuft(ctx: Ctx, c: number, rng: Rng): void {
  // Kelp fronds just under the surface.
  const kelp = mix(c, 0x5a7a2a, 0.65);
  for (let i = 0; i < 4; i++) {
    const x = 5 + i * 7.5 + rng.range(-1, 1);
    const y = 36;
    ctx.strokeStyle = css(darken(kelp, 0.2), 0.9);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 1; k <= 5; k++) ctx.lineTo(x + Math.sin(k * 1.3 + i) * 2.5, y - k * 5);
    ctx.stroke();
    ctx.strokeStyle = css(lighten(kelp, 0.15), 0.9);
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function emberTuft(ctx: Ctx, c: number, rng: Rng): void {
  scrubTuft(ctx, mix(c, 0x6a4a3a, 0.5), rng);
  for (let i = 0; i < 4; i++) {
    const x = rng.range(4, 28);
    const y = rng.range(14, 34);
    glint(ctx, x, y, 3, 0.25);
    ctx.fillStyle = css(0xff9a40);
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
}

function heatherTuft(ctx: Ctx, c: number, rng: Rng): void {
  const spots: [number, number][] = [
    [8, 21],
    [23, 20],
    [15, 33],
    [28, 34],
  ];
  for (const [x, y] of spots) {
    clumpShadow(ctx, x, y, 6);
    bladeFan(ctx, x, y, rng.range(9, 11), 8, 5, mix(c, 0x4a5a3a, 0.4), rng, 1.6);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = css(i % 2 ? 0xb070b0 : 0xd8a0d0);
      ctx.fillRect(Math.round(x + rng.range(-5, 5)), Math.round(y - rng.range(4, 10)), 2, 1);
    }
  }
}

function steamTuft(ctx: Ctx, c: number, rng: Rng): void {
  // Rubble and weeds around the vents, so it keeps the encounter motif, with steam over them.
  rubbleTuft(ctx, c, rng);
  for (let i = 0; i < 3; i++) {
    const x = rng.range(6, 26);
    const y = rng.range(16, 30);
    const grad = ctx.createRadialGradient(x, y, 0, x, y, 8);
    grad.addColorStop(0, 'rgba(255,255,255,0.55)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x - 8, y - 8, 16, 16);
  }
}

function mudTuft(ctx: Ctx, c: number, rng: Rng): void {
  // Bubbling mud pots with a few reeds.
  for (let i = 0; i < 3; i++) {
    const x = 7 + i * 9 + rng.range(-1, 1);
    const y = 20 + (i % 2) * 11;
    ctx.fillStyle = css(darken(c, 0.35));
    ctx.beginPath();
    ctx.ellipse(x, y, 4.5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = css(lighten(c, 0.3));
    ctx.beginPath();
    ctx.arc(x + 1, y - 1, 1.4, 0, Math.PI * 2);
    ctx.stroke();
  }
  bladeFan(ctx, 26, 36, 12, 8, 4, 0x6a7a3a, rng, 1.6);
  bladeFan(ctx, 5, 36, 10, 8, 3, 0x6a7a3a, rng, 1.6);
}

const TUFT_FNS: Readonly<Record<Tuft, (ctx: Ctx, c: number, rng: Rng) => void>> = {
  grass: (ctx, c, rng) => grassTuft(ctx, c, rng),
  reed: reedTuft,
  fern: fernTuft,
  scrub: scrubTuft,
  flower: flowerTuft,
  snow: snowTuft,
  dune: duneTuft,
  rubble: rubbleTuft,
  kelp: kelpTuft,
  crop: (ctx, c, rng) => grassTuft(ctx, warm(c, 0.15), rng, true),
  ember: emberTuft,
  heather: heatherTuft,
  steam: steamTuft,
  mud: mudTuft,
};

/** Paints tufts into a sprite of T × (T + TUFT_RISE); the tile occupies its lower T rows. */
export function paintTuft(ctx: Ctx, tuft: Tuft, color: number, rng: Rng): void {
  TUFT_FNS[tuft](ctx, color, rng);
}

/** A tuft's blade colour from the tile's legend colour: tufts must stand out from the ground. */
export function tuftColor(tileColor: number, tuft: Tuft): number {
  if (tuft === 'snow' || tuft === 'steam' || tuft === 'dune' || tuft === 'rubble' || tuft === 'mud')
    return tileColor;
  // Push vegetation towards a saturated mid green-yellow so it never melts into the ground.
  return mix(tileColor, darken(tileColor, 0.1), 0.5);
}
