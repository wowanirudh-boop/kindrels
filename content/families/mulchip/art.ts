import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'mulchip';
/** Rust chitin, leaf green, pale fungus, dark brown bands, mandibles and hooks. */
const palette = { base: '#C2502C', second: '#8CC152', accent: '#F1E6C8', extra: '#4A2218' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v);

/**
 * The cut leaf: a toothed half-moon whose straight cut edge runs from b to p, bulging to the
 * left of b→p by `lift`, with a midrib and side veins.
 */
function leaf(b: XY, p: XY, lift: number): Prim[] {
  const m: XY = [(b[0] + p[0]) / 2, (b[1] + p[1]) / 2];
  const r = Math.hypot(p[0] - b[0], p[1] - b[1]) / 2;
  const u: XY = [(p[0] - b[0]) / (2 * r), (p[1] - b[1]) / (2 * r)];
  const n: XY = [-u[1], u[0]];
  const at = (t: number, s = 1): XY => [
    m[0] - u[0] * r * Math.cos(t) * s + n[0] * r * lift * Math.sin(t) * s,
    m[1] - u[1] * r * Math.cos(t) * s + n[1] * r * lift * Math.sin(t) * s,
  ];
  const pts: number[] = [];
  for (let i = 0; i <= 14; i++) {
    const q = at((i / 14) * Math.PI, i % 2 ? 0.94 : 1);
    pts.push(r1(q[0]), r1(q[1]));
  }
  const top = at(Math.PI * 0.5, 0.9);
  const v = (t: number) => {
    const a = at(t, 0.35);
    const z = at(t, 0.8);
    return lw(`M${r1(a[0])} ${r1(a[1])}L${r1(z[0])} ${r1(z[1])}`, 0.6);
  };
  return [
    po('second', ...pts),
    lw(`M${r1(b[0])} ${r1(b[1])}Q${r1(m[0])} ${r1(m[1])} ${r1(top[0])} ${r1(top[1])}`, 0.8),
    v(0.25 * Math.PI),
    v(0.75 * Math.PI),
  ];
}

/** An elbowed antenna: a long scape, then the funiculus bending to a club. */
const antenna = (a: XY, e: XY, t: XY, r: number): Prim[] => [
  ca('base', a[0], a[1], e[0], e[1], r, r * 0.9),
  sub(ca('base', e[0], e[1], t[0], t[1], r * 0.85, r * 1.1), 0.45),
];

/** Legs on one side: each a femur and tibia, optionally with a tarsal hook. */
const legs = (hips: XY[], knees: XY[], feet: XY[], r: number, hook = true): Prim[] =>
  hips.flatMap((h, i) =>
    jointLeg('base', [h, knees[i] as XY, feet[i] as XY], r, hook ? { hook: 'extra' } : {}),
  );

/** The pinched waist: two petiole nodes between the thorax and the gaster. */
const waist = (a: XY, b: XY, r: number): Prim[] => [
  sub(ci('base', a[0], a[1], r), 0.5),
  sub(ci('base', b[0], b[1], r), 0.5),
];

/* --------------------------------------------- Mulchip: a little worker with its leaf held high */

const mulchip = form({
  batch: 'P09',
  id: 'mulchip',
  family,
  plan: 'insect',
  surface: 'chitin',
  cls: 'xs',
  palette,
  pieces: [
    px('leaf', 'crest', 0, { surface: 'matte', role: 'hook' }, ...leaf([78, -80], [-52, -146], 1.35)),
    pc(
      'legsF',
      'legFF',
      1,
      ...legs(
        [
          [-12, -58],
          [0, -60],
          [12, -62],
        ],
        [
          [-40, -64],
          [-14, -70],
          [34, -70],
        ],
        [
          [-52, -6],
          [-6, -6],
          [44, -6],
        ],
        7,
        false,
      ),
    ),
    px(
      'gaster',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'extra', n: 3, size: 0.12, angle: 20 } },
      el('base', -66, -64, 40, 32, -14),
    ),
    pc(
      'body',
      'body',
      3,
      ...waist([-29, -62], [-15, -66], 9),
      ca('base', -10, -62, 16, -70, 15, 13),
      sub(el('base', 18, -74, 14, 12), 0.5),
    ),
    pc(
      'head',
      'head',
      4,
      ...antenna([62, -112], [55, -147], [97, -137], 6.5),
      el('base', 52, -86, 34, 32),
      lw('M46 -116Q50 -96 42 -74', 0.6),
      sub(el('base', 75, -70, 13, 10), 0.5),
      ...claws(
        'extra',
        [
          [80, -76],
          [76, -64],
        ],
        16,
        -30,
        0.5,
      ),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...legs(
        [
          [-14, -56],
          [-2, -56],
          [10, -58],
        ],
        [
          [-44, -58],
          [-16, -64],
          [40, -62],
        ],
        [
          [-66, -6],
          [-20, -6],
          [56, -6],
        ],
        8,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [60, -94],
      [71, -95],
    ],
    size: 21,
  },
  head: [52, -86],
  mouth: [84, -70],
  center: [-36, -64],
  motion: motion('bob', 'pounce', 0.55, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'a toothed cut leaf held upright over the back like a sail',
});

/* ---------------------------------------- Mulchant: a rearing soldier with a giant heart-shaped head */

const mulchant = form({
  batch: 'P09',
  id: 'mulchant',
  family,
  plan: 'insect',
  surface: 'chitin',
  cls: 's',
  palette,
  pieces: [
    pc('antF', 'head', 0, ...antenna([44, -192], [36, -220], [70, -230], 6)),
    pc(
      'legsF',
      'legFF',
      1,
      ...legs(
        [
          [-30, -66],
          [-14, -76],
          [10, -102],
        ],
        [
          [-60, -70],
          [-30, -96],
          [44, -110],
        ],
        [
          [-70, -9],
          [-24, -9],
          [56, -84],
        ],
        8,
      ),
    ),
    px(
      'gaster',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'extra', n: 3, size: 0.12, angle: 30 } },
      el('base', -58, -44, 36, 30, 18),
    ),
    pc(
      'body',
      'body',
      3,
      ...waist([-34, -60], [-24, -70], 10),
      ca('base', -14, -78, 22, -116, 18, 16),
      sub(el('base', 4, -98, 16, 13, -50), 0.5),
      ...[
        [-8, -94, -26, -118],
        [10, -112, -2, -138],
      ].map(([a, b, c, d]) =>
        sub(
          po(
            'base',
            a as number,
            b as number,
            c as number,
            d as number,
            (a as number) + 12,
            (b as number) - 4,
          ),
          0.5,
        ),
      ),
    ),
    px(
      'head',
      'head',
      4,
      { role: 'hook' },
      pa(
        'base',
        'M10 -150C0 -200 34 -226 58 -204C72 -228 116 -220 118 -182C122 -146 110 -116 86 -108C58 -98 18 -110 10 -150Z',
      ),
      lw('M58 -204Q64 -182 56 -160', 0.8),
      lw('M28 -128Q52 -116 80 -120', 0.6),
      ...[
        [18, -190, 0, -210],
        [40, -208, 30, -230],
      ].map(([a, b, c, d]) =>
        sub(
          po(
            'base',
            a as number,
            b as number,
            c as number,
            d as number,
            (a as number) + 12,
            (b as number) + 2,
          ),
          0.5,
        ),
      ),
      sub(el('base', 104, -124, 16, 12, -20), 0.5),
    ),
    pc(
      'jaws',
      'jaw',
      5,
      pa(
        'extra',
        'M104 -142C112 -160 130 -168 140 -156C142 -150 138 -142 132 -140C130 -150 120 -152 112 -132Z',
      ),
      pa(
        'extra',
        'M106 -112C112 -96 130 -92 138 -102C140 -108 136 -114 130 -114C128 -106 118 -106 112 -122Z',
      ),
      sub(po('extra', 118, -150, 124, -146, 124, -156), 0.4),
      sub(po('extra', 118, -108, 124, -112, 123, -102), 0.4),
    ),
    pc('ant', 'head', 6, ...antenna([70, -196], [72, -222], [104, -228], 6.5)),
    pc(
      'legs',
      'legFN',
      7,
      ...legs(
        [
          [-34, -62],
          [-16, -72],
          [14, -96],
        ],
        [
          [-70, -62],
          [-36, -90],
          [54, -100],
        ],
        [
          [-84, -9],
          [-40, -9],
          [74, -76],
        ],
        9,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [80, -164],
      [96, -165],
    ],
    size: 24,
  },
  head: [64, -160],
  mouth: [124, -132],
  center: [-30, -80],
  dx: -14,
  motion: motion('bob', 'pounce', 0.5, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'a huge heart-shaped head with wide-open shearing mandibles, reared up with forelegs raised',
});

/* ------------------------------------- Mulcharch: the winged matriarch with a fungus-garden gaster */

const mulcharch = form({
  batch: 'P09',
  id: 'mulcharch',
  family,
  plan: 'insect',
  surface: 'chitin',
  cls: 'm',
  palette,
  pieces: [
    px(
      'wingF',
      'wingF',
      0,
      { surface: 'gel' },
      lf('accent', 14, -104, -20, -192, 17, 0.15),
      lw('M10 -116Q-4 -160 -18 -186', 0.6),
    ),
    pc('antF', 'head', 0, ...antenna([80, -98], [92, -132], [116, -128], 6)),
    pc(
      'legsF',
      'legFF',
      1,
      ...legs(
        [
          [-2, -70],
          [16, -72],
          [36, -74],
        ],
        [
          [-34, -88],
          [10, -96],
          [64, -92],
        ],
        [
          [-60, -6],
          [6, -6],
          [80, -6],
        ],
        7,
      ),
    ),
    px(
      'gaster',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'extra', n: 4, size: 0.1, angle: 15 } },
      el('base', -52, -76, 54, 44, -8),
    ),
    px(
      'garden',
      'tail1',
      3,
      { surface: 'matte', role: 'hook' },
      ...leaf([-6, -108], [-112, -92], 0.42),
      pa(
        'accent',
        'M-84 -112C-90 -130 -76 -142 -64 -136C-58 -150 -38 -146 -38 -132C-28 -128 -30 -114 -40 -112Q-62 -108 -84 -112Z',
      ),
      tuft('accent', [-58, -138], [-60, -154], 3, 24),
      lw('M-70 -122Q-64 -128 -56 -124', 0.6),
    ),
    pc(
      'body',
      'body',
      4,
      ...waist([-6, -78], [8, -82], 10),
      ca('base', 20, -84, 64, -88, 20, 16),
      sub(el('base', 34, -98, 18, 12), 0.5),
    ),
    pc(
      'head',
      'head',
      5,
      el('base', 88, -82, 26, 24, 10),
      lw('M86 -104Q92 -88 84 -66', 0.6),
      sub(el('base', 106, -66, 11, 8, 20), 0.5),
      ...claws(
        'extra',
        [
          [110, -70],
          [106, -60],
        ],
        14,
        -10,
        0.5,
      ),
    ),
    pc('ant', 'head', 6, ...antenna([92, -100], [102, -136], [120, -128], 6.5)),
    px(
      'wingN',
      'wingN',
      7,
      { surface: 'gel' },
      lf('accent', 20, -98, -52, -192, 19, -0.1),
      lw('M14 -108Q-18 -150 -46 -182', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      8,
      ...legs(
        [
          [0, -66],
          [18, -68],
          [40, -70],
        ],
        [
          [-40, -80],
          [4, -86],
          [70, -84],
        ],
        [
          [-70, -6],
          [-4, -6],
          [88, -6],
        ],
        8,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [92, -88],
      [103, -87],
    ],
    size: 20,
  },
  head: [88, -82],
  mouth: [114, -62],
  center: [-30, -84],
  dx: -4,
  motion: motion('breathe', 'slam', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'a winged matriarch whose swollen gaster carries a fungus garden on a bed of cut leaf',
});

export default {
  provenance: provenance('content/families/mulchip/brief.ts', 'P09', 2),
  arts: [mulchip, mulchant, mulcharch],
} satisfies FormArtModule;
