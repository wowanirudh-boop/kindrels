import type { FormArtModule, PaletteSlot } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  hemBand,
  hollowEyes,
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
  tube,
  wispTrail,
} from '../../art/plans/kit';

const family = 'folihop';
const batch = 'p04';
/** Spring leaf green, pale underside, deep green veins, pink inner forelegs. */
const palette = { base: '#B5D33D', second: '#F3F7D8', accent: '#4E8A2E', extra: '#E86A8A' };
/** The ghost branch: a pale lavender skeleton leaf with spirit-cyan eyes. */
const ghost = { base: '#C2C0CE', second: '#F2F0FA', accent: '#8E86B8', extra: '#6FE3D6' };
const r = Math.round;
type XY = [number, number];

/** Point on a leaf lens edge at t (0..1) on side s (±1), inset by `k`. */
function edge(a: XY, b: XY, w: number, bend: number, t: number, s: number, k = 0.86): XY {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const nx = -(b[1] - a[1]) / len;
  const ny = (b[0] - a[0]) / len;
  const off = 2 * t * (1 - t) * (s * w * k + bend);
  return [a[0] + (b[0] - a[0]) * t + nx * off, a[1] + (b[1] - a[1]) * t + ny * off];
}

/** A leaf wing: the lens, a midrib and paired side veins (`n` per side). */
function leafWing(fill: PaletteSlot, a: XY, b: XY, w: number, bend: number, n: number) {
  const mid = (t: number) => edge(a, b, w, bend, t, 0);
  const m1 = mid(0.5);
  const m2 = mid(0.92);
  const out = [
    lf(fill, a[0], a[1], b[0], b[1], w, bend),
    lw(`M${a[0]} ${a[1]}Q${r(m1[0])} ${r(m1[1])} ${r(m2[0])} ${r(m2[1])}`, 1),
  ];
  for (let i = 0; i < n; i++) {
    const t = 0.24 + (0.56 * i) / Math.max(1, n - 1);
    const p = mid(t);
    for (const s of [1, -1]) {
      const q = edge(a, b, w, bend, Math.min(0.95, t + 0.14), s, 0.62);
      out.push(lw(`M${r(p[0])} ${r(p[1])}L${r(q[0])} ${r(q[1])}`, 0.6));
    }
  }
  return out;
}

/** A skeleton leaf: an open net of veins (rim, midrib, side veins) with holes between them. */
function skeletonWing(a: XY, b: XY, w: number, bend: number, n: number) {
  const rim = (s: number) => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 8; i++) {
      const [x, y] = edge(a, b, w, bend, i / 8, s, 0.9);
      pts.push([r(x), r(y), i === 0 || i === 8 ? 5 : 6]);
    }
    return pa('second', tube(pts));
  };
  const out = [rim(1), rim(-1)];
  const m = edge(a, b, w, bend, 0.5, 0);
  out.push(
    pa(
      'second',
      tube([
        [a[0], a[1], 7],
        [r(m[0]), r(m[1]), 6],
        [b[0], b[1], 5],
      ]),
    ),
  );
  for (let i = 0; i < n; i++) {
    const t = 0.22 + (0.56 * i) / Math.max(1, n - 1);
    const p = edge(a, b, w, bend, t, 0);
    for (const s of [1, -1]) {
      const q = edge(a, b, w, bend, Math.min(0.92, t + 0.2), s, 0.9);
      out.push(sub(ca('second', r(p[0]), r(p[1]), r(q[0]), r(q[1]), 5.5, 5.5), 0.4));
    }
  }
  return out;
}

/** A raptorial foreleg: coxa, a raised femur with a pink inner face and spines, a folded tibia. */
function scythe(sh: XY, elb: XY, wr: XY, tip: XY, s = 1) {
  const at = (t: number): XY => [r(sh[0] + (elb[0] - sh[0]) * t), r(sh[1] + (elb[1] - sh[1]) * t)];
  const len = Math.hypot(elb[0] - sh[0], elb[1] - sh[1]);
  const ux = (elb[0] - sh[0]) / len;
  const uy = (elb[1] - sh[1]) / len;
  // The inner (lower) face of the femur, towards the folded tibia.
  const off = (p: XY, d: number): XY => [
    r(p[0] - uy * d * (ux > 0 ? -1 : 1)),
    r(p[1] + ux * d * (ux > 0 ? -1 : 1)),
  ];
  const a = off(at(0.5), -5 * s);
  const b = off(at(0.92), -4 * s);
  const ang = (Math.atan2(wr[1] - elb[1], wr[0] - elb[0]) * 180) / Math.PI;
  return [
    ca('base', sh[0], sh[1], elb[0], elb[1], r(12 * s), r(10 * s)),
    sub(ca('extra', a[0], a[1], b[0], b[1], 6, 5.5), 0.4),
    ...claws('second', [off(at(0.6), -9 * s), off(at(0.82), -8 * s)], r(12 * s), ang - 60, 0.2),
    sub(ca('base', elb[0], elb[1], wr[0], wr[1], r(9 * s), r(7 * s)), 0.45),
    sub(ca('base', wr[0], wr[1], tip[0], tip[1], 6, 5.5), 0.45),
    ...claws('accent', [tip], 10, 150, 0.3),
  ];
}

/** A triangular mantis head: eye bulges on the brow corners, antennae, tapering to the mouthparts. */
const headTri = (x: number, y: number, s: number) => [
  ca('accent', r(x - 6 * s), r(y - 24 * s), r(x - 26 * s), r(y - 50 * s), 5.5, 5.5),
  ca('accent', r(x + 8 * s), r(y - 26 * s), r(x + 2 * s), r(y - 54 * s), 5.5, 5.5),
  po(
    'base',
    x - 30 * s,
    y - 8 * s,
    x - 10 * s,
    y - 24 * s,
    x + 14 * s,
    y - 26 * s,
    x + 34 * s,
    y - 12 * s,
    x + 16 * s,
    y + 34 * s,
    x - 6 * s,
    y + 10 * s,
  ),
  sub(ci('base', r(x - 16 * s), r(y - 12 * s), r(15 * s)), 0.5),
  sub(ci('base', r(x + 18 * s), r(y - 14 * s), r(15 * s)), 0.5),
  sub(po('second', x + 2 * s, y + 14 * s, x + 24 * s, y + 8 * s, x + 16 * s, y + 34 * s), 0.45),
  ...claws('extra', [[x + 14 * s, y + 30 * s]], r(10 * s), 110, 0.3),
];

/** A thin walking leg with knee caps and a tarsal hook. */
const walk = (fill: PaletteSlot, pts: XY[], w = 7, knees = true) =>
  jointLeg(fill, pts, w, { hook: 'accent', knees });

const folihop = form({
  id: 'folihop',
  family,
  batch,
  plan: 'mantid',
  cls: 'xs',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...walk('second', [
        [-6, -62],
        [-30, -40],
        [-36, -6],
      ]),
    ),
    px(
      'buds',
      'wingF',
      2,
      { surface: 'glossy', role: 'hook' },
      ...leafWing('base', [-8, -100], [-58, -176], 40, 6, 2),
      ...leafWing('accent', [2, -106], [-12, -190], 30, -4, 1),
    ),
    px(
      'tail',
      'tail1',
      3,
      { belly: { fill: 'second', depth: 0.4 } },
      pa(
        'base',
        tube([
          [-4, -58, 22],
          [-46, -54, 22],
          [-76, -80, 17],
          [-76, -116, 12],
          [-58, -132, 9],
        ]),
      ),
      lw('M-28 -78L-26 -36', 0.6),
      lw('M-52 -76L-60 -38', 0.6),
      lw('M-66 -98L-84 -98', 0.6),
    ),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.35 } },
      ca('base', -2, -60, 14, -106, 20, 15),
      sub(lf('base', -10, -70, 26, -116, 26, 4), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...walk(
        'base',
        [
          [-8, -54],
          [-48, -84],
          [-70, -6],
        ],
        8,
      ),
      ...walk(
        'base',
        [
          [8, -62],
          [30, -36],
          [36, -6],
        ],
        7,
      ),
    ),
    pc('arm', 'armN', 6, ...scythe([16, -96], [58, -62], [54, -92], [66, -96], 1)),
    px('head', 'head', 7, { surface: 'glossy' }, ...headTri(42, -150, 1.45)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [22, -164],
      [68, -167],
    ],
    size: 34,
    iris: 'accent',
  },
  head: [40, -150],
  mouth: [74, -96],
  center: [-20, -80],
  motion: motion('sway', 'pounce', 0.6, 0.035),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'two leaf sprouts as wing buds on a hopping nymph',
});

interface Adult {
  id: string;
  pal: typeof palette;
  ghosted: boolean;
}

function adult(o: Adult) {
  const g = o.ghosted;
  const wF = g
    ? skeletonWing([-8, -150], [-70, -242], 70, 6, 2)
    : leafWing('base', [-6, -150], [-112, -226], 74, 8, 3);
  const wN = g
    ? skeletonWing([-12, -144], [-118, -196], 70, -6, 2)
    : leafWing('base', [-10, -140], [-128, -136], 70, -10, 3);
  const eyeAt: [number, number][] = [
    [21, -211],
    [53, -213],
  ];
  return form({
    id: o.id,
    family,
    batch,
    plan: 'mantid',
    cls: 'm',
    palette: o.pal,
    surface: 'chitin',
    pieces: [
      pc(
        'legsF',
        'legBF',
        1,
        ...walk(
          'second',
          [
            [-16, -94],
            [-48, -64],
            [-62, -6],
          ],
          7,
          !g,
        ),
        ...walk(
          'second',
          [
            [2, -96],
            [26, -60],
            [34, -6],
          ],
          7,
          !g,
        ),
      ),
      px('wingF', 'wingF', 2, { surface: g ? 'gel' : 'glossy', role: 'hook' }, ...wF),
      pc('armF', 'armF', 2, ...scythe([20, -160], [70, -186], [58, -146], [72, -140], 0.9)),
      px(
        'tail',
        'tail1',
        3,
        { belly: { fill: 'second', depth: 0.4 } },
        ...(g
          ? [
              wispTrail('accent', [-52, -120], [-78, -70], 92, { angle: 146, lobes: 3, curl: 0.8 }),
              hemBand('second', -150, -60, -42, 50, { n: 3, h: 7 }),
              pa(
                'base',
                tube([
                  [-4, -98, 20],
                  [-40, -98, 22],
                  [-68, -92, 20],
                ]),
              ),
            ]
          : [el('base', -50, -88, 58, 25, -14)]),
        ...(g ? [] : [sub(lf('base', -36, -72, -66, -50, 22, 2), 0.45)]),
        lw('M-26 -112L-24 -76', 0.6),
        lw('M-56 -108L-60 -72', 0.6),
      ),
      px('wingN', 'wingN', 4, { surface: g ? 'gel' : 'glossy' }, ...wN),
      px(
        'body',
        'body',
        5,
        { belly: { fill: 'second', depth: 0.3 } },
        ca('base', -4, -96, 26, -178, 17, 12),
        sub(lf('base', -14, -108, 36, -186, 34, 4), 0.45),
        lw('M-8 -114Q12 -150 30 -180', 0.7),
      ),
      pc(
        'legs',
        'legFN',
        6,
        ...walk(
          'base',
          [
            [-10, -92],
            [-36, -56],
            [-46, -6],
          ],
          7,
          !g,
        ),
        ...walk(
          'base',
          [
            [10, -96],
            [40, -62],
            [58, -6],
          ],
          7,
        ),
      ),
      px('head', 'head', 7, { surface: 'glossy' }, ...headTri(36, -200, 0.95)),
      px('arm', 'armN', 8, { role: 'feature' }, ...scythe([30, -164], [92, -182], [80, -140], [98, -132])),
    ],
    eyes: g
      ? hollowEyes({ style: 'glow', at: eyeAt, size: 22 }, 'extra')
      : { style: 'compound', at: eyeAt, size: 22, iris: 'accent' },
    head: [36, -200],
    mouth: [52, -170],
    center: [-10, -120],
    motion: motion(g ? 'hover' : 'sway', 'strike', 0.4, 0.025),
    anatomy: ['legs', 'claws', 'jaws', 'wings'],
    hook: g
      ? 'skeleton-leaf wings: an open net of pale veins held up in a V'
      : 'two broad leaf wings spread open like a glider',
    k: 0.92,
    dx: 2,
  });
}

export default {
  provenance: provenance('content/families/folihop/brief.ts', 'p04', 1),
  arts: [
    folihop,
    adult({ id: 'foliscythe', pal: palette, ghosted: false }),
    adult({ id: 'folighast', pal: ghost, ghosted: true }),
  ],
} satisfies FormArtModule;
