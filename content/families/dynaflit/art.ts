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
const abdomen = (a: XY, b: XY, r0: number, r1: number, size = 0.1) =>
  px(
    'abdomen',
    'body',
    3,
    { surface: 'fur', marking: { kind: 'bands', fill: 'second', n: 3, size, angle: -40 } },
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

/**
 * A wing blade through root `a`, tip `b` and the trailing corner `c`, each edge bowed outward
 * from the wing's centre by its own factor (leading a→b, outer b→c, trailing c→a).
 */
function blade(a: XY, b: XY, c: XY, k: [number, number, number] = [0.22, 0.3, 0.12]): string {
  const g: XY = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
  const q = (p: XY, t: XY, f: number) => {
    const m: XY = [(p[0] + t[0]) / 2, (p[1] + t[1]) / 2];
    return `${r(m[0] + (m[0] - g[0]) * f)} ${r(m[1] + (m[1] - g[1]) * f)}`;
  };
  return `M${a[0]} ${a[1]}Q${q(a, b, k[0])} ${b[0]} ${b[1]}Q${q(b, c, k[1])} ${c[0]} ${c[1]}Q${q(c, a, k[2])} ${a[0]} ${a[1]}Z`;
}

const lerp = (p: XY, q: XY, t: number): XY => [r(p[0] + (q[0] - p[0]) * t), r(p[1] + (q[1] - p[1]) * t)];

/**
 * A forewing: the yellow blade, a slate storm band zigzagging across it from the leading edge to
 * the trailing edge, a dark slate tip margin, and two veins from the root.
 */
function forewing(
  a: XY,
  b: XY,
  c: XY,
  band: number,
  w: number,
  k?: [number, number, number],
  tip = 0.2,
): Prim[] {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [
    pa('base', blade(a, b, c, k)),
    zig(lerp(a, b, band), lerp(c, b, band - 0.1), 3, w * 0.5, w),
    mk(ci('second', b[0], b[1], r(L * tip))),
    lw(`M${a[0]} ${a[1]}L${lerp(a, b, 0.72).join(' ')}`, 0.6),
    lw(`M${a[0]} ${a[1]}L${lerp(a, lerp(b, c, 0.5), 0.7).join(' ')}`, 0.6),
  ];
}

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
      ...forewing([14, -124], [14, -224], [-16, -140], 0.5, 14, [0.3, 0.4, 0.15], 0.14),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...legs(
        [
          [22, -84],
          [10, -80],
          [0, -78],
        ],
        34,
      ),
    ),
    px(
      'hindwing',
      'wingN',
      3,
      {},
      pa('base', blade([-4, -112], [-68, -112], [-48, -64], [0.25, 0.4, 0.2])),
      lw('M-4 -110L-44 -94', 0.6),
    ),
    abdomen([-4, -98], [-30, -58], 28, 18),
    px(
      'wing',
      'wingN',
      5,
      { role: 'hook' },
      ...forewing([0, -122], [-38, -232], [-84, -140], 0.5, 17, [0.3, 0.4, 0.15], 0.14),
    ),
    thorax(10, -104, 28, 26),
    px(
      'head',
      'head',
      7,
      { surface: 'fur' },
      ...antenna([52, -146], [90, -200], 24, 13),
      ...antenna([40, -150], [56, -212], 22, 12),
      ci('second', 40, -118, 32),
      sub(tuft('extra', [32, -94], [52, -78], 3, 30), 0.45),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [48, -124],
      [65, -118],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [40, -118],
  mouth: [62, -100],
  center: [-6, -110],
  motion: motion('hover', 'swoop', 0.8, 0.045),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'a chubby fuzzy moth with small rounded yellow wings held closed over its back, one zigzag storm band',
  batch: 'p03',
  k: 1.08,
  dx: -2,
  dy: 6,
});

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
      ...forewing([14, -146], [-96, -214], [-40, -142], 0.48, 14, [0.24, 0.32, 0.14]),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...legs(
        [
          [30, -112],
          [18, -108],
          [6, -106],
        ],
        34,
      ),
    ),
    px(
      'hindwing',
      'wingN',
      3,
      {},
      pa('base', blade([-6, -122], [-80, -72], [-14, -88], [0.3, 0.45, 0.25])),
      ...eyespot(-44, -96, 14),
      lw('M-6 -120L-56 -88', 0.6),
    ),
    abdomen([2, -126], [-70, -120], 24, 14, 0.16),
    px(
      'wing',
      'wingN',
      5,
      { role: 'hook' },
      ...forewing([20, -132], [-120, -96], [-40, -156], 0.5, 16, [0.22, 0.32, 0.12]),
    ),
    thorax(22, -130, 30, 25),
    px(
      'head',
      'head',
      7,
      { surface: 'fur' },
      ...antenna([62, -158], [104, -194], 22, 12),
      ...antenna([52, -162], [80, -210], 20, 11),
      ci('second', 54, -138, 24),
      sub(tuft('extra', [48, -118], [64, -102], 3, 26), 0.45),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [60, -144],
      [73, -139],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [54, -138],
  mouth: [72, -124],
  center: [-20, -128],
  motion: motion('hover', 'swoop', 0.7, 0.04),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'a sleek hawkmoth gliding with its pointed storm-banded forewings swept back, storm-eye spots on every wing',
  batch: 'p03',
  dx: 4,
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
      pa('base', 'M14 -142Q60 -150 92 -134Q86 -96 96 -60Q104 -40 112 -30Q90 -36 76 -58Q56 -88 30 -104Z'),
      ...forewing([20, -168], [116, -228], [98, -146], 0.48, 15, [0.2, 0.3, 0.15]),
      spark(122, -234, 12),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...legs(
        [
          [20, -132],
          [12, -126],
          [4, -122],
        ],
        38,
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
        'M-4 -142Q-60 -150 -98 -128Q-100 -92 -96 -62Q-104 -40 -118 -18Q-92 -26 -78 -54Q-54 -86 -20 -104Z',
      ),
      ...eyespot(-64, -114, 16),
      lw('M-6 -136Q-50 -122 -84 -96', 0.6),
      lw('M-82 -62Q-96 -40 -112 -24', 0.6),
      spark(-120, -14, 12),
    ),
    abdomen([0, -138], [-20, -84], 22, 13, 0.15),
    px(
      'wing',
      'wingN',
      5,
      { role: 'hook' },
      ...forewing([0, -160], [-120, -232], [-102, -138], 0.5, 18, [0.2, 0.3, 0.15]),
      spark(-126, -238, 13),
    ),
    thorax(10, -152, 26, 28),
    px(
      'head',
      'head',
      7,
      { surface: 'fur' },
      ...antenna([42, -200], [80, -236], 22, 12),
      ...antenna([30, -204], [24, -246], 20, 11),
      ci('second', 32, -180, 24),
      sub(tuft('extra', [26, -160], [42, -146], 3, 26), 0.45),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [38, -186],
      [51, -181],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [32, -180],
  mouth: [50, -166],
  center: [-4, -140],
  motion: motion('hover', 'swoop', 0.6, 0.04),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'wings thrown wide open in a storm-banded X, the hindwings sweeping into long swallow tails, crackling with sparks',
  batch: 'p03',
  k: 0.88,
  dx: 2,
  dy: -2,
});

export default {
  provenance: provenance('content/families/dynaflit/brief.ts', 'p03', 1),
  arts: [dynaflit, dynamoth, dynastorm],
} satisfies FormArtModule;
