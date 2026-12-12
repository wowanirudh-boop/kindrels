import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, el, form, jointLeg, lf, lw, motion, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'fifecada';
/** Teal-green body, pale drum organs and belly, amber wings, dark legs and eye rims. */
const palette = { base: '#3FA58C', second: '#CDEFE2', accent: '#F2B84B', extra: '#2F5F57' };

/** A roof-folded wing: a pale clear membrane with an amber leading edge and amber vein bands, dark vein lines. */
const wing = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  w: number,
  bend: number,
  veins: string[],
): Prim[] => [
  lf('second', x1, y1, x2, y2, w, bend),
  sub(lf('accent', x1, y1 - 2, x1 + (x2 - x1) * 0.92, y1 + (y2 - y1) * 0.92 - w * 0.3, 13, bend * 0.6), 0.4),
  sub(
    lf(
      'accent',
      x1 + (x2 - x1) * 0.3,
      y1 + (y2 - y1) * 0.3,
      x1 + (x2 - x1) * 0.8,
      y1 + (y2 - y1) * 0.8 + w * 0.05,
      11,
      0,
    ),
    0.4,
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
          [48, -84],
          [74, -64],
          [86, -5],
        ],
        5,
      ),
      ...jointLeg(
        'extra',
        [
          [30, -72],
          [52, -44],
          [58, -5],
        ],
        5,
      ),
      ...jointLeg(
        'extra',
        [
          [14, -68],
          [-4, -40],
          [-14, -5],
        ],
        5,
      ),
    ),
    px(
      'wingF',
      'wingF',
      2,
      { surface: 'glossy' },
      lf('second', 32, -146, -108, -88, 40, -8),
      sub(lf('accent', 32, -148, -94, -104, 12, -6), 0.4),
    ),
    px(
      'abdomen',
      'body',
      3,
      {
        role: 'hook',
        marking: { kind: 'bands', fill: 'second', n: 1, size: 0.16, angle: 90, area: [0, 0.84, 1, 1] },
      },
      el('base', -26, -56, 58, 38, -4),
      sub(el('base', -80, -50, 12, 16, -10), 0.45),
      ...ribs([-70, -50, -30, -10], -88, -24),
      ...stops([
        [-62, -46, 8.5],
        [-41, -45, 9.5],
        [-19, -46, 9.5],
        [2, -48, 9],
      ]),
    ),
    px(
      'thorax',
      'body',
      4,
      {},
      el('base', 32, -96, 32, 34),
      sub(el('base', 50, -98, 17, 26, 10), 0.45),
      lw('M18 -126Q32 -108 20 -66', 0.7),
      lw('M12 -120Q26 -112 38 -124', 0.6),
    ),
    px(
      'wing',
      'wingN',
      5,
      { surface: 'glossy', role: 'feature' },
      ...wing(34, -132, -118, -60, 46, -10, [
        'M22 -124Q-40 -108 -106 -66',
        'M-18 -102L-36 -84',
        'M-54 -90L-70 -74',
        'M-86 -78L-98 -66',
      ]),
    ),
    px(
      'head',
      'head',
      6,
      {},
      el('base', 76, -106, 26, 30, 6),
      sub(ci('extra', 68, -118, 15), 0.5),
      sub(ci('extra', 92, -122, 13), 0.5),
      ca('extra', 82, -82, 72, -64, 5.5, 5),
      lw('M94 -98Q100 -90 96 -82', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      7,
      ...jointLeg(
        'extra',
        [
          [58, -80],
          [90, -66],
          [98, -5],
        ],
        6.5,
        { hook: 'extra', knees: true },
      ),
      ...jointLeg(
        'extra',
        [
          [40, -70],
          [64, -40],
          [72, -5],
        ],
        5.5,
        { hook: 'extra' },
      ),
      ...jointLeg(
        'extra',
        [
          [24, -66],
          [0, -36],
          [-22, -5],
        ],
        5.5,
        { hook: 'extra' },
      ),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [68, -118],
      [92, -122],
    ],
    size: 24,
  },
  head: [76, -106],
  mouth: [74, -66],
  center: [-10, -70],
  motion: motion('bob', 'pounce', 0.7, 0.025),
  anatomy: ['legs', 'wings'],
  hook: 'a ribbed singing side with a row of pale round drum organs under amber roof-folded wings',
  batch: 'p04',
});

export default {
  provenance: provenance('content/families/fifecada/brief.ts', 'p04', 1),
  arts: growingStages([fifecada], ['reedcall', 4, 1, 5, -1, 's'], ['fifepip', 14, 1, 5, -1, 'xs']),
} satisfies FormArtModule;
