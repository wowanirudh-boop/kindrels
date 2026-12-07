import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  el,
  form,
  lf,
  limb,
  ln,
  lw,
  mk,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'moxidart';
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
    ...tips.map((t) =>
      lw(`M${P(root)}L${P([root[0] + (t[0] - root[0]) * 0.9, root[1] + (t[1] - root[1]) * 0.9])}`, 0.8),
    ),
    sub(ci('base', root[0], root[1], spar * 1.6), 0.5),
  ];
}

/**
 * A throat fan (dewlap) attached along the whole throat from the chin `c` to the neck base `n`,
 * spread forward and down by `drop`: a rust rim around the yellow fan, with radial cartilage ribs.
 */
const dewlap = (c: XY, n: XY, drop: number, rib = [0.15, 0.4, 0.62, 0.85]) => {
  const m: XY = [(c[0] + n[0]) / 2, (c[1] + n[1]) / 2];
  const fan = (k: number, f: 'accent' | 'extra') => {
    const C: XY = [m[0] + (c[0] - m[0]) * k, m[1] + (c[1] - m[1]) * k];
    const N: XY = [m[0] + (n[0] - m[0]) * k, m[1] + (n[1] - m[1]) * k];
    const A: XY = [m[0] + drop * 0.25 * k, m[1] + drop * k];
    return pa(
      f,
      `M${R(C[0])} ${R(C[1])}Q${R(C[0] + drop * 0.25 * k)} ${R(C[1] + drop * 0.75 * k)} ${R(A[0])} ${R(A[1])}Q${R(N[0] - drop * 0.05)} ${R(N[1] + drop * 0.8 * k)} ${R(N[0])} ${R(N[1])}Z`,
    );
  };
  const ribs = rib.map((t) => {
    const sn = Math.sin(Math.PI * t);
    const e: XY = [
      c[0] + (n[0] - c[0]) * t + drop * 0.25 * sn,
      c[1] + (n[1] - c[1]) * t + drop * (0.5 + 0.38 * sn),
    ];
    return lw(`M${R(m[0])} ${R(m[1] + 2)}L${R(e[0])} ${R(e[1])}`, 0.6);
  });
  return [fan(1, 'extra'), mk(fan(0.84, 'accent')), ...ribs];
};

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

const moxidart = form({
  id: 'moxidart',
  legacyOffset: true,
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
    px('dewlap', 'head', 6, { role: 'hook' }, ...dewlap([96, -104], [34, -84], 46)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [58, -124],
      [76, -125],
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
  hook: 'a small push-up lizard flashing a broad yellow throat fan, rib frills folded along its flanks',
});

const moxiglide = form({
  id: 'moxiglide',
  legacyOffset: true,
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
    px('dewlap', 'head', 7, {}, ...dewlap([112, -132], [48, -100], 44)),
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
];

const moxidrake = form({
  id: 'moxidrake',
  legacyOffset: true,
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
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.34 } },
      el('base', -6, -98, 72, 38, -10),
      pa('base', 'M18 -130Q60 -156 80 -214L110 -200Q92 -140 54 -92Z'),
      sub(el('base', 38, -112, 40, 46, -20), 0.5),
      spines([-40, -132], [78, -218], 8, 13, 13),
    ),
    px(
      'legs',
      'legFN',
      5,
      {},
      ...leg([52, -106], [66, -60], [68, -14], 16),
      ...leg([-46, -78], [-16, -52], [-34, -14], 19),
    ),
    px('crest', 'head', 6, { role: 'feature' }, ...crown(92, -234, 34)),
    px('head', 'head', 7, {}, ...head(104, -226, 32)),
    px('dewlap', 'head', 8, {}, ...dewlap([134, -212], [64, -150], 52, [0.2, 0.5, 0.8])),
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
      [100, -236],
      [120, -237],
    ],
    size: 23.5,
    iris: 'accent',
  },
  head: [104, -226],
  mouth: [152, -218],
  center: [-6, -98],
  k: 0.79,
  dx: 3,
  motion: motion('breathe', 'swoop', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws', 'wings', 'horns'],
  hook: 'a drake whose great wings are still cream rib fans with rust bars and rib struts, dewlap flashing',
});

export default {
  provenance: provenance('content/families/moxidart/brief.ts', 'P09', 1),
  arts: [moxidart, moxiglide, moxidrake],
} satisfies FormArtModule;
