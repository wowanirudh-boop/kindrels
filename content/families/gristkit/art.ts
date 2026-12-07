import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  earLeaf,
  el,
  form,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'gristkit';
/** Sandy-cinnamon fur, a dark cinnamon back and tail core, small electric-yellow sparks, white stripe and hair tips. */
const palette = { base: '#C98F5A', second: '#6A3F26', accent: '#FFD43A', extra: '#FFF8EC' };
type XY = [number, number];
type Pt = [number, number, number];
const fur = { surface: 'fur' } as const;
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Samples a smooth (Catmull-Rom) spine through [x, y, half-width] points: position, width, unit normal and tangent. */
function spine(pts: Pt[], n: number): { x: number; y: number; r: number; nx: number; ny: number; tx: number; ty: number }[] {
  const raw: Pt[] = [];
  const seg = pts.length - 1;
  for (let s = 0; s <= n; s++) {
    const u = (s / n) * seg;
    const i = Math.min(seg - 1, Math.floor(u));
    const t = u - i;
    const p0 = pts[Math.max(0, i - 1)] as Pt;
    const p1 = pts[i] as Pt;
    const p2 = pts[i + 1] as Pt;
    const p3 = pts[Math.min(seg, i + 2)] as Pt;
    const cr = (a: number, b: number, c: number, d: number) =>
      0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    raw.push([cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1]), p1[2] + (p2[2] - p1[2]) * t]);
  }
  return raw.map(([x, y, r], i) => {
    const a = raw[Math.max(0, i - 1)] as Pt;
    const b = raw[Math.min(raw.length - 1, i + 1)] as Pt;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const tx = (b[0] - a[0]) / l;
    const ty = (b[1] - a[1]) / l;
    return { x, y, r, nx: -ty, ny: tx, tx, ty };
  });
}

/**
 * The flat parasol tail seen edge-on: a broad flat blade whose two edges are combed into sparse,
 * separate hair locks raking towards the tip. `from`/`to` (0–1 of the half-width) bound the band,
 * so the same comb gives the whole blade (0–1) or only its pale hair tips (0.72–1).
 */
function comb(pts: Pt[], locks: number, from: number, to: number, rake: number): string {
  const s = spine(pts, locks * 2);
  const P = (x: number, y: number) => `${r1(x)} ${r1(y)}`;
  const edge = (side: 1 | -1) =>
    s.map((q, i) => {
      const tip = i % 2 === 0 && i > 0;
      const k = tip ? to : from + (to - from) * 0.45;
      const w = q.r * (side === 1 ? 1 : 0.8) * k;
      const lean = tip ? rake * q.r : 0;
      return P(q.x + side * q.nx * w + q.tx * lean, q.y + side * q.ny * w + q.ty * lean);
    });
  const end = s[s.length - 1] as (typeof s)[number];
  const tipP = P(end.x + end.tx * end.r * 0.9, end.y + end.ty * end.r * 0.9);
  if (from <= 0) {
    const a = edge(1);
    const b = edge(-1).reverse();
    return `M${a.join('L')}L${tipP}L${b.join('L')}Z`;
  }
  // Only the outer band of each edge: two separate strips.
  const strip = (side: 1 | -1) => {
    const o = edge(side);
    const inner = s.map((q) => {
      const w = q.r * (side === 1 ? 1 : 0.8) * from;
      return P(q.x + side * q.nx * w, q.y + side * q.ny * w);
    });
    return `M${o.join('L')}L${inner.reverse().join('L')}Z`;
  };
  return `${strip(1)}${strip(-1)}`;
}

/** A small static spark: a yellow bolt at a hair tip, pointing along `a` degrees. */
const spark = (x: number, y: number, a: number, len = 22): Prim => {
  const c = Math.cos((a * Math.PI) / 180);
  const s = Math.sin((a * Math.PI) / 180);
  const L = (u: number, v: number) => [r1(x + c * u - s * v), r1(y + s * u + c * v)];
  return sub(
    po(
      'accent',
      ...L(0, -6),
      ...L(len * 0.55, -1),
      ...L(len * 0.45, -7),
      ...L(len, 1),
      ...L(len * 0.45, 7),
      ...L(len * 0.55, 1),
      ...L(0, 6),
    ),
    0.4,
  );
};

/** The parasol tail: a flat combed blade, a dark cinnamon core along its shaft, pale hair tips and sparks. */
const parasol = (pts: Pt[], locks: number, sparks: [number, number, number][]): Prim[] => [
  pa('base', comb(pts, locks, 0, 1, 0.55)),
  mk(pa('second', tube(pts.map(([x, y, r]) => [x, y, Math.max(6, r * 0.34)])))),
  mk(pa('extra', comb(pts, locks, 0.72, 1.02, 0.55))),
  lw(
    `M${pts
      .slice(1, -1)
      .map(([x, y]) => `${x} ${y}`)
      .join('L')}`,
    0.6,
  ),
  ...sparks.map(([x, y, a]) => spark(x, y, a)),
];

/** Head: skull, white eye ring, a blunt muzzle with a dark nose, a small rounded ear. */
const head = (c: XY, r: number, mz: [number, number, number, number, number], ring: XY, rot = 0) => [
  ci('base', c[0], c[1], r),
  mk(el('extra', ring[0], ring[1], r * 0.4, r * 0.32, rot)),
  ...muzzle('base', mz[0], mz[1], mz[2], mz[3], { nose: 'second', rot: mz[4] }),
];

/** A foreleg planted on the ground: upper arm, forearm and a small paw with dark claws. */
const foreleg = (sh: XY, el0: XY, paw: XY, r: number) =>
  limb({ hip: sh, knee: el0, ankle: paw, thigh: r, shin: r * 0.8, fill: 'base', foot: 'paw', footLen: r * 2.6, claws: 'second', toes: 0, haunch: false });

/** A hind leg: haunch, shin and a long sole with dark claws. */
const hind = (hip: XY, knee: XY, ankle: XY, t: number, s: number, fl: number) =>
  limb({ hip, knee, ankle, thigh: t, shin: s, fill: 'base', foot: 'sole', footLen: fl, claws: 'second' });

/* ------------------------------------------------ stage 1: Gristkit, foraging on all fours */

const gristkit = form({
  id: 'gristkit',
  family,
  batch: 'P05',
  plan: 'biped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'tail1',
      0,
      { ...fur, role: 'hook' },
      ...parasol(
        [
          [-62, -66, 10],
          [-96, -104, 20],
          [-98, -156, 28],
          [-66, -194, 31],
          [-12, -204, 30],
          [36, -184, 24],
          [58, -156, 14],
        ],
        7,
        [
          [-132, -150, 190],
          [-38, -238, 260],
          [62, -206, -40],
        ],
      ),
    ),
    pc('legF', 'legBN', 1, ...hind([-44, -50], [-22, -24], [-50, -10], 18, 11, 40)),
    pc('armF', 'armF', 1, ...foreleg([40, -44], [42, -22], [46, -8], 10)),
    px(
      'body',
      'body',
      2,
      { belly: { fill: 'extra', depth: 0.12 } },
      el('base', -4, -56, 64, 34, 6),
      mk(pa('second', 'M-66 -62Q-40 -96 10 -92Q46 -86 60 -64L52 -60Q30 -76 -2 -78Q-40 -78 -62 -52Z')),
      mk(pa('extra', 'M-58 -50Q-10 -70 50 -50L48 -42Q-8 -58 -56 -40Z')),
    ),
    pc('leg', 'legFN', 3, ...hind([-32, -46], [-8, -22], [-36, -10], 20, 12, 44)),
    pc('arm', 'armN', 4, ...foreleg([56, -48], [60, -24], [64, -8], 11)),
    px('head', 'head', 6, fur, ...head([78, -50], 30, [104, -38, 18, 14, 18], [84, -60], 10)),
    pc('ear', 'earN', 7, ...earLeaf('base', 'second', [64, -74], [58, -92], 18, -4)),
  ],
  eyes: {
    style: 'round',
    at: [
      [80, -60],
      [94, -60],
    ],
    size: 20,
  },
  head: [78, -50],
  mouth: [112, -32],
  center: [-4, -56],
  motion: motion('sway', 'strike', 0.55, 0.04),
  anatomy: ['legs', 'hands', 'tail', 'claws'],
  hook: 'a broad, flat, sparse-haired tail arched over its back as a sunshade, small sparks at the hair tips',
  k: 0.9,
  dx: 2,
});

/* ------------------------------------------------ stage 2: Gristshade, an upright sentinel */

const gristshade = form({
  id: 'gristshade',
  family,
  batch: 'P05',
  plan: 'biped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'tail1',
      0,
      { ...fur, role: 'hook' },
      ...parasol(
        [
          [-24, -60, 10],
          [-62, -100, 22],
          [-80, -164, 34],
          [-56, -224, 40],
          [4, -250, 40],
          [64, -236, 34],
          [98, -200, 20],
        ],
        8,
        [
          [-124, -176, 190],
          [-70, -268, 235],
          [40, -292, 285],
          [118, -224, -20],
        ],
      ),
    ),
    pc('legF', 'legBN', 1, ...hind([-14, -66], [-6, -38], [-18, -12], 17, 12, 44)),
    pc('armF', 'armF', 2, ca('base', 6, -158, 24, -138, 9, 8), ...claws('second', [[26, -134]], 11, 100, 0.2)),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'extra', depth: 0.14 } },
      el('base', 0, -112, 32, 68, 4),
      mk(pa('second', 'M-30 -150Q-36 -110 -26 -60L-14 -56Q-22 -104 -18 -150Z')),
      mk(pa('extra', 'M-22 -160Q-14 -112 -2 -70L-12 -66Q-26 -110 -32 -152Z')),
    ),
    pc('leg', 'legFN', 4, ...hind([8, -66], [26, -40], [10, -12], 20, 13, 48)),
    pc(
      'arm',
      'armN',
      5,
      ca('base', 18, -160, 36, -136, 10, 9),
      sub(ca('base', 36, -136, 44, -146, 9, 8), 0.45),
      ...claws('second', [[46, -142]], 11, 100, 0.2),
    ),
    px('head', 'head', 6, fur, ...head([14, -194], 30, [42, -186, 20, 15, 4], [22, -204], -4)),
    pc('ear', 'earN', 7, ...earLeaf('base', 'second', [-6, -214], [-12, -232], 20, -4)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [20, -204],
      [34, -205],
    ],
    size: 22,
  },
  head: [14, -194],
  mouth: [56, -180],
  center: [0, -112],
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['legs', 'hands', 'tail', 'claws'],
  hook: 'stands bolt upright as a sentinel under its broad flat tail, fanned right over its head as a sparking sunshade',
  k: 0.88,
  dx: -6,
});

export default {
  provenance: provenance('content/families/gristkit/brief.ts', 'P05', 4),
  arts: [gristkit, gristshade],
} satisfies FormArtModule;
