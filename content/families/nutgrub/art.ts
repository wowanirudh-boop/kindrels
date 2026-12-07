import type { FormArtModule } from '../../../src/contracts/art';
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
  motion,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'nutgrub';
const grub = { surface: 'glossy' } as const;
const palette = { base: '#3F9A5C', second: '#F3DDA8', accent: '#B4E04E', extra: '#A86A3A' };

/** A leaf with a midrib. */
const leaf = (x1: number, y1: number, x2: number, y2: number, w: number, bend = 0) => [
  lf('accent', x1, y1, x2, y2, w, bend),
  lw(
    `M${x1} ${y1}Q${(x1 + x2) / 2 + bend} ${(y1 + y2) / 2} ${x1 + (x2 - x1) * 0.85} ${y1 + (y2 - y1) * 0.85}`,
    0.6,
  ),
];

/** A nut: a glossy brown kernel under a cream scaly cap with a ridge seam. */
const nut = (x: number, y: number, rx: number, ry: number) => [
  el('extra', x, y, rx, ry),
  sub(el('second', x, y - ry * 0.62, rx * 0.98, ry * 0.46), 0.45),
  lw(`M${x - rx * 0.7} ${y - ry * 0.5}Q${x} ${y - ry * 0.3} ${x + rx * 0.7} ${y - ry * 0.5}`, 0.6),
];

/** Mandibles: two small curved pincers at the mouth. */
const mandibles = (x: number, y: number, s: number) =>
  claws(
    'extra',
    [
      [x, y - s * 0.3],
      [x - s * 0.2, y + s * 0.4],
    ],
    s,
    20,
    0.5,
  );

const nutgrub = form({
  id: 'nutgrub',
  family,
  plan: 'insect',
  cls: 'xs',
  palette,
  pieces: [
    px('tail', 'tail1', 1, grub, ci('base', -80, -34, 30), sub(el('second', -84, -12, 22, 9), 0.45)),
    px(
      'body',
      'body',
      2,
      {
        ...grub,
        marking: { kind: 'spots', fill: 'second', n: 3, size: 0.09, seed: 2, area: [0.1, 0.25, 0.8, 0.6] },
      },
      ci('base', -34, -54, 46),
      sub(el('base', -60, -44, 30, 36, -20), 0.45),
      sub(el('base', -34, -54, 30, 44, -12), 0.45),
      sub(el('base', -6, -64, 30, 46, -6), 0.45),
    ),
    pc(
      'feet',
      'legFN',
      3,
      sub(el('second', -58, -9, 14, 9), 0.45),
      sub(el('second', -28, -9, 14, 9), 0.45),
      ...jointLeg(
        'second',
        [
          [8, -40],
          [16, -22],
          [14, -8],
        ],
        6,
      ),
    ),
    px(
      'head',
      'head',
      4,
      grub,
      ci('base', 26, -92, 56),
      sub(el('base', 28, -142, 30, 12), 0.45),
      ln('M58 -66Q68 -60 78 -67'),
      ...mandibles(80, -62, 12),
    ),
    px(
      'seed',
      'armN',
      5,
      { surface: 'glossy', role: 'hook' },
      ...leaf(86, -76, 110, -122, 26, 4),
      ...nut(86, -40, 30, 36),
    ),
    pc(
      'arms',
      'armF',
      6,
      ...jointLeg(
        'second',
        [
          [44, -60],
          [58, -48],
          [74, -50],
        ],
        7,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [24, -100],
      [54, -102],
    ],
    size: 32,
  },
  head: [26, -92],
  mouth: [72, -64],
  center: [-20, -60],
  motion: motion('bob', 'pounce', 0.6, 0.04),
  anatomy: ['legs', 'jaws', 'hands'],
  hook: 'a banded grub hugging a sprouting seed',
});

const seedroller = form({
  id: 'seedroller',
  family,
  plan: 'insect',
  surface: 'chitin',
  cls: 's',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...jointLeg(
        'base',
        [
          [30, -70],
          [52, -46],
          [54, -9],
        ],
        6,
      ),
      ...jointLeg(
        'base',
        [
          [-6, -70],
          [8, -40],
          [2, -9],
        ],
        6,
      ),
      ...jointLeg(
        'base',
        [
          [-44, -70],
          [-62, -42],
          [-66, -9],
        ],
        6,
      ),
    ),
    px(
      'seed',
      'crest',
      2,
      { surface: 'glossy', role: 'hook' },
      ...leaf(-18, -150, -50, -178, 24, -4),
      ...leaf(-14, -150, 14, -182, 24, 4),
      ...nut(-16, -124, 36, 28),
    ),
    px(
      'shell',
      'body',
      3,
      { surface: 'chitin', belly: { fill: 'second', depth: 0.3 } },
      el('base', -12, -84, 80, 38),
      sub(el('base', 52, -88, 26, 30, -8), 0.5),
      ln('M30 -116Q-20 -112 -88 -88'),
    ),
    pc(
      'head',
      'head',
      4,
      ...jointLeg(
        'base',
        [
          [88, -96],
          [100, -122],
          [118, -132],
        ],
        5,
      ),
      ci('base', 80, -80, 30),
      ...mandibles(104, -62, 13),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...jointLeg(
        'second',
        [
          [40, -66],
          [66, -44],
          [68, -9],
        ],
        7,
        { hook: 'second' },
      ),
      ...jointLeg(
        'second',
        [
          [4, -64],
          [22, -36],
          [14, -9],
        ],
        7,
        { hook: 'second' },
      ),
      ...jointLeg(
        'second',
        [
          [-30, -64],
          [-52, -38],
          [-56, -9],
        ],
        7,
        { hook: 'second' },
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [78, -88],
      [96, -89],
    ],
    size: 22,
  },
  head: [78, -80],
  mouth: [108, -62],
  center: [-10, -84],
  motion: motion('bob', 'pounce', 0.5, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'a sprouting seed carried high on a long green beetle',
});

/** A six-petal flower with a brown centre. */
const flower = (x: number, y: number, r: number) => {
  const pts: number[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6 - Math.PI / 2;
    const rr = i % 2 ? r * 0.52 : r;
    pts.push(Math.round(x + Math.cos(a) * rr), Math.round(y + Math.sin(a) * rr));
  }
  return [po('second', ...pts), sub(ci('extra', x, y, r * 0.32), 0.45)];
};

const grovescarab = form({
  id: 'grovescarab',
  family,
  plan: 'insect',
  surface: 'chitin',
  cls: 'm',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...jointLeg(
        'base',
        [
          [40, -76],
          [64, -50],
          [66, -9],
        ],
        8.5,
      ),
      ...jointLeg(
        'base',
        [
          [-4, -76],
          [8, -44],
          [2, -9],
        ],
        8.5,
      ),
      ...jointLeg(
        'base',
        [
          [-50, -76],
          [-70, -46],
          [-74, -9],
        ],
        8.5,
      ),
    ),
    px('wingF', 'wingF', 1, { role: 'hook' }, ...leaf(-6, -112, -84, -206, 58, 10)),
    px(
      'shell',
      'body',
      2,
      { surface: 'chitin', belly: { fill: 'second', depth: 0.3 } },
      el('base', -10, -88, 92, 42),
      sub(el('base', 60, -92, 30, 34, -8), 0.5),
    ),
    px(
      'wing',
      'wingN',
      3,
      { role: 'hook' },
      lf('accent', 44, -112, -128, -168, 66, -12),
      ln('M34 -114Q-40 -140 -116 -166'),
      lw('M-10 -128L-30 -160', 0.7),
      lw('M-50 -142L-82 -176', 0.7),
      lw('M10 -122L-4 -96', 0.7),
      lw('M-36 -138L-56 -112', 0.7),
    ),
    pc(
      'head',
      'head',
      4,
      ca('extra', 100, -100, 128, -150, 13, 8),
      lw('M104 -112L116 -110', 0.6),
      lw('M112 -126L124 -124', 0.6),
      ci('base', 92, -82, 34),
      ...mandibles(122, -60, 14),
    ),
    px('flower', 'earN', 5, { role: 'feature' }, ...flower(132, -164, 30)),
    pc(
      'legs',
      'legFN',
      6,
      ...jointLeg(
        'second',
        [
          [54, -70],
          [80, -46],
          [82, -9],
        ],
        9,
        { hook: 'second' },
      ),
      ...jointLeg(
        'second',
        [
          [10, -66],
          [28, -38],
          [20, -9],
        ],
        9,
        { hook: 'second' },
      ),
      ...jointLeg(
        'second',
        [
          [-36, -66],
          [-58, -40],
          [-62, -9],
        ],
        9,
        { hook: 'second' },
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [92, -90],
      [112, -92],
    ],
    size: 22,
  },
  head: [92, -82],
  mouth: [126, -60],
  center: [-10, -90],
  k: 0.82,
  dx: -4,
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'jaws', 'horns', 'wings'],
  hook: 'the seed has opened into leaf wing cases, and a woody horn ends in a flower',
});

export default {
  provenance: provenance('content/families/nutgrub/brief.ts', 'pilot-a-v3', 3),
  arts: [nutgrub, seedroller, grovescarab],
} satisfies FormArtModule;
