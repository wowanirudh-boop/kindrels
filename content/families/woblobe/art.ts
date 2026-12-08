import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  el,
  form,
  lf,
  limb,
  lw,
  motion,
  type PieceOpts,
  pa,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'woblobe';
const batch = 'art2-d';
/**
 * Mud-olive hide with dark olive mottling, sand-gold throat and irises, river-blue fin webs.
 * No teal and no cream belly (B1 art pass 2: away from a teal, cream-bellied crocodile).
 */
const palette = { base: '#7A7044', second: '#D9BE84', accent: '#4E8EC2', extra: '#3A3420' } as const;
const skin = { surface: 'glossy' } as const;
type XY = [number, number];
const r = (v: number) => Math.round(v);

/** Hide with dark mottling and a narrow sand throat line. */
const hide = (seed: number, n: number): PieceOpts => ({
  ...skin,
  belly: { fill: 'second', depth: 0.2 },
  marking: { kind: 'dapples', fill: 'extra', n, size: 0.09, seed, area: [0.08, 0, 0.85, 0.5] },
});

/**
 * The three-lobed tail (the family hook): a fleshy stalk ending in three broad, rounded blue
 * paddles (upper, lower and a small middle lobe), each with one ray line. Rounded, never spiked.
 */
const tailFin = (x: number, y: number, s: number): Prim[] => [
  lf('accent', x, y, r(x - s * 0.95), r(y - s * 0.78), r(s * 0.7), -6),
  lf('accent', x, y, r(x - s * 0.95), r(y + s * 0.62), r(s * 0.64), 6),
  sub(lf('accent', x + 2, y, r(x - s * 1.18), r(y - s * 0.06), r(s * 0.46), 0), 0.5),
  ca('base', x + 14, y, x - s * 0.22, y, r(s * 0.24), r(s * 0.16)),
  lw(`M${r(x - s * 0.25)} ${r(y - s * 0.2)}L${r(x - s * 0.7)} ${r(y - s * 0.56)}`, 0.7),
  lw(`M${r(x - s * 0.25)} ${r(y + s * 0.16)}L${r(x - s * 0.7)} ${r(y + s * 0.44)}`, 0.7),
];

/** A fleshy lobe fin: an olive stalk ending in a rounded blue paddle. */
const lobeFin = (s: XY, e: XY, rad: number, len: number, ang: number): Prim[] => {
  const t = (ang * Math.PI) / 180;
  return [
    lf('accent', e[0], e[1], r(e[0] + Math.cos(t) * len), r(e[1] + Math.sin(t) * len), r(len * 0.62), 3),
    ca('base', s[0], s[1], e[0], e[1], rad, r(rad * 0.75)),
    lw(`M${e[0]} ${e[1]}L${r(e[0] + Math.cos(t) * len * 0.7)} ${r(e[1] + Math.sin(t) * len * 0.7)}`, 0.6),
  ];
};

/**
 * A smooth fin membrane along the back from `a` to `b`, rising `h` in `n` low rounded humps
 * (one soft fin, not a row of spikes).
 */
const backFin = (a: XY, b: XY, h: number, n: number): Prim => {
  let d = `M${a[0]} ${a[1] + 8}L${a[0]} ${a[1]}`;
  for (let i = 0; i < n; i++) {
    const x0 = a[0] + ((b[0] - a[0]) * i) / n;
    const y0 = a[1] + ((b[1] - a[1]) * i) / n;
    const x1 = a[0] + ((b[0] - a[0]) * (i + 1)) / n;
    const y1 = a[1] + ((b[1] - a[1]) * (i + 1)) / n;
    const hh = h * (1 - 0.25 * i);
    d += `C${r(x0)} ${r(y0 - hh * 1.3)} ${r(x1)} ${r(y1 - hh * 1.3)} ${r(x1)} ${r(y1)}`;
  }
  d += `L${b[0]} ${b[1] + 8}Z`;
  return pa('accent', d);
};

/**
 * The lateral skin fold along the flank (the "lobes"): a band from x0 to x1 whose top edge runs
 * at `y` and whose lower edge hangs in `n` rounded scallops `h` deep, with a seam on top.
 */
const folds = (x0: number, x1: number, y: number, n: number, h: number, rise = 0): Prim[] => {
  const step = (x1 - x0) / n;
  const yy = (x: number) => r(y + (rise * (x - x0)) / (x1 - x0));
  let d = `M${x0} ${yy(x0) - 4}L${x1} ${yy(x1) - 4}L${x1} ${yy(x1)}`;
  for (let i = n - 1; i >= 0; i--) {
    const xa = x0 + step * (i + 1);
    const xb = x0 + step * i;
    d += `C${r(xa)} ${yy(xa) + h} ${r(xb)} ${yy(xb) + h} ${r(xb)} ${yy(xb)}`;
  }
  return [sub(pa('base', `${d}Z`), 0.55), lw(`M${x0} ${yy(x0)}L${x1} ${yy(x1)}`, 0.7)];
};

/** A stubby splayed leg with a broad four-toed foot. */
const stub = (hip: XY, knee: XY, ankle: XY, t: number, dir: 1 | -1 = 1) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.72,
    fill: 'base',
    foot: 'paw',
    footLen: t * 2.4,
    toes: 4,
    dir,
  });

/** A wide, blunt, rounded mouth line curling up at the corner. */
const mouth = (x0: number, y0: number, x1: number, y1: number, sag = 5) =>
  lw(`M${x0} ${y0}Q${r((x0 + x1) / 2)} ${y1 + sag} ${x1} ${y1}Q${x1 - 4} ${y1 - 4} ${x1 - 6} ${y1 - 6}`, 1);

const woblobe = form({
  id: 'woblobe',
  family,
  plan: 'pinniped',
  cls: 's',
  palette,
  surface: 'glossy',
  batch,
  pieces: [
    px('finF', 'legFF', 1, skin, ...lobeFin([18, -46], [38, -14], 10, 20, 30)),
    px('tail', 'tail1', 1, { ...skin, role: 'hook' }, ...tailFin(-74, -28, 38)),
    px('dorsal', 'crest', 1, skin, backFin([-52, -50], [-2, -76], 20, 1)),
    px(
      'body',
      'body',
      2,
      hide(4, 6),
      pa(
        'base',
        tube([
          [-84, -26, 10],
          [-54, -32, 20],
          [-16, -42, 31],
          [24, -52, 36],
        ]),
      ),
    ),
    px('finB', 'legBN', 3, skin, ...lobeFin([-34, -26], [-22, -12], 8, 16, 20)),
    px(
      'head',
      'head',
      4,
      { ...skin, belly: { fill: 'second', depth: 0.26 } },
      el('base', 58, -68, 42, 37, -6),
      mouth(94, -60, 40, -50, 6),
      lw('M95 -78L98 -76', 0.6),
      lw('M30 -84Q42 -64 34 -42', 0.7),
    ),
    px('fin', 'legFN', 5, { ...skin, role: 'feature' }, ...lobeFin([30, -46], [54, -13], 11, 22, 22)),
  ],
  eyes: {
    style: 'round',
    at: [
      [56, -84],
      [78, -86],
    ],
    size: 25,
    iris: 'second',
  },
  head: [58, -68],
  mouth: [92, -58],
  center: [-8, -42],
  k: 1,
  dx: 10,
  motion: motion('breathe', 'slam', 0.45, 0.04),
  anatomy: ['fins', 'jaws', 'tail'],
  hook: 'a round-headed, mud-olive lobe-finned fish propped up on two fleshy blue-paddled fins, with a three-lobed tail',
});

const wobstride = form({
  id: 'wobstride',
  family,
  plan: 'pinniped',
  cls: 'm',
  palette,
  surface: 'glossy',
  batch,
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      skin,
      ...stub([30, -62], [50, -38], [46, -14], 13),
      ...stub([-50, -46], [-70, -28], [-64, -14], 13, -1),
    ),
    px('tail', 'tail1', 1, { ...skin, role: 'hook' }, ...tailFin(-92, -42, 42)),
    px('dorsal', 'crest', 1, skin, backFin([-66, -66], [16, -102], 13, 2)),
    px(
      'body',
      'body',
      2,
      hide(6, 7),
      pa(
        'base',
        tube([
          [-98, -42, 10],
          [-64, -50, 21],
          [-20, -60, 31],
          [22, -72, 33],
          [50, -84, 28],
        ]),
      ),
      ...folds(-62, 30, -44, 3, 16, -10),
    ),
    px('legsB', 'legBN', 3, skin, ...stub([-34, -48], [-56, -28], [-48, -14], 14, -1)),
    px(
      'head',
      'head',
      4,
      { ...skin, belly: { fill: 'second', depth: 0.3 } },
      el('base', 80, -98, 44, 30, -12),
      mouth(122, -100, 56, -78, 6),
      lw('M121 -116L124 -113', 0.6),
      lw('M50 -112Q60 -94 54 -74', 0.7),
    ),
    px(
      'legs',
      'legFN',
      5,
      { ...skin, role: 'feature' },
      ...stub([44, -64], [68, -40], [64, -14], 15),
      sub(lf('accent', 38, -58, 20, -38, 12, 3), 0.5),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [74, -109],
      [96, -112],
    ],
    size: 24,
    iris: 'second',
  },
  head: [80, -98],
  mouth: [118, -94],
  center: [-14, -60],
  k: 0.86,
  dx: 8,
  motion: motion('breathe', 'slam', 0.4, 0.035),
  anatomy: ['fins', 'jaws', 'tail', 'legs'],
  hook: 'the fins have become four stubby toed legs; a broad round head held up, fat flank folds and the three-lobed tail',
});

/** Short peg teeth along a jaw rim from x0 to x1 at y (pointing up with `dir` -1). */
const teeth = (x0: number, x1: number, y: number, n: number, dir: 1 | -1): Prim[] =>
  Array.from({ length: n }, (_, i) => {
    const x = r(x0 + ((x1 - x0) * i) / Math.max(1, n - 1));
    return sub(po('second', x - 5, y, x + 5, y, x, y + dir * 10), 0.4);
  });

const wobmaw = form({
  id: 'wobmaw',
  family,
  plan: 'pinniped',
  cls: 'l',
  palette,
  surface: 'glossy',
  batch,
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      skin,
      ...stub([40, -84], [60, -52], [56, -16], 17),
      ...stub([-62, -50], [-86, -32], [-78, -16], 16, -1),
    ),
    px('tail', 'tail1', 1, { ...skin, role: 'hook' }, ...tailFin(-112, -40, 50)),
    px('dorsal', 'crest', 1, skin, backFin([-84, -84], [8, -150], 15, 3)),
    px(
      'body',
      'body',
      2,
      hide(9, 8),
      pa(
        'base',
        tube([
          [-120, -40, 12],
          [-84, -52, 26],
          [-36, -74, 40],
          [8, -98, 46],
          [42, -116, 38],
        ]),
      ),
      ...folds(-80, 30, -46, 4, 18, -22),
    ),
    px('legsB', 'legBN', 3, skin, ...stub([-40, -54], [-66, -34], [-56, -16], 18, -1)),
    px(
      'jaw',
      'jaw',
      4,
      { ...skin, role: 'feature' },
      pa('extra', 'M50 -128L132 -150Q146 -122 130 -98L58 -108Z'),
      sub(el('second', 104, -114, 22, 8, -4), 0.4),
      el('base', 92, -98, 46, 15, 6),
      sub(el('second', 90, -92, 38, 8, 6), 0.4),
      ...teeth(98, 128, -110, 3, -1),
    ),
    px(
      'head',
      'head',
      5,
      skin,
      el('base', 90, -156, 50, 30, -12),
      ...teeth(98, 134, -136, 3, 1),
      lw('M136 -170L139 -166', 0.6),
      lw('M52 -168Q64 -150 58 -128', 0.7),
    ),
    px(
      'legs',
      'legFN',
      6,
      skin,
      ...stub([52, -86], [74, -54], [70, -16], 19),
      sub(lf('accent', 44, -80, 22, -56, 14, 3), 0.5),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [82, -168],
      [106, -171],
    ],
    size: 25,
    iris: 'second',
  },
  head: [88, -158],
  mouth: [124, -124],
  center: [-14, -80],
  k: 0.76,
  dx: 18,
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['fins', 'jaws', 'tail', 'legs'],
  hook: 'a huge mud-olive amphibian rearing on its front legs, its broad round head gaping in a short wide maw',
});

export default {
  provenance: provenance('content/families/woblobe/brief.ts', batch, 1),
  arts: [woblobe, wobstride, wobmaw],
} satisfies FormArtModule;
