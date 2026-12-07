import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ci,
  claws,
  el,
  form,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'prongstat';
/** Lemon spines, warm umber skin and fur, a cream snout and belly, cyan static at the spine tips. */
const palette = { base: '#E8D04A', second: '#7A5136', accent: '#3CCBEA', extra: '#F3E4C4' };
const r = (v: number) => Math.round(v);
const fur = { surface: 'fur' } as const;
type XY = [number, number];

/**
 * One spark spine: a broad quill from `root` pointing at `ang` degrees (screen frame, 0 = right,
 * -90 = up), `len` long and `w` wide at the root, with one lightning kink part way up. Returns the
 * spine (lemon) and its static tip (a cyan mark, clipped to the piece).
 */
function spine(root: XY, ang: number, len: number, w: number): Prim[] {
  const a = (ang * Math.PI) / 180;
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const P = (u: number, v: number): [number, number] => [
    r(root[0] + ux * u * len - uy * v * w),
    r(root[1] + uy * u * len + ux * v * w),
  ];
  const quill = po(
    'base',
    ...P(0, -0.5),
    ...P(0.52, -0.26),
    ...P(0.46, -0.6),
    ...P(1, -0.04),
    ...P(0.6, 0.3),
    ...P(0.66, 0.04),
    ...P(0, 0.5),
  );
  const tip = mk(po('accent', ...P(0.7, -0.62), ...P(1.06, -0.04), ...P(0.72, 0.24)));
  return [quill, tip];
}

/**
 * A ring of spark spines around the ellipse (cx, cy, rx, ry) from angle a0 to a1, each swept back
 * by `sweep` degrees; the spines are spaced so the gaps between them show at icon size.
 */
function ring(c: XY, rx: number, ry: number, a0: number, a1: number, n: number, len: number, w: number, sweep = -18) {
  const out: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const a = a0 + (a1 - a0) * t;
    const q = (a * Math.PI) / 180;
    const root: XY = [c[0] + Math.cos(q) * rx * 0.86, c[1] + Math.sin(q) * ry * 0.86];
    const L = len * (0.82 + 0.3 * Math.sin(Math.PI * t));
    out.push(...spine(root, a + sweep, L, w));
  }
  return out;
}

/** A small clawed paw seen from the front: an umber pad and cream claws. */
const paw = (x: number, y: number, rx: number, ry: number, dir = 1) => [
  sub(el('second', x, y, rx, ry), 0.5),
  ...claws(
    'extra',
    [
      [x + dir * rx * 0.7, y - ry * 0.3],
      [x + dir * rx * 0.85, y + ry * 0.35],
    ],
    12,
    dir === 1 ? 20 : 160,
    dir * 0.3,
  ),
];

/**
 * The long pointed hedgehog face: an umber brow and cheek, a long tapering cream snout with a dark
 * nose button, and a small mouth line (the line marker: never a short rodent muzzle).
 */
const face = (x: number, y: number, s: number, tilt: number) => {
  const q = (tilt * Math.PI) / 180;
  const P = (u: number, v: number) =>
    `${r(x + (u * Math.cos(q) - v * Math.sin(q)) * s)} ${r(y + (u * Math.sin(q) + v * Math.cos(q)) * s)}`;
  return [
    pa('second', `M${P(-30, -2)}C${P(-26, -30)} ${P(10, -36)} ${P(30, -22)}L${P(78, 0)}L${P(30, 20)}C${P(4, 30)} ${P(-30, 24)} ${P(-30, -2)}Z`),
    mk(pa('extra', `M${P(14, 4)}C${P(34, -10)} ${P(58, -6)} ${P(80, 0)}C${P(58, 10)} ${P(34, 18)} ${P(14, 16)}Z`)),
    ...muzzle('second', r(x + 74 * s * Math.cos(q)), r(y + 74 * s * Math.sin(q)), r(9 * s), r(7 * s), {
      mouth: false,
      rot: tilt,
    }),
    lw(`M${P(40, 12)}Q${P(52, 14)} ${P(62, 9)}`, 0.7),
  ];
};

/* Stage 1: a hedgehog rolled almost shut, a ball bristling with separate spark spines; the long
 * snout, a round ear and three clawed paws peek out at the front. */
const prongstat = form({
  id: 'prongstat',
  family,
  plan: 'round',
  cls: 'xs',
  palette,
  surface: 'matte',
  pieces: [
    pc('footB', 'legBN', 1, ...paw(-38, -14, 22, 13, -1)),
    px(
      'spines',
      'body',
      2,
      { role: 'hook', surface: 'glossy' },
      ...ring([-10, -96], 66, 62, 2, -222, 11, 50, 34),
      el('base', -10, -96, 66, 62),
      mk(el('second', -10, -96, 44, 40)),
      lw('M-50 -100Q-40 -136 -6 -146M-38 -64Q-14 -110 26 -118', 0.7),
    ),
    px('belly', 'body', 3, fur, el('second', 40, -48, 40, 34, -20)),
    pc('ear', 'earN', 4, ci('second', 34, -112, 15), mk(ci('extra', 36, -110, 8))),
    px('face', 'head', 5, fur, ...face(52, -78, 0.9, 14)),
    pc('paws', 'legFN', 6, ...paw(56, -16, 22, 13), ...paw(92, -32, 17, 12)),
  ],
  eyes: {
    style: 'round',
    at: [
      [46, -88],
      [64, -84],
    ],
    size: 22,
  },
  head: [52, -78],
  mouth: [116, -60],
  center: [-10, -96],
  motion: motion('bob', 'pounce', 0.55, 0.05),
  anatomy: ['legs', 'claws'],
  hook: 'a rolled ball bristling with separate lemon spines, each lightning-kinked with a cyan tip, and a long pointed snout',
  batch: 'ART2-C',
  k: 0.9,
  dx: -2,
});

/* Stage 2: half-uncurled, rearing on jointed hind legs with forepaws raised: the spine coat becomes
 * a bristling cape down the back, the cream belly shows, and (new) a tall crown of three forked
 * spark spines stands on the head. */
const prongstorm = form({
  id: 'prongstorm',
  family,
  plan: 'round',
  cls: 'm',
  palette,
  surface: 'matte',
  pieces: [
    pc(
      'legF',
      'legBN',
      1,
      ...limb({
        hip: [-6, -48],
        knee: [10, -26],
        ankle: [2, -10],
        thigh: 20,
        shin: 12,
        fill: 'second',
        foot: 'paw',
        footLen: 40,
        claws: 'extra',
      }),
    ),
    px(
      'spines',
      'body',
      2,
      { role: 'hook', surface: 'glossy' },
      ...ring([-24, -112], 58, 80, -96, -236, 7, 54, 36, -14),
      el('base', -24, -112, 58, 80, 8),
      mk(el('second', -6, -108, 34, 62, 8)),
    ),
    px(
      'body',
      'body',
      4,
      fur,
      pa('second', 'M-30 -40C-34 -90 0 -140 40 -150C70 -140 74 -100 60 -66C50 -36 20 -20 -6 -22Z'),
      mk(pa('extra', 'M40 -150C64 -136 70 -100 58 -68C48 -42 24 -26 8 -24C30 -60 40 -100 40 -150Z')),
      lw('M-4 -60Q12 -70 30 -66M-8 -92Q10 -102 34 -96', 0.6),
    ),
    pc(
      'legN',
      'legFN',
      5,
      ...limb({
        hip: [-28, -52],
        knee: [-6, -30],
        ankle: [-14, -10],
        thigh: 24,
        shin: 13,
        fill: 'second',
        foot: 'paw',
        footLen: 46,
        claws: 'extra',
      }),
    ),
    px(
      'crest',
      'crest',
      3,
      { role: 'feature', surface: 'glossy' },
      ...spine([20, -170], -128, 74, 32),
      ...spine([34, -176], -98, 86, 32),
      ...spine([48, -172], -70, 66, 30),
    ),
    pc('ear', 'earN', 6, ci('second', 22, -170, 14), sub(ci('extra', 25, -168, 7), 0.4)),
    px('face', 'head', 7, fur, ...face(40, -146, 0.9, 10)),
    pc(
      'arms',
      'legFF',
      8,
      el('second', 70, -92, 22, 11, -30),
      ...paw(92, -104, 15, 11),
      el('second', 56, -70, 22, 11, -20),
      ...paw(78, -80, 15, 11),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [34, -156],
      [52, -152],
    ],
    size: 22,
    lid: 0.15,
  },
  head: [40, -146],
  mouth: [106, -126],
  center: [-10, -110],
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['legs', 'claws'],
  hook: 'a crown of three tall forked spark spines over a rearing hedgehog with a bristling spine cape and a long pointed snout',
  batch: 'ART2-C',
  k: 0.88,
  dx: -4,
});

export default {
  provenance: provenance('content/families/prongstat/brief.ts', 'ART2-C', 1),
  arts: [prongstat, prongstorm],
} satisfies FormArtModule;
