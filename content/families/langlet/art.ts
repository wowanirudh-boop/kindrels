import type { FormArtModule } from '../../../src/contracts/art';
import { ca, el, form, jointLeg, lf, lw, motion, pc, po, provenance, px, sub } from '../../art/plans/kit';

type XY = [number, number];
type Slot = 'base' | 'second' | 'accent' | 'extra';
const family = 'langlet';
/** Coral shell, cream underside, deep-red fingertips, a teal-fringed fan. */
const palette = { base: '#F07C6E', second: '#FBE3D2', accent: '#B83A3E', extra: '#2F8C96' };
const rime = { base: '#F07C6E', second: '#FBE3D2', accent: '#B83A3E', extra: '#BDEBF5' };
const shell = { surface: 'chitin' } as const;
const r1 = (v: number) => Math.round(v * 10) / 10;
const lerp = (a: XY, b: XY, t: number): XY => [r1(a[0] + (b[0] - a[0]) * t), r1(a[1] + (b[1] - a[1]) * t)];
const P = (...v: number[]): XY[] => v.flatMap((x, i): XY[] => (i % 2 ? [] : [[x, v[i + 1] as number]]));

/**
 * A slender pincer: arm segments from shoulder to wrist, a long ridged palm, two fingers opened
 * by `gap` degrees with red tips, and `spines` small spines along the palm's upper edge.
 */
function pincer(
  sh: XY,
  elb: XY,
  wr: XY,
  tip: XY,
  w: number,
  spines: number,
  gap = 24,
  spine: Slot = 'second',
) {
  const len = Math.hypot(tip[0] - wr[0], tip[1] - wr[1]);
  const a = Math.atan2(tip[1] - wr[1], tip[0] - wr[0]);
  const at = (t: number, off: number): XY => [
    r1(wr[0] + Math.cos(a) * len * t - Math.sin(a) * off),
    r1(wr[1] + Math.sin(a) * len * t + Math.cos(a) * off),
  ];
  const g = (gap * Math.PI) / 180;
  const fing = (s: 1 | -1): XY => [
    r1(at(0.56, 0)[0] + Math.cos(a - s * g) * len * 0.5),
    r1(at(0.56, 0)[1] + Math.sin(a - s * g) * len * 0.5),
  ];
  const out = [
    ca('base', sh[0], sh[1], elb[0], elb[1], w * 0.42, w * 0.38),
    sub(ca('base', elb[0], elb[1], wr[0], wr[1], w * 0.4, w * 0.36), 0.5),
  ];
  const up = fing(1);
  const dn = fing(-1);
  const m1 = at(0.56, -w * 0.18);
  const m2 = at(0.56, w * 0.18);
  out.push(
    lf('base', m1[0], m1[1], up[0], up[1], Math.max(14, w * 0.42), -4),
    lf('base', m2[0], m2[1], dn[0], dn[1], Math.max(14, w * 0.42), 4),
    sub(lf('accent', ...lerp(m1, up, 0.55), up[0], up[1], Math.max(14, w * 0.34), -3), 0.4),
    sub(lf('accent', ...lerp(m2, dn, 0.55), dn[0], dn[1], Math.max(14, w * 0.34), 3), 0.4),
    sub(lf('base', wr[0], wr[1], ...at(0.66, 0), w * 1.1, 0), 0.5),
    lw(`M${at(0.08, -w * 0.05).join(' ')}L${at(0.56, -w * 0.08).join(' ')}`, 0.6),
  );
  for (let i = 0; i < spines; i++) {
    const p = at(0.15 + i * (0.4 / Math.max(1, spines - 1)), -w * 0.46);
    const q = at(0.2 + i * (0.4 / Math.max(1, spines - 1)), -w * 0.78);
    out.push(sub(lf(spine, p[0], p[1], q[0], q[1], 14, 0), 0.4));
  }
  return out;
}

/** The tail: shingled segments along `pts`, ending in a fan of plates with teal fringes. */
function tail(pts: [number, number, number][], fanA: number, fanSpread: number, fanLen: number) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const [x, y, r] = pts[i] as [number, number, number];
    const n = pts[Math.min(pts.length - 1, i + 1)] as [number, number, number];
    const p = pts[Math.max(0, i - 1)] as [number, number, number];
    const ang = (Math.atan2(n[1] - p[1], n[0] - p[0]) * 180) / Math.PI;
    out.push(i === 0 ? el('base', x, y, r * 0.8, r, ang) : sub(el('base', x, y, r * 0.8, r, ang), 0.5));
  }
  const [ex, ey] = pts[pts.length - 1] as [number, number, number];
  for (let i = 0; i < 3; i++) {
    const t = ((fanA + (i - 1) * fanSpread) * Math.PI) / 180;
    const tip: XY = [r1(ex + Math.cos(t) * fanLen), r1(ey + Math.sin(t) * fanLen)];
    const mid = lerp([ex, ey], tip, 0.72);
    out.push(sub(lf('extra', ex, ey, tip[0], tip[1], fanLen * 0.5, 0), 0.45));
    out.push(sub(lf('base', ex, ey, mid[0], mid[1], Math.max(14, fanLen * 0.4), 0), 0.45));
  }
  return out;
}

/** The carapace: shell, cervical groove, a pointed rostrum and the cream underside. */
function carapace(cx: number, cy: number, rx: number, ry: number, rot: number) {
  const a = (rot * Math.PI) / 180;
  const fx = cx + Math.cos(a) * rx * 0.85;
  const fy = cy + Math.sin(a) * rx * 0.85;
  return [
    po(
      'base',
      r1(fx - 4),
      r1(fy - ry * 0.45),
      r1(fx + rx * 0.62),
      r1(fy - ry * 0.2),
      r1(fx),
      r1(fy - ry * 0.05),
    ),
    el('base', cx, cy, rx, ry, rot),
    lw(
      `M${r1(cx + rx * 0.05)} ${r1(cy - ry * 0.95)}Q${r1(cx - rx * 0.12)} ${r1(cy - ry * 0.1)} ${r1(cx + rx * 0.08)} ${r1(cy + ry * 0.7)}`,
      0.7,
    ),
    lw(
      `M${r1(cx - rx * 0.5)} ${r1(cy - ry * 0.55)}Q${r1(cx - rx * 0.1)} ${r1(cy - ry * 0.3)} ${r1(cx + rx * 0.5)} ${r1(cy - ry * 0.5)}`,
      0.6,
    ),
  ];
}

/** Stalked eyes and the antennae: two long curved whips swept back over the body. */
const stalks = (a: XY, b: XY, c: XY, d: XY) => [
  ca('base', a[0], a[1], b[0], b[1], 7.5, 7),
  ca('base', c[0], c[1], d[0], d[1], 7.5, 7),
];
const whips = (root: XY, tips: XY[], bend: number) =>
  tips.flatMap((t, i) => [
    sub(lf('accent', root[0] - i * 6, root[1] + i * 4, t[0], t[1], 14, bend + i * 6), 0.4),
  ]);

const walk = (rows: XY[][], r: number) => rows.flatMap((p) => jointLeg('base', p, r));

/** Tooth spines standing out of an ellipse rim at the given angles (degrees, in ellipse space). */
function rimSpines(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rot: number,
  ts: number[],
  len: number,
  fill: Slot = 'base',
) {
  const a = (rot * Math.PI) / 180;
  return ts.map((d) => {
    const t = (d * Math.PI) / 180;
    const lx = rx * Math.cos(t);
    const ly = ry * Math.sin(t);
    const x = cx + lx * Math.cos(a) - ly * Math.sin(a);
    const y = cy + lx * Math.sin(a) + ly * Math.cos(a);
    const nx0 = Math.cos(t) / rx;
    const ny0 = Math.sin(t) / ry;
    const n = Math.hypot(nx0, ny0);
    const nx = (nx0 * Math.cos(a) - ny0 * Math.sin(a)) / n;
    const ny = (nx0 * Math.sin(a) + ny0 * Math.cos(a)) / n;
    return sub(lf(fill, r1(x - nx * 8), r1(y - ny * 8), r1(x + nx * len), r1(y + ny * len), 18, 0), 0.45);
  });
}

/** A flat hexagon (rime plate) of radius r. */
const hex = (x: number, y: number, r: number) =>
  sub(
    po(
      'extra',
      ...[0, 1, 2, 3, 4, 5].flatMap((i) => [
        r1(x + Math.cos((i * Math.PI) / 3) * r),
        r1(y + Math.sin((i * Math.PI) / 3) * r),
      ]),
    ),
    0.45,
  );

const common = {
  family,
  plan: 'crustacean',
  surface: 'chitin',
  anatomy: ['claws', 'legs', 'shell', 'tail'],
} as const satisfies Partial<Parameters<typeof form>[0]>;

const langlet = form({
  id: 'langlet',
  ...common,
  cls: 'xs',
  palette,
  pieces: [
    pc('whips', 'earF', 0, ...whips([40, -104], P(-84, -166, -100, -134), 36)),
    pc('clawF', 'armF', 1, ...pincer([36, -70], [62, -82], [78, -94], [118, -116], 22, 0, 28)),
    px(
      'tail',
      'tail1',
      2,
      shell,
      ...tail(
        [
          [-42, -70, 30],
          [-62, -54, 26],
          [-62, -32, 22],
        ],
        20,
        34,
        30,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { ...shell, belly: { fill: 'second', depth: 0.3 } },
      ...carapace(0, -74, 58, 44, -4),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...walk([P(-14, -42, -26, -24, -30, -6), P(12, -38, 16, -22, 12, -6), P(36, -42, 48, -24, 50, -6)], 7),
    ),
    pc('stalks', 'head', 5, ...stalks([30, -106], [28, -122], [46, -104], [50, -120])),
    px(
      'claw',
      'armN',
      6,
      { ...shell, role: 'hook' },
      ...pincer([46, -60], [74, -56], [92, -66], [136, -76], 26, 0, 28),
    ),
  ],
  eyes: { style: 'round', at: P(28, -130, 54, -128), size: 32, iris: 'accent' },
  head: [40, -100],
  mouth: [70, -60],
  center: [0, -74],
  motion: motion('breathe', 'strike', 0.55, 0.03),
  hook: 'two small slim pincers held forward, red-tipped fingers open',
  dx: -18,
});

const langclaw = form({
  id: 'langclaw',
  ...common,
  cls: 'm',
  palette,
  pieces: [
    pc('whips', 'earF', 0, ...whips([50, -100], P(-90, -150, -110, -126), 20)),
    pc('clawF', 'armF', 1, ...pincer([56, -86], [74, -120], [82, -146], [104, -206], 26, 2, 26)),
    pc('legsF', 'legBF', 1, ...walk([P(2, -62, -6, -34, -12, -6), P(38, -62, 42, -34, 38, -6)], 8.5)),
    px(
      'tail',
      'tail1',
      2,
      shell,
      ...tail(
        [
          [-30, -82, 33],
          [-54, -82, 30],
          [-76, -84, 26],
          [-92, -88, 22],
        ],
        186,
        40,
        32,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { ...shell, belly: { fill: 'second', depth: 0.3 } },
      ...carapace(30, -82, 62, 40, 0),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...walk([P(-8, -56, -18, -30, -26, -6), P(26, -54, 28, -28, 24, -6), P(58, -56, 70, -30, 74, -6)], 8.5),
    ),
    pc('stalks', 'head', 5, ...stalks([64, -108], [62, -128], [78, -106], [82, -126])),
    px(
      'claw',
      'armN',
      6,
      { ...shell, role: 'hook' },
      ...pincer([74, -64], [106, -54], [124, -58], [180, -52], 30, 2, 24),
    ),
  ],
  eyes: { style: 'round', at: P(62, -134, 84, -132), size: 24, iris: 'accent' },
  head: [72, -100],
  mouth: [100, -66],
  center: [10, -80],
  motion: motion('breathe', 'strike', 0.45, 0.03),
  hook: 'one long spined pincer thrust forward low, the other raised, red-tipped fingers open',
  k: 0.76,
  dx: -16,
});

const langrampart = form({
  id: 'langrampart',
  ...common,
  cls: 'l',
  palette,
  pieces: [
    pc('whips', 'earF', 0, ...whips([30, -200], P(-80, -252, -96, -220), 30)),
    pc('clawF', 'armF', 1, ...pincer([22, -172], [46, -214], [70, -232], [124, -270], 28, 3, 26)),
    pc('legsF', 'legBF', 1, ...walk([P(16, -104, 8, -56, 4, -6)], 9)),
    px(
      'tail',
      'tail1',
      2,
      shell,
      ...tail(
        [
          [-22, -100, 34],
          [-36, -72, 30],
          [-38, -46, 26],
          [-26, -26, 22],
        ],
        -4,
        30,
        40,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { ...shell, belly: { fill: 'second', depth: 0.3 } },
      ...rimSpines(4, -150, 64, 44, -62, [-160, -128, -96, -64], 44),
      ...carapace(4, -150, 64, 44, -62),
      lw('M-40 -146Q-14 -134 2 -110', 0.6),
      lw('M-24 -186Q4 -170 22 -142', 0.6),
    ),
    pc('legs', 'legBN', 4, ...walk([P(-4, -108, -26, -62, -32, -6), P(28, -124, 52, -104, 56, -78)], 9)),
    pc('stalks', 'head', 5, ...stalks([34, -194], [30, -214], [48, -188], [52, -208])),
    px(
      'claw',
      'armN',
      6,
      { ...shell, role: 'hook' },
      ...pincer([36, -136], [80, -118], [100, -134], [150, -150], 50, 0, 14),
    ),
  ],
  eyes: { style: 'keen', at: P(28, -220, 52, -214), size: 26, iris: 'accent' },
  head: [40, -190],
  mouth: [64, -150],
  center: [0, -140],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  hook: 'massive mismatched pincers, a crusher and a spined cutter, held wide like a shield wall',
  k: 0.82,
  dx: -12,
  dy: -3,
});

const langrime = form({
  id: 'langrime',
  ...common,
  cls: 'l',
  palette: rime,
  pieces: [
    pc('clawF', 'armF', 0, ...pincer([10, -78], [-10, -118], [-34, -140], [-80, -196], 30, 2, 24, 'extra')),
    pc('legsF', 'legBF', 1, ...walk([P(0, -46, -20, -30, -30, -6), P(34, -46, 46, -28, 56, -6)], 8.5)),
    px(
      'tail',
      'tail1',
      2,
      shell,
      ...tail(
        [
          [-50, -58, 30],
          [-74, -52, 27],
          [-94, -44, 23],
          [-108, -36, 20],
        ],
        160,
        36,
        30,
      ),
    ),
    px(
      'spines',
      'crest',
      2,
      { surface: 'gel' },
      ...rimSpines(14, -64, 74, 36, 0, [-140, -110, -80, -50], 40, 'extra'),
    ),
    px(
      'body',
      'body',
      3,
      { ...shell, belly: { fill: 'second', depth: 0.3 } },
      ...carapace(14, -64, 74, 36, 0),
      hex(10, -80, 15),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...walk(
        [P(-20, -40, -46, -26, -58, -6), P(14, -36, 14, -20, 10, -6), P(46, -40, 68, -24, 78, -6)],
        8.5,
      ),
    ),
    pc('stalks', 'head', 5, ...stalks([60, -90], [62, -110], [74, -88], [80, -106])),
    pc('whips', 'earN', 5, ...whips([70, -96], P(-30, -150), 20)),
    px(
      'claw',
      'armN',
      6,
      { ...shell, role: 'hook' },
      ...pincer([62, -46], [100, -34], [122, -40], [178, -40], 34, 3, 26, 'extra'),
      hex(134, -40, 10),
    ),
  ],
  eyes: { style: 'keen', at: P(60, -116, 82, -112), size: 24, iris: 'accent' },
  head: [70, -88],
  mouth: [96, -50],
  center: [0, -64],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  hook: 'pincers flung wide, one forward and one back, bristling with ice needles and rime plates',
  k: 0.75,
  dx: -14,
});

export default {
  provenance: provenance('content/families/langlet/brief.ts', 'P08', 1),
  arts: [langlet, langclaw, langrampart, langrime],
} satisfies FormArtModule;
