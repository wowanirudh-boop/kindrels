import type { FormArtModule, MarkingSpec, PaletteSlot } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  jointLeg,
  lf,
  ln,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  spadeClaws,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

type XY = [number, number];
const family = 'hexember';
const ORANGE = '#EE7A2B';
const COAL = '#3B2A2E';
const EMBER = '#FFD24A';

/** The family anchor: a row of round glowing ember spots. */
const ember = (fill: PaletteSlot, n: number, seed: number, area: MarkingSpec['area']): MarkingSpec => ({
  kind: 'spots',
  fill,
  n,
  size: 0.11,
  seed,
  area,
});

/** Three jointed legs, each [hip, knee, foot], with optional tarsal hooks. */
const legs = (fill: PaletteSlot, ls: [XY, XY, XY][], r: number, hook?: PaletteSlot) =>
  ls.flatMap((p) => jointLeg(fill, p, r, hook ? { hook, knees: true } : {}));

/** A star of `n` points (radial light points, sparks). */
function star(fill: PaletteSlot, x: number, y: number, r: number, n: number, inner = 0.45, rot = -90) {
  const pts: number[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = ((rot + (i * 180) / n) * Math.PI) / 180;
    const rr = i % 2 ? r * inner : r;
    pts.push(Math.round(x + Math.cos(a) * rr), Math.round(y + Math.sin(a) * rr));
  }
  return po(fill, ...pts);
}

/** A hexagon (frost plate, crystal facet). */
function hex(fill: PaletteSlot, x: number, y: number, r: number, rot = 0) {
  const pts: number[] = [];
  for (let i = 0; i < 6; i++) {
    const a = ((rot + i * 60) * Math.PI) / 180;
    pts.push(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r));
  }
  return po(fill, ...pts);
}

/** A zigzag band: a polyline with mitred joins, tapering from w0 to w1. */
function zig(fill: PaletteSlot, pts: XY[], w0: number, w1: number) {
  const left: number[] = [];
  const right: number[] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [x, y] = pts[i] as XY;
    const [ax, ay] = pts[Math.max(0, i - 1)] as XY;
    const [bx, by] = pts[Math.min(n - 1, i + 1)] as XY;
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const w = (w0 + ((w1 - w0) * i) / (n - 1)) / 2;
    left.push(Math.round(x - ((by - ay) / l) * w), Math.round(y + ((bx - ax) / l) * w));
    right.unshift(Math.round(y - ((bx - ax) / l) * w));
    right.unshift(Math.round(x + ((by - ay) / l) * w));
  }
  return po(fill, ...left, ...right);
}

/** Sickle jaws: two curved mandibles at the mouth. */
const sickles = (fill: PaletteSlot, x: number, y: number, len: number, a = -20) =>
  claws(
    fill,
    [
      [x, y - len * 0.18],
      [x - len * 0.1, y + len * 0.2],
    ],
    len,
    a,
    0.45,
  );

/* ---------------------------------------------------------------- Hexember (larva) */

const hexember = form({
  id: 'hexember',
  family,
  plan: 'insect',
  cls: 'xs',
  surface: 'glossy',
  batch: 'P06',
  palette: { base: ORANGE, second: COAL, accent: EMBER },
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...legs(
        'second',
        [
          [
            [30, -40],
            [46, -28],
            [48, -6],
          ],
          [
            [2, -38],
            [12, -24],
            [10, -6],
          ],
          [
            [-26, -36],
            [-32, -22],
            [-36, -6],
          ],
        ],
        7,
      ),
    ),
    px('cerci', 'body', 1, { role: 'feature' }, tuft('accent', [-84, -66], [-96, -154], 3, 38)),
    px(
      'body',
      'body',
      2,
      {},
      el('base', -72, -44, 34, 38, -10),
      sub(el('base', -40, -54, 34, 48), 0.5),
      sub(el('base', -6, -56, 28, 44), 0.5),
      sub(el('base', 20, -54, 22, 34), 0.5),
      lw('M-60 -12Q-44 -6 -26 -12', 0.6),
      lw('M-24 -12Q-8 -6 8 -12', 0.6),
    ),
    px(
      'coal',
      'body',
      3,
      { surface: 'stone', role: 'hook', marking: ember('accent', 5, 3, [0, 0, 1, 1]) },
      po('second', -110, -56, -98, -84, -72, -88, -58, -70, -78, -54),
      po('second', -66, -86, -54, -110, -26, -108, -18, -88, -42, -76),
      po('second', -24, -92, -10, -110, 14, -100, 14, -84, -4, -78),
      ln('M-40 -110L-38 -94L-46 -82'),
      ln('M2 -106L0 -94L8 -86'),
    ),
    px(
      'head',
      'head',
      4,
      {},
      ...sickles('second', 80, -104, 48, -68),
      el('base', 52, -78, 36, 30, -32),
      sub(po('second', 24, -94, 40, -114, 66, -114, 60, -100, 34, -86), 0.45),
      lw('M80 -66Q88 -72 88 -84', 0.7),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...legs(
        'second',
        [
          [
            [26, -36],
            [44, -22],
            [44, -6],
          ],
          [
            [-4, -34],
            [8, -20],
            [4, -6],
          ],
          [
            [-34, -32],
            [-44, -20],
            [-48, -6],
          ],
        ],
        7,
        'second',
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [62, -88],
      [78, -92],
    ],
    size: 20,
  },
  head: [52, -78],
  mouth: [86, -72],
  center: [-30, -56],
  k: 1,
  dx: 0,
  motion: motion('bob', 'pounce', 0.6, 0.04),
  anatomy: ['legs', 'jaws'],
  hook: 'a back of black coal plates glowing with ember spots',
});

/* ---------------------------------------------------------------- Hexhorn (bug) */

const hexhorn = form({
  id: 'hexhorn',
  family,
  plan: 'insect',
  cls: 'l',
  surface: 'chitin',
  batch: 'P06',
  palette: { base: '#E06A2A', second: COAL, accent: EMBER },
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...legs(
        'second',
        [
          [
            [50, -56],
            [78, -40],
            [84, -9],
          ],
          [
            [0, -56],
            [14, -34],
            [6, -9],
          ],
          [
            [-50, -56],
            [-80, -40],
            [-88, -9],
          ],
        ],
        8,
      ),
    ),
    px(
      'shell',
      'body',
      2,
      { marking: ember('accent', 4, 5, [0.1, 0.05, 0.8, 0.55]) },
      el('base', -24, -88, 90, 62, -4),
      ln('M48 -136Q-20 -148 -110 -84'),
      lw('M-106 -62Q-30 -40 50 -50', 0.7),
    ),
    px(
      'pronotum',
      'body',
      3,
      {},
      el('second', 64, -94, 40, 46, -14),
      pa('second', 'M60 -136C90 -152 118 -154 140 -146L134 -134C112 -136 96 -130 84 -116Z'),
      mk(lf('accent', 44, -124, 58, -104, 14, 4)),
      mk(lf('accent', 70, -122, 84, -98, 14, -4)),
      lw('M80 -80L92 -70', 0.7),
    ),
    px(
      'horn',
      'head',
      4,
      { role: 'hook' },
      pa(
        'base',
        tube([
          [118, -60, 19],
          [140, -88, 16],
          [152, -124, 13],
          [160, -162, 10],
          [174, -192, 7],
        ]),
      ),
      el('second', 110, -52, 26, 22, 10),
      ...sickles('second', 130, -34, 20, 30),
      mk(lf('accent', 132, -84, 146, -106, 13, 3)),
      mk(lf('accent', 150, -122, 158, -144, 13, -2)),
      lw('M136 -100L150 -94', 0.7),
      lw('M146 -128L160 -126', 0.7),
      lw('M152 -160L166 -164', 0.7),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...legs(
        'second',
        [
          [
            [62, -50],
            [96, -34],
            [102, -9],
          ],
          [
            [14, -48],
            [36, -28],
            [30, -9],
          ],
          [
            [-36, -48],
            [-66, -30],
            [-74, -9],
          ],
        ],
        10,
        'second',
      ),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [118, -60],
      [102, -66],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [110, -52],
  mouth: [132, -34],
  center: [-10, -86],
  k: 0.78,
  dx: -24,
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'jaws', 'horns'],
  hook: 'a curved ember-cracked horn over a heavy domed beetle',
});

/* ---------------------------------------------------------------- Hexglow (light) */

const hexglow = form({
  id: 'hexglow',
  family,
  plan: 'insect',
  cls: 'm',
  surface: 'chitin',
  batch: 'P06',
  palette: { base: '#EE8A30', second: COAL, accent: '#FFC93A', extra: '#FFF4B8' },
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...legs(
        'second',
        [
          [
            [56, -70],
            [78, -46],
            [82, -6],
          ],
          [
            [20, -70],
            [28, -40],
            [22, -6],
          ],
          [
            [-14, -70],
            [-32, -42],
            [-38, -6],
          ],
        ],
        7.4,
      ),
    ),
    px(
      'lantern',
      'body',
      2,
      { surface: 'gel', role: 'hook' },
      star('extra', -84, -112, 58, 8, 0.5, -78),
      el('accent', -72, -100, 38, 32, -34),
      sub(el('extra', -82, -108, 16, 13, -34), 0.45),
      lw('M-58 -124Q-48 -102 -52 -78', 0.7),
      lw('M-74 -134Q-62 -110 -68 -76', 0.7),
    ),
    px(
      'wing',
      'body',
      3,
      { role: 'feature' },
      lf('extra', 30, -112, -60, -178, 34, -10),
      lw('M18 -118L-44 -166', 0.6),
    ),
    px(
      'body',
      'body',
      4,
      { marking: ember('accent', 3, 7, [0.15, 0.0, 0.85, 0.55]) },
      el('base', -4, -96, 66, 28, -14),
      ln('M58 -112Q0 -118 -62 -82'),
      lw('M-60 -76Q-4 -70 54 -80', 0.6),
    ),
    px(
      'head',
      'head',
      5,
      {},
      ca('second', 100, -90, 128, -108, 7, 6),
      ca('second', 94, -98, 118, -128, 7, 6),
      el('second', 92, -78, 22, 20, 10),
      sub(el('base', 70, -100, 28, 20, -16), 0.5),
      ...sickles('second', 110, -62, 14, 30),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...legs(
        'second',
        [
          [
            [64, -74],
            [92, -48],
            [98, -6],
          ],
          [
            [30, -72],
            [44, -40],
            [38, -6],
          ],
          [
            [-4, -74],
            [-22, -40],
            [-26, -6],
          ],
        ],
        7.4,
        'second',
      ),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [100, -80],
      [86, -84],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [92, -78],
  mouth: [112, -62],
  center: [-10, -96],
  k: 0.86,
  dx: 8,
  motion: motion('hover', 'swoop', 0.5, 0.04),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'a gold lantern abdomen bursting with radial star points',
});

/* ---------------------------------------------------------------- Hexlace (bug) */

const laceWing = (x: number, y: number, tx: number, ty: number, w: number, bend: number) => {
  const mx = (x + tx) / 2;
  const my = (y + ty) / 2;
  return [
    lf('second', x, y, tx, ty, w, bend),
    lw(`M${x} ${y}Q${mx + bend} ${my} ${tx + (x - tx) * 0.08} ${ty + (y - ty) * 0.08}`, 0.6),
    lw(`M${mx} ${my}L${mx + (tx - x) * 0.12 + w * 0.3} ${my + (ty - y) * 0.12 + w * 0.15}`, 0.5),
  ];
};

const hexlace = form({
  id: 'hexlace',
  family,
  plan: 'insect',
  cls: 'm',
  surface: 'chitin',
  batch: 'P06',
  palette: { base: '#E0763A', second: '#F6E3C0', accent: EMBER, extra: COAL },
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...legs(
        'base',
        [
          [
            [56, -56],
            [74, -36],
            [78, -6],
          ],
          [
            [36, -56],
            [30, -32],
            [24, -6],
          ],
        ],
        7,
      ),
    ),
    px(
      'wingsF',
      'body',
      1,
      { marking: ember('accent', 3, 11, [0.3, 0, 1, 1]) },
      ...laceWing(28, -88, -96, -196, 40, -10),
      ...laceWing(20, -84, -118, -146, 36, -6),
    ),
    px(
      'abdomen',
      'body',
      2,
      { marking: { kind: 'bands', fill: 'extra', n: 4, size: 0.16, angle: 70 } },
      pa(
        'base',
        tube([
          [30, -70, 19],
          [-20, -66, 16],
          [-70, -56, 13],
          [-104, -40, 10],
        ]),
      ),
    ),
    px(
      'wings',
      'body',
      3,
      { role: 'hook', marking: ember('accent', 4, 13, [0.3, 0, 1, 1]) },
      ...laceWing(34, -90, -50, -206, 46, -12),
      ...laceWing(30, -86, -132, -168, 42, -8),
    ),
    px(
      'thorax',
      'body',
      4,
      {},
      el('base', 44, -72, 32, 25, -10),
      ca('base', 84, -84, 98, -130, 7, 6),
      ci('base', 100, -134, 10),
    ),
    px('head', 'head', 5, {}, el('base', 86, -70, 24, 21, 10), ...sickles('extra', 104, -58, 14, 30)),
    pc(
      'legs',
      'legFN',
      6,
      ...legs(
        'base',
        [
          [
            [62, -58],
            [86, -38],
            [94, -6],
          ],
          [
            [46, -58],
            [52, -32],
            [46, -6],
          ],
          [
            [26, -60],
            [8, -34],
            [2, -6],
          ],
        ],
        7,
        'extra',
      ),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [94, -76],
      [80, -80],
    ],
    size: 20,
    iris: 'extra',
  },
  head: [86, -70],
  mouth: [106, -58],
  center: [-10, -80],
  k: 0.95,
  dx: 6,
  motion: motion('hover', 'swoop', 0.45, 0.04),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'two pairs of tall veined lace wings with ember spots',
});

/* ---------------------------------------------------------------- Hexfrost (ice/terra) */

/** A honeycomb of frost plates: [x, y, slot] cells. */
const comb = (cells: [number, number, PaletteSlot, number][]) =>
  cells.map(([x, y, f, r]) => sub(hex(f, x, y, r), 0.5));

const hexfrost = form({
  id: 'hexfrost',
  family,
  plan: 'insect',
  cls: 'm',
  surface: 'chitin',
  batch: 'P06',
  palette: { base: '#DE6E34', second: '#D4F1F7', accent: '#7FCBE4', extra: COAL },
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...legs(
        'extra',
        [
          [
            [-6, -40],
            [6, -24],
            [0, -8],
          ],
          [
            [-64, -40],
            [-86, -26],
            [-94, -8],
          ],
        ],
        8,
      ),
    ),
    px(
      'elytra',
      'body',
      2,
      { role: 'hook' },
      el('base', -34, -86, 76, 76, -4),
      ...comb([
        [-86, -94, 'second', 12],
        [-86, -67, 'accent', 12],
        [-62, -135, 'second', 12],
        [-62, -108, 'second', 14],
        [-62, -80, 'second', 14],
        [-62, -53, 'accent', 14],
        [-38, -121, 'second', 14],
        [-38, -94, 'second', 14],
        [-38, -67, 'second', 14],
        [-38, -39, 'accent', 12],
        [-14, -135, 'second', 12],
        [-14, -108, 'second', 14],
        [-14, -80, 'second', 14],
        [-14, -53, 'accent', 14],
        [10, -121, 'second', 12],
        [10, -94, 'second', 14],
        [10, -67, 'second', 12],
      ]),
      lw('M40 -120Q-10 -170 -100 -112', 0.8),
      ln('M-100 -58Q-34 -18 40 -50'),
    ),
    px(
      'pronotum',
      'body',
      3,
      { marking: ember('extra', 3, 17, [0.2, 0.1, 0.9, 0.6]) },
      el('base', 52, -78, 34, 42, -8),
    ),
    px('head', 'head', 4, {}, el('base', 90, -52, 28, 24, 18), ...sickles('extra', 114, -34, 16, 30)),
    px(
      'spade',
      'legFN',
      5,
      { role: 'feature' },
      ca('base', 62, -62, 100, -36, 13, 11),
      po('base', 92, -46, 128, -26, 132, -8, 98, -8),
      lw('M100 -36L122 -16', 0.6),
      ...claws(
        'accent',
        [
          [126, -18],
          [118, -14],
          [108, -12],
        ],
        14,
        15,
        0.2,
      ),
    ),
    pc(
      'legs',
      'legBN',
      6,
      ...legs(
        'extra',
        [
          [
            [14, -32],
            [30, -20],
            [26, -8],
          ],
          [
            [-44, -32],
            [-66, -20],
            [-76, -8],
          ],
        ],
        8,
        'extra',
      ),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [104, -58],
      [92, -62],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [90, -52],
  mouth: [114, -34],
  center: [-20, -80],
  k: 0.86,
  dx: -10,
  motion: motion('breathe', 'slam', 0.35, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'raised hexagonal frost facets set into a domed beetle back',
});

/* ---------------------------------------------------------------- Hexvolt (terra/electric) */

const hexvolt = form({
  id: 'hexvolt',
  family,
  plan: 'insect',
  cls: 'm',
  surface: 'chitin',
  batch: 'P06',
  palette: { base: '#DA7E2C', second: COAL, accent: '#FFE23A', extra: '#C8F4FF' },
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...legs(
        'second',
        [
          [
            [40, -62],
            [60, -40],
            [66, -6],
          ],
          [
            [-8, -56],
            [2, -30],
            [-4, -6],
          ],
          [
            [-58, -50],
            [-78, -30],
            [-86, -6],
          ],
        ],
        7,
      ),
      ...spadeClaws('base', [64, -10], 30, { n: 3, angle: -4, spread: 30 }),
    ),
    px(
      'body',
      'body',
      2,
      { marking: ember('accent', 3, 19, [0.1, 0.0, 0.7, 0.45]) },
      pa('base', 'M-122 -46C-120 -84 -60 -108 10 -110L40 -106L40 -48C-20 -36 -90 -28 -122 -46Z'),
      // Terra: a soil crust caked on the underside, its top edge broken into clods.
      sub(
        pa(
          'second',
          'M40 -48C-20 -36 -90 -28 -118 -44L-104 -60L-88 -50L-70 -66L-54 -52L-36 -68L-20 -54L-2 -70L14 -56L30 -70L40 -62Z',
        ),
        0.45,
      ),
      sub(
        zig(
          'accent',
          [
            [-110, -52],
            [-86, -70],
            [-60, -56],
            [-34, -76],
            [-8, -62],
            [24, -80],
          ],
          16,
          14,
        ),
        0.5,
      ),
      ln('M30 -98Q-40 -84 -118 -50'),
    ),
    px(
      'pronotum',
      'body',
      3,
      {},
      po('base', 28, -100, 70, -118, 100, -110, 106, -84, 78, -66, 30, -52, 18, -70),
      lw('M42 -94L90 -100', 0.7),
    ),
    px('head', 'head', 4, {}, el('second', 110, -94, 24, 22, -20), ...sickles('second', 130, -78, 16, 10)),
    px(
      'antennae',
      'earN',
      5,
      { role: 'hook' },
      zig(
        'second',
        [
          [110, -112],
          [94, -136],
          [78, -130],
          [62, -156],
          [44, -150],
        ],
        13,
        12,
      ),
      zig(
        'second',
        [
          [118, -110],
          [132, -136],
          [118, -146],
          [130, -170],
        ],
        13,
        12,
      ),
      star('accent', 40, -158, 20, 4, 0.35, -90),
      star('accent', 132, -178, 18, 4, 0.35, -90),
      sub(ci('extra', 40, -158, 6), 0.4),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...legs(
        'second',
        [
          [
            [50, -58],
            [78, -36],
            [84, -6],
          ],
          [
            [0, -50],
            [18, -28],
            [12, -6],
          ],
          [
            [-50, -44],
            [-72, -26],
            [-80, -6],
          ],
        ],
        7,
        'second',
      ),
      ...spadeClaws('base', [84, -10], 30, { n: 3, angle: -4, spread: 30 }),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [118, -100],
      [104, -104],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [110, -94],
  mouth: [130, -76],
  center: [-30, -66],
  k: 0.88,
  dx: -12,
  motion: motion('bob', 'strike', 0.55, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'long zigzag antennae tipped with sparks',
});

/* ---------------------------------------------------------------- Hexdrake (dragon/air) */

const drakeWing = (x: number, y: number, tx: number, ty: number, w: number, bend: number) => [
  lf('second', x, y, tx, ty, w, bend),
  lw(
    `M${x} ${y}Q${(x + tx) / 2 + bend} ${(y + ty) / 2 - 4} ${tx + (x - tx) * 0.1} ${ty + (y - ty) * 0.1}`,
    0.6,
  ),
];

const hexdrake = form({
  id: 'hexdrake',
  family,
  plan: 'insect',
  cls: 'l',
  surface: 'chitin',
  batch: 'P06',
  palette: { base: '#DC5A2A', second: '#D8EEF8', accent: '#1E6C78', extra: COAL },
  pieces: [
    px(
      'wingsF',
      'body',
      1,
      {},
      ...drakeWing(30, -96, -96, -196, 34, -16),
      ...drakeWing(16, -92, -136, -150, 30, -10),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...legs(
        'extra',
        [
          [
            [46, -76],
            [66, -56],
            [84, -52],
          ],
          [
            [32, -74],
            [44, -50],
            [62, -42],
          ],
        ],
        7,
        'extra',
      ),
    ),
    px(
      'abdomen',
      'body',
      3,
      { marking: ember('accent', 4, 23, [0.0, 0.0, 0.7, 0.6]) },
      pa(
        'base',
        tube([
          [24, -86, 18],
          [-40, -76, 14],
          [-100, -60, 11],
          [-136, -40, 9],
        ]),
      ),
      po('accent', -12, -94, 0, -116, 10, -96),
      po('accent', -50, -86, -38, -108, -28, -90),
      po('accent', -88, -76, -76, -98, -66, -80),
      po('accent', -122, -60, -110, -80, -100, -66),
      lw('M-20 -96L-26 -60', 0.6),
      lw('M-60 -88L-66 -64', 0.6),
      lw('M-96 -74L-102 -52', 0.6),
    ),
    px(
      'wings',
      'body',
      4,
      { role: 'hook' },
      ...drakeWing(40, -98, -46, -214, 40, -20),
      ...drakeWing(30, -94, -116, -170, 36, -14),
    ),
    px('thorax', 'body', 5, {}, el('base', 46, -88, 32, 26, -16)),
    px(
      'head',
      'head',
      6,
      { role: 'feature' },
      pa(
        'accent',
        tube([
          [82, -114, 8],
          [70, -138, 7],
          [48, -152, 5],
        ]),
      ),
      pa(
        'accent',
        tube([
          [98, -116, 8],
          [94, -142, 7],
          [76, -164, 5],
        ]),
      ),
      ci('base', 94, -96, 26),
      ...sickles('extra', 116, -80, 14, 30),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [104, -104],
      [86, -110],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [94, -96],
  mouth: [116, -80],
  center: [-10, -90],
  k: 0.88,
  dx: 12,
  motion: motion('hover', 'swoop', 0.55, 0.05),
  anatomy: ['legs', 'jaws', 'horns', 'wings'],
  hook: 'two pairs of long swept wings on a horned, plated dragonfly',
});

export default {
  provenance: provenance('content/families/hexember/brief.ts', 'P06', 1),
  arts: [hexember, hexhorn, hexglow, hexlace, hexfrost, hexvolt, hexdrake],
} satisfies FormArtModule;
