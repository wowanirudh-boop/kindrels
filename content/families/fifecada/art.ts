import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, el, form, jointLeg, lf, lw, motion, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'fifecada';
/** Teal-green body, pale drum organs and belly, amber wings, dark legs and eye rims. */
const palette = { base: '#3FA58C', second: '#CDEFE2', accent: '#F2B84B', extra: '#2F5F57' };

/** A roof-folded wing: a pale clear membrane with an amber leading edge and amber vein bands, dark vein lines. */
const wing = (x1: number, y1: number, x2: number, y2: number, w: number, bend: number, veins: string[]): Prim[] => [
  lf('second', x1, y1, x2, y2, w, bend),
  sub(lf('accent', x1, y1 - 2, x1 + (x2 - x1) * 0.92, y1 + (y2 - y1) * 0.92 - w * 0.3, 13, bend * 0.6), 0.4),
  sub(lf('accent', x1 + (x2 - x1) * 0.3, y1 + (y2 - y1) * 0.3, x1 + (x2 - x1) * 0.8, y1 + (y2 - y1) * 0.8 + w * 0.05, 11, 0), 0.4),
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
      ...jointLeg('extra', [[48, -74], [76, -58], [92, -10]], 5.5),
      ...jointLeg('extra', [[30, -66], [52, -42], [60, -10]], 5),
      ...jointLeg('extra', [[14, -64], [-4, -40], [-14, -10]], 5),
    ),
    px('wingF', 'wingF', 2, { surface: 'glossy' }, lf('second', 30, -132, -116, -84, 40, -8), sub(lf('accent', 30, -134, -100, -100, 12, -6), 0.4)),
    px(
      'abdomen',
      'body',
      3,
      { role: 'hook', marking: { kind: 'bands', fill: 'second', n: 1, size: 0.16, angle: 90, area: [0, 0.84, 1, 1] } },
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
      el('base', 30, -86, 32, 32),
      sub(el('base', 48, -86, 17, 26, 10), 0.45),
      lw('M16 -114Q30 -98 18 -62', 0.7),
      lw('M10 -108Q24 -100 36 -112', 0.6),
    ),
    px(
      'wing',
      'wingN',
      5,
      { surface: 'glossy', role: 'feature' },
      ...wing(32, -120, -126, -60, 46, -10, ['M20 -112Q-40 -100 -112 -66', 'M-20 -96L-40 -80', 'M-58 -86L-76 -70', 'M-92 -76L-104 -64']),
    ),
    px(
      'head',
      'head',
      6,
      {},
      el('base', 76, -92, 26, 30, 6),
      sub(ci('extra', 68, -104, 15), 0.5),
      sub(ci('extra', 92, -108, 13), 0.5),
      ca('extra', 82, -68, 72, -50, 5.5, 5),
      lw('M94 -84Q100 -76 96 -68', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      7,
      ...jointLeg('extra', [[58, -70], [94, -60], [106, -10]], 7, { hook: 'extra', knees: true }),
      ...jointLeg('extra', [[40, -62], [64, -38], [74, -10]], 6, { hook: 'extra' }),
      ...jointLeg('extra', [[24, -60], [0, -34], [-24, -10]], 6, { hook: 'extra' }),
    ),
  ],
  eyes: { style: 'compound', at: [[68, -104], [92, -108]], size: 24 },
  head: [76, -92],
  mouth: [74, -54],
  center: [-10, -70],
  motion: motion('bob', 'pounce', 0.7, 0.025),
  anatomy: ['legs', 'wings'],
  hook: 'a ribbed singing side with a row of pale round drum organs under amber roof-folded wings',
  batch: 'p04',
});

export default {
  provenance: provenance('content/families/fifecada/brief.ts', 'p04', 1),
  arts: [fifecada],
} satisfies FormArtModule;
