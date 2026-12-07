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
    lf('base', m1[0], m1[1], up[0], up[1], Math.max(13, w * 0.42), -4),
    lf('base', m2[0], m2[1], dn[0], dn[1], Math.max(13, w * 0.42), 4),
    sub(lf('accent', ...lerp(m1, up, 0.55), up[0], up[1], Math.max(13, w * 0.34), -3), 0.4),
    sub(lf('accent', ...lerp(m2, dn, 0.55), dn[0], dn[1], Math.max(13, w * 0.34), 3), 0.4),
    sub(lf('base', wr[0], wr[1], ...at(0.66, 0), w * 1.1, 0), 0.5),
    lw(`M${at(0.08, -w * 0.05).join(' ')}L${at(0.56, -w * 0.08).join(' ')}`, 0.6),
  );
  for (let i = 0; i < spines; i++) {
    const p = at(0.15 + i * (0.4 / Math.max(1, spines - 1)), -w * 0.46);
    const q = at(0.2 + i * (0.4 / Math.max(1, spines - 1)), -w * 0.78);
    out.push(sub(lf(spine, p[0], p[1], q[0], q[1], 13, 0), 0.4));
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
    out.push(sub(lf('base', ex, ey, mid[0], mid[1], fanLen * 0.4, 0), 0.45));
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
    sub(lf('accent', root[0] - i * 6, root[1] + i * 4, t[0], t[1], 13, bend + i * 6), 0.4),
  ]);

const walk = (rows: XY[][], r: number) => rows.flatMap((p) => jointLeg('base', p, r));

const langlet = form({
  id: 'langlet',
  family,
  plan: 'crustacean',
  cls: 'xs',
  palette,
  surface: 'chitin',
  pieces: [
    pc('whips', 'earF', 0, ...whips([40, -110], P(-104, -150, -112, -118), 40)),
    pc('clawF', 'armF', 1, ...pincer([44, -74], [70, -100], [74, -126], [84, -206], 30, 0, 30)),
    pc('legsF', 'legBF', 1, ...walk([P(-6, -60, -20, -32, -28, -6), P(18, -58, 14, -30, 8, -6)], 7)),
    px(
      'tail',
      'tail1',
      2,
      shell,
      ...tail(
        [
          [-40, -74, 32],
          [-64, -68, 28],
          [-80, -54, 24],
          [-86, -40, 20],
        ],
        118,
        36,
        38,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { ...shell, belly: { fill: 'second', depth: 0.3 } },
      ...carapace(8, -80, 60, 42, -4),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...walk([P(0, -52, -8, -28, -16, -6), P(26, -50, 32, -28, 30, -6), P(48, -56, 62, -30, 64, -6)], 7),
    ),
    pc('stalks', 'head', 5, ...stalks([32, -108], [30, -134], [46, -106], [50, -132])),
    px(
      'claw',
      'armN',
      6,
      { ...shell, role: 'hook' },
      ...pincer([56, -60], [90, -66], [102, -94], [126, -172], 34, 0, 30),
    ),
  ],
  eyes: { style: 'round', at: P(30, -140, 52, -138), size: 26, iris: 'accent' },
  head: [60, -104],
  mouth: [74, -66],
  center: [0, -78],
  motion: motion('breathe', 'strike', 0.55, 0.03),
  anatomy: ['claws', 'legs', 'shell', 'tail'],
  hook: 'two slim pincers with red-tipped fingers raised like a greeting',
  k: 0.89,
  dx: -6,
});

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

/** Ice needles: leaves from each root along the given angle. */
const needles = (roots: [number, number, number][], len: number) =>
  roots.map(([x, y, a]) =>
    sub(
      lf(
        'extra',
        x,
        y,
        r1(x + Math.cos((a * Math.PI) / 180) * len),
        r1(y + Math.sin((a * Math.PI) / 180) * len),
        16,
        0,
      ),
      0.4,
    ),
  );

/** A crenellated rampart ridge on the carapace: square merlons with seams between them. */
function rampart(x0: number, y0: number, n: number, w: number, h: number) {
  const d: number[] = [x0, y0 + 14];
  for (let i = 0; i < n; i++) {
    const x = x0 + i * w * 1.6;
    const lift = i * 4;
    d.push(x, y0 - h - lift, x + w, y0 - h - lift, x + w, y0 - lift, x + w * 1.6, y0 - lift);
  }
  d.push(x0 + n * w * 1.6, y0 + 14 - n * 4);
  return [
    po('base', ...d.map(r1)),
    lw(`M${x0 + 4} ${y0 + 6}L${r1(x0 + n * w * 1.6 - 6)} ${r1(y0 + 6 - n * 4)}`, 0.6),
  ];
}

const langclaw = form({
  id: 'langclaw',
  family,
  plan: 'crustacean',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc('whips', 'earF', 0, ...whips([44, -128], P(-80, -200, -100, -176), 30)),
    pc('clawF', 'armF', 1, ...pincer([44, -88], [70, -118], [84, -138], [134, -200], 30, 2, 26)),
    pc(
      'legsF',
      'legBF',
      1,
      ...walk([P(-20, -76, -34, -44, -42, -6), P(6, -74, 0, -40, -6, -6), P(30, -74, 36, -40, 32, -6)], 7.5),
    ),
    px(
      'tail',
      'tail1',
      2,
      shell,
      ...tail(
        [
          [-40, -96, 34],
          [-62, -108, 30],
          [-76, -128, 26],
          [-80, -150, 22],
        ],
        -96,
        34,
        44,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { ...shell, belly: { fill: 'second', depth: 0.3 } },
      ...carapace(12, -98, 64, 40, -6),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...walk(
        [P(-12, -70, -20, -40, -28, -6), P(16, -68, 22, -38, 18, -6), P(42, -70, 56, -40, 58, -6)],
        7.5,
      ),
    ),
    pc('stalks', 'head', 5, ...stalks([44, -126], [42, -150], [58, -124], [62, -148])),
    px(
      'claw',
      'armN',
      6,
      { ...shell, role: 'hook' },
      ...pincer([62, -78], [94, -86], [106, -112], [150, -170], 34, 3, 26),
    ),
  ],
  eyes: { style: 'round', at: P(42, -156, 64, -154), size: 24, iris: 'accent' },
  head: [56, -126],
  mouth: [86, -84],
  center: [-6, -98],
  motion: motion('breathe', 'strike', 0.45, 0.03),
  anatomy: ['claws', 'legs', 'shell', 'tail'],
  hook: 'long spined pincers reaching forward, red-tipped fingers open',
  k: 0.86,
  dx: -16,
});

const langrampart = form({
  id: 'langrampart',
  family,
  plan: 'crustacean',
  cls: 'l',
  palette,
  surface: 'chitin',
  pieces: [
    pc('whips', 'earF', 0, ...whips([40, -166], P(-96, -236, -112, -200), 30)),
    pc('clawF', 'armF', 1, ...pincer([40, -116], [84, -138], [82, -170], [118, -250], 34, 3, 24)),
    pc(
      'legsF',
      'legBF',
      1,
      ...walk([P(-30, -100, -50, -56, -56, -6), P(0, -98, -6, -52, -12, -6), P(26, -98, 34, -52, 30, -6)], 8),
    ),
    px(
      'tail',
      'tail1',
      2,
      shell,
      ...tail(
        [
          [-50, -116, 34],
          [-72, -98, 30],
          [-80, -74, 26],
          [-72, -54, 22],
        ],
        30,
        38,
        40,
      ),
    ),
    px('ridge', 'crest', 3.5, { role: 'feature' }, ...rampart(-48, -160, 4, 18, 30)),
    px(
      'body',
      'body',
      3,
      { ...shell, belly: { fill: 'second', depth: 0.3 } },
      ...carapace(6, -128, 70, 50, -8),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...walk([P(-20, -92, -34, -50, -40, -6), P(10, -90, 14, -48, 8, -6), P(38, -92, 52, -50, 54, -6)], 8.5),
    ),
    pc('stalks', 'head', 5, ...stalks([44, -162], [44, -186], [58, -160], [62, -184])),
    px(
      'claw',
      'armN',
      6,
      { ...shell, role: 'hook' },
      ...pincer([58, -104], [104, -116], [112, -150], [136, -236], 40, 4, 22),
    ),
  ],
  eyes: { style: 'keen', at: P(42, -192, 64, -190), size: 24, iris: 'accent' },
  head: [56, -160],
  mouth: [86, -112],
  center: [-6, -128],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['claws', 'legs', 'shell', 'tail'],
  hook: 'great spined pincers raised in guard over a rampart-crested shell',
  k: 0.86,
  dx: -8,
});

const langrime = form({
  id: 'langrime',
  family,
  plan: 'crustacean',
  cls: 'l',
  palette: rime,
  surface: 'chitin',
  pieces: [
    pc('whips', 'earF', 0, ...whips([50, -122], P(-60, -206, -86, -184), 40)),
    pc('clawF', 'armF', 1, ...pincer([46, -84], [74, -116], [92, -130], [140, -176], 34, 1, 22, 'extra')),
    pc(
      'legsF',
      'legBF',
      1,
      ...walk(
        [P(-26, -70, -46, -40, -54, -6), P(4, -68, -4, -36, -10, -6), P(30, -68, 38, -36, 34, -6)],
        8.5,
      ),
    ),
    px(
      'tail',
      'tail1',
      2,
      shell,
      ...tail(
        [
          [-46, -88, 34],
          [-70, -80, 30],
          [-88, -68, 26],
          [-100, -54, 22],
        ],
        150,
        34,
        36,
      ),
    ),
    px(
      'spines',
      'crest',
      2,
      { surface: 'gel' },
      ...needles(
        [
          [-34, -118, -116],
          [-4, -130, -96],
          [26, -132, -78],
        ],
        58,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { ...shell, belly: { fill: 'second', depth: 0.3 } },
      ...carapace(14, -94, 70, 44, -4),
      hex(0, -110, 15),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...walk(
        [P(-16, -64, -26, -36, -34, -6), P(14, -62, 20, -34, 16, -6), P(42, -64, 56, -36, 58, -6)],
        8.5,
      ),
    ),
    pc('stalks', 'head', 5, ...stalks([52, -128], [52, -150], [66, -126], [70, -148])),
    px(
      'claw',
      'armN',
      6,
      { ...shell, role: 'hook' },
      ...pincer([64, -70], [100, -74], [116, -96], [168, -126], 40, 3, 22, 'extra'),
      hex(126, -102, 11),
    ),
  ],
  eyes: { style: 'keen', at: P(50, -156, 72, -154), size: 24, iris: 'accent' },
  head: [60, -126],
  mouth: [92, -80],
  center: [0, -94],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['claws', 'legs', 'shell', 'tail'],
  hook: 'great reaching pincers bristling with ice needles, crusted with rime plates',
  k: 0.77,
  dx: -12,
});

export default {
  provenance: provenance('content/families/langlet/brief.ts', 'P08', 1),
  arts: [langlet, langclaw, langrampart, langrime],
} satisfies FormArtModule;
