/**
 * Props of fjord's own (track E1), named by `{ paint: 'regional', variant: '<name>' }` in
 * `content/art/environment/regional/fjord.ts`. Names start with the region id so they never
 * collide. Each draws one tile at (0, 0) with room to overhang (see `../props.ts`).
 */
import type { PropFn } from '../props';
import { type Ctx, css, darken, glint, groundShadow, inked, lighten, mix, type Rng, volume } from '../util';

/** Dark weathered gneiss of the sea cliffs. */
const GNEISS = 0x4f5862;

type Pt = readonly [number, number];

function polyPath(ctx: Ctx, pts: readonly Pt[]): void {
  ctx.beginPath();
  pts.forEach(([x, y], i) => {
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  });
  ctx.closePath();
}

/**
 * One crag of a sea stack: a faceted spire from a foot at `y1` up to a peak at (`px`, `top`),
 * inked, lit on the left plane and shaded on the right, with banded strata.
 */
function crag(
  ctx: Ctx,
  r: Rng,
  c: number,
  x0: number,
  x1: number,
  px: number,
  top: number,
  y1: number,
): void {
  const w = x1 - x0;
  const pts: Pt[] = [
    [x0, y1],
    [x0 + w * 0.05, top + (y1 - top) * 0.45 + r.range(-2, 2)],
    [x0 + w * 0.22, top + (y1 - top) * 0.2 + r.range(-1, 1)],
    [px - 2, top + 1],
    [px + 1, top],
    [x1 - w * 0.2, top + (y1 - top) * 0.25 + r.range(-1, 1)],
    [x1 - w * 0.08, top + (y1 - top) * 0.55],
    [x1, y1],
  ];
  polyPath(ctx, pts);
  inked(ctx, css(c), 2.2);
  ctx.save();
  polyPath(ctx, pts);
  ctx.clip();
  // Banded gneiss, slightly tilted.
  const tilt = r.range(-2, 2);
  for (let y = top + 3; y < y1; y += 4) {
    ctx.fillStyle = css(darken(c, 0.28), 0.55);
    ctx.beginPath();
    ctx.moveTo(x0 - 2, y);
    ctx.lineTo(x1 + 2, y + tilt);
    ctx.lineTo(x1 + 2, y + tilt + 1);
    ctx.lineTo(x0 - 2, y + 1);
    ctx.closePath();
    ctx.fill();
  }
  // Lit left plane, shaded right plane, split along a ridge line from the peak.
  const ridgeFoot = px + r.range(-1, 3);
  ctx.fillStyle = css(lighten(c, 0.24), 0.6);
  ctx.beginPath();
  ctx.moveTo(x0 - 2, y1 + 2);
  ctx.lineTo(x0 - 2, top);
  ctx.lineTo(px + 1, top);
  ctx.lineTo(ridgeFoot - 3, y1 + 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = css(darken(c, 0.32), 0.65);
  ctx.beginPath();
  ctx.moveTo(px + 1, top);
  ctx.lineTo(x1 + 2, top);
  ctx.lineTo(x1 + 2, y1 + 2);
  ctx.lineTo(ridgeFoot + 2, y1 + 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = css(darken(c, 0.5), 0.8);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(px + 1, top + 1);
  ctx.lineTo(ridgeFoot, y1);
  ctx.stroke();
  ctx.restore();
  polyPath(ctx, pts);
  volume(ctx, x0, top, w, y1 - top, 1, 0.2, 0.36);
  // Gulls' lime splashed on the ledges below the peak.
  ctx.fillStyle = 'rgba(236,236,226,0.8)';
  for (let i = 0; i < 3; i++)
    ctx.fillRect(
      Math.round(px + r.range(-5, 2)),
      Math.round(top + r.range(3, 9)),
      Math.round(r.range(1, 3)),
      1,
    );
  glint(ctx, px - 3, top + 4, 3, 0.4);
}

/** A sea stack: a knot of dark banded crags rising out of the shingle, gulls' lime on the peaks. */
const seaStack: PropFn = (ctx, a) => {
  const r = a.rng;
  const c = mix(a.color, GNEISS, 0.6);
  groundShadow(ctx, 17, 29, 18, 5, 0.42);
  const tall = r.range(-14, -8);
  const left = r.next() < 0.5;
  // A lower crag behind, the tall spire, then a broad foot boulder in front.
  if (left) crag(ctx, r, darken(c, 0.08), 14, 33, 25, tall + 9, 26);
  else crag(ctx, r, darken(c, 0.08), -1, 18, 7, tall + 9, 26);
  crag(ctx, r, c, left ? 1 : 8, left ? 24 : 31, left ? 11 : 20, tall, 28);
  crag(ctx, r, lighten(c, 0.04), left ? 12 : -1, left ? 33 : 20, left ? 22 : 9, 15 + r.range(0, 3), 30);
  // A green tuft and sea thrift in a crevice.
  const tx = left ? 8 : 24;
  ctx.fillStyle = css(0x5a7a3a);
  ctx.beginPath();
  ctx.ellipse(tx, 25, 3.5, 1.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = css(0xe890b8);
  ctx.fillRect(tx - 2, 23, 2, 1);
  ctx.fillRect(tx + 1, 24, 1, 1);
};

/** One ice shard of a serac: a leaning blade of glacier ice with a pale lit face and a blue shade. */
function shard(
  ctx: Ctx,
  r: Rng,
  c: number,
  x0: number,
  x1: number,
  top: number,
  y1: number,
  lean: number,
): void {
  const mid = (x0 + x1) / 2 + lean;
  const pts: Pt[] = [
    [x0, y1],
    [x0 + 1 + lean * 0.4, top + (y1 - top) * 0.4],
    [mid - 2, top + 2],
    [mid + 1, top],
    [x1 - 1 + lean * 0.4, top + (y1 - top) * 0.35 + r.range(-1, 2)],
    [x1, y1],
  ];
  polyPath(ctx, pts);
  inked(ctx, css(c), 2);
  ctx.save();
  polyPath(ctx, pts);
  ctx.clip();
  ctx.fillStyle = css(lighten(c, 0.5), 0.85);
  ctx.beginPath();
  ctx.moveTo(x0 - 2, y1 + 2);
  ctx.lineTo(x0 - 2, top);
  ctx.lineTo(mid + 1, top);
  ctx.lineTo(mid - 1, y1 + 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = css(mix(c, 0x2f6ab0, 0.45), 0.7);
  ctx.beginPath();
  ctx.moveTo(mid + 1, top);
  ctx.lineTo(x1 + 2, top);
  ctx.lineTo(x1 + 2, y1 + 2);
  ctx.lineTo(mid + 2, y1 + 2);
  ctx.closePath();
  ctx.fill();
  // Old blue layers in the ice, and a meltwater crack.
  ctx.fillStyle = css(mix(c, 0x4a8ad0, 0.4), 0.45);
  for (let y = top + 6 + r.range(0, 3); y < y1; y += 6) ctx.fillRect(x0 - 2, Math.round(y), x1 - x0 + 4, 1);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(mid - 3, top + 6);
  ctx.lineTo(mid - 4 + r.range(-1, 1), top + (y1 - top) * 0.6);
  ctx.stroke();
  ctx.restore();
  polyPath(ctx, pts);
  volume(ctx, x0, top, x1 - x0, y1 - top, 0.8, 0.3, 0.3);
  // Snow lodged on the tip.
  ctx.fillStyle = css(0xf8fbff);
  ctx.beginPath();
  ctx.moveTo(mid - 3, top + 4);
  ctx.lineTo(mid + 1, top + 0.5);
  ctx.lineTo(mid + 4, top + 4);
  ctx.quadraticCurveTo(mid, top + 6, mid - 3, top + 4);
  ctx.fill();
  glint(ctx, mid - 2, top + 8, 3, 0.8);
}

/** A serac: a cluster of glacier ice blades, the tallest in the middle, snow on the tips. */
const serac: PropFn = (ctx, a) => {
  const r = a.rng;
  const c = mix(a.color, 0x9ad0ee, 0.45);
  groundShadow(ctx, 17, 29, 17, 5, 0.3);
  const tall = r.range(-16, -9);
  const lean = r.range(-2, 2);
  shard(ctx, r, darken(c, 0.06), 15, 32, tall + 10, 27, 2);
  shard(ctx, r, c, 2, 22, tall, 29, lean);
  shard(ctx, r, lighten(c, 0.05), r.range(14, 18), 33, 12 + r.range(0, 4), 30, -1);
  // Drifted snow at the foot.
  ctx.beginPath();
  ctx.ellipse(10, 29, 9, 2.6, 0, 0, Math.PI * 2);
  inked(ctx, css(0xeef5fb), 1.2);
};

/** A kelp bed seen from above: a dark canopy of fronds at the surface, with floats. Walkable water. */
const kelpBed: PropFn = (ctx, a) => {
  const r = a.rng;
  const base = mix(a.color, 0x2a5a48, 0.4);
  // The bed darkens the water across exactly its tile, so neighbouring beds join without seams.
  ctx.fillStyle = css(darken(base, 0.1), 0.5);
  ctx.fillRect(0, 0, 32, 32);
  // Fronds: long ribbons drifting with the current.
  const drift = r.range(-0.4, 0.4);
  for (let i = 0; i < 5; i++) {
    const x0 = r.range(0, 28);
    const y0 = r.range(0, 32);
    const len = r.range(10, 16);
    const ang = -0.5 + drift + r.range(-0.3, 0.3);
    const dx = Math.cos(ang) * len;
    const dy = Math.sin(ang) * len;
    const tone = mix(0x4f6a2e, 0x6a6228, r.next());
    ctx.strokeStyle = css(darken(tone, 0.35), 0.9);
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(x0 + dx * 0.5 + 3, y0 + dy * 0.5 - 2, x0 + dx, y0 + dy);
    ctx.stroke();
    ctx.strokeStyle = css(tone, 0.95);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = css(lighten(tone, 0.25), 0.6);
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }
  // Gas floats catching the light.
  for (let i = 0; i < 3; i++) {
    const x = r.range(3, 29);
    const y = r.range(3, 29);
    ctx.fillStyle = css(darken(0x9a8a3a, 0.3));
    ctx.beginPath();
    ctx.arc(x + 0.5, y + 0.6, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = css(0xb8a24a);
    ctx.beginPath();
    ctx.arc(x, y, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,240,0.85)';
    ctx.fillRect(Math.round(x - 1), Math.round(y - 1), 1, 1);
  }
  ctx.lineCap = 'butt';
};

export const PROPS: Readonly<Record<string, PropFn>> = {
  'fjord-sea-stack': seaStack,
  'fjord-serac': serac,
  'fjord-kelp': kelpBed,
};
