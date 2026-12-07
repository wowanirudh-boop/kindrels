import type { FormArtModule } from '../../../src/contracts/art';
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
/** Icy pale blue wings, a deep blue body, yellow sparks, white frost. */
const palette = { base: '#A9D8EE', second: '#24427A', accent: '#FFD93A', extra: '#F7FBFF' };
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
 * A wing: leading edge from the root through `c1` to the tip, a scalloped frost-scale fringe from
 * the tip to the trailing corner (`n` scallops bulging outward by `d`), then back to the root.
 */
const wing = (root: XY, c1: XY, tip: XY, trail: XY, c2: XY, end: XY, n: number, d: number) => {
  let p = `M${root[0]} ${root[1]}Q${c1[0]} ${c1[1]} ${tip[0]} ${tip[1]}`;
  const dx = trail[0] - tip[0];
  const dy = trail[1] - tip[1];
  const L = Math.hypot(dx, dy);
  for (let i = 0; i < n; i++) {
    const t0 = i / n;
    const t1 = (i + 1) / n;
    const tm = (t0 + t1) / 2;
    p += `Q${r(tip[0] + dx * tm - (dy / L) * d)} ${r(tip[1] + dy * tm + (dx / L) * d)} ${r(tip[0] + dx * t1)} ${r(tip[1] + dy * t1)}`;
  }
  return pa('base', `${p}Q${c2[0]} ${c2[1]} ${end[0]} ${end[1]}Z`);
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
  mk(ci('second', x, y, s * 0.42)),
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
      pa('base', 'M14 -108C20 -168 54 -206 92 -208C104 -166 76 -124 22 -100Z'),
      zig([66, -200], [96, -178], 16, 3),
      lw('M18 -110Q44 -152 80 -194', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...jointLeg(
        'second',
        [
          [16, -76],
          [36, -56],
          [40, -34],
        ],
        5,
      ),
      ...jointLeg(
        'second',
        [
          [2, -70],
          [6, -46],
          [-2, -26],
        ],
        5,
      ),
    ),
    px('body', 'body', 3, { surface: 'fur' }, ...body(14, -96, 1, [-30, -38])),
    px(
      'wing',
      'wingN',
      4,
      { surface: 'glossy', role: 'hook' },
      wing([2, -110], [-40, -210], [-112, -214], [-122, -128], [-60, -104], [-4, -98], 5, 9),
      wing([0, -92], [-60, -110], [-108, -78], [-80, -24], [-30, -40], [0, -84], 3, 8),
      zig([-104, -206], [-114, -136], 16, 5),
      zig([-100, -70], [-80, -36], 14, 3),
      lw('M-4 -106Q-50 -150 -100 -186', 0.7),
      lw('M-4 -102Q-60 -130 -118 -150', 0.6),
      lw('M-2 -90Q-50 -80 -92 -54', 0.6),
      lw('M-40 -150Q-34 -140 -26 -140', 0.6),
      lw('M-66 -150Q-60 -140 -52 -140', 0.6),
      lw('M-58 -174Q-52 -164 -44 -164', 0.6),
    ),
    px(
      'head',
      'head',
      5,
      { surface: 'fur' },
      ...antenna([46, -130], [76, -190], 18),
      ...antenna([34, -134], [30, -194], 16),
      ci('base', 46, -112, 26),
      sub(tuft('base', [30, -96], [44, -80], 3, 22), 0.45),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [48, -116],
      [64, -114],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [46, -112],
  mouth: [66, -100],
  center: [0, -100],
  motion: motion('hover', 'swoop', 0.7, 0.04),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'frost-scaled pale wings edged with a yellow zigzag spark band',
  batch: 'P05',
});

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
      pa('base', 'M20 -118C40 -186 90 -224 124 -214C130 -164 96 -122 28 -104Z'),
      zig([96, -222], [128, -176], 14, 4),
      lw('M24 -118Q60 -166 108 -206', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...jointLeg(
        'second',
        [
          [22, -78],
          [44, -56],
          [52, -30],
        ],
        7,
      ),
      ...jointLeg(
        'second',
        [
          [6, -70],
          [12, -44],
          [4, -20],
        ],
        7,
      ),
    ),
    px('body', 'body', 3, { surface: 'fur' }, ...body(18, -100, 1.15, [-36, -28])),
    px(
      'wing',
      'wingN',
      4,
      { surface: 'glossy', role: 'hook' },
      wing([4, -116], [-50, -210], [-126, -198], [-130, -110], [-60, -100], [-4, -102], 6, 9),
      wing([0, -96], [-70, -110], [-126, -74], [-96, -10], [-34, -34], [0, -86], 4, 8),
      zig([-118, -190], [-122, -118], 17, 5),
      zig([-118, -66], [-94, -24], 15, 3),
      ...eyespot(-70, -152, 22),
      mk(po('extra', -66, -60, -74, -74, -90, -74, -98, -60, -90, -46, -74, -46)),
      lw('M-4 -110Q-50 -150 -104 -184', 0.7),
      lw('M-2 -92Q-56 -84 -100 -60', 0.6),
    ),
    px(
      'head',
      'head',
      5,
      { surface: 'fur' },
      ...antenna([56, -132], [96, -192], 18, true),
      ...antenna([42, -138], [36, -204], 16, true),
      ci('base', 54, -114, 26),
      sub(tuft('base', [36, -98], [50, -80], 3, 22), 0.45),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [56, -118],
      [72, -116],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [54, -114],
  mouth: [74, -102],
  center: [0, -100],
  motion: motion('hover', 'swoop', 0.55, 0.04),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'broad frost wings with ice-crystal eyespots, spark-edged, and spark-tipped plumed antennae',
  batch: 'P05',
  k: 0.92,
  dx: 4,
});

export default {
  provenance: provenance('content/families/gelmoth/brief.ts', 'P05', 1),
  arts: [gelmoth, gelivolt],
} satisfies FormArtModule;
