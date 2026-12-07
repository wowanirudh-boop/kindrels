import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  el,
  form,
  lf,
  limb,
  ln,
  lw,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'moxling';
/** Sage hide, cream belly and wing membranes, yellow dewlap, rust wing bars and horns. */
const palette = { base: '#7FA36A', second: '#EFE3B4', accent: '#F5C52A', extra: '#C2603A' };
type XY = [number, number];
const R = Math.round;

/** A clawed lizard leg (haunch, shin, a paw with toe seams and cream claws). */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, dir: 1 | -1 = 1) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.72,
    fill: 'base',
    foot: 'paw',
    toes: 3,
    claws: 'second',
    footLen: t * 2.4,
    dir,
  });

/**
 * A rib-strutted skin wing: `n` rib struts fanning from `root` between angles a0 and a1 (degrees,
 * 0 = right, 90 = down), cream membrane scalloped between the rib tips, the leading rib a sage spar.
 */
function ribWing(root: XY, a0: number, a1: number, n: number, len: number, spar = 6) {
  const tips: XY[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const a = ((a0 + (a1 - a0) * t) * Math.PI) / 180;
    const l = len * (0.7 + 0.3 * t);
    tips.push([R(root[0] + Math.cos(a) * l), R(root[1] + Math.sin(a) * l)]);
  }
  const P = (p: XY) => `${R(p[0])} ${R(p[1])}`;
  let d = `M${P(root)}L${P(tips[0] as XY)}`;
  for (let i = 0; i + 1 < n; i++) {
    const a = tips[i] as XY;
    const b = tips[i + 1] as XY;
    d += `Q${P([root[0] + ((a[0] + b[0]) / 2 - root[0]) * 0.8, root[1] + ((a[1] + b[1]) / 2 - root[1]) * 0.8])} ${P(b)}`;
  }
  return [
    pa('second', `${d}Z`),
    ...tips.map((t) => lw(`M${P(root)}L${P(t)}`, 0.8)),
    sub(ci('base', root[0], root[1], spar * 1.6), 0.5),
  ];
}

/** A pointed yellow dewlap hanging from the throat at (x, y), `h` long, with two fold lines. */
const dewlap = (x: number, y: number, h: number, w: number) => [
  pa(
    'accent',
    `M${x - w * 0.5} ${y}Q${x - w * 0.5} ${y + h * 0.6} ${x + w * 0.3} ${y + h}Q${x + w * 0.7} ${y + h * 0.45} ${x + w * 0.7} ${y - 2}Z`,
  ),
  lw(`M${x} ${y + 4}Q${x + w * 0.05} ${y + h * 0.5} ${x + w * 0.28} ${y + h * 0.86}`, 0.6),
];

/** A row of small spines (nuchal crest) along a back line from a to b. */
const spines = (a: XY, b: XY, n: number, h: number, d = 8) => {
  const pts: number[] = [];
  for (let i = 0; i <= 2 * n; i++) {
    const t = i / (2 * n);
    const x = a[0] + (b[0] - a[0]) * t;
    const y = a[1] + (b[1] - a[1]) * t - (i % 2 ? h : 0);
    pts.push(R(x), R(y));
  }
  pts.push(R(b[0] - 4), R(b[1] + d), R(a[0] + 4), R(a[1] + d));
  return po('base', ...pts);
};

/** A lizard head: a smooth wedge skull to a blunt snout, a brow ridge, a nostril and a long mouth line. */
const head = (x: number, y: number, s: number) => {
  const P = (u: number, v: number) => `${R(x + u * s)} ${R(y + v * s)}`;
  return [
    pa(
      'base',
      `M${P(-0.85, -0.2)}Q${P(-0.5, -0.78)} ${P(0.2, -0.7)}Q${P(1.1, -0.55)} ${P(1.55, -0.05)}Q${P(1.62, 0.3)} ${P(1.3, 0.42)}Q${P(0.4, 0.68)} ${P(-0.7, 0.55)}Z`,
    ),
    sub(
      pa('base', `M${P(-0.3, -0.62)}Q${P(0.3, -0.86)} ${P(0.8, -0.5)}Q${P(0.3, -0.5)} ${P(-0.3, -0.5)}Z`),
      0.5,
    ),
    ln(`M${P(1.5, 0.2)}Q${P(0.8, 0.36)} ${P(0, 0.26)}`),
    lw(`M${P(1.38, -0.12)}l3 -2`, 0.6),
  ];
};

const moxling = form({
  id: 'moxling',
  family,
  batch: 'P09',
  plan: 'drake',
  cls: 's',
  palette,
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      {},
      ...leg([22, -78], [30, -46], [32, -12], 10),
      ...leg([-48, -48], [-30, -30], [-46, -12], 11),
    ),
    px(
      'tail',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'extra', n: 3, size: 0.12, angle: 90 } },
      pa(
        'base',
        tube([
          [-40, -56, 17],
          [-78, -48, 12],
          [-100, -70, 9],
          [-102, -106, 6.5],
          [-84, -130, 5],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.34 } },
      el('base', -4, -66, 58, 26, -20),
      sub(lf('second', -46, -50, 34, -86, 15, -6), 0.45),
      lw('M-30 -54L-26 -66', 0.6),
      lw('M-12 -60L-8 -74', 0.6),
      lw('M6 -66L10 -80', 0.6),
      spines([-40, -82], [36, -112], 6, 9),
    ),
    px(
      'legs',
      'legFN',
      4,
      {},
      ...leg([34, -82], [44, -48], [46, -12], 11),
      ...leg([-38, -48], [-16, -30], [-32, -12], 13),
    ),
    px('head', 'head', 5, {}, ...head(62, -116, 30)),
    px('dewlap', 'head', 6, { role: 'hook' }, ...dewlap(74, -96, 56, 24)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [58, -126],
      [76, -127],
    ],
    size: 19,
    iris: 'accent',
  },
  head: [64, -116],
  mouth: [104, -108],
  center: [-4, -66],
  dy: -1,
  motion: motion('breathe', 'swoop', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a small push-up lizard flashing a long yellow dewlap, rib frills folded along its flanks',
});

const moxiglide = form({
  id: 'moxiglide',
  family,
  batch: 'P09',
  plan: 'drake',
  cls: 'm',
  palette,
  pieces: [
    px('wingF', 'wingF', 1, {}, ...ribWing([-14, -96], -130, -60, 4, 92, 6.5)),
    px(
      'legsF',
      'legFF',
      2,
      {},
      ...leg([36, -80], [46, -48], [48, -12], 11),
      ...leg([-50, -56], [-30, -34], [-46, -12], 12),
    ),
    px(
      'tail',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'extra', n: 3, size: 0.12, angle: 90 } },
      pa(
        'base',
        tube([
          [-44, -64, 18],
          [-82, -50, 13],
          [-108, -28, 9],
          [-122, -6, 5],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.34 } },
      el('base', -6, -74, 62, 28, -12),
      pa('base', 'M26 -96Q50 -110 68 -138L86 -124Q70 -96 44 -70Z'),
      spines([-46, -96], [60, -138], 7, 9),
    ),
    px(
      'legs',
      'legFN',
      5,
      {},
      ...leg([44, -82], [56, -48], [58, -12], 12),
      ...leg([-40, -56], [-16, -36], [-32, -12], 14),
    ),
    px('head', 'head', 6, {}, ...head(80, -144, 30)),
    px('dewlap', 'head', 7, {}, ...dewlap(92, -124, 56, 24)),
    px(
      'wing',
      'wingN',
      4,
      { role: 'hook', marking: { kind: 'bands', fill: 'extra', n: 2, size: 0.1, angle: 30 } },
      ...ribWing([-10, -84], -176, -92, 5, 128, 7),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [76, -154],
      [94, -155],
    ],
    size: 20.5,
    iris: 'accent',
  },
  head: [80, -144],
  mouth: [124, -138],
  center: [-6, -74],
  k: 0.9,
  dx: 2,
  dy: -1,
  motion: motion('breathe', 'swoop', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws', 'wings'],
  hook: 'rib wings spread in a cream fan with rust bars and visible rib struts, the yellow dewlap out',
});

/** Curved ivory horns sweeping back from the crown at (x, y), with growth rings, and a stepped ruin crest. */
const crown = (x: number, y: number, s: number) => [
  po(
    'extra',
    x - s * 1.3,
    y + s * 0.1,
    x - s * 1.3,
    y - s * 0.3,
    x - s * 0.9,
    y - s * 0.3,
    x - s * 0.9,
    y - s * 0.7,
    x - s * 0.5,
    y - s * 0.7,
    x - s * 0.5,
    y - s * 1.05,
    x - s * 0.1,
    y - s * 1.05,
    x + s * 0.1,
    y - s * 0.2,
  ),
  sub(
    pa(
      'second',
      `M${R(x - s * 0.1)} ${R(y - s * 0.5)}Q${R(x - s * 0.2)} ${R(y - s * 1.5)} ${R(x - s * 1.2)} ${R(y - s * 1.6)}Q${R(x - s * 0.5)} ${R(y - s * 1.2)} ${R(x + s * 0.4)} ${R(y - s * 0.4)}Z`,
    ),
    0.5,
  ),
  lw(`M${R(x - s * 0.2)} ${R(y - s * 1.0)}l${R(s * 0.3)} ${R(s * 0.06)}`, 0.6),
  lw(`M${R(x - s * 0.55)} ${R(y - s * 1.35)}l${R(s * 0.16)} ${R(s * 0.2)}`, 0.6),
];

const moxidrake = form({
  id: 'moxidrake',
  family,
  batch: 'P09',
  plan: 'drake',
  cls: 'xl',
  palette,
  pieces: [
    px('wingF', 'wingF', 1, {}, ...ribWing([-6, -130], -118, -52, 5, 118, 8)),
    px(
      'legsF',
      'legFF',
      2,
      {},
      ...leg([42, -102], [54, -58], [56, -14], 14),
      ...leg([-58, -78], [-34, -48], [-52, -14], 16),
    ),
    px(
      'tail',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'extra', n: 3, size: 0.12, angle: 90 } },
      pa(
        'base',
        tube([
          [-50, -88, 22],
          [-92, -70, 16],
          [-120, -40, 10],
          [-130, -8, 6],
        ]),
      ),
      spines([-104, -60], [-60, -100], 3, 12, 13),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.34 } },
      el('base', -6, -98, 72, 38, -10),
      pa('base', 'M22 -128Q58 -150 74 -196L102 -182Q86 -136 52 -94Z'),
      spines([-40, -132], [72, -200], 8, 13, 13),
    ),
    px(
      'legs',
      'legFN',
      5,
      {},
      ...leg([52, -106], [66, -60], [68, -14], 16),
      ...leg([-46, -78], [-16, -52], [-34, -14], 19),
    ),
    px('crest', 'head', 6, { role: 'feature' }, ...crown(84, -214, 34)),
    px('head', 'head', 7, {}, ...head(96, -206, 32)),
    px('dewlap', 'head', 8, {}, ...dewlap(108, -186, 60, 26)),
    px(
      'wing',
      'wingN',
      4,
      { role: 'hook', marking: { kind: 'bands', fill: 'extra', n: 2, size: 0.1, angle: 30 } },
      ...ribWing([-4, -116], -178, -96, 6, 150, 9),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [92, -216],
      [112, -217],
    ],
    size: 23.5,
    iris: 'accent',
  },
  head: [96, -206],
  mouth: [144, -198],
  center: [-6, -98],
  k: 0.79,
  dx: 3,
  motion: motion('breathe', 'swoop', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws', 'wings', 'horns'],
  hook: 'a drake whose great wings are still cream rib fans with rust bars and rib struts, dewlap flashing',
});

export default {
  provenance: provenance('content/families/moxling/brief.ts', 'P09', 1),
  arts: [moxling, moxiglide, moxidrake],
} satisfies FormArtModule;
