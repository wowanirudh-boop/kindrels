import type { FormArtModule, Prim } from '../../../src/contracts/art';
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
      skin,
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
      [70, -94],
      [85, -96],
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
 * Flat stone plates laid in courses over the top of the puffed body ellipse (cx, cy, rx, ry), like
 * a dry-stone wall: each course a ring of plates along the curve, joints staggered course to
 * course. The outer course stands a little proud of the body and steps its outline.
 */
const wallPlates = (cx: number, cy: number, rx: number, ry: number): Prim[] => {
  const out: Prim[] = [];
  const courses: [number, number, number, number, number][] = [
    // [scale of the ellipse, start angle, end angle, plate count, plate depth]
    [1.1, -170, -24, 8, 20],
    [0.86, -156, -40, 6, 15],
    [0.66, -146, -54, 4, 13],
  ];
  courses.forEach(([k, a0, a1, n, h], c) => {
    const step = (a1 - a0) / n;
    for (let i = 0; i < n; i++) {
      const t0 = ((a0 + step * (i + 0.08 + (c % 2) * 0.35)) * Math.PI) / 180;
      const t1 = ((a0 + step * (i + 0.92 + (c % 2) * 0.35)) * Math.PI) / 180;
      if (t1 > (a1 * Math.PI) / 180 + 0.01) continue;
      const P = (t: number, kk: number): XY => [cx + Math.cos(t) * rx * kk, cy + Math.sin(t) * ry * kk];
      const j = ((i * 7 + c * 3) % 5) - 2;
      const [o0, o1] = [P(t0, k), P(t1, k)];
      const kin = k - (h + j) / ry;
      const [i1, i0] = [P(t1, kin), P(t0, kin)];
      out.push(
        sub(po(c === 0 ? 'extra' : 'base', ...[o0, o1, i1, i0].flatMap(([x, y]) => [rd(x), rd(y)])), 0.45),
      );
    }
  });
  return out;
};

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
      ...leg([36, -66], [76, -80], [92, -12], 13, 1, true),
      ...leg([-66, -60], [-100, -76], [-112, -12], 13, -1, true),
    ),
    px(
      'tail',
      'tail1',
      2,
      { ...skin, marking: { kind: 'bands', fill: 'accent', n: 4, size: 0.2, area: [0, 0, 0.85, 1] } },
      pa(
        'base',
        tube([
          [-62, -40, 26],
          [-94, -28, 22],
          [-118, -24, 18],
          [-134, -32, 14],
        ]),
      ),
      ci('base', -134, -32, 14),
    ),
    px(
      'body',
      'body',
      3,
      { ...skin, belly: { fill: 'second', depth: 0.24 } },
      el('base', -18, -80, 74, 64),
      lw('M-78 -54Q-24 -30 40 -50', 0.6),
    ),
    px('plates', 'crest', 4, { ...stone, role: 'hook' }, ...wallPlates(-18, -80, 74, 64)),
    px(
      'legs',
      'legFN',
      5,
      skin,
      ...leg([30, -52], [64, -70], [82, -10], 15),
      ...leg([-56, -46], [-90, -62], [-100, -10], 15, -1),
    ),
    px(
      'head',
      'head',
      6,
      { ...skin, belly: { fill: 'second', depth: 0.3 } },
      el('second', 66, -26, 26, 16, -10),
      ...head(86, -42, 1.08, 14),
    ),
  ],
  eyes: {
    style: 'keen',
    lidFill: 'base',
    lid: 0.25,
    at: [
      [84, -52],
      [98, -49],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [86, -42],
  mouth: [128, -26],
  center: [-18, -76],
  motion: motion('breathe', 'slam', 0.3, 0.035),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a gulped-up dome of a body under flat stone plates laid in courses like a dry-stone wall',
  k: 0.86,
  batch: 'p03',
});

export default {
  provenance: provenance('content/families/dunlurk/brief.ts', 'p03', 2),
  arts: [dunlurk, dunbloat],
} satisfies FormArtModule;
