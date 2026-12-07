import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  jointLeg,
  lf,
  lw,
  mk,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'mortwig';
/** Dead-leaf brown, dry tan veins, violet eyespots, dark umber display face. */
const palette = { base: '#7A4B33', second: '#D2A066', accent: '#9B5CE0', extra: '#3B2430' };
const chit = { surface: 'chitin' } as const;
type XY = [number, number];
type Slot = 'base' | 'second' | 'accent' | 'extra';
const R = Math.round;

/** The point at `t` along a bowed line p0→p1 (bow `bend` to the left of travel), and its normal. */
function along(p0: XY, p1: XY, bend: number, t: number): [XY, XY] {
  const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1;
  const n: XY = [(p1[1] - p0[1]) / L, -(p1[0] - p0[0]) / L];
  const b = bend * Math.sin(Math.PI * t);
  return [[p0[0] + (p1[0] - p0[0]) * t + n[0] * b, p0[1] + (p1[1] - p0[1]) * t + n[1] * b], n];
}

/** A ragged dead leaf from stem p0 to tip p1, half-width w, with `n` torn notches on each edge. */
function rag(fill: Slot, p0: XY, p1: XY, w: number, bend: number, n: number) {
  const m = 2 * n + 2;
  const side = (s: 1 | -1) => {
    const out: string[] = [];
    for (let i = 1; i < m; i++) {
      const t = i / m;
      const [c, nn] = along(p0, p1, bend, t);
      const h = w * Math.sin(Math.PI * t) ** 0.7 * (i % 2 ? 0.74 : 1) * s;
      out.push(`${R(c[0] + nn[0] * h)} ${R(c[1] + nn[1] * h)}`);
    }
    return out;
  };
  return pa(
    fill,
    `M${p0[0]} ${p0[1]}L${side(1).join('L')}L${p1[0]} ${p1[1]}L${side(-1).reverse().join('L')}Z`,
  );
}

/** Leaf veins: a bowed midrib and `k` side veins running forward to alternate edges. */
function veins(p0: XY, p1: XY, w: number, bend: number, k: number) {
  const [m] = along(p0, p1, bend, 0.5);
  const out = [
    lw(
      `M${p0[0]} ${p0[1]}Q${R(2 * m[0] - (p0[0] + p1[0]) / 2)} ${R(2 * m[1] - (p0[1] + p1[1]) / 2)} ${R(p0[0] + (p1[0] - p0[0]) * 0.9)} ${R(p0[1] + (p1[1] - p0[1]) * 0.9)}`,
      0.7,
    ),
  ];
  for (let i = 0; i < k; i++) {
    const t = 0.22 + (0.56 * i) / Math.max(1, k - 1);
    const [a] = along(p0, p1, bend, t);
    const [b, nn] = along(p0, p1, bend, t + 0.14);
    const s = i % 2 ? 1 : -1;
    const h = w * 0.7 * Math.sin(Math.PI * (t + 0.14)) * s;
    out.push(lw(`M${R(a[0])} ${R(a[1])}L${R(b[0] + nn[0] * h)} ${R(b[1] + nn[1] * h)}`, 0.55));
  }
  return out;
}

/**
 * A raptorial foreleg: coxa from the shoulder, femur reaching forward and up with a hidden dark
 * eyespot and spines underneath, and the tan tibia folded back along it.
 */
function raptor(sh: XY, el0: XY, top: XY, s: number) {
  const P = (t: number, o = 0): XY => [el0[0] + (top[0] - el0[0]) * t, el0[1] + (top[1] - el0[1]) * t + o];
  const m = P(0.45);
  return [
    ca('base', sh[0], sh[1], el0[0], el0[1], s * 0.9, s * 0.8),
    ca('base', el0[0], el0[1], top[0], top[1], s, s * 0.8),
    mk(
      el(
        'extra',
        m[0],
        m[1] - s * 0.1,
        s * 1.6,
        s * 0.7,
        R((Math.atan2(top[1] - el0[1], top[0] - el0[0]) * 180) / Math.PI),
      ),
    ),
    mk(ci('accent', m[0], m[1] - s * 0.1, s * 0.5)),
    sub(
      ca('second', top[0] - 2, top[1] + s * 0.9, el0[0] + s * 1.6, el0[1] + s * 0.9, s * 0.5, s * 0.46),
      0.45,
    ),
    ...claws('second', [P(0.35, s * 1.3), P(0.7, s * 1.3)], s, 110, 0.3),
  ];
}

/** A triangular mantis head with a pointed crown spike, mouthparts and antennae. */
const head = (x: number, y: number, s: number) => [
  po('base', x - s, y - s * 0.2, x + s, y - s * 0.4, x + s * 0.2, y + s * 0.9),
  po('base', x - s * 0.5, y - s * 0.3, x - s * 0.2, y - s * 1.35, x + s * 0.25, y - s * 0.35),
  sub(po('second', x - s * 0.1, y + s * 0.3, x + s * 0.5, y + s * 0.25, x + s * 0.2, y + s * 0.9), 0.45),
  lw(
    `M${R(x + s * 0.2)} ${R(y - s * 0.4)}Q${R(x + s * 0.9)} ${R(y - s * 1.4)} ${R(x + s * 1.9)} ${R(y - s * 1.6)}`,
    0.8,
  ),
];

const walk = (fill: Slot, a: XY[], b: XY[], r: number) => [
  ...jointLeg(fill, a, r, { hook: fill === 'base' ? 'second' : undefined }),
  ...jointLeg(fill, b, r, { hook: fill === 'base' ? 'second' : undefined }),
];

const mortwig = form({
  id: 'mortwig',
  family,
  batch: 'P09',
  plan: 'mantid',
  surface: 'chitin',
  cls: 's',
  palette,
  pieces: [
    px(
      'legsF',
      'legBF',
      1,
      chit,
      ...walk(
        'extra',
        [
          [-6, -66],
          [-48, -54],
          [-80, -4],
        ],
        [
          [6, -70],
          [30, -54],
          [44, -4],
        ],
        5.5,
      ),
    ),
    px(
      'tail',
      'tail1',
      2,
      { ...chit, role: 'hook' },
      rag('base', [-6, -66], [-88, -176], 34, 36, 4),
      mk(rag('second', [-20, -84], [-80, -166], 16, 30, 3)),
      ...veins([-6, -66], [-88, -176], 34, 36, 3),
    ),
    px('body', 'body', 3, chit, ca('base', -4, -64, 36, -140, 12, 9), lw('M6 -86L14 -96', 0.6)),
    px(
      'legs',
      'legFN',
      4,
      chit,
      ...walk(
        'base',
        [
          [-4, -64],
          [-36, -46],
          [-58, -6],
        ],
        [
          [8, -68],
          [42, -48],
          [66, -6],
        ],
        6,
      ),
    ),
    px('arm', 'armN', 5, chit, ...raptor([30, -128], [46, -98], [90, -136], 11)),
    px('head', 'head', 6, chit, ...head(50, -166, 30)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [28, -174],
      [68, -178],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [50, -166],
  mouth: [56, -144],
  center: [0, -100],
  motion: motion('sway', 'strike', 0.45, 0.025),
  anatomy: ['legs', 'claws', 'jaws', 'tail'],
  hook: 'a twig-thin mantis nymph with its curled, ragged dead-leaf abdomen raised over its back',
});

/** A ragged dead leaf with a lighter dry centre and veins (shield, wing). */
const deadLeaf = (p0: XY, p1: XY, w: number, bend: number, n: number, k = 3) => [
  rag('base', p0, p1, w, bend, n),
  mk(
    rag(
      'second',
      [p0[0] + (p1[0] - p0[0]) * 0.16, p0[1] + (p1[1] - p0[1]) * 0.16],
      [p0[0] + (p1[0] - p0[0]) * 0.9, p0[1] + (p1[1] - p0[1]) * 0.9],
      w * 0.5,
      bend * 0.8,
      n - 1,
    ),
  ),
  ...veins(p0, p1, w, bend, k),
];

const mortleaf = form({
  id: 'mortleaf',
  family,
  batch: 'P09',
  plan: 'mantid',
  surface: 'chitin',
  cls: 'm',
  palette,
  pieces: [
    px(
      'legsF',
      'legBF',
      1,
      chit,
      ...walk(
        'extra',
        [
          [-14, -70],
          [-62, -58],
          [-96, -4],
        ],
        [
          [4, -74],
          [30, -56],
          [46, -4],
        ],
        6,
      ),
    ),
    px(
      'tail',
      'tail1',
      1,
      chit,
      ca('base', -6, -80, -96, -90, 18, 13),
      sub(lf('base', -90, -94, -124, -128, 16, -6), 0.5),
    ),
    px('wing', 'wingF', 2, { ...chit, role: 'feature' }, ...deadLeaf([-4, -100], [-120, -100], 28, 12, 4, 2)),
    px('body', 'body', 3, chit, ca('base', -4, -80, 34, -156, 13, 10)),
    px('shield', 'body', 4, { ...chit, role: 'hook' }, ...deadLeaf([-14, -80], [44, -178], 40, -4, 4)),
    px(
      'legs',
      'legFN',
      5,
      chit,
      ...walk(
        'base',
        [
          [-10, -74],
          [-46, -52],
          [-70, -6],
        ],
        [
          [8, -78],
          [44, -54],
          [70, -6],
        ],
        6.5,
      ),
    ),
    px('arm', 'armN', 6, chit, ...raptor([34, -146], [52, -116], [102, -150], 12)),
    px('head', 'head', 7, chit, ...head(58, -188, 30)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [36, -196],
      [76, -200],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [58, -188],
  mouth: [64, -166],
  center: [-10, -110],
  motion: motion('sway', 'strike', 0.4, 0.025),
  anatomy: ['legs', 'claws', 'jaws', 'tail', 'wings'],
  hook: 'a flared, ragged dead-leaf shield over the thorax, with a dead-leaf wing over the back',
});

const mortcloak = form({
  id: 'mortcloak',
  family,
  batch: 'P09',
  plan: 'mantid',
  surface: 'chitin',
  cls: 'l',
  palette,
  pieces: [
    px(
      'cloak',
      'wingF',
      1,
      { ...chit, role: 'feature' },
      rag('base', [-10, -110], [-124, -150], 40, 16, 4),
      rag('base', [-6, -116], [-84, -236], 46, 20, 4),
      sub(rag('extra', [-24, -128], [-80, -222], 28, 16, 3), 0.4),
      sub(rag('extra', [-26, -122], [-116, -150], 24, 12, 3), 0.4),
      sub(ci('accent', -56, -184, 13), 0.4),
      sub(ci('extra', -54, -184, 6), 0.4),
      sub(ci('accent', -84, -140, 11), 0.4),
      sub(ci('extra', -82, -140, 6), 0.4),
      ...veins([-6, -116], [-84, -236], 46, 20, 2),
    ),
    px(
      'legsF',
      'legBF',
      2,
      chit,
      ...walk(
        'base',
        [
          [-14, -74],
          [-62, -60],
          [-98, -4],
        ],
        [
          [4, -78],
          [32, -58],
          [48, -4],
        ],
        6.5,
      ),
    ),
    px(
      'tail',
      'tail1',
      2,
      { ...chit, marking: { kind: 'bands', fill: 'extra', n: 3, size: 0.18, angle: 80 } },
      el('base', -50, -92, 52, 20, 8),
    ),
    px('body', 'body', 3, chit, ca('base', -4, -84, 36, -164, 14, 11)),
    px('shield', 'body', 4, { ...chit, role: 'hook' }, ...deadLeaf([-18, -82], [46, -190], 46, -4, 5)),
    px(
      'legs',
      'legFN',
      5,
      chit,
      ...walk(
        'base',
        [
          [-10, -78],
          [-46, -54],
          [-72, -6],
        ],
        [
          [8, -82],
          [46, -56],
          [72, -6],
        ],
        7,
      ),
    ),
    px('arm', 'armN', 6, chit, ...raptor([40, -156], [72, -140], [104, -196], 13)),
    px('head', 'head', 7, chit, ...head(56, -200, 30)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [34, -208],
      [74, -212],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [56, -200],
  mouth: [62, -178],
  center: [-10, -120],
  k: 0.96,
  dx: 6,
  dy: -1,
  motion: motion('sway', 'strike', 0.35, 0.025),
  anatomy: ['legs', 'claws', 'jaws', 'tail', 'wings'],
  hook: 'the dead-leaf shield, now under a raised cloak of leaf wings flashing dark violet eyespots',
});

export default {
  provenance: provenance('content/families/mortwig/brief.ts', 'P09', 1),
  arts: [mortwig, mortleaf, mortcloak],
} satisfies FormArtModule;
