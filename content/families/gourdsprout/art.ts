import type { EyeSpec, FormArtModule } from '../../../src/contracts/art';
import { ca, el, form, lf, ln, lw, motion, pa, pc, provenance, px, shingles, sub } from '../../art/plans/kit';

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

/** A rounded bud head: a bark brow ridge over the eyes, a mouth seam and a lower jaw. */
const head = (x: number, y: number, rx: number, ry: number) => [
  el('base', x, y, rx, ry, -6),
  sub(lf('base', x - rx * 0.3, y - ry * 0.45, x + rx * 1.02, y - ry * 0.6, 12, -5), 0.5),
  sub(el('base', x + rx * 0.62, y + ry * 0.72, rx * 0.5, 10, -10), 0.45),
  ln(
    `M${r1(x + rx * 0.15)} ${r1(y + ry * 0.48)}Q${r1(x + rx * 0.6)} ${r1(y + ry * 0.62)} ${r1(x + rx * 1.02)} ${r1(y + ry * 0.4)}`,
  ),
];

/** A frond arm: a woody petiole ending in a hand of three leaflet fingers. */
function arm(sh: XY, wr: XY, r: number, dir: 1 | -1) {
  const a = Math.atan2(wr[1] - sh[1], wr[0] - sh[0]);
  const f = [-0.7, 0, 0.7].map((o) => {
    const t = a + o;
    const l = r * (o === 0 ? 3.4 : 2.8);
    return sub(
      lf('second', wr[0], wr[1], r1(wr[0] + Math.cos(t) * l), r1(wr[1] + Math.sin(t) * l), 12, dir * 2),
      0.45,
    );
  });
  return [ca('base', sh[0], sh[1], wr[0], wr[1], r, r * 0.8), ...f];
}

/** Diamond leaf-base scales over the upper trunk. */
const scales = (cx: number, cy: number, rx: number, ry: number, cols: number, s: number) =>
  shingles('base', cx, cy, rx, ry, 3, cols, s, { tilt: 70 });

const eyes = (a: XY, b: XY, size: number): EyeSpec => ({ style: 'gentle', at: [a, b], size, iris: 'accent' });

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
      ...frond([0, -186], [-34, -236], [-78, -214], 17, 5),
      ...frond([8, -188], [40, -240], [84, -222], 18, 5),
    ),
    px('armF', 'armF', 2, leafy, ...arm([-36, -96], [-62, -104], 7, -1)),
    pc(
      'legs',
      'legFN',
      2,
      ...rootLeg([-24, -40], [-30, -22], -32, 11),
      ...rootLeg([22, -40], [28, -22], 30, 11),
    ),
    px(
      'trunk',
      'body',
      3,
      { ...bark, role: 'hook', belly: { fill: 'accent', depth: 0.22 } },
      ...trunk(0, -28, -78, 56, 46, -140, 20, 0.22),
      ...scales(0, -108, 40, 22, 4, 15),
    ),
    px('head', 'head', 4, bark, ...head(12, -164, 40, 30)),
    px('armN', 'armN', 5, leafy, ...arm([40, -96], [66, -106], 7, 1)),
  ],
  eyes: eyes([16, -166], [38, -168], 24),
  head: [12, -164],
  mouth: [52, -150],
  center: [0, -80],
  k: 0.94,
  motion: motion('sway', 'strike', 0.5, 0.04),
  anatomy: ['roots', 'legs', 'hands'],
  hook: 'a round water-gourd body with a visible waterline under a bud head that sprouts two fronds',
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
      ...frond([-2, -208], [-56, -254], [-108, -212], 17, 6),
      ...frond([0, -212], [-14, -266], [-50, -266], 15, 5),
      ...frond([6, -212], [40, -266], [82, -258], 15, 5),
      ...frond([8, -208], [70, -250], [114, -202], 17, 6),
    ),
    px('armF', 'armF', 2, leafy, ...arm([-34, -112], [-62, -128], 8, -1)),
    pc('legsF', 'legFF', 2, ...rootLeg([-22, -52], [-38, -30], -48, 12)),
    px(
      'trunk',
      'body',
      3,
      { ...bark, role: 'hook', belly: { fill: 'accent', depth: 0.24 } },
      ...trunk(0, -44, -94, 50, 48, -168, 16, 0.24),
      ...scales(0, -130, 34, 24, 4, 15),
    ),
    pc('legs', 'legFN', 4, ...rootLeg([20, -52], [38, -32], 44, 13)),
    px('head', 'head', 5, bark, ...head(12, -188, 36, 26)),
    px('armN', 'armN', 6, leafy, ...arm([36, -114], [64, -144], 8, 1)),
  ],
  eyes: eyes([16, -190], [36, -192], 22),
  head: [12, -188],
  mouth: [48, -176],
  center: [0, -94],
  k: 0.88,
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['roots', 'legs', 'hands'],
  hook: 'a bottle-palm body swollen with water to a wavy waterline, a ringed neck, a bud head under a crown of fronds',
});

/** A hanging bunch of dates: a stalk arching out and four oval fruits. */
const dates = (x: number, y: number, dir: 1 | -1) => {
  const tx = x + dir * 26;
  const ty = y + 10;
  return [
    pa(
      'extra',
      `M${x} ${y - 5}Q${x + dir * 16} ${y - 12} ${tx + dir * 3} ${ty - 6}L${tx - dir * 4} ${ty + 4}Q${x + dir * 12} ${y - 2} ${x} ${y + 5}Z`,
    ),
    el('extra', tx - dir * 6, ty + 10, 6, 9, dir * 14),
    el('extra', tx + dir * 7, ty + 9, 6, 9, -dir * 10),
    sub(el('extra', tx, ty + 21, 6, 9, 0), 0.45),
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
      el('accent', 0, -10, 104, 10),
      lw('M-92 -10Q-80 -14 -68 -10', 0.7),
    ),
    px(
      'crown',
      'crest',
      1,
      { ...leafy, role: 'feature' },
      ...frond([-2, -206], [-72, -246], [-124, -176], 19, 6),
      ...frond([0, -210], [-36, -268], [-92, -252], 17, 6),
      ...frond([6, -210], [46, -270], [100, -248], 17, 6),
      ...frond([8, -206], [80, -246], [126, -170], 19, 6),
    ),
    pc('legsF', 'legFF', 2, ...arch(-40, -60, -104, 26, 13, 20), ...arch(40, -60, 104, 26, 13, -20)),
    px(
      'trunk',
      'body',
      3,
      { ...bark, role: 'hook', belly: { fill: 'accent', depth: 0.22 } },
      ...trunk(0, -40, -98, 76, 56, -162, 24, 0.22),
      ...scales(0, -136, 52, 22, 5, 16),
    ),
    pc('legs', 'legFN', 4, ...arch(-30, -52, -62, 28, 14, 10), ...arch(36, -52, 66, 28, 14, -10)),
    px(
      'dates',
      'crest',
      5,
      { surface: 'glossy', role: 'feature' },
      ...dates(-26, -166, -1),
      ...dates(34, -164, 1),
    ),
    px('head', 'head', 6, bark, ...head(14, -186, 40, 28)),
    px('armN', 'armN', 7, leafy, ...arm([62, -118], [92, -112], 9, 1)),
  ],
  eyes: eyes([18, -188], [42, -190], 24),
  head: [14, -186],
  mouth: [54, -172],
  center: [0, -98],
  k: 0.87,
  motion: motion('sway', 'slam', 0.3, 0.03),
  anatomy: ['roots', 'legs', 'hands'],
  hook: 'a great gourd body brimming to its waterline under a bud head, fronds and date clusters above, a pool at its roots',
});

export default {
  provenance: provenance('content/families/gourdsprout/brief.ts', 'P05', 2),
  arts: [gourdsprout, gourdpalm, gourdwell],
} satisfies FormArtModule;
