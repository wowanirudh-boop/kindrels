import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, el, form, lw, motion, pa, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'nectwade';
/** Murky slate-teal skin, pale silt belly, pearl-aqua eggs, a warm amber for star fingertips and irises. */
const palette = { base: '#3F6B66', second: '#D6CFAE', accent: '#A9DCD3', extra: '#E08A3C' };
const skin = { surface: 'glossy', belly: { fill: 'second', depth: 0.3 } } as const;
type XY = [number, number];
const r = (v: number) => Math.round(v);

/** A tiny four-pointed star at a fingertip. */
const star = (x: number, y: number, s: number) =>
  sub(
    po(
      'extra',
      x + s,
      y,
      r(x + s * 0.3),
      r(y + s * 0.3),
      x,
      y + s,
      r(x - s * 0.3),
      r(y + s * 0.3),
      x - s,
      y,
      r(x - s * 0.3),
      r(y - s * 0.3),
      x,
      y - s,
      r(x + s * 0.3),
      r(y - s * 0.3),
    ),
    0.4,
  );

/** Long thin fingers from the wrist (x, y), each ending in a little star. */
const fingers = (x: number, y: number, tips: XY[], t: number, s: number) =>
  tips.flatMap(([tx, ty]) => [ca('base', x, y, tx, ty, t, t * 0.9), star(tx, ty, s)]);

/** A webbed hind foot: a fan of web from the ankle to the toe tips, with toe seams. */
const webFoot = (ax: number, ay: number, tips: XY[]) => {
  const pts = tips.flat();
  return [
    sub(po('base', ax, ay, ...pts), 0.5),
    ...tips.map(([x, y]) => lw(`M${ax} ${ay}L${r(ax + (x - ax) * 0.85)} ${r(ay + (y - ay) * 0.85)}`, 0.6)),
  ];
};

/**
 * Honeycomb pockets sunk into the back: rows of round pockets in pearl-aqua (the eggs), each with
 * a fine lid line, over the given centres.
 */
const pockets = (at: XY[], rad: number) =>
  at.flatMap(([x, y]) => [
    sub(ci('accent', x, y, rad), 0.45),
    lw(
      `M${r(x - rad * 0.8)} ${r(y - rad * 0.35)}Q${x} ${r(y - rad * 1.05)} ${r(x + rad * 0.8)} ${r(y - rad * 0.35)}`,
      0.6,
    ),
  ]);

/** A toadlet peeking out of a back pocket: a little flat triangular head with two dot eyes. */
const toadlet = (x: number, y: number, s: number) => [
  sub(
    pa(
      'base',
      `M${r(x - 12 * s)} ${y}Q${r(x - 10 * s)} ${r(y - 14 * s)} ${x} ${r(y - 15 * s)}Q${r(x + 14 * s)} ${r(y - 12 * s)} ${r(x + 18 * s)} ${r(y - 3 * s)}Q${r(x + 4 * s)} ${r(y + 3 * s)} ${r(x - 12 * s)} ${y}Z`,
    ),
    0.5,
  ),
  sub(
    pa(
      'second',
      `M${r(x - 8 * s)} ${r(y - 1 * s)}Q${r(x + 4 * s)} ${r(y - 6 * s)} ${r(x + 16 * s)} ${r(y - 3 * s)}Q${r(x + 4 * s)} ${r(y + 2 * s)} ${r(x - 8 * s)} ${r(y - 1 * s)}Z`,
    ),
    0.4,
  ),
  sub(ci('extra', r(x - 1 * s), r(y - 10 * s), 7), 0.4),
  sub(ci('extra', r(x + 9 * s), r(y - 9 * s), 7), 0.4),
];

const nectwade = form({
  id: 'nectwade',
  family,
  batch: 'P10',
  plan: 'saurian',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    // Far limbs, sprawled up past the back: the hind leg kicked back, the arm reaching forward.
    pc(
      'legsF',
      'legFF',
      1,
      el('base', -70, -86, 30, 17, -48),
      ca('base', -86, -104, -114, -106, 10, 8),
      ...webFoot(-114, -106, [
        [-130, -136],
        [-142, -124],
        [-144, -108],
      ]),
      ca('base', 40, -76, 60, -100, 7, 6),
      ...fingers(
        60,
        -100,
        [
          [62, -128],
          [76, -126],
          [86, -114],
        ],
        6.6,
        8,
      ),
    ),
    px(
      'body',
      'body',
      3,
      skin,
      el('base', -10, -62, 80, 24, -4),
      sub(el('base', -12, -68, 70, 14, -4), 0.45),
    ),
    px(
      'pockets',
      'body',
      4,
      { role: 'hook' },
      ...pockets(
        [
          [-54, -80],
          [-30, -85],
          [-6, -88],
          [18, -86],
          [-42, -68],
          [-18, -71],
          [6, -72],
        ],
        9,
      ),
    ),
    // Near limbs, sprawled down: the hind leg stretched back in a kick, the arm reaching forward.
    pc(
      'legs',
      'legFN',
      5,
      ca('base', -94, -42, -114, -52, 11, 8),
      sub(el('base', -66, -48, 36, 19, -8), 0.55),
      lw('M-56 -62Q-84 -64 -100 -46', 0.6),
      ...webFoot(-114, -52, [
        [-142, -70],
        [-150, -50],
        [-142, -30],
      ]),
      ca('base', 50, -48, 74, -26, 8, 6),
      ...fingers(
        74,
        -26,
        [
          [102, -30],
          [104, -14],
          [88, -6],
        ],
        6.6,
        8,
      ),
    ),
    px(
      'head',
      'head',
      6,
      { ...skin, belly: { fill: 'second', depth: 0.34 } },
      pa('base', 'M42 -88Q84 -86 120 -66Q124 -60 118 -56Q84 -42 44 -40Q30 -64 42 -88Z'),
      lw('M118 -60Q84 -52 56 -54', 0.8),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [74, -80],
      [92, -76],
    ],
    size: 21,
    iris: 'extra',
  },
  head: [76, -66],
  mouth: [118, -60],
  center: [-10, -62],
  motion: motion('swim', 'lunge', 0.35, 0.035),
  anatomy: ['legs', 'jaws'],
  hook: 'a leaf-thin flat toad with pearl eggs sunk in honeycomb pockets across its back',
  k: 0.86,
  dx: 12,
  dy: -4,
});

const nectopond = form({
  id: 'nectopond',
  family,
  batch: 'P10',
  plan: 'saurian',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    // Far limbs: the folded hind knee poking up behind the back, the arm planted with fingers spread.
    pc(
      'legsF',
      'legFF',
      1,
      el('base', -80, -76, 36, 20, -62),
      ca('base', -94, -102, -118, -78, 12, 10),
      ...webFoot(-118, -78, [
        [-130, -106],
        [-144, -88],
        [-140, -64],
      ]),
      ca('base', 58, -46, 72, -14, 9, 8),
      ...fingers(
        72,
        -14,
        [
          [54, -6],
          [64, -5],
          [84, -5],
        ],
        7.2,
        8,
      ),
    ),
    px(
      'body',
      'body',
      3,
      skin,
      el('base', -10, -48, 96, 38, -3),
      sub(el('base', -14, -56, 86, 20, -3), 0.45),
    ),
    px(
      'brood',
      'body',
      4,
      { role: 'hook' },
      ...pockets(
        [
          [-80, -62],
          [-38, -64],
          [4, -66],
          [40, -64],
          [-60, -50],
          [-18, -52],
          [22, -52],
        ],
        11,
      ),
      ...toadlet(-74, -88, 1.9),
      ...toadlet(-28, -100, 2.1),
      ...toadlet(18, -94, 1.9),
    ),
    // Near limbs: a broad flat haunch with the long webbed foot splayed back, the arm planted wide.
    pc(
      'legs',
      'legFN',
      5,
      ca('base', -100, -26, -104, -12, 12, 10),
      sub(el('base', -70, -32, 46, 24, 8), 0.55),
      lw('M-42 -50Q-80 -54 -108 -28', 0.6),
      ...webFoot(-104, -12, [
        [-130, -26],
        [-140, -10],
        [-126, -2],
      ]),
      ca('base', 84, -36, 100, -12, 10, 8),
      ...fingers(
        100,
        -12,
        [
          [126, -18],
          [132, -6],
          [112, -4],
        ],
        7.4,
        9,
      ),
    ),
    px(
      'head',
      'head',
      6,
      { ...skin, belly: { fill: 'second', depth: 0.3 } },
      pa('base', 'M54 -84Q100 -80 136 -50Q140 -42 132 -38Q98 -22 58 -24Q40 -54 54 -84Z'),
      lw('M132 -44Q100 -34 72 -36', 0.8),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [90, -70],
      [108, -64],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [92, -54],
  mouth: [132, -44],
  center: [-10, -46],
  motion: motion('breathe', 'lunge', 0.3, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a broad, very flat toad whose honeycomb back pockets hold peeking toadlets',
  k: 0.78,
  dx: 2,
  dy: -5,
});

export default {
  provenance: provenance('content/families/nectwade/brief.ts', 'P10', 2),
  arts: growingStages([nectwade, nectopond], ['nectstride', 0, 1, 0, 2, 'm']),
} satisfies FormArtModule;
