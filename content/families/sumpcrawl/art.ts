import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, form, lf, lw, motion, pa, pc, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'sumpcrawl';
/** Acid green body and near legs, sludge-violet warning stripes and far legs, violet glands and forcipules, pale bile drips. */
const palette = { base: '#B8C83A', second: '#4A3550', accent: '#9A5CC8', extra: '#E9F0A8' };

type XY = [number, number];
type P3 = [number, number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;
const R = 5.2;
/** A thin bent limb (or antenna) at the thickness floor through the given points. */
const limb = (fill: 'base' | 'second', ...p: XY[]): Prim => pa(fill, tube(p.map(([x, y]): P3 => [x, y, R])));

/**
 * Walking legs under a low body, alternating near (green) and far (violet) down the row so each
 * stands apart: a femur reaching out and a tibia dropping to the ground (a clear knee), fanned from
 * swept back at the tail to forward at the head.
 */
function walk(xs: number[], y: number, back: number, fore: number): { near: Prim[]; far: Prim[] } {
  const near: Prim[] = [];
  const far: Prim[] = [];
  xs.forEach((x, i) => {
    const dx = -back + ((back + fore) * i) / (xs.length - 1);
    const f = i % 2 ? 'second' : 'base';
    const q = limb(f, [x, y - (i % 2) * 3], [r1(x + dx * 0.7), y + 3], [r1(x + dx), -2.5]);
    const row = i % 2 ? far : near;
    row.push(row.length ? sub(q, 0.5) : q);
  });
  return { near, far };
}

/** A sickle: a curved claw from base to tip, bulging to one side (`bulge` > 0: to the left of travel). */
function sickle(base: XY, tip: XY, w: number, bulge: number): Prim {
  const [dx, dy] = [tip[0] - base[0], tip[1] - base[1]];
  const l = Math.hypot(dx, dy);
  const [nx, ny] = [dy / l, -dx / l];
  const m = (f: number, o: number): string =>
    `${r1(base[0] + dx * f + nx * o)} ${r1(base[1] + dy * f + ny * o)}`;
  return sub(
    pa('accent', `M${m(0, w)}Q${m(0.55, bulge + w)} ${m(1, 0)}Q${m(0.5, bulge * 0.45)} ${m(0, -w)}Z`),
    0.45,
  );
}

/**
 * The head: a flat wedge plate (tilted by `tilt`), an optional raised dark crest plate at its back,
 * and the two sickle forcipules under it curving towards each other until the tips meet.
 */
function head(x: number, y: number, s: number, tilt: number, crest: boolean): Prim[] {
  const a = (tilt * Math.PI) / 180;
  const P = (u: number, v: number): XY => [
    r1(x + (u * Math.cos(a) - v * Math.sin(a)) * s),
    r1(y + (u * Math.sin(a) + v * Math.cos(a)) * s),
  ];
  const poly = (...uv: XY[]) => uv.flatMap(([u, v]) => P(u, v));
  return [
    po('base', ...poly([-18, -10], [2, -14], [24, -9], [30, 1], [20, 10], [-16, 11])),
    ...(crest ? [sub(po('second', ...poly([-17, -9], [-6, -22], [8, -15], [2, -8], [-10, -5])), 0.45)] : []),
    lw(`M${P(-6, -10).join(' ')}Q${P(2, 0).join(' ')} ${P(-4, 9).join(' ')}`, 0.6),
    sickle(P(12, 6), P(40, 14), 7, 11),
    sickle(P(6, 11), P(39, 19), 7, -12),
  ];
}

/** Violet gland bulbs on the back (with an optional bile drip from the first listed). */
const glands = (at: XY[], r: number, drip?: XY): Prim[] => [
  ...at.map(([x, y]) => ci('accent', x, y, r)),
  ...(drip ? [sub(lf('extra', drip[0], drip[1], drip[0] + 3, drip[1] + 18, 12, 0), 0.4)] : []),
];

const bands = { kind: 'bands', fill: 'second', n: 10, size: 0.24 } as const;

/* ------------------------------------- stage 1: a long, low, flat centipede on many legs */

const legs1 = walk(
  Array.from({ length: 14 }, (_, i) => -72 + i * 10.4),
  -32,
  36,
  20,
);

const sumpcrawl = form({
  id: 'sumpcrawl',
  family,
  plan: 'myriapod',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'cerci',
      'tail1',
      0,
      limb('second', [-78, -42], [-92, -62], [-106, -84]),
      limb('base', [-78, -38], [-96, -50], [-112, -56]),
    ),
    pc('legsF', 'legBF', 1, ...legs1.far),
    pc('legs', 'legFN', 2, ...legs1.near),

    px(
      'body',
      'body',
      3,
      { surface: 'chitin', marking: bands },
      pa(
        'base',
        tube([
          [-82, -40, 8],
          [-68, -41, 11],
          [-40, -42, 12],
          [0, -42, 12],
          [40, -43, 12],
          [64, -45, 11],
        ]),
      ),
    ),
    px(
      'glands',
      'body',
      5,
      { surface: 'glossy', role: 'hook' },
      ...glands(
        [
          [-56, -53],
          [-30, -54],
          [-4, -54],
          [22, -54],
          [48, -55],
        ],
        8,
        [-2, -53],
      ),
    ),
    px(
      'head',
      'head',
      6,
      { surface: 'chitin' },
      limb('second', [82, -52], [90, -80], [96, -114]),
      limb('second', [88, -52], [102, -76], [114, -100]),
      ...head(78, -44, 1, 4, false),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [78, -50],
      [91, -48],
    ],
    size: 18,
    iris: 'accent',
  },
  head: [78, -44],
  mouth: [108, -30],
  center: [-6, -34],
  dx: -4,
  motion: motion('slither', 'strike', 0.6, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'violet gland bulbs on a long, low, violet-striped acid-green centipede over a fringe of many bent legs',
});

/* ------------------ stage 2: the front third reared, held legs out and forcipules spread */

const legs2 = walk(
  Array.from({ length: 10 }, (_, i) => -82 + i * 10.4),
  -32,
  36,
  12,
);
/** Legs held out from the reared column, bent at the knee, grasping forward. */
const held = (ys: number[], x: number, fill: 'base' | 'second', o: number) =>
  ys.map((y, i) => {
    const q = limb(fill, [x + o, y], [x + 24 + o, y - 4], [x + 34 + o, y + 10]);
    return i ? sub(q, 0.5) : q;
  });

const sumpmaw = form({
  id: 'sumpmaw',
  family,
  plan: 'myriapod',
  cls: 'l',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'cerci',
      'tail1',
      0,
      limb('second', [-88, -42], [-100, -62], [-112, -82]),
      limb('base', [-88, -38], [-102, -50], [-114, -58]),
    ),
    pc('legs', 'legFN', 2, ...legs2.near),
    pc('legsF', 'legBF', 1, ...legs2.far, ...held([-90], 22, 'second', 4)),

    px(
      'body',
      'body',
      3,
      { surface: 'chitin', marking: { ...bands, n: 9 } },
      pa(
        'base',
        tube([
          [-92, -40, 9],
          [-78, -41, 13],
          [-50, -42, 16],
          [-20, -43, 17],
          [4, -46, 17],
          [20, -58, 17],
        ]),
      ),
    ),
    px(
      'neck',
      'body',
      4,
      { surface: 'chitin' },
      pa(
        'base',
        tube([
          [12, -46, 19],
          [22, -64, 21],
          [26, -86, 21],
          [30, -104, 20],
          [38, -118, 18],
        ]),
      ),
      ...[-66, -88].map((y) => sub(ca('second', 8, y - 4, 42, y + 6, 5.4, 5.4), 0.4)),
    ),
    pc('held', 'armN', 5, ...held([-76, -100], 30, 'base', 0)),
    px(
      'glands',
      'body',
      6,
      { surface: 'glossy', role: 'hook' },
      ...glands(
        [
          [-64, -57],
          [-36, -59],
          [-8, -61],
          [6, -78],
          [10, -100],
        ],
        9.5,
        [-34, -57],
      ),
    ),
    px(
      'head',
      'head',
      7,
      { surface: 'chitin' },
      limb('second', [74, -134], [92, -154], [114, -160]),
      limb('second', [78, -128], [98, -138], [114, -132]),
      ...head(54, -126, 1.3, 18, true),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [56, -134],
      [71, -129],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [54, -126],
  mouth: [86, -102],
  center: [-20, -40],
  dx: 4,
  motion: motion('slither', 'strike', 0.45, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a striped centipede rearing its front third, legs held out to grab and sickle forcipules ready, violet glands swollen and dripping',
});

export default {
  provenance: provenance('content/families/sumpcrawl/brief.ts', 'T23d', 2),
  arts: growingStages([sumpcrawl, sumpmaw], ['sumpscuttle', 0, 1, 2, 1, 'm']),
} satisfies FormArtModule;
