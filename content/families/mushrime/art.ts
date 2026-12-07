import type { FormArtModule } from '../../../src/contracts/art';
import { ca, el, form, ln, lw, motion, pa, pc, po, provenance, px, rr, sub } from '../../art/plans/kit';

const family = 'mushrime';
/** Ice-cyan cap, cream stem, deep-blue gills, pale glossy ice. */
const palette = { base: '#7FD3E8', second: '#F4E8CF', accent: '#2E5E9E', extra: '#D2F3FF' };
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A domed cap from x0..x1 with its rim at y and top at `top`; the rim bows down a little. */
const capPath = (cx: number, w: number, y: number, top: number) =>
  `M${cx - w} ${y}Q${cx - w * 0.98} ${top} ${cx} ${top}Q${cx + w * 0.98} ${top} ${cx + w} ${y}Q${cx} ${y + 18} ${cx - w} ${y}Z`;

/** Icicles hanging from a rim (cx ± w at y): longer towards the outside, each a glossy spike. */
const icicles = (cx: number, w: number, y: number, n: number, len: number) => {
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const u = -1 + 2 * t;
    const x = cx + u * w * 0.94;
    const yy = y + (1 - u * u) * 12 - 2;
    const l = len * (0.45 + 0.55 * Math.abs(u)) * (i % 2 ? 0.7 : 1);
    const hw = 8.5;
    out.push(sub(po('extra', r1(x - hw), r1(yy - 4), r1(x + hw), r1(yy - 4), r1(x + 1), r1(yy + l)), 0.45));
  }
  return out;
};

/** Gill ring under the cap, with radial gill seams. */
const gills = (cx: number, w: number, y: number) => [
  el('accent', cx, y, w, 15),
  lw(`M${cx - w * 0.6} ${y - 8}L${cx - w * 0.7} ${y + 8}`, 0.6),
  lw(`M${cx - w * 0.2} ${y - 9}L${cx - w * 0.22} ${y + 10}`, 0.6),
  lw(`M${cx + w * 0.2} ${y - 9}L${cx + w * 0.22} ${y + 10}`, 0.6),
  lw(`M${cx + w * 0.6} ${y - 8}L${cx + w * 0.7} ${y + 8}`, 0.6),
];

/** A stubby foot with two toe seams. */
const foot = (x: number, w: number) => [
  sub(el('second', x, -11, w, 11), 0.5),
  lw(`M${x + w * 0.45} -20Q${x + w * 0.52} -11 ${x + w * 0.45} -2`, 0.6),
  lw(`M${x + w * 0.05} -21Q${x + w * 0.12} -11 ${x + w * 0.05} -1`, 0.6),
];

/** A nub arm from the stem side, a rounded mitt at the end. */
const arm = (sx: number, sy: number, ex: number, ey: number) => [
  ca('second', sx, sy, ex, ey, 10, 9),
  sub(el('second', ex, ey + 2, 12, 10), 0.5),
];

const mushrime = form({
  id: 'mushrime',
  family,
  batch: 'P09',
  plan: 'fungus',
  cls: 'xs',
  palette,
  surface: 'matte',
  pieces: [
    pc('feet', 'legFN', 1, ...foot(-30, 26), ...foot(30, 26)),
    pc('armF', 'armF', 1, ...arm(-38, -72, -62, -50)),
    px(
      'stem',
      'body',
      2,
      { belly: { fill: 'extra', depth: 0.18 } },
      rr('second', 0, -66, 96, 104, 40),
      ln('M-8 -52Q4 -44 16 -52'),
      lw('M-34 -96Q-42 -66 -32 -30', 0.6),
    ),
    pc('armN', 'armN', 3, ...arm(38, -70, 62, -48)),
    px('gills', 'jaw', 3, { surface: 'matte' }, ...gills(0, 82, -118)),
    px(
      'cap',
      'crest',
      4,
      { surface: 'glossy', marking: { kind: 'spots', fill: 'second', n: 6, size: 0.14, seed: 3 } },
      pa('base', capPath(0, 112, -120, -232)),
      lw('M-70 -200Q-40 -222 -6 -226', 0.6),
    ),
    px('icicles', 'crest', 5, { surface: 'glossy', role: 'hook' }, ...icicles(0, 112, -122, 7, 48)),
  ],
  eyes: {
    style: 'round',
    at: [
      [-16, -80],
      [16, -80],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [0, -84],
  mouth: [4, -52],
  center: [0, -84],
  motion: motion('sway', 'slam', 0.45, 0.035),
  anatomy: ['legs', 'hands'],
  hook: 'an ice-blue domed cap with a fringe of icicles hanging from its rim',
  k: 0.96,
});

/** Hoarfrost: big faceted crystal spikes (glossy ice) on the top tier, each with a facet seam. */
const hoar = (cx: number, top: number) => {
  const out = [];
  const spikes: [number, number, number][] = [
    [-52, 34, -40],
    [-24, 58, -14],
    [4, 70, 4],
    [30, 54, 18],
    [54, 32, 40],
  ];
  for (const [dx, h, lean] of spikes) {
    const x = cx + dx;
    const y = top + 10 + Math.abs(dx) * 0.4;
    out.push(sub(po('base', x - 12, y, x + lean * 0.4, y - h, x + 12, y), 0.45));
  }
  return out;
};

const mushfrost = form({
  id: 'mushfrost',
  family,
  batch: 'P09',
  plan: 'fungus',
  cls: 'm',
  palette,
  surface: 'matte',
  pieces: [
    pc('feet', 'legFN', 1, ...foot(-34, 32), ...foot(34, 32)),
    pc('armF', 'armF', 1, ...arm(-38, -78, -68, -52)),
    px(
      'stem',
      'body',
      2,
      { belly: { fill: 'base', depth: 0.12 } },
      rr('second', 0, -74, 92, 124, 40),
      rr('second', 0, -230, 40, 40, 16),
      ln('M-8 -52Q4 -44 16 -52'),
      lw('M-34 -112Q-42 -80 -32 -34', 0.6),
    ),
    pc('armN', 'armN', 3, ...arm(38, -76, 68, -50)),
    px('gills', 'jaw', 3, { surface: 'matte' }, ...gills(0, 110, -140), el('accent', 0, -240, 64, 11)),
    px(
      'cap',
      'crest',
      4,
      { surface: 'glossy', marking: { kind: 'spots', fill: 'second', n: 7, size: 0.12, seed: 5 } },
      pa('base', capPath(0, 150, -142, -226)),
      pa('base', capPath(0, 88, -242, -300)),
      lw('M-100 -196Q-64 -220 -16 -226', 0.6),
      lw('M-50 -284Q-30 -296 -6 -298', 0.6),
      ...hoar(0, -300),
    ),
    px(
      'icicles',
      'crest',
      5,
      { surface: 'glossy', role: 'hook' },
      ...icicles(0, 150, -144, 9, 60),
      ...icicles(0, 88, -244, 5, 30),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [-17, -98],
      [17, -98],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [0, -98],
  mouth: [4, -52],
  center: [0, -120],
  motion: motion('sway', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'hands'],
  hook: 'a grand two-tier frozen cap fringed with icicles and crowned with big hoarfrost spikes',
  k: 0.6,
});

export default {
  provenance: provenance('content/families/mushrime/brief.ts', 'P09', 1),
  arts: [mushrime, mushfrost],
} satisfies FormArtModule;
