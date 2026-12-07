import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  lf,
  lw,
  mk,
  motion,
  type PieceOpts,
  pa,
  pc,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

type XY = [number, number];
const family = 'kettoad';
/** Hot red-orange skin, a sand belly, glowing vent gold, basalt warts and cones. */
const palette = { base: '#D2552E', second: '#F2C98A', accent: '#FFD23C', extra: '#43312D' };
const skin = { surface: 'glossy' } as const;
const warts = (seed: number, n: number): PieceOpts => ({
  ...skin,
  belly: { fill: 'second', depth: 0.32 },
  marking: { kind: 'spots', fill: 'extra', n, size: 0.06, seed, area: [0.05, 0, 0.9, 0.6] },
});

/** A vent on the back: a skin mound (young) or a basalt chimney, a glowing pore, a curl of steam. */
function vent(x: number, y: number, h: number, w: number, steam: boolean, fill: 'base' | 'extra' = 'extra') {
  const out = [
    pa(
      fill,
      `M${x - w} ${y + 6}Q${x - w * 0.5} ${y - h * 0.4} ${x - w * 0.5} ${y - h}L${x + w * 0.5} ${y - h}Q${x + w * 0.5} ${y - h * 0.4} ${x + w} ${y + 6}Z`,
    ),
    sub(el('accent', x, y - h, w * 0.56, Math.max(6.5, w * 0.3)), 0.5),
  ];
  if (steam) {
    const c = (u: number, v: number) => `${Math.round(x + u * w)} ${Math.round(y - h + v * w)}`;
    out.push({
      ...pa(
        'second',
        `M${c(-0.5, -0.5)}Q${c(-1.1, -0.9)} ${c(-0.6, -1.4)}Q${c(-0.6, -2.1)} ${c(0, -1.9)}Q${c(0.6, -2.2)} ${c(0.7, -1.4)}Q${c(1.1, -0.8)} ${c(0.4, -0.5)}Z`,
      ),
      noOutline: true,
    });
  }
  return out;
}

/** A folded hind leg: a big haunch, a shin tucked under it and a long foot with three toes. */
function hind(hx: number, hy: number, s: number) {
  const fx = hx + 4 * s;
  return [
    sub(el('base', hx, hy, 40 * s, 26 * s, -14), 0.55),
    sub(ca('base', hx + 26 * s, hy + 10 * s, fx - 4 * s, -9 * s, 10 * s, 8 * s), 0.5),
    sub(lf('base', fx - 20 * s, -8 * s, fx + 18 * s, -9 * s, 15 * s, 0), 0.5),
    sub(lf('base', fx + 6 * s, -7, fx + 34 * s, -7, Math.max(12, 11 * s), 0), 0.45),
    sub(lf('base', fx + 4 * s, -9, fx + 28 * s, -15, Math.max(12, 11 * s), -2), 0.45),
  ];
}

/** A front leg bent at the elbow, with a splayed three-toed hand. */
const fore = (a: XY, e: XY, r: number) => [
  ca('base', a[0], a[1], e[0], e[1], r * 1.1, r),
  sub(ca('base', e[0], e[1], e[0] + r * 0.6, -r * 0.85 - 1, r, r * 0.85), 0.5),
  sub(lf('base', e[0] - r * 0.6, -r * 0.6 - 1, e[0] + r * 2.6, -r * 0.6 - 1, Math.max(12, r * 1.2), 0), 0.45),
  sub(lf('base', e[0], -8, e[0] + r * 2.4, -14, Math.max(12, r * 1.05), -2), 0.45),
];

/** A wide toad head with two raised eye bumps and a long mouth line. */
const head = (x: number, y: number, rx: number, ry: number, mouth: string) => [
  el('base', x, y, rx, ry, -8),
  ci('base', x - rx * 0.18, y - ry * 0.85, ry * 0.58),
  ci('base', x + rx * 0.42, y - ry * 0.9, ry * 0.58),
  lw(mouth, 1),
];

const spots = (seed: number, n: number): PieceOpts => ({
  ...skin,
  marking: { kind: 'spots', fill: 'extra', n, size: 0.06, seed, area: [0, 0, 0.45, 0.45] },
});

const kettoad = form({
  id: 'kettoad',
  family,
  plan: 'hopper',
  cls: 's',
  palette,
  pieces: [
    pc('legsF', 'legBF', 1, ...hind(-20, -36, 0.8)),
    pc('armF', 'legFF', 2, ...fore([42, -44], [60, -24], 8)),
    px('body', 'body', 3, warts(3, 5), el('base', -8, -54, 76, 44, -6)),
    px(
      'vents',
      'crest',
      4,
      { role: 'hook' },
      ...vent(-40, -90, 12, 15, true, 'base'),
      ...vent(-6, -94, 14, 15, true, 'base'),
    ),
    pc('legs', 'legBN', 5, ...hind(-34, -32, 0.95)),
    pc('throat', 'jaw', 5, el('second', 70, -50, 28, 16)),
    pc('arm', 'legFN', 6, ...fore([54, -48], [74, -24], 9)),
    px('head', 'head', 7, spots(5, 3), ...head(62, -76, 50, 28, 'M20 -64Q62 -54 108 -70')),
  ],
  eyes: {
    style: 'bar',
    at: [
      [54, -100],
      [88, -102],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [62, -78],
  mouth: [106, -70],
  center: [-8, -54],
  motion: motion('breathe', 'pounce', 0.5, 0.035),
  anatomy: ['legs', 'jaws'],
  hook: 'two vent pores on its back, glowing and puffing steam',
  k: 1.1,
});

const kettlurk = form({
  id: 'kettlurk',
  family,
  plan: 'hopper',
  cls: 'm',
  palette,
  pieces: [
    pc('legsF', 'legBF', 1, ...hind(-26, -48, 1)),
    pc('armF', 'legFF', 2, ...fore([34, -86], [56, -40], 10)),
    px('body', 'body', 3, warts(8, 6), el('base', -14, -84, 70, 66, -35)),
    px(
      'vents',
      'crest',
      4,
      { role: 'hook' },
      ...vent(-61, -126, 22, 13, false),
      ...vent(-40, -140, 30, 14, true),
      ...vent(-16, -146, 34, 14, false),
      ...vent(8, -142, 26, 13, true),
    ),
    pc('legs', 'legBN', 5, ...hind(-40, -44, 1.15)),
    pc('throat', 'jaw', 5, el('second', 68, -114, 30, 18)),
    pc('arm', 'legFN', 6, ...fore([46, -90], [70, -40], 11)),
    px('head', 'head', 7, spots(2, 4), ...head(62, -146, 52, 30, 'M24 -132Q64 -122 110 -140')),
  ],
  eyes: {
    style: 'bar',
    at: [
      [54, -170],
      [88, -172],
    ],
    size: 24,
    iris: 'accent',
    lid: 0.2,
  },
  head: [62, -148],
  mouth: [108, -140],
  center: [-14, -84],
  motion: motion('breathe', 'pounce', 0.45, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'a ridge of four basalt steam chimneys glowing along its back',
  k: 1.04,
});

const kettlemaw = form({
  id: 'kettlemaw',
  family,
  plan: 'hopper',
  cls: 'l',
  palette,
  pieces: [
    pc('legsF', 'legBF', 1, ...hind(-46, -56, 1.1)),
    pc('armF', 'legFF', 2, ...fore([28, -76], [56, -36], 12)),
    px('body', 'body', 3, warts(4, 7), el('base', -30, -90, 84, 72, -16)),
    px(
      'vents',
      'crest',
      4,
      { role: 'hook' },
      ...vent(-96, -110, 22, 15, false),
      ...vent(-70, -142, 30, 16, true),
      ...vent(-38, -156, 36, 16, false),
      ...vent(-4, -154, 28, 15, true),
    ),
    pc('legs', 'legBN', 5, ...hind(-62, -50, 1.3)),
    px(
      'sac',
      'jaw',
      6.5,
      { surface: 'gel', role: 'feature' },
      el('base', 92, -70, 50, 36, -4),
      mk(el('accent', 96, -66, 40, 27, -4)),
      lw('M64 -96Q76 -78 74 -56', 0.7),
    ),
    pc('arm', 'legFN', 6, ...fore([40, -80], [74, -36], 14)),
    px(
      'head',
      'head',
      7,
      spots(9, 4),
      ...head(68, -126, 80, 40, 'M-2 -104Q70 -84 148 -112'),
      lw('M30 -94Q80 -80 132 -100', 0.7),
      sub(el('extra', 140, -128, 8, 6.5), 0.4),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [54, -160],
      [104, -162],
    ],
    size: 28,
    iris: 'accent',
  },
  head: [68, -128],
  mouth: [146, -112],
  center: [-30, -90],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'a ridge of steam chimneys and a vast mouth over a glowing magma throat sac',
  k: 0.86,
  dx: -6,
});

export default {
  provenance: provenance('content/families/kettoad/brief.ts', 'P07', 1),
  arts: [kettoad, kettlurk, kettlemaw],
} satisfies FormArtModule;
