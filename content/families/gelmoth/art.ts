import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  jointLeg,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'gelmoth';
/**
 * Clear ice-cyan wings framed in deep navy margins, a navy body, yellow sparks, white frost. The
 * dark margins and saturated cyan keep it apart from the pale, airy moth lines at icon size.
 */
const palette = { base: '#6CCFE6', second: '#1F3A72', accent: '#FFD93A', extra: '#F7FBFF' };
type XY = [number, number];
const r = Math.round;

/** A zigzag spark band (clipped to the wing) from a to b, `w` thick with `n` zigs. */
const zig = (a: XY, b: XY, w: number, n: number) => {
  const top: number[] = [];
  const bot: number[] = [];
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  const nx = -dy / L;
  const ny = dx / L;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const o = (i % 2 ? 1 : -1) * w * 0.6;
    const x = a[0] + dx * t + nx * o;
    const y = a[1] + dy * t + ny * o;
    top.push(r(x + nx * w * 0.5), r(y + ny * w * 0.5));
    bot.unshift(r(x - nx * w * 0.5), r(y - ny * w * 0.5));
  }
  return mk(po('accent', ...top, ...bot));
};

/**
 * A wing: leading edge from the root through `c1` to the tip, a jagged frost fringe of `n` icicle
 * points (each `d` long) from the tip to the trailing corner, then back to the root through `c2`.
 */
const wing = (root: XY, c1: XY, tip: XY, trail: XY, c2: XY, end: XY, n: number, d: number) => {
  let p = `M${root[0]} ${root[1]}Q${c1[0]} ${c1[1]} ${tip[0]} ${tip[1]}`;
  const dx = trail[0] - tip[0];
  const dy = trail[1] - tip[1];
  const L = Math.hypot(dx, dy);
  const s0 = outward(root, tip, trail);
  for (let i = 0; i < n; i++) {
    const tm = (i + 0.5) / n;
    const t1 = (i + 1) / n;
    p += `L${r(tip[0] + dx * tm + s0 * (dy / L) * d)} ${r(tip[1] + dy * tm - s0 * (dx / L) * d)}`;
    p += `L${r(tip[0] + dx * t1)} ${r(tip[1] + dy * t1)}`;
  }
  return pa('base', `${p}Q${c2[0]} ${c2[1]} ${end[0]} ${end[1]}Z`);
};

/** +1 or -1: which normal of the edge tip→trail points away from the root. */
function outward(root: XY, tip: XY, trail: XY) {
  const dx = trail[0] - tip[0];
  const dy = trail[1] - tip[1];
  const mx = (tip[0] + trail[0]) / 2 - root[0];
  const my = (tip[1] + trail[1]) / 2 - root[1];
  return dy * mx - dx * my >= 0 ? 1 : -1;
}

/**
 * A deep navy margin along a wing's outer edge (a mark clipped to the wing): `w` deep inside the
 * edge from the tip to the trailing corner, reaching past the icicle points.
 */
const margin = (root: XY, tip: XY, trail: XY, w: number) => {
  const dx = trail[0] - tip[0];
  const dy = trail[1] - tip[1];
  const L = Math.hypot(dx, dy);
  const s0 = outward(root, tip, trail);
  const nx = (s0 * dy) / L;
  const ny = (-s0 * dx) / L;
  const ex = (dx / L) * 30;
  const ey = (dy / L) * 30;
  return mk(
    po(
      'second',
      r(tip[0] - ex + nx * 40),
      r(tip[1] - ey + ny * 40),
      r(trail[0] + ex + nx * 40),
      r(trail[1] + ey + ny * 40),
      r(trail[0] + ex - nx * w),
      r(trail[1] + ey - ny * w),
      r(tip[0] - ex - nx * w),
      r(tip[1] - ey - ny * w),
    ),
  );
};

/** A plumed antenna: a white feather with comb seams; optional spark tip. */
const antenna = (a: XY, b: XY, w: number, spark = false) => {
  const out = [lf('extra', a[0], a[1], b[0], b[1], w, 3)];
  for (const t of [0.35, 0.55, 0.75]) {
    const x = a[0] + (b[0] - a[0]) * t;
    const y = a[1] + (b[1] - a[1]) * t;
    out.push(lw(`M${r(x - w * 0.35)} ${r(y + 3)}L${r(x)} ${r(y - 4)}L${r(x + w * 0.35)} ${r(y + 3)}`, 0.6));
  }
  if (spark)
    out.push(
      sub(
        po(
          'accent',
          b[0],
          b[1] - 16,
          b[0] + 6,
          b[1] - 4,
          b[0] + 16,
          b[1],
          b[0] + 6,
          b[1] + 5,
          b[0],
          b[1] + 16,
          b[0] - 6,
          b[1] + 5,
          b[0] - 16,
          b[1],
          b[0] - 6,
          b[1] - 4,
        ),
        0.45,
      ),
    );
  return out;
};

/** A hexagonal ice-crystal eyespot: white hexagon, blue core, crystal seams. */
const eyespot = (x: number, y: number, s: number) => [
  mk(
    po(
      'extra',
      x + s,
      y,
      x + s / 2,
      y - s * 0.87,
      x - s / 2,
      y - s * 0.87,
      x - s,
      y,
      x - s / 2,
      y + s * 0.87,
      x + s / 2,
      y + s * 0.87,
    ),
  ),
  sub(ci('second', x, y, s * 0.42), 0.4),
  lw(`M${r(x - s)} ${y}L${r(x - s * 0.5)} ${y}M${r(x + s * 0.5)} ${y}L${r(x + s)} ${y}`, 0.6),
];

/** The thorax and banded abdomen with a white frost ruff. */
const body = (x: number, y: number, s: number, tip: XY) => [
  ca('second', x - 6 * s, y + 10 * s, tip[0], tip[1], 22 * s, 11 * s),
  el('second', x, y, 26 * s, 24 * s),
  sub(tuft('extra', [x + 10 * s, y - 14 * s], [x + 22 * s, y + 10 * s], 4, 34 * s), 0.45),
  lw(
    `M${r(x - 22 * s)} ${r(y + 24 * s)}Q${r(x - 10 * s)} ${r(y + 32 * s)} ${r(x + 2 * s)} ${r(y + 24 * s)}`,
    0.7,
  ),
  lw(
    `M${r(x - 30 * s)} ${r(y + 40 * s)}Q${r(x - 18 * s)} ${r(y + 48 * s)} ${r(x - 8 * s)} ${r(y + 40 * s)}`,
    0.7,
  ),
];

/** Stage 1: a plump fluffy moth, big head and stubby plumes, wings held upright over its back. */
const gelmoth = form({
  id: 'gelmoth',
  family,
  plan: 'moth',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      pa('base', 'M16 -112C8 -168 18 -222 36 -246C64 -206 56 -152 24 -104Z'),
      margin([16, -112], [36, -246], [58, -150], 12),
      zig([28, -224], [40, -176], 13, 3),
      lw('M18 -114Q22 -170 34 -228', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...jointLeg(
        'second',
        [
          [22, -74],
          [40, -56],
          [44, -36],
        ],
        6,
      ),
      ...jointLeg(
        'second',
        [
          [6, -66],
          [10, -46],
          [2, -28],
        ],
        6,
      ),
    ),
    px('body', 'body', 3, { surface: 'fur' }, ...body(12, -92, 1.25, [-12, -30])),
    px(
      'wing',
      'wingN',
      4,
      { surface: 'glossy', role: 'hook' },
      wing([2, -112], [-18, -200], [-38, -250], [-106, -164], [-60, -108], [-6, -100], 5, 11),
      wing([-2, -96], [-48, -116], [-90, -96], [-72, -40], [-30, -50], [0, -86], 3, 10),
      margin([2, -112], [-38, -250], [-106, -164], 16),
      margin([-2, -96], [-90, -96], [-72, -40], 13),
      zig([-30, -226], [-80, -160], 14, 5),
      zig([-66, -92], [-52, -54], 13, 3),
      lw('M-2 -110Q-16 -170 -30 -232', 0.7),
      lw('M-2 -106Q-40 -150 -76 -180', 0.6),
      lw('M-2 -92Q-40 -88 -70 -66', 0.6),
    ),
    px(
      'head',
      'head',
      5,
      { surface: 'fur' },
      ...antenna([54, -130], [78, -172], 18),
      ...antenna([42, -134], [36, -176], 16),
      ci('base', 50, -108, 30),
      sub(tuft('base', [32, -90], [46, -72], 3, 24), 0.45),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [52, -113],
      [70, -111],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [50, -108],
  mouth: [72, -96],
  center: [6, -100],
  k: 1,
  dx: 6,
  motion: motion('hover', 'swoop', 0.7, 0.04),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'frost-scaled pale wings edged with a yellow zigzag spark band',
  batch: 'P05',
});

/** Stage 2: wings thrown wide, a long trailing hind-wing tail, a frost collar and long feathered plumes. */
const gelivolt = form({
  id: 'gelivolt',
  family,
  plan: 'moth',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      pa('base', 'M22 -130C8 -196 -30 -250 -84 -266C-98 -214 -46 -160 12 -120Z'),
      margin([22, -130], [-84, -266], [-66, -176], 18),
      zig([-60, -244], [-62, -200], 18, 3),
      lw('M18 -130Q-20 -196 -76 -254', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...jointLeg(
        'second',
        [
          [36, -96],
          [58, -76],
          [66, -52],
        ],
        9.5,
      ),
      ...jointLeg(
        'second',
        [
          [18, -90],
          [26, -64],
          [16, -42],
        ],
        9.5,
      ),
    ),
    px('body', 'body', 3, { surface: 'fur' }, ...body(24, -112, 1.15, [-46, -60])),
    px(
      'wing',
      'wingN',
      4,
      { surface: 'glossy', role: 'hook' },
      wing([8, -128], [-60, -210], [-164, -206], [-174, -114], [-90, -106], [0, -112], 6, 13),
      wing([4, -106], [-74, -124], [-136, -92], [-108, -26], [-40, -50], [2, -98], 4, 12),
      margin([8, -128], [-164, -206], [-174, -114], 20),
      margin([4, -106], [-136, -92], [-108, -26], 18),
      zig([-136, -192], [-142, -126], 22, 5),
      ...eyespot(-100, -158, 24),
      lw('M2 -124Q-70 -170 -150 -186', 0.7),
      lw('M2 -104Q-56 -96 -104 -66', 0.6),
    ),
    px(
      'head',
      'head',
      5,
      { surface: 'fur' },
      ...antenna([70, -146], [134, -214], 20, true),
      ...antenna([58, -150], [82, -232], 18, true),
      sub(tuft('extra', [40, -132], [58, -102], 4, 36), 0.45),
      ci('base', 66, -126, 25),
      sub(tuft('base', [50, -110], [62, -92], 3, 22), 0.45),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [68, -130],
      [84, -128],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [66, -126],
  mouth: [86, -114],
  center: [-10, -120],
  motion: motion('hover', 'swoop', 0.55, 0.04),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'wide-spread frost wings with ice-crystal eyespots and trailing hind-wing tails, spark-edged, and long spark-tipped feathered antennae',
  batch: 'P05',
  k: 0.71,
  dx: 10,
});

export default {
  provenance: provenance('content/families/gelmoth/brief.ts', 'P05', 1),
  arts: growingStages([gelmoth, gelivolt], ['gelsilk', 4, 0.9858, 7, 15, 'm']),
} satisfies FormArtModule;
