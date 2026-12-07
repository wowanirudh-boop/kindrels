import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, el, form, jointLeg, lf, lw, motion, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'fifecada';
/** Teal-green body, pale drum organs and belly, amber wings, dark legs and eye rims. */
const palette = { base: '#3FA58C', second: '#CDEFE2', accent: '#F2B84B', extra: '#1F3A36' };

/** A roof-folded wing: an amber membrane with a pale trailing edge and dark veins. */
const wing = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  w: number,
  bend: number,
  veins: string[],
): Prim[] => [
  lf('accent', x1, y1, x2, y2, w, bend),
  sub(
    lf('second', x1 - (x1 - x2) * 0.45, y1 - (y1 - y2) * 0.45 + w * 0.2, x2 + 4, y2, w * 0.28, bend * 0.4),
    0.45,
  ),
  ...veins.map((v) => lw(v, 0.65)),
];

/** The singing side: ribs across the abdomen and a row of pale round drum organs (tymbals). */
const stops = (pts: [number, number, number][]): Prim[] =>
  pts.map(([x, y, r]) => sub(ci('second', x, y, r), 0.5));
const ribs = (xs: number[], y0: number, y1: number): Prim[] =>
  xs.map((x) => lw(`M${x + 4} ${y0}Q${x - 4} ${(y0 + y1) / 2} ${x + 2} ${y1}`, 0.7));

const fifecada = form({
  id: 'fifecada',
  family,
  plan: 'insect',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...jointLeg(
        'extra',
        [
          [50, -80],
          [72, -58],
          [80, -6],
        ],
        5,
      ),
      ...jointLeg(
        'extra',
        [
          [34, -72],
          [50, -44],
          [46, -6],
        ],
        5,
      ),
      ...jointLeg(
        'extra',
        [
          [18, -70],
          [6, -40],
          [-4, -6],
        ],
        5,
      ),
    ),
    px(
      'wingF',
      'wingF',
      2,
      { surface: 'glossy' },
      lf('accent', 28, -150, -108, -106, 40, -8),
      lw('M18 -148Q-40 -146 -96 -112', 0.6),
    ),
    px(
      'abdomen',
      'body',
      3,
      {
        role: 'hook',
        marking: { kind: 'bands', fill: 'second', n: 1, size: 0.16, angle: 90, area: [0, 0.82, 1, 1] },
      },
      el('base', -40, -66, 66, 42, -4),
      sub(el('base', -102, -60, 14, 18, -10), 0.45),
      ...ribs([-92, -71, -49, -26], -100, -30),
      ...stops([
        [-82, -60, 9],
        [-60, -58, 10],
        [-37, -58, 10.5],
        [-14, -60, 10],
      ]),
    ),
    px(
      'thorax',
      'body',
      4,
      {},
      el('base', 26, -92, 34, 34),
      sub(el('base', 46, -92, 18, 28, 10), 0.45),
      lw('M10 -122Q26 -104 14 -66', 0.7),
      lw('M4 -114Q20 -106 32 -118', 0.6),
    ),
    px(
      'wing',
      'wingN',
      5,
      { surface: 'glossy', role: 'feature' },
      ...wing(30, -134, -124, -86, 44, -10, [
        'M22 -132Q-40 -128 -110 -94',
        'M-8 -120Q-40 -108 -64 -102',
        'M-40 -126L-64 -112',
        'M-74 -110L-92 -98',
      ]),
    ),
    px(
      'head',
      'head',
      6,
      {},
      el('base', 74, -98, 26, 30, 6),
      sub(ci('extra', 66, -110, 15), 0.5),
      sub(ci('extra', 90, -114, 13), 0.5),
      ca('extra', 80, -74, 70, -56, 5.5, 5),
      lw('M92 -90Q98 -82 94 -74', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      7,
      ...jointLeg(
        'extra',
        [
          [58, -76],
          [88, -60],
          [94, -6],
        ],
        7,
        { hook: 'extra', knees: true },
      ),
      ...jointLeg(
        'extra',
        [
          [40, -68],
          [58, -42],
          [56, -6],
        ],
        5.5,
        { hook: 'extra' },
      ),
      ...jointLeg(
        'extra',
        [
          [22, -66],
          [8, -38],
          [-10, -6],
        ],
        5.5,
        { hook: 'extra' },
      ),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [66, -110],
      [90, -114],
    ],
    size: 24,
  },
  head: [74, -98],
  mouth: [72, -60],
  center: [-20, -76],
  motion: motion('bob', 'pounce', 0.7, 0.025),
  anatomy: ['legs', 'wings'],
  hook: 'a ribbed singing side with a row of pale round drum organs under amber roof-folded wings',
  batch: 'p04',
});

export default {
  provenance: provenance('content/families/fifecada/brief.ts', 'p04', 1),
  arts: [fifecada],
} satisfies FormArtModule;
