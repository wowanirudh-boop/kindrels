import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, el, form, limb, lw, motion, pa, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'dunlurk';
/** Dun-grey lizard skin, cream belly and throat, ochre claws and tail bands, slate scales. */
const palette = { base: '#8C8478', second: '#E9DAB8', accent: '#C47A34', extra: '#5F6673' };
const skin = { surface: 'matte' } as const;
const stone = { surface: 'stone' } as const;
const rd = Math.round;
type XY = [number, number];

/** An angular slate pebble scale of radius r, as a faceted sub-part. */
const pebble = (x: number, y: number, r: number, a = 0): Prim => {
  const pts: number[] = [];
  const k = [1, 0.8, 1.05, 0.85, 0.95, 0.75];
  for (let i = 0; i < 6; i++) {
    const t = ((a + i * 60) * Math.PI) / 180;
    pts.push(rd(x + Math.cos(t) * r * (k[i] ?? 1)), rd(y + Math.sin(t) * r * (k[i] ?? 1)));
  }
  return sub(po('extra', ...pts), 0.45);
};

/** A splayed lizard leg: elbow or knee raised out to the side, a clawed foot flat on the stone. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, dir: 1 | -1 = 1, far = false) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.72,
    fill: 'base',
    foot: 'paw',
    toes: 3,
    footLen: t * 2.8,
    dir,
    ...(far ? {} : { claws: 'accent' as const }),
  });

/**
 * The wide, blunt crevice-lizard head (facing right) around (x, y): a flat crown, a rounded blunt
 * snout, a long mouth seam, a nostril and a heavy jowl. `tilt` turns it (degrees, + = nose down).
 */
const head = (x: number, y: number, s: number, tilt = 0): Prim[] => {
  const a = (tilt * Math.PI) / 180;
  const P = (dx: number, dy: number) =>
    `${rd(x + (dx * Math.cos(a) - dy * Math.sin(a)) * s)} ${rd(y + (dx * Math.sin(a) + dy * Math.cos(a)) * s)}`;
  return [
    pa(
      'base',
      `M${P(-34, 12)}C${P(-38, -10)} ${P(-18, -22)} ${P(4, -21)}C${P(22, -20)} ${P(36, -13)} ${P(41, -3)}C${P(45, 6)} ${P(40, 14)} ${P(28, 16)}C${P(12, 19)} ${P(-14, 22)} ${P(-34, 12)}Z`,
    ),
    lw(`M${P(40, 6)}Q${P(16, 10)} ${P(-14, 8)}`, 1),
    lw(`M${P(35, -7)}L${P(38, -6)}`, 0.8),
    lw(`M${P(-22, -16)}Q${P(-8, -12)} ${P(6, -17)}`, 0.6),
  ];
};

/** Loose skin folds at the neck and jowl: overlapping crescent folds below and behind the jaw. */
const folds = (x: number, y: number, s: number): Prim[] => [
  sub(el('base', rd(x - 2 * s), rd(y + 14 * s), rd(15 * s), rd(8 * s), -14), 0.5),
  lw(
    `M${rd(x - 20 * s)} ${rd(y - 8 * s)}Q${rd(x - 26 * s)} ${rd(y + 6 * s)} ${rd(x - 18 * s)} ${rd(y + 18 * s)}`,
    0.8,
  ),
  lw(
    `M${rd(x - 8 * s)} ${rd(y - 6 * s)}Q${rd(x - 14 * s)} ${rd(y + 6 * s)} ${rd(x - 6 * s)} ${rd(y + 18 * s)}`,
    0.8,
  ),
  lw(
    `M${rd(x - 32 * s)} ${rd(y - 6 * s)}Q${rd(x - 38 * s)} ${rd(y + 6 * s)} ${rd(x - 30 * s)} ${rd(y + 16 * s)}`,
    0.7,
  ),
];

const dunlurk = form({
  id: 'dunlurk',
  family,
  plan: 'saurian',
  cls: 's',
  palette,
  surface: 'matte',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      skin,
      ...leg([36, -42], [56, -42], [64, -10], 10, 1, true),
      ...leg([-46, -30], [-70, -42], [-82, -10], 10, -1, true),
    ),
    px(
      'tail',
      'tail1',
      2,
      { ...skin, marking: { kind: 'bands', fill: 'accent', n: 4, size: 0.2, area: [0, 0, 0.9, 1] } },
      pa(
        'base',
        tube([
          [-52, -28, 20],
          [-78, -20, 17],
          [-98, -20, 14],
          [-108, -32, 11],
        ]),
      ),
      ci('base', -108, -32, 11),
      lw('M-84 -36Q-80 -20 -84 -4', 0.6),
      lw('M-100 -33Q-96 -20 -100 -7', 0.6),
    ),
    px(
      'body',
      'body',
      3,
      { ...skin, belly: { fill: 'second', depth: 0.3 } },
      pa(
        'base',
        'M-66 -24C-68 -42 -40 -52 -4 -58C24 -64 46 -66 52 -50C58 -34 44 -16 20 -12C-14 -6 -64 -6 -66 -24Z',
      ),
      lw('M-54 -18Q-14 -14 30 -24', 0.7),
      lw('M28 -56Q22 -40 30 -24', 0.6),
      lw('M14 -58Q8 -42 16 -26', 0.6),
    ),
    px(
      'pebbles',
      'crest',
      4,
      { ...stone, role: 'feature' },
      pebble(-48, -42, 8, 10),
      pebble(-32, -48, 9, 40),
      pebble(-15, -53, 9, 0),
      pebble(2, -57, 9, 30),
      pebble(-38, -31, 6, 20),
      pebble(-21, -37, 6, 50),
      pebble(-4, -42, 6, 5),
    ),
    px(
      'legs',
      'legFN',
      5,
      skin,
      ...leg([30, -36], [50, -36], [56, -8], 11),
      ...leg([-40, -24], [-62, -38], [-74, -8], 12, -1),
    ),
    px(
      'head',
      'head',
      6,
      { ...skin, role: 'hook' },
      ca('base', 30, -48, 50, -72, 22, 18),
      ...folds(52, -68, 0.9),
      ...head(74, -84, 1.02, -6),
    ),
  ],
  eyes: {
    style: 'keen',
    lidFill: 'base',
    at: [
      [70, -90],
      [85, -92],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [74, -84],
  mouth: [114, -82],
  center: [-8, -34],
  motion: motion('breathe', 'lunge', 0.35, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a wide, blunt lizard head over loose neck folds, on a flat body with splayed clawed legs',
  k: 0.94,
  dy: -1.5,
  batch: 'p03',
});

/**
 * Pebble scales set in the stretched skin of the puffed body ellipse (cx, cy, rx, ry): a spine row
 * of large slate pebbles standing proud of the outline, and a flank row of smaller ones, each with
 * bare skin between.
 */
const spinePebbles = (cx: number, cy: number, rx: number, ry: number): Prim[] => {
  const out: Prim[] = [];
  const rows: [number, number, number, number, number][] = [
    // [scale of the ellipse, start angle, end angle, count, pebble radius]
    [0.96, -158, -36, 6, 11],
    [0.68, -146, -60, 4, 8],
  ];
  rows.forEach(([k, a0, a1, n, r], c) => {
    for (let i = 0; i < n; i++) {
      const t = ((a0 + ((a1 - a0) * (i + 0.5 * c)) / (n - 1 + c)) * Math.PI) / 180;
      const j = ((i * 7 + c * 3) % 5) - 2;
      out.push(
        pebble(rd(cx + Math.cos(t) * rx * k), rd(cy + Math.sin(t) * ry * k), r + j * 0.6, i * 23 + c * 11),
      );
    }
  });
  return out;
};

/** Stretch lines on the gulped-up flank: short arcs following the skin pulled tight round the dome. */
const stretch = (cx: number, cy: number, rx: number, ry: number): Prim[] =>
  [
    [-150, -128, 0.5],
    [-120, -96, 0.42],
    [-70, -46, 0.45],
    [160, 176, 0.55],
  ].map(([a0, a1, k]) => {
    const P = (a: number) => {
      const t = (a * Math.PI) / 180;
      return `${rd(cx + Math.cos(t) * rx * (k as number))} ${rd(cy + Math.sin(t) * ry * (k as number))}`;
    };
    return lw(`M${P(a0 as number)}Q${P(((a0 as number) + (a1 as number)) / 2)} ${P(a1 as number)}`, 0.6);
  });

const dunbloat = form({
  id: 'dunbloat',
  family,
  plan: 'saurian',
  cls: 'm',
  palette,
  surface: 'matte',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      skin,
      ...leg([34, -64], [74, -78], [90, -12], 13, 1, true),
      ...leg([-62, -60], [-96, -76], [-108, -12], 13, -1, true),
    ),
    px(
      'tail',
      'tail1',
      2,
      { ...skin, marking: { kind: 'bands', fill: 'accent', n: 4, size: 0.2, area: [0, 0, 0.9, 1] } },
      pa(
        'base',
        tube([
          [-60, -60, 27],
          [-94, -56, 23],
          [-118, -64, 19],
          [-130, -84, 15],
        ]),
      ),
      ci('base', -130, -84, 15),
    ),
    px(
      'body',
      'body',
      3,
      { ...skin, belly: { fill: 'second', depth: 0.26 } },
      el('base', -14, -82, 68, 62),
      lw('M-72 -56Q-22 -34 38 -52', 0.6),
      ...stretch(-14, -82, 68, 62),
    ),
    px('pebbles', 'crest', 4, { ...stone, role: 'hook' }, ...spinePebbles(-14, -82, 68, 62)),
    px(
      'legs',
      'legFN',
      5,
      skin,
      ...leg([28, -50], [60, -66], [76, -10], 15),
      ...leg([-54, -46], [-86, -62], [-96, -10], 15, -1),
    ),
    px(
      'head',
      'head',
      6,
      { ...skin, role: 'feature' },
      ca('base', 34, -62, 62, -66, 24, 22),
      sub(el('second', 74, -54, 18, 10, -6), 0.5),
      ...folds(58, -52, 0.9),
      ...head(86, -72, 1.04, -2),
    ),
  ],
  eyes: {
    style: 'keen',
    lidFill: 'base',
    at: [
      [82, -82],
      [97, -83],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [86, -72],
  mouth: [128, -66],
  center: [-14, -78],
  motion: motion('breathe', 'slam', 0.3, 0.035),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a gulped-up dome of stretched skin with big slate pebble scales along the spine, braced on wide-spread legs',
  k: 0.86,
  batch: 'p03',
});

export default {
  provenance: provenance('content/families/dunlurk/brief.ts', 'p03', 2),
  arts: growingStages([dunlurk, dunbloat], ['dunshade', 0, 1, 1, 0, 'm']),
} satisfies FormArtModule;
