import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, ln, lw, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'gourdsprout';
/** Teal water-trunk, frond green, aqua water, date amber. */
const palette = { base: '#3F9A86', second: '#86C24A', accent: '#6FD6EE', extra: '#E5A23A' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;
const bark = { surface: 'matte' } as const;
const leafy = { surface: 'glossy' } as const;

/** A bottle trunk: a swollen water belly narrowing to a neck at `top`, waterline on the belly. */
function trunk(
  cx: number,
  bot: number,
  by: number,
  rx: number,
  ry: number,
  top: number,
  nw: number,
  dp: number,
) {
  const d = `M${cx - nw} ${top}C${cx - nw} ${top + (by - top) * 0.45} ${cx - rx} ${by - ry * 0.75} ${cx - rx} ${by}C${cx - rx} ${by + ry * 0.7} ${cx - rx * 0.6} ${bot} ${cx} ${bot}C${cx + rx * 0.6} ${bot} ${cx + rx} ${by + ry * 0.7} ${cx + rx} ${by}C${cx + rx} ${by - ry * 0.75} ${cx + nw} ${top + (by - top) * 0.45} ${cx + nw} ${top}Z`;
  const wy = bot - (bot - top) * dp;
  const wave = `M${r1(cx - rx * 0.9)} ${r1(wy)}Q${r1(cx - rx * 0.5)} ${r1(wy - 7)} ${cx} ${r1(wy)}T${r1(cx + rx * 0.9)} ${r1(wy)}`;
  const rings = [0.2, 0.42].map((t) => {
    const y = r1(top + (by - ry - top) * t + ry * 0.1);
    const w = nw + (rx - nw) * t * 0.55;
    return lw(`M${r1(cx - w)} ${y}Q${cx} ${r1(y + 8)} ${r1(cx + w)} ${y}`, 0.7);
  });
  return [pa('base', d), lw(wave, 0.9), ...rings];
}

/** A pinnate palm frond: a toothed blade along a curve from `a` via `c` to `b`, with a midrib. */
function frond(a: XY, c: XY, b: XY, w: number, n: number, fill: 'second' | 'base' = 'second') {
  const Q = (t: number): XY => [
    (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0],
    (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1],
  ];
  const N = (t: number): XY => {
    const dx = 2 * (1 - t) * (c[0] - a[0]) + 2 * t * (b[0] - c[0]);
    const dy = 2 * (1 - t) * (c[1] - a[1]) + 2 * t * (b[1] - c[1]);
    const l = Math.hypot(dx, dy) || 1;
    return [-dy / l, dx / l];
  };
  n += 2;
  w *= 0.82;
  const side = (s: number) => {
    const pts: string[] = [];
    for (let i = 1; i <= n; i++) {
      const t0 = (i - 0.5) / (n + 0.5);
      const t1 = i / (n + 0.5);
      const h = w * Math.sin(Math.PI * Math.min(0.92, t1 * 0.9 + 0.08)) ** 0.7;
      const [px0, py0] = Q(t0);
      const [nx0, ny0] = N(t0);
      const [px1, py1] = Q(t1);
      const [nx1, ny1] = N(t1);
      pts.push(`${r1(px0 + nx0 * h * 0.5 * s)} ${r1(py0 + ny0 * h * 0.5 * s)}`);
      pts.push(`${r1(px1 + nx1 * h * s)} ${r1(py1 + ny1 * h * s)}`);
    }
    return pts;
  };
  const up = side(1);
  const dn = side(-1).reverse();
  const d = `M${a[0]} ${a[1]}L${up.join('L')}L${b[0]} ${b[1]}L${dn.join('L')}Z`;
  return [pa(fill, d), lw(`M${a[0]} ${a[1]}Q${c[0]} ${c[1]} ${r1(Q(0.92)[0])} ${r1(Q(0.92)[1])}`, 0.6)];
}

/** Rootlet toes splayed on the ground at x. */
const rootlets = (x: number, s: number) => [
  sub(lf('base', x, -10, x + s, -6, 12, 2), 0.45),
  sub(lf('base', x, -10, x - s * 0.8, -6, 12, -2), 0.45),
];

/** A jointed root leg: woody thigh, shin with a seam at the knee, rootlet toes. */
const rootLeg = (hip: XY, knee: XY, foot: number, t: number) => [
  ca('base', hip[0], hip[1], knee[0], knee[1], t, t * 0.85),
  sub(ca('base', knee[0], knee[1], foot, -10, t * 0.85, t * 0.62), 0.45),
  ...rootlets(foot, t * 2.2),
];

/** A woody arching root from the trunk (x1, y1) to the ground at x2, bowed by `bend`. */
function arch(x1: number, y1: number, x2: number, w1: number, w2: number, bend: number) {
  const y2 = -8;
  const l = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = -(y2 - y1) / l;
  const ny = (x2 - x1) / l;
  const cx = (x1 + x2) / 2 + nx * bend;
  const cy = (y1 + y2) / 2 + ny * bend;
  const h = (w1 + w2) / 4;
  return [
    pa(
      'base',
      `M${r1(x1 + (nx * w1) / 2)} ${r1(y1 + (ny * w1) / 2)}Q${r1(cx + nx * h)} ${r1(cy + ny * h)} ${r1(x2 + (nx * w2) / 2)} ${y2}L${r1(x2 - (nx * w2) / 2)} ${y2}Q${r1(cx - nx * h)} ${r1(cy - ny * h)} ${r1(x1 - (nx * w1) / 2)} ${r1(y1 - (ny * w1) / 2)}Z`,
    ),
    ...rootlets(x2, w2 * 1.5),
  ];
}

/** The face on the trunk: a bark brow ridge over the eyes and a lipped mouth. */
const face = (x: number, y: number, s: number) => [
  sub(lf('base', x - 22 * s, y - 2, x + 26 * s, y - 6 * s, 13 * s, -6 * s), 0.5),
  sub(el('base', x + 6 * s, y + 46 * s, 12 * s, 6.5 * s), 0.45),
  ln(
    `M${r1(x - 8 * s)} ${r1(y + 40 * s)}Q${r1(x + 6 * s)} ${r1(y + 47 * s)} ${r1(x + 22 * s)} ${r1(y + 38 * s)}`,
  ),
];

const gourdsprout = form({
  id: 'gourdsprout',
  family,
  batch: 'P05',
  plan: 'plant',
  cls: 'xs',
  palette,
  pieces: [
    px(
      'crown',
      'crest',
      1,
      { ...leafy, role: 'feature' },
      ...frond([-2, -148], [-34, -206], [-76, -192], 18, 5),
      ...frond([4, -150], [36, -214], [80, -200], 19, 5),
    ),
    px('armF', 'armF', 2, leafy, ...frond([-48, -102], [-76, -104], [-92, -82], 14, 3)),
    pc(
      'legs',
      'legFN',
      2,
      ...rootLeg([-28, -42], [-34, -24], -36, 11),
      ...rootLeg([24, -42], [32, -24], 34, 11),
    ),
    px(
      'trunk',
      'body',
      3,
      { ...bark, role: 'hook', belly: { fill: 'accent', depth: 0.26 } },
      ...trunk(0, -28, -92, 62, 58, -150, 16, 0.26),
    ),
    pc('face', 'head', 4, ...face(28, -124, 1)),
    px('armN', 'armN', 5, leafy, ...frond([46, -96], [80, -108], [100, -86], 15, 3)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [20, -114],
      [44, -116],
    ],
    size: 28,
    iris: 'accent',
  },
  head: [28, -110],
  mouth: [36, -80],
  center: [0, -92],
  motion: motion('sway', 'strike', 0.5, 0.04),
  anatomy: ['roots', 'legs', 'hands'],
  hook: 'a round water-gourd trunk with a visible waterline, sprouting two fronds',
});

const gourdpalm = form({
  id: 'gourdpalm',
  family,
  batch: 'P05',
  plan: 'plant',
  cls: 'm',
  palette,
  pieces: [
    px(
      'crown',
      'crest',
      1,
      { ...leafy, role: 'feature' },
      ...frond([-2, -200], [-56, -250], [-108, -206], 18, 6),
      ...frond([0, -204], [-14, -262], [-50, -262], 16, 5),
      ...frond([4, -204], [40, -262], [80, -256], 16, 5),
      ...frond([6, -200], [70, -246], [112, -196], 18, 6),
    ),
    px(
      'armF',
      'armF',
      2,
      leafy,
      ca('base', -34, -122, -58, -132, 7),
      ...frond([-56, -132], [-92, -150], [-106, -118], 15, 4),
    ),
    pc('legsF', 'legFF', 2, ...rootLeg([-24, -52], [-40, -30], -50, 12)),
    px(
      'trunk',
      'body',
      3,
      { ...bark, role: 'hook', belly: { fill: 'accent', depth: 0.3 } },
      ...trunk(0, -46, -100, 52, 54, -204, 13, 0.3),
    ),
    pc('legs', 'legFN', 4, ...rootLeg([22, -52], [40, -32], 46, 13)),
    pc('face', 'head', 5, ...face(26, -130, 0.9)),
    px(
      'armN',
      'armN',
      6,
      leafy,
      ca('base', 38, -122, 62, -138, 8),
      ...frond([60, -138], [94, -172], [118, -150], 16, 4),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [20, -122],
      [42, -124],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [26, -118],
  mouth: [34, -90],
  center: [0, -104],
  k: 0.89,
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['roots', 'legs', 'hands'],
  hook: 'a bottle-palm trunk swollen with water to a wavy waterline, under a crown of fronds',
});

/** A hanging bunch of dates: a stalk arching out from the crown base and five oval fruits. */
const dates = (x: number, y: number, dir: 1 | -1) => {
  const tx = x + dir * 30;
  const ty = y + 12;
  return [
    pa(
      'extra',
      `M${x} ${y - 5}Q${x + dir * 18} ${y - 14} ${tx + dir * 3} ${ty - 6}L${tx - dir * 4} ${ty + 4}Q${x + dir * 14} ${y - 2} ${x} ${y + 5}Z`,
    ),
    el('extra', tx - dir * 6, ty + 10, 6, 9, dir * 14),
    el('extra', tx + dir * 7, ty + 9, 6, 9, -dir * 10),
    sub(el('extra', tx, ty + 20, 6, 9, 0), 0.45),
    sub(el('extra', tx - dir * 9, ty + 26, 5.5, 8.5, dir * 18), 0.45),
    sub(el('extra', tx + dir * 8, ty + 27, 5.5, 8.5, -dir * 14), 0.45),
  ];
};

const gourdwell = form({
  id: 'gourdwell',
  family,
  batch: 'P05',
  plan: 'plant',
  cls: 'l',
  palette,
  pieces: [
    px(
      'pool',
      'root',
      0,
      { surface: 'gel' },
      el('accent', 0, -12, 122, 12),
      lw('M-100 -12Q-88 -16 -76 -12', 0.7),
      lw('M78 -12Q90 -16 102 -12', 0.7),
    ),
    px(
      'crown',
      'crest',
      1,
      { ...leafy, role: 'feature' },
      ...frond([-4, -174], [-74, -222], [-124, -150], 20, 7),
      ...frond([-2, -178], [-40, -244], [-98, -226], 18, 6),
      ...frond([2, -180], [6, -248], [-22, -252], 16, 5),
      ...frond([4, -178], [46, -246], [100, -222], 18, 6),
      ...frond([6, -174], [80, -222], [126, -144], 20, 7),
    ),
    px(
      'dates',
      'crest',
      4,
      { surface: 'glossy', role: 'feature' },
      ...dates(-16, -172, -1),
      ...dates(18, -172, 1),
    ),
    pc('legsF', 'legFF', 2, ...arch(-40, -60, -104, 26, 13, 20), ...arch(40, -60, 104, 26, 13, -20)),
    px(
      'trunk',
      'body',
      3,
      { ...bark, role: 'hook', belly: { fill: 'accent', depth: 0.28 } },
      ...trunk(0, -40, -104, 78, 66, -176, 20, 0.28),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...arch(-30, -52, -62, 28, 14, 10),
      ...arch(4, -46, 8, 26, 13, 2),
      ...arch(36, -52, 66, 28, 14, -10),
    ),
    pc('face', 'head', 5, ...face(30, -130, 1)),
    px(
      'armN',
      'armN',
      6,
      leafy,
      ca('base', 62, -118, 84, -112, 9),
      ...frond([82, -112], [112, -110], [122, -76], 17, 3),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [22, -120],
      [46, -122],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [30, -116],
  mouth: [38, -86],
  center: [0, -98],
  k: 0.92,
  motion: motion('sway', 'slam', 0.3, 0.03),
  anatomy: ['roots', 'legs', 'hands'],
  hook: 'a great gourd trunk brimming to its waterline, fronds and date clusters above, a pool at its roots',
});

export default {
  provenance: provenance('content/families/gourdsprout/brief.ts', 'P05', 1),
  arts: [gourdsprout, gourdpalm, gourdwell],
} satisfies FormArtModule;
