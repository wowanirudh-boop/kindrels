import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  earLeaf,
  el,
  form,
  limb,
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
/** Rust-cinnamon fur, a deep umber back and tail core, electric-yellow sparks and bolt, cream stripe and hair tips. */
const palette = { base: '#BE7840', second: '#5A3626', accent: '#FFD43A', extra: '#FFF8EC' };
type XY = [number, number];
type Pt = [number, number, number];
const fur = { surface: 'fur' } as const;
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Samples a smooth (Catmull-Rom) spine through [x, y, half-width] points: position, width, unit normal and tangent. */
function spine(
  pts: Pt[],
  n: number,
): { x: number; y: number; r: number; nx: number; ny: number; tx: number; ty: number }[] {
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
    return { x, y, r, nx: ty, ny: -tx, tx, ty };
  });
}

/**
 * The flat parasol tail seen edge-on: a broad flat blade whose two edges are combed into sparse,
 * separate hair locks raking towards the tip.
 */
function comb(pts: Pt[], locks: number, rake: number) {
  const s = spine(pts, locks * 2);
  const P = (x: number, y: number) => `${r1(x)} ${r1(y)}`;
  const at = (i: number, side: 1 | -1, k: number, lean: number): XY => {
    const q = s[i] as (typeof s)[number];
    const w = q.r * (side === 1 ? 1 : 0.75) * k;
    return [q.x + side * q.nx * w + q.tx * lean * q.r, q.y + side * q.ny * w + q.ty * lean * q.r];
  };
  const T = 1.2;
  // Each lock swells out from a notch, curves to a soft point raked towards the tip, and returns.
  const edge = (side: 1 | -1) => {
    const out: string[] = [];
    for (let i = 0; i + 2 < s.length; i += 2) {
      const tipP = at(i + 2, side, T, rake);
      out.push(`Q${P(...at(i + 1, side, 1.0, rake * 0.2))} ${P(...tipP)}`);
      out.push(
        `Q${P(...at(i + 2, side, 0.8, 0.1))} ${P(...at(Math.min(s.length - 1, i + 3), side, 0.62, 0))}`,
      );
    }
    return out;
  };
  const end = s[s.length - 1] as (typeof s)[number];
  const tip: XY = [end.x + end.tx * end.r * 1.1, end.y + end.ty * end.r * 1.1];
  const back = (side: 1 | -1) => {
    // The same lock outline traced from the tip back to the root.
    const out: string[] = [];
    for (let i = s.length - 1; i - 2 >= 0; i -= 2) {
      const j = i - 1;
      out.push(`L${P(...at(Math.min(s.length - 1, j + 2), side, 0.62, 0))}`);
      out.push(`Q${P(...at(j + 1, side, 0.8, 0.1))} ${P(...at(j + 1, side, T, rake))}`);
      out.push(`Q${P(...at(j, side, 1.0, rake * 0.2))} ${P(...at(Math.max(0, j - 1), side, 0.62, 0))}`);
    }
    return out;
  };
  const blade = `M${P(...at(0, 1, 0.62, 0))}${edge(1).join('')}L${P(...tip)}${back(-1).join('')}Z`;
  // Pale hair tips: a small triangle at each lock's end, on the outer (upper) edge.
  let tips = '';
  const ends: { p: XY; a: number }[] = [];
  for (let i = 2; i < s.length; i += 2) {
    const a = at(i - 1, 1, 0.98, 0.7);
    const b = at(i, 1, T, rake);
    const c = at(i, 1, 0.86, 0.15);
    tips += `M${P(...a)}L${P(...b)}L${P(...c)}Z`;
    const q = s[i] as (typeof s)[number];
    ends.push({ p: b, a: (Math.atan2(q.ny + q.ty * rake * 0.6, q.nx + q.tx * rake * 0.6) * 180) / Math.PI });
  }
  return { blade, tips, ends };
}

/** A small static spark: a yellow zigzag bolt at a hair tip, pointing along `a` degrees. */
const spark = (x: number, y: number, a: number, len = 24): Prim => {
  const c = Math.cos((a * Math.PI) / 180);
  const s = Math.sin((a * Math.PI) / 180);
  const L = (along: number, across: number) => {
    const u = (along / 22) * len;
    return [r1(x + c * u - s * across), r1(y + s * u + c * across)];
  };
  return sub(
    po('accent', ...L(0, 2), ...L(11, -6), ...L(11, 1), ...L(22, -3), ...L(8, 9), ...L(8, 2), ...L(0, 6)),
    0.4,
  );
};

/** A zigzag lightning bolt marking down the middle of the tail, kinking side to side between spine points. */
const boltLine = (pts: Pt[]): Prim => {
  const sp = spine(pts, 8);
  const left: string[] = [];
  const right: string[] = [];
  sp.forEach((q, i) => {
    const kink = (i % 2 ? 1 : -1) * q.r * 0.28;
    const w = Math.max(7.5, q.r * 0.2);
    left.push(`${r1(q.x + q.nx * (kink + w))} ${r1(q.y + q.ny * (kink + w))}`);
    right.push(`${r1(q.x + q.nx * (kink - w))} ${r1(q.y + q.ny * (kink - w))}`);
  });
  return pa('accent', `M${left.join('L')}L${right.reverse().join('L')}Z`);
};

/** The parasol tail: a flat combed blade, a dark shaft along its middle, pale hair tips, sparks on some locks. */
const parasol = (pts: Pt[], locks: number, sparkAt: number[], bolt = false): Prim[] => {
  const c = comb(pts, locks, 0.9);
  return [
    pa('base', c.blade),
    bolt ? mk(boltLine(pts)) : mk(pa('second', tube(pts.map(([x, y, r]) => [x, y, Math.max(6, r * 0.22)])))),
    mk(pa('extra', c.tips)),
    ...sparkAt.map((i) => {
      const e = c.ends[i] as (typeof c.ends)[number];
      return spark(e.p[0], e.p[1], e.a);
    }),
  ];
};

/** Head: skull, white eye ring, a blunt muzzle with a dark nose, a small rounded ear. */
const head = (
  c: XY,
  r: number,
  mz: [number, number, number, number, number],
  ring: XY,
  rot = 0,
  pouch?: [number, number, number, number],
) => [
  ci('base', c[0], c[1], r),
  mk(el('extra', ring[0], ring[1], r * 0.4, r * 0.32, rot)),
  ...(pouch ? [sub(el('base', pouch[0], pouch[1], pouch[2], pouch[3], -15), 0.5)] : []),
  ...muzzle('base', mz[0], mz[1], mz[2], mz[3], { nose: 'second', rot: mz[4] }),
];

/** A foreleg planted on the ground: upper arm, forearm and a small paw with dark claws. */
const foreleg = (sh: XY, el0: XY, paw: XY, r: number) =>
  limb({
    hip: sh,
    knee: el0,
    ankle: paw,
    thigh: r,
    shin: r * 0.8,
    fill: 'base',
    foot: 'paw',
    footLen: r * 2.6,
    claws: 'second',
    toes: 0,
    haunch: false,
  });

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
          [-60, -60, 10],
          [-82, -104, 22],
          [-66, -152, 32],
          [-16, -176, 36],
          [36, -164, 30],
          [62, -136, 16],
        ],
        8,
        [1, 4, 7],
        true,
      ),
    ),
    pc('legF', 'legBN', 1, ...hind([-44, -50], [-22, -24], [-50, -10], 20, 12, 40)),
    pc('armF', 'armF', 1, ...foreleg([40, -44], [42, -22], [46, -8], 10)),
    px(
      'body',
      'body',
      2,
      fur,
      el('base', -4, -56, 64, 34, 6),
      mk(pa('second', 'M-80 -60Q-50 -80 0 -82Q44 -80 72 -66L72 -100L-80 -100Z')),
      mk(pa('extra', 'M-62 -50Q-10 -78 58 -62L56 -50Q-8 -66 -60 -38Z')),
    ),
    pc('leg', 'legFN', 3, ...hind([-32, -46], [-8, -22], [-36, -10], 20, 12, 44)),
    pc('arm', 'armN', 4, ...foreleg([56, -48], [60, -24], [64, -8], 11)),
    px('head', 'head', 6, fur, ...head([78, -50], 30, [104, -38, 18, 14, 18], [84, -60], 10)),
    pc('ear', 'earN', 7, ...earLeaf('base', 'second', [64, -74], [58, -94], 21, -4)),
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
  dy: -1.5,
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
          [-26, -48, 10],
          [-56, -92, 24],
          [-74, -146, 34],
          [-76, -202, 38],
          [-62, -248, 32],
          [-42, -278, 18],
        ],
        8,
        [0, 2, 4, 5, 6],
        true,
      ),
    ),
    pc('legF', 'legBN', 1, ...hind([-18, -64], [-8, -36], [-22, -12], 24, 15, 46)),
    pc(
      'armF',
      'armF',
      2,
      ca('base', 8, -150, 32, -128, 10, 9),
      ...claws('second', [[34, -122]], 12, 95, 0.25),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', 0, -108, 44, 66, 6),
      mk(pa('second', 'M-48 -176L-26 -176Q-14 -130 4 -62L-48 -50Z')),
      mk(pa('extra', 'M-28 -168Q-26 -116 -10 -62L-24 -58Q-42 -112 -40 -160Z')),
    ),
    pc('leg', 'legFN', 4, ...hind([8, -64], [30, -38], [12, -12], 24, 15, 50)),
    pc(
      'arm',
      'armN',
      5,
      ca('base', 20, -150, 44, -130, 11, 10),
      sub(el('base', 46, -126, 12, 10, 30), 0.5),
      ...claws('second', [[48, -120]], 12, 95, 0.25),
    ),
    px(
      'head',
      'head',
      7,
      fur,
      ...head([20, -196], 32, [50, -188, 21, 20, 4], [28, -206], -4, [18, -178, 24, 19]),
    ),
    pc('ear', 'earN', 8, ...earLeaf('base', 'second', [0, -218], [-6, -242], 25, -4)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [26, -208],
      [40, -209],
    ],
    size: 25,
  },
  head: [20, -196],
  mouth: [62, -182],
  center: [0, -108],
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['legs', 'hands', 'tail', 'claws'],
  hook: 'stands bolt upright as a sentinel, its broad flat tail raised straight up behind it as a tall crackling banner with a lightning bolt down its middle',
  k: 0.74,
  dx: 4,
});

export default {
  provenance: provenance('content/families/gristkit/brief.ts', 'P05', 4),
  arts: growingStages([gristkit, gristshade], ['gristpaw', 0, 1, 0, 0, 'm']),
} satisfies FormArtModule;
