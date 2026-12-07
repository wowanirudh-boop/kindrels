import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  rr,
  scaleRows,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'rakulit';
/** Terracotta clay, cream crackle glaze, kiln-gold glow, soot. */
const palette = { base: '#D4552E', second: '#F1E1C8', accent: '#FFC93C', extra: '#3A2A2C' };
const clay = { surface: 'matte' } as const;
type XY = [number, number];
const rd = (v: number) => Math.round(v * 10) / 10;

/** A clawed clay leg: haunch, shin and a splayed paw with cream claws. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, toes = 3) =>
  limb({ hip, knee, ankle, thigh: t, shin: t * 0.72, fill: 'base', toes, claws: 'second', footLen: t * 2.4 });

/** A kiln vent: a clay cone flaring into the back, a soot rim and a glowing mouth. */
function vent(x: number, y: number, h: number, w: number, nw: number) {
  const t = y - h;
  return [
    pa(
      'base',
      `M${x - w} ${y}C${x - nw * 1.1} ${y - h * 0.2} ${x - nw} ${y - h * 0.5} ${x - nw} ${t}L${x + nw} ${t}C${x + nw} ${y - h * 0.5} ${x + nw * 1.1} ${y - h * 0.2} ${x + w} ${y}Z`,
    ),
    sub(rr('extra', x, t, nw * 2.5, 12, 5), 0.5),
    sub(el('accent', x, t - 1, nw * 0.9, 6), 0.4),
  ];
}

/** Crackle glaze over the back: a cap with rounded drips hanging down the flank (a clipped mark). */
function glaze(x0: number, x1: number, top: number, edge: number, n: number, drop: number) {
  const s = (x1 - x0) / n;
  let d = `M${x0} ${top}L${x1} ${top}L${x1} ${edge}`;
  for (let i = n - 1; i >= 0; i--) {
    const a = x0 + i * s;
    const m = a + s / 2;
    const b = edge + drop * (i % 2 ? 0.55 : 1);
    d += `C${a + s * 0.8} ${edge} ${m + 5} ${b} ${m} ${b}C${m - 5} ${b} ${a + s * 0.2} ${edge} ${a} ${edge}`;
  }
  return mk(pa('second', `${d}Z`));
}

/** Crackle seams: short zigzags across the glaze. */
const crackle = (pts: [number, number, number][]) =>
  pts.map(([x, y, r]) =>
    lw(
      `M${x - r} ${y}L${x - r * 0.3} ${y + r * 0.5}L${x + r * 0.3} ${y - r * 0.3}L${x + r} ${y + r * 0.2}`,
      0.6,
    ),
  );

/**
 * A lizard head about (cx, cy), scale s, turned rot degrees: a flat skull with a blunt wedge
 * snout, a brow scale over the eye, a cream throat, a long mouth line and a nostril.
 */
function lizardHead(cx: number, cy: number, s: number, rot: number) {
  const r = (rot * Math.PI) / 180;
  const Q = (x: number, y: number): XY => [
    rd(cx + (x * Math.cos(r) - y * Math.sin(r)) * s),
    rd(cy + (x * Math.sin(r) + y * Math.cos(r)) * s),
  ];
  const P = (x: number, y: number) => Q(x, y).join(' ');
  const skull = `M${P(-34, 16)}C${P(-42, -8)} ${P(-26, -30)} ${P(-2, -30)}C${P(14, -30)} ${P(24, -26)} ${P(32, -20)}C${P(46, -12)} ${P(60, -10)} ${P(66, -2)}C${P(70, 5)} ${P(66, 13)} ${P(54, 14)}C${P(30, 17)} ${P(0, 24)} ${P(-34, 16)}Z`;
  const t = Q(6, 18);
  const b0 = Q(-8, -24);
  const b1 = Q(28, -22);
  return {
    prims: [
      pa('base', skull),
      mk(el('second', t[0], t[1], 36 * s, 10 * s, rot)),
      sub(lf('base', b0[0], b0[1], b1[0], b1[1], 14 * s, -3), 0.5),
      lw(`M${P(64, 6)}Q${P(34, 12)} ${P(0, 6)}`, 0.8),
      lw(`M${P(52, -6)}Q${P(56, -9)} ${P(59, -5)}`, 0.6),
    ],
    eyes: [Q(16, -11), Q(32, -12)] as XY[],
    mouth: Q(60, 6),
    head: Q(4, -4),
  };
}

const h1 = lizardHead(66, -94, 0.82, -16);
const rakulit = form({
  id: 'rakulit',
  family,
  plan: 'saurian',
  cls: 's',
  palette,
  surface: 'matte',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([34, -56], [54, -42], [58, -16], 11, 2),
      ...leg([-38, -54], [-54, -40], [-48, -16], 11, 2),
    ),
    px(
      'tail',
      'tail1',
      1,
      clay,
      pa(
        'base',
        tube([
          [-50, -46, 19],
          [-84, -34, 14],
          [-112, -48, 10],
          [-116, -82, 8],
          [-98, -100, 7],
          [-82, -88, 6],
        ]),
      ),
      lw('M-80 -48L-86 -22', 0.6),
      lw('M-104 -52L-124 -46', 0.6),
    ),
    px(
      'body',
      'body',
      2,
      clay,
      el('base', -10, -50, 56, 28, -4),
      glaze(-66, 46, -86, -62, 4, 14),
      ...crackle([
        [-40, -70, 9],
        [-12, -74, 9],
        [18, -72, 8],
      ]),
    ),
    px(
      'vents',
      'body',
      3,
      { surface: 'matte', role: 'hook' },
      ...vent(-30, -70, 32, 20, 9),
      ...vent(-2, -74, 24, 16, 8),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([20, -46], [40, -30], [38, -14], 13),
      ...leg([-52, -44], [-72, -30], [-64, -14], 13),
    ),
    px('head', 'head', 5, clay, ca('base', 22, -56, 50, -82, 21, 19), ...h1.prims),
  ],
  eyes: { style: 'keen', at: h1.eyes, size: 22, iris: 'accent' },
  head: h1.head,
  mouth: h1.mouth,
  center: [-10, -50],
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'two small clay vents glowing on the glazed back',
  k: 0.96,
  dx: 2,
});

const h2 = lizardHead(72, -58, 0.8, 4);
const rakuskink = form({
  id: 'rakuskink',
  family,
  plan: 'saurian',
  cls: 'm',
  palette,
  surface: 'matte',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([44, -40], [62, -30], [66, -14], 11, 2),
      ...leg([-58, -40], [-76, -30], [-70, -14], 11, 2),
    ),
    px(
      'tail',
      'tail1',
      1,
      clay,
      pa(
        'base',
        tube([
          [-60, -42, 19],
          [-86, -30, 14],
          [-104, -20, 10],
          [-118, -13, 6.5],
        ]),
      ),
      lw('M-92 -44L-94 -16', 0.6),
      lw('M-104 -30L-106 -10', 0.6),
    ),
    px(
      'body',
      'body',
      2,
      clay,
      el('base', -8, -44, 70, 23, -2),
      glaze(-80, 62, -76, -52, 6, 12),
      ...scaleRows('base', -6, -36, 60, 12, 4, 12, { to: 'back', span: [0.1, 0.9], rim: 0 }),
      ...crackle([
        [-56, -60, 8],
        [-22, -64, 8],
        [10, -64, 8],
        [40, -60, 8],
      ]),
    ),
    px(
      'vents',
      'body',
      3,
      { surface: 'matte', role: 'hook' },
      ...vent(-46, -60, 30, 19, 8),
      ...vent(-12, -64, 44, 22, 9),
      ...vent(22, -64, 32, 19, 8),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([30, -34], [50, -24], [48, -12], 12),
      ...leg([-70, -34], [-90, -24], [-84, -12], 12),
    ),
    px('head', 'head', 5, clay, ca('base', 42, -48, 68, -56, 20, 19), ...h2.prims),
  ],
  eyes: { style: 'keen', at: h2.eyes, size: 22, iris: 'accent' },
  head: h2.head,
  mouth: h2.mouth,
  center: [-8, -44],
  motion: motion('breathe', 'lunge', 0.35, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a row of three glowing vents along a long, low glazed back',
  k: 0.96,
  dx: -2,
  dy: -1,
});

const h3 = lizardHead(88, -148, 0.9, 6);
const rakumaw = form({
  id: 'rakumaw',
  family,
  plan: 'saurian',
  cls: 'l',
  palette,
  surface: 'matte',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([50, -98], [74, -64], [70, -18], 16, 2),
      ...leg([-56, -92], [-80, -60], [-68, -18], 16, 2),
    ),
    px(
      'tail',
      'tail1',
      1,
      clay,
      pa(
        'base',
        tube([
          [-76, -96, 26],
          [-104, -70, 19],
          [-110, -38, 13],
          [-98, -16, 10],
          [-66, -12, 7],
        ]),
      ),
      lw('M-102 -88L-120 -66', 0.6),
      lw('M-106 -38L-126 -36', 0.6),
    ),
    px(
      'body',
      'body',
      2,
      clay,
      el('base', -14, -100, 82, 36, -6),
      glaze(-94, 66, -150, -110, 6, 16),
      ...scaleRows('base', -12, -88, 66, 18, 5, 14, { to: 'back', span: [0.08, 0.92], rim: 0 }),
      ...crackle([
        [-76, -116, 9],
        [-46, -124, 9],
        [48, -122, 9],
      ]),
    ),
    px(
      'vents',
      'body',
      3,
      { surface: 'matte', role: 'hook' },
      ...vent(-62, -126, 34, 20, 9),
      ...vent(-30, -132, 50, 22, 10),
      ...vent(4, -136, 60, 22, 10),
      ...vent(36, -136, 40, 19, 9),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([34, -90], [58, -58], [50, -16], 18),
      ...leg([-72, -84], [-98, -54], [-86, -16], 18),
    ),
    px('head', 'head', 5, clay, ca('base', 36, -108, 68, -140, 28, 22), ...h3.prims),
  ],
  eyes: { style: 'keen', at: h3.eyes, size: 24, iris: 'accent' },
  head: h3.head,
  mouth: h3.mouth,
  center: [-14, -100],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'four tall glowing chimneys rising from the glazed, plated back',
  k: 0.86,
  dx: -4,
});

export default {
  provenance: provenance('content/families/rakulit/brief.ts', 'P12', 1),
  arts: [rakulit, rakuskink, rakumaw],
} satisfies FormArtModule;
