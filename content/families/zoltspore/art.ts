import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, claws, el, form, lf, lw, motion, pa, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'zoltspore';
/** Acid yellow-green flesh and warts, a violet cap, electric yellow sparks, dark plum gills. */
const palette = { base: '#B5C93A', second: '#7A3FA0', accent: '#FFE53B', extra: '#3E2450' };
const rd = (v: number) => Math.round(v * 10) / 10;

/** A spark: a zigzag bolt with mitred corners, half-width tapering from w0 to w1. */
function bolt(pts: [number, number][], w0: number, w1: number): Prim {
  const left: number[] = [];
  const right: number[] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [x, y] = pts[i] as [number, number];
    const [ax, ay] = pts[Math.max(0, i - 1)] as [number, number];
    const [bx, by] = pts[Math.min(n - 1, i + 1)] as [number, number];
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const w = (w0 + ((w1 - w0) * i) / (n - 1)) / 2;
    left.push(rd(x - ((by - ay) / l) * w), rd(y + ((bx - ax) / l) * w));
    right.unshift(rd(y - ((bx - ax) / l) * w));
    right.unshift(rd(x + ((by - ay) / l) * w));
  }
  return po('accent', ...left, ...right);
}

/** Mirror a bolt's points about x = 0. */
const mx = (pts: [number, number][]): [number, number][] => pts.map(([x, y]) => [-x, y]);

/** A wart: an acid bulb standing on the cap. */
const wart = (x: number, y: number, r: number) => sub(ci('base', x, y, r), 0.45);

/** A root foot: a stubby foot with splayed root toes. */
const foot = (x: number, dir: 1 | -1): Prim[] => [
  lf('base', x, -8, x + dir * 34, -5, 14, dir * -2),
  lf('base', x, -10, x + dir * 22, -2, 12, dir * 3),
  el('base', x, -12, 24, 13),
  lw(`M${x + dir * 8} -18L${x + dir * 12} -6`, 0.6),
];

const zoltspore = form({
  id: 'zoltspore',
  family,
  batch: 'p16',
  plan: 'fungus',
  cls: 's',
  palette,
  pieces: [
    px('feet', 'legFN', 1, { role: 'feature' }, ...foot(-30, -1), ...foot(32, 1)),
    px(
      'stem',
      'body',
      2,
      { surface: 'matte' },
      pa('base', 'M-38 -144Q-44 -104 -58 -66Q-72 -22 -44 -12L46 -12Q72 -22 60 -66Q46 -104 38 -144Z'),
      sub(
        pa(
          'base',
          'M-66 -40Q-58 -54 -46 -44Q-36 -56 -24 -46Q-12 -58 0 -48Q12 -58 24 -46Q36 -56 48 -44Q60 -54 68 -40Q72 -18 46 -12L-44 -12Q-70 -18 -66 -40Z',
        ),
        0.5,
      ),
      lw('M-22 -110Q-28 -90 -26 -70', 0.6),
      lw('M26 -110Q30 -90 28 -70', 0.6),
      lw('M-6 -66Q4 -60 14 -66', 0.8),
      ca('base', -52, -76, -80, -52, 10, 8),
      ...claws(
        'base',
        [
          [-82, -48],
          [-76, -44],
        ],
        12,
        120,
        -0.3,
      ),
      ca('base', 54, -76, 82, -50, 10, 8),
      ...claws(
        'base',
        [
          [84, -46],
          [78, -42],
        ],
        12,
        60,
        0.3,
      ),
    ),
    px(
      'cap',
      'crest',
      3,
      { surface: 'glossy' },
      wart(-54, -200, 12),
      wart(-6, -220, 13),
      wart(44, -206, 11),
      pa('second', 'M-92 -146Q-90 -218 0 -220Q90 -218 92 -146Q0 -128 -92 -146Z'),
      sub(ci('base', -26, -188, 10), 0.45),
      sub(ci('base', 22, -180, 9), 0.45),
      sub(ci('base', 62, -166, 8), 0.45),
      sub(ci('base', -68, -164, 8), 0.45),
      sub(pa('extra', 'M-86 -146Q0 -128 86 -146Q78 -128 0 -118Q-78 -128 -86 -146Z'), 0.5),
      lw('M-54 -134L-48 -124', 0.6),
      lw('M-18 -128L-16 -120', 0.6),
      lw('M18 -128L16 -120', 0.6),
      lw('M54 -134L48 -124', 0.6),
    ),
    px(
      'sparks',
      'crest',
      4,
      { surface: 'gel', role: 'hook' },
      bolt(
        [
          [84, -144],
          [104, -130],
          [96, -120],
          [120, -100],
        ],
        14,
        10,
      ),
      bolt(
        mx([
          [84, -144],
          [104, -130],
          [96, -120],
          [120, -100],
        ]),
        14,
        10,
      ),
      bolt(
        [
          [58, -134],
          [64, -116],
          [56, -110],
          [66, -90],
        ],
        13,
        10,
      ),
      bolt(
        mx([
          [58, -134],
          [64, -116],
          [56, -110],
          [66, -90],
        ]),
        13,
        10,
      ),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [-12, -90],
      [16, -90],
    ],
    size: 22,
    iris: 'second',
  },
  head: [0, -92],
  mouth: [4, -66],
  center: [0, -80],
  motion: motion('sway', 'slam', 0.45, 0.03),
  anatomy: ['legs', 'roots', 'hands'],
  hook: 'zigzag yellow sparks crackling from the gills under its violet cap',
  k: 0.95,
  dy: -2,
});

export default {
  provenance: provenance('content/families/zoltspore/brief.ts', 'p16', 1),
  arts: [zoltspore],
} satisfies FormArtModule;
