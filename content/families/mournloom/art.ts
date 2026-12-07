import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  limb,
  ln,
  lw,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'mournloom';
/** Deep indigo fur, dusty lilac face and palms, star-gold crystals (astra cue), violet facets. */
const palette = { base: '#3E3A70', second: '#A49CCB', accent: '#F4DC8C', extra: '#8F6BE8' };
const r1 = (v: number) => Math.round(v);
/** The lattice field: an ellipse over the upper back, cut off below `floor`. */
const F = { cx: -10, cy: -140, rx: 70, ry: 62, floor: -104 };

/** One crystal thread across the lattice field at angle `deg`, offset `off` along its normal. */
function thread(deg: number, off: number) {
  const t = (deg * Math.PI) / 180;
  const [ux, uy] = [Math.cos(t), -Math.sin(t)];
  const [ox, oy] = [F.cx - uy * off, F.cy + ux * off];
  // Ellipse chord: solve ((ox + s ux - cx)/rx)^2 + ((oy + s uy - cy)/ry)^2 = 1.
  const A = (ux / F.rx) ** 2 + (uy / F.ry) ** 2;
  const B = 2 * (((ox - F.cx) * ux) / F.rx ** 2 + ((oy - F.cy) * uy) / F.ry ** 2);
  const Cc = ((ox - F.cx) / F.rx) ** 2 + ((oy - F.cy) / F.ry) ** 2 - 1;
  const q = Math.sqrt(Math.max(0, B * B - 4 * A * Cc));
  let s0 = (-B - q) / (2 * A);
  let s1 = (-B + q) / (2 * A);
  const atFloor = (F.floor - oy) / uy;
  if (uy > 0) s1 = Math.min(s1, atFloor);
  else s0 = Math.max(s0, atFloor);
  const P = (s: number): [number, number] => [r1(ox + ux * s), r1(oy + uy * s)];
  const top = uy < 0 ? P(s1) : P(s0);
  return { prim: sub(ca('accent', ...P(s0), ...P(s1), 6, 6), 0.45), top };
}

/** A crystal prism standing out of the back at (x, y), leaning `lean` degrees off vertical. */
function shard(at: [number, number], len: number, w: number, lean: number) {
  const [x, y] = at;
  const t = ((90 + lean) * Math.PI) / 180;
  const [ux, uy, nx, ny] = [Math.cos(t), -Math.sin(t), Math.sin(t), Math.cos(t)];
  const P = (u: number, v: number) => [r1(x + ux * u * len + nx * v * w), r1(y + uy * u * len + ny * v * w)];
  return [
    sub(po('accent', ...P(-0.15, -0.5), ...P(0.7, -0.5), ...P(1, 0), ...P(0.7, 0.5), ...P(-0.15, 0.5)), 0.5),
    sub(po('extra', ...P(0, 0), ...P(0.7, 0), ...P(1, 0), ...P(0.7, 0.5), ...P(0, 0.5)), 0.35),
  ];
}

/** A four-point star spark. */
const spark = (x: number, y: number, r: number) =>
  sub(
    po(
      'accent',
      x,
      y - r,
      x + r * 0.28,
      y - r * 0.28,
      x + r,
      y,
      x + r * 0.28,
      y + r * 0.28,
      x,
      y + r,
      x - r * 0.28,
      y + r * 0.28,
      x - r,
      y,
      x - r * 0.28,
      y - r * 0.28,
    ),
    0.4,
  );

/** A long arm ending in a curled fist that walks on its knuckles, with long hooked claws tucked back. */
const arm = (sx: number, sy: number, ex: number, ey: number, fx: number, r: number) => [
  ca('base', sx, sy, ex, ey, r, r * 0.85),
  sub(ca('base', ex, ey, fx, -r * 0.7, r * 0.85, r * 0.7), 0.5),
  sub(el('base', fx + 2, -r * 0.6, r * 0.95, r * 0.6), 0.5),
  ...claws(
    'second',
    [
      [fx - r * 0.1, -r * 0.45],
      [fx - r * 0.5, -r * 0.4],
    ],
    r * 1.3,
    186,
    0.5,
  ),
];

const warp = [-42, -14, 14, 42].map((o) => thread(60, o));
const weft = [-42, -14, 14, 42].map((o) => thread(120, o));

const mournloom = form({
  id: 'mournloom',
  family,
  plan: 'heavy',
  cls: 'colossal',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      {},
      ca('base', -90, -86, -116, -16, 24, 15),
      sub(tuft('base', [-112, -34], [-130, -8], 3, 22), 0.45),
    ),
    px(
      'legsF',
      'legBF',
      1,
      {},
      ...limb({
        hip: [-36, -92],
        knee: [-28, -50],
        ankle: [-40, -20],
        thigh: 23,
        shin: 21,
        fill: 'base',
        foot: 'paw',
        footFill: 'base',
        toes: 3,
        claws: 'second',
      }),
    ),
    px('armF', 'legFF', 1, {}, ...arm(26, -128, 50, -66, 46, 22)),
    px(
      'body',
      'body',
      2,
      {},
      el('base', -20, -104, 92, 62),
      ci('base', -4, -140, 66),
      sub(tuft('base', [-64, -56], [-70, -24], 5, 70), 0.45),
    ),
    px(
      'lattice',
      'body',
      3,
      { role: 'hook' },
      ...warp.map((t) => t.prim),
      ...weft.map((t) => t.prim),
      ...shard(warp[1]?.top ?? [0, 0], 34, 22, 30),
      ...shard(warp[2]?.top ?? [0, 0], 44, 24, 4),
      ...shard(weft[2]?.top ?? [0, 0], 34, 22, -34),
      spark(-8, -246, 14),
    ),
    px(
      'leg',
      'legBN',
      4,
      {},
      ...limb({
        hip: [-64, -92],
        knee: [-52, -50],
        ankle: [-64, -20],
        thigh: 26,
        shin: 24,
        fill: 'base',
        foot: 'paw',
        footFill: 'base',
        toes: 3,
        claws: 'second',
        footLen: 62,
      }),
    ),
    px(
      'head',
      'head',
      5,
      {},
      ca('base', 46, -138, 88, -122, 40, 32),
      el('base', 108, -110, 28, 44, -36),
      sub(
        pa('second', 'M96 -110C114 -124 140 -108 148 -82C152 -66 144 -56 130 -58C114 -60 98 -80 94 -98Z'),
        0.5,
      ),
      sub(el('base', 144, -76, 9, 7, -30), 0.4),
      ln('M120 -62Q134 -64 142 -70'),
      lw('M104 -92Q118 -84 128 -72', 0.6),
      sub(tuft('base', [92, -144], [124, -126], 4, 32), 0.45),
      sub(tuft('base', [70, -106], [76, -78], 3, 30), 0.45),
    ),
    px('arm', 'legFN', 6, {}, ...arm(50, -122, 80, -62, 78, 26)),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [108, -114],
      [124, -110],
    ],
    size: 23.5,
    iris: 'accent',
    tilt: -0.5,
  },
  head: [114, -112],
  mouth: [136, -70],
  center: [-14, -120],
  motion: motion('breathe', 'slam', 0.25, 0.02),
  anatomy: ['legs', 'jaws', 'claws', 'tail'],
  hook: 'a woven lattice of star-gold crystal threads across the hunched back, crystal shards standing where they cross',
  batch: 'P09',
  k: 0.83,
  dx: -6,
});

export default {
  provenance: provenance('content/families/mournloom/brief.ts', 'P09', 1),
  arts: [mournloom],
} satisfies FormArtModule;
