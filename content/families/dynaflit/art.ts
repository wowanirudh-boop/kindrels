import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  jointLeg,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'dynaflit';
/** Storm yellow wings, slate storm bands and body, cyan sparks, cream fur and antennae. */
const palette = { base: '#F2C230', second: '#3E4466', accent: '#7FE7F7', extra: '#F6EFD9' };
type XY = [number, number];
const r = Math.round;

/** A zigzag storm band: a mitred strip along a zigzag from a to b (n kinks, amp sideways, w wide). */
function zig(a: XY, b: XY, n: number, amp: number, w: number): Prim {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy);
  const nx = -dy / l;
  const ny = dx / l;
  const c: XY[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const o = i === 0 || i === n ? 0 : i % 2 ? amp : -amp;
    c.push([a[0] + dx * t + nx * o, a[1] + dy * t + ny * o]);
  }
  const L: number[] = [];
  const R: number[] = [];
  for (const [x, y] of c) {
    L.push(r(x + (nx * w) / 2), r(y + (ny * w) / 2));
    R.unshift(r(y - (ny * w) / 2));
    R.unshift(r(x - (nx * w) / 2));
  }
  return mk(po('second', ...L, ...R));
}

/** A four-point spark star. */
const spark = (x: number, y: number, s: number) =>
  sub(
    po(
      'accent',
      x,
      y - s,
      x + s * 0.3,
      y - s * 0.3,
      x + s,
      y,
      x + s * 0.3,
      y + s * 0.3,
      x,
      y + s,
      x - s * 0.3,
      y + s * 0.3,
      x - s,
      y,
      x - s * 0.3,
      y - s * 0.3,
    ),
    0.4,
  );

/** A feathery antenna: a cream plume with a rachis and comb seams, ending in a spark. */
const antenna = (a: XY, b: XY, w: number, s: number): Prim[] => {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  return [
    lf('extra', a[0], a[1], b[0], b[1], w, 0),
    lw(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, 0.6),
    lw(`M${r(mx - w * 0.45)} ${r(my + 4)}L${mx} ${r(my - 6)}L${r(mx + w * 0.45)} ${r(my + 4)}`, 0.5),
    spark(b[0], b[1], s),
  ];
};

/** An eyespot: a slate ring around a cyan core (two marks). */
const eyespot = (x: number, y: number, s: number) => [
  mk(ci('second', x, y, s)),
  mk(ci('accent', x, y, s * 0.5)),
];

/** Six legs hanging under the thorax: jointed, slate, with fine tarsi. */
const legs = (hips: XY[], drop: number, lr = 5.5) =>
  hips.flatMap(([x, y], i) =>
    jointLeg(
      'second',
      [
        [x, y],
        [x + 14 - i * 6, y + drop * 0.5],
        [x + 18 - i * 10, y + drop],
      ],
      lr,
    ),
  );

/** The banded yellow abdomen, curving down and back from the thorax. */
const abdomen = (a: XY, b: XY, r0: number, r1: number) =>
  px(
    'abdomen',
    'body',
    3,
    { surface: 'fur', marking: { kind: 'bands', fill: 'second', n: 3, size: 0.1, angle: -40 } },
    ca('base', a[0], a[1], b[0], b[1], r0, r1),
    sub(
      tuft('base', [b[0] + r1 * 0.3, b[1] - r1 * 0.3], [b[0] - r1 * 1.2, b[1] + r1 * 1.2], 3, r1 * 1.6),
      0.45,
    ),
  );

/** Furry slate thorax with a cream collar tuft. */
const thorax = (x: number, y: number, rx: number, ry: number) =>
  px(
    'thorax',
    'body',
    5,
    { surface: 'fur' },
    el('second', x, y, rx, ry, -30),
    sub(tuft('extra', [x + rx * 0.4, y - ry * 0.5], [x + rx * 0.9, y + ry * 0.5], 4, ry * 1.1), 0.45),
    sub(tuft('second', [x - rx * 0.4, y + ry * 0.2], [x - rx * 1.1, y + ry * 0.5], 3, ry * 0.9), 0.45),
  );

const dynamoth = form({
  id: 'dynamoth',
  family,
  plan: 'moth',
  cls: 'm',
  palette,
  surface: 'matte',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      {},
      pa('base', 'M18 -128Q14 -200 58 -238Q94 -208 68 -156Q48 -124 26 -112Z'),
      zig([30, -208], [66, -172], 3, 7, 14),
      lw('M22 -124Q34 -180 56 -226', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...legs(
        [
          [22, -104],
          [10, -100],
          [0, -98],
        ],
        46,
      ),
    ),
    px(
      'hindwing',
      'wingN',
      3,
      {},
      pa('base', 'M-2 -112Q-70 -138 -110 -112Q-118 -70 -80 -54Q-40 -68 -4 -102Z'),
      ...eyespot(-74, -96, 15),
      lw('M-4 -108Q-50 -104 -96 -76', 0.6),
    ),
    abdomen([-2, -108], [-48, -64], 21, 14),
    px(
      'wing',
      'wingN',
      5,
      { role: 'hook' },
      pa('base', 'M4 -124Q-28 -208 -90 -240Q-126 -232 -128 -192Q-120 -146 -2 -114Z'),
      zig([-60, -224], [-86, -142], 4, 9, 16),
      mk(pa('second', 'M-90 -240Q-126 -232 -128 -192Q-125 -170 -116 -158Q-112 -190 -84 -226Z')),
      lw('M0 -122Q-50 -172 -96 -228', 0.6),
      lw('M-2 -118Q-60 -148 -122 -172', 0.6),
    ),
    thorax(14, -120, 24, 22),
    px(
      'head',
      'head',
      7,
      { surface: 'fur' },
      ...antenna([46, -160], [74, -214], 22, 12),
      ...antenna([34, -162], [22, -216], 20, 11),
      ci('second', 42, -140, 24),
      sub(tuft('extra', [36, -122], [52, -106], 3, 26), 0.45),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [48, -146],
      [61, -141],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [42, -140],
  mouth: [60, -126],
  center: [-20, -130],
  motion: motion('hover', 'swoop', 0.7, 0.04),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'broad yellow wings with a zigzag storm band and storm-eye spots',
  batch: 'p03',
  dx: 4,
});

const dynaflit = form({
  id: 'dynaflit',
  family,
  plan: 'moth',
  cls: 's',
  palette,
  surface: 'matte',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      {},
      pa('base', 'M16 -118Q8 -178 46 -204Q78 -184 62 -140Q44 -112 24 -104Z'),
      lw('M20 -114Q30 -160 44 -194', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...legs(
        [
          [22, -88],
          [10, -84],
          [0, -82],
        ],
        38,
      ),
    ),
    px(
      'hindwing',
      'wingN',
      3,
      {},
      pa('base', 'M-2 -100Q-56 -120 -88 -98Q-94 -62 -64 -50Q-32 -62 -4 -90Z'),
      lw('M-4 -96Q-40 -92 -70 -70', 0.6),
    ),
    abdomen([-2, -96], [-38, -62], 25, 17),
    px(
      'wing',
      'wingN',
      5,
      { role: 'hook' },
      pa('base', 'M4 -112Q-24 -178 -72 -206Q-106 -198 -106 -162Q-100 -128 -2 -102Z'),
      zig([-46, -192], [-72, -124], 3, 8, 16),
      lw('M0 -110Q-36 -150 -74 -196', 0.6),
      lw('M-2 -106Q-50 -126 -100 -146', 0.6),
    ),
    thorax(14, -108, 26, 24),
    px(
      'head',
      'head',
      7,
      { surface: 'fur' },
      ...antenna([54, -150], [86, -206], 24, 13),
      ...antenna([40, -154], [26, -210], 22, 12),
      ci('second', 46, -128, 30),
      sub(tuft('extra', [38, -106], [58, -90], 3, 30), 0.45),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [54, -134],
      [70, -128],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [46, -128],
  mouth: [66, -112],
  center: [-14, -116],
  motion: motion('hover', 'swoop', 0.8, 0.045),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'small rounded yellow wings with one zigzag storm band',
  batch: 'p03',
  k: 1.1,
  dx: 4,
  dy: 10,
});

const dynastorm = form({
  id: 'dynastorm',
  family,
  plan: 'moth',
  cls: 'l',
  palette,
  surface: 'matte',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      {},
      pa('base', 'M18 -132Q16 -214 68 -252Q108 -220 80 -164Q54 -128 26 -116Z'),
      zig([32, -216], [74, -176], 3, 8, 15),
      lw('M22 -128Q36 -190 64 -240', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...legs(
        [
          [22, -106],
          [10, -102],
          [0, -100],
        ],
        50,
        7,
      ),
    ),
    px(
      'hindwing',
      'wingN',
      3,
      {},
      pa(
        'base',
        'M-2 -114Q-84 -146 -128 -116Q-136 -82 -108 -64Q-122 -34 -140 -4Q-112 -12 -88 -50Q-46 -66 -4 -104Z',
      ),
      ...eyespot(-84, -98, 16),
      lw('M-4 -110Q-60 -106 -104 -74', 0.6),
      lw('M-90 -58Q-108 -34 -128 -12', 0.6),
    ),
    abdomen([-2, -110], [-52, -60], 22, 14),
    px(
      'wing',
      'wingN',
      5,
      { role: 'hook' },
      pa('base', 'M4 -126Q-30 -216 -102 -252Q-142 -244 -144 -200Q-138 -150 -2 -116Z'),
      zig([-66, -236], [-98, -146], 4, 10, 17),
      mk(pa('second', 'M-102 -252Q-142 -244 -144 -200Q-141 -176 -132 -162Q-128 -200 -96 -238Z')),
      lw('M0 -124Q-56 -180 -108 -240', 0.6),
      lw('M-2 -120Q-66 -154 -138 -180', 0.6),
      spark(-150, -232, 14),
      spark(-122, -24, 12),
    ),
    thorax(14, -122, 26, 24),
    px(
      'head',
      'head',
      7,
      { surface: 'fur' },
      ...antenna([48, -164], [80, -222], 24, 13),
      ...antenna([36, -166], [26, -226], 22, 12),
      ci('second', 44, -142, 25),
      sub(tuft('extra', [38, -124], [54, -108], 3, 28), 0.45),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [50, -148],
      [64, -143],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [44, -142],
  mouth: [62, -128],
  center: [-24, -130],
  motion: motion('hover', 'swoop', 0.6, 0.04),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'wide storm-banded wings whose hindwings sweep into long swallow tails, crackling with sparks',
  batch: 'p03',
  k: 0.9,
  dx: 22,
  dy: -4,
});

export default {
  provenance: provenance('content/families/dynaflit/brief.ts', 'p03', 1),
  arts: [dynaflit, dynamoth, dynastorm],
} satisfies FormArtModule;
