import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

type XY = [number, number];
type Seg = [number, number, number];
const family = 'kizzgrub';
/** Leaf-green body, heather-plum rings and legs, electric-yellow bristle sparks, pink warts. */
const palette = {
  base: '#58B83E',
  second: '#4B3160',
  accent: '#FFDC3C',
  extra: '#E86A9C',
};
const r = (v: number) => Math.round(v * 10) / 10;

/** The outward normal (the back side, left of the tail-to-head direction) at point j. */
function normal(pts: Seg[], j: number): XY {
  const a = pts[Math.max(0, j - 1)] as Seg;
  const b = pts[Math.min(pts.length - 1, j + 1)] as Seg;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
}

/**
 * A lightning-bolt bristle: a zigzag spark `len` long and `w` wide, rooted at `at` and pointing
 * along `dir` (a unit vector).
 */
function bolt(at: XY, dir: XY, len: number, w: number, fill: 'accent' | 'base' = 'accent'): Prim {
  // A classic zigzag bolt in a unit box: v runs across (0..1), u runs along (0 root .. 1 tip).
  const box: XY[] = [
    [0.3, 0],
    [0.9, 0],
    [0.62, 0.38],
    [0.92, 0.38],
    [0.28, 1],
    [0.44, 0.56],
    [0.1, 0.56],
  ];
  const [ux, uy] = dir;
  const [vx, vy] = [-uy, ux];
  const d: number[] = [];
  for (const [bv, bu] of box) {
    const u = bu * len;
    const v = (bv - 0.5) * w;
    d.push(r(at[0] + ux * u + vx * v), r(at[1] + uy * u + vy * v));
  }
  return sub(po(fill, ...d), 0.4);
}

/**
 * A ring at each inner body point: a dark band across the tube, crowned with a pink wart that
 * throws a lightning-bolt bristle (`s` is the bolt length, `bw` its width).
 */
function rings(pts: Seg[], s: number, w: number, bw: number): { bands: Prim[]; warts: Prim[] } {
  const bands: Prim[] = [];
  const warts: Prim[] = [];
  for (let j = 1; j < pts.length - 1; j++) {
    const p = pts[j] as Seg;
    const [nx, ny] = normal(pts, j);
    const h = p[2] * 0.94;
    bands.push(
      sub(ca('second', r(p[0] + nx * h), r(p[1] + ny * h), r(p[0] - nx * h), r(p[1] - ny * h), w, w), 0.4),
    );
    const wx = p[0] + nx * p[2] * 0.95;
    const wy = p[1] + ny * p[2] * 0.95;
    const k = 0.7 + 0.3 * Math.sin((Math.PI * j) / (pts.length - 1));
    // Lean each bolt a little towards the tail so the row reads as one bristling crest.
    const lx = nx * 0.99 + ny * 0.14;
    const ly = ny * 0.99 - nx * 0.14;
    warts.push(
      bolt([r(wx), r(wy)], [lx, ly], r(s * k), r(bw * k)),
      sub(ci('extra', r(wx), r(wy), r(6 + s * 0.08)), 0.4),
    );
  }
  return { bands, warts };
}

/**
 * Grass: a ruff of broad leaf-shaped skin lobes fanned back from the neck, each with a midrib.
 * `at` is the neck, `len` the leaf length, `angles` their directions (degrees).
 */
function leafRuff(at: XY, len: number, w: number, angles: number[]): Prim[] {
  return angles.flatMap((a) => {
    const t = (a * Math.PI) / 180;
    const tip: XY = [r(at[0] + Math.cos(t) * len), r(at[1] + Math.sin(t) * len)];
    const mid: XY = [r(at[0] + Math.cos(t) * len * 0.75), r(at[1] + Math.sin(t) * len * 0.75)];
    return [
      lf('base', at[0], at[1], tip[0], tip[1], w, 0.15),
      lw(
        `M${r(at[0] + Math.cos(t) * len * 0.25)} ${r(at[1] + Math.sin(t) * len * 0.25)}L${mid[0]} ${mid[1]}`,
        0.7,
      ),
    ];
  });
}

/** Stubby gripping prolegs (green, dark-soled) under the rear segments. */
const prolegs = (xs: number[], y: number, w: number): Prim[] =>
  xs.flatMap((x) => [
    ca('base', x, y, x - 3, -w, w, w),
    sub(el('second', x - 3, -w * 0.5, w * 0.95, w * 0.55), 0.4),
  ]);

/**
 * The caterpillar head capsule: a rounded green capsule behind a heather-plum collar band, with the
 * Y-shaped head seam, short antenna stubs and dark mandibles. `a` tilts it (degrees, 90 = face down).
 */
function head(x: number, y: number, s: number, a: number): Prim[] {
  const c = Math.cos((a * Math.PI) / 180);
  const n = Math.sin((a * Math.PI) / 180);
  const P = (u: number, v: number): XY => [r(x + (u * c - v * n) * s), r(y + (u * n + v * c) * s)];
  const q = (u: number, v: number) => P(u, v).join(' ');
  return [
    el('base', x, y, r(26 * s), r(23 * s), a),
    lw(`M${q(-18, -12)}Q${q(-4, -4)} ${q(4, 0)}L${q(14, -14)}M${q(4, 0)}L${q(8, 12)}`, 0.8),
    sub(el('second', ...P(14, 15), r(12 * s), r(7 * s), a + 30), 0.4),
    sub(ca('second', ...P(22, 6), ...P(30, 2), 5.5, 5.5), 0.4),
    ...claws('second', [P(20, 18), P(12, 21)], r(14 * s), a + 40, 0.4),
  ];
}

/** Jointed heather-plum true legs held under the thorax. */
const trueLeg = (a: XY, b: XY): Prim[] => [ca('second', a[0], a[1], b[0], b[1], 6.5, 5.5)];

const g1: Seg[] = [
  [-100, -20, 9],
  [-78, -32, 22],
  [-44, -44, 26],
  [-8, -52, 27],
  [26, -50, 26],
  [54, -42, 24],
  [72, -36, 21],
];
const k1 = rings(g1, 40, 5.5, 26);
const kizzgrub = form({
  id: 'kizzgrub',
  family,
  plan: 'myriapod',
  batch: 'T23d',
  cls: 'xs',
  palette,
  pieces: [
    pc('legsF', 'legBF', 1, ...prolegs([-70, -36], -16, 9)),
    px('body', 'body', 3, { surface: 'matte' }, pa('base', tube(g1)), ...k1.bands),
    pc(
      'legs',
      'legFN',
      4,
      ...prolegs([-84, -50, -14], -18, 10),
      ...trueLeg([52, -28], [58, -6]),
      ...trueLeg([68, -26], [74, -6]),
    ),
    px('warts', 'crest', 5, { surface: 'glossy', role: 'hook' }, ...k1.warts),
    px('horn', 'tail1', 2, { surface: 'glossy', role: 'feature' }, bolt([-94, -26], [-0.4, -0.92], 36, 26)),
    px('ruff', 'body', 5, { surface: 'matte' }, ...leafRuff([66, -50], 34, 16, [-105, -140, -172])),
    px('head', 'head', 6, { surface: 'glossy' }, ...head(92, -40, 1, 20)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [90, -48],
      [104, -42],
    ],
    size: 18,
    iris: 'second',
  },
  head: [92, -40],
  mouth: [106, -20],
  center: [-10, -44],
  dx: -6,
  motion: motion('slither', 'strike', 0.55, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'a leaf-green caterpillar ringed in heather-plum, each ring crowned with a pink wart that throws an electric-yellow lightning bolt',
});

const g2: Seg[] = [
  [-126, -16, 9],
  [-94, -30, 24],
  [-58, -38, 29],
  [-22, -46, 31],
  [2, -76, 31],
  [8, -116, 30],
  [6, -154, 28],
  [24, -184, 25],
  [50, -188, 22],
];
const k2 = rings(g2, 48, 6, 30);
const kizzbristle = form({
  id: 'kizzbristle',
  family,
  plan: 'myriapod',
  batch: 'T23d',
  cls: 'm',
  palette,
  pieces: [
    pc('legsF', 'legBF', 1, ...prolegs([-84, -46], -18, 11), ...trueLeg([30, -142], [52, -132])),
    px('body', 'body', 3, { surface: 'matte' }, pa('base', tube(g2)), ...k2.bands),
    pc(
      'legs',
      'legFN',
      4,
      ...prolegs([-100, -62, -24], -20, 12),
      ...trueLeg([32, -126], [54, -112]),
      ...trueLeg([30, -108], [52, -92]),
    ),
    px('warts', 'crest', 5, { surface: 'glossy', role: 'hook' }, ...k2.warts),
    px('horn', 'tail1', 2, { surface: 'glossy', role: 'feature' }, bolt([-116, -24], [-0.3, -0.95], 70, 40)),
    px('ruff', 'body', 5, { surface: 'matte' }, ...leafRuff([24, -176], 56, 24, [-160, 172, 140])),
    px('head', 'head', 6, { surface: 'glossy' }, ...head(68, -168, 1.05, 75)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [74, -178],
      [80, -162],
    ],
    size: 20,
    iris: 'second',
    lidFill: 'base',
  },
  head: [68, -168],
  mouth: [62, -140],
  center: [-30, -80],
  k: 0.92,
  dx: 16,
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'reared up like a sphinx on its gripping prolegs under a ruff of leaves, a big lightning-bolt horn on its tail and a bolt on every pink wart',
});

export default {
  provenance: provenance('content/families/kizzgrub/brief.ts', 'T23d', 3),
  arts: growingStages([kizzgrub, kizzbristle], ['kizzloom', 0, 0.9971, 0, -1, 'm']),
} satisfies FormArtModule;
