import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  jointLeg,
  lw,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'hoopcoil';
type XY = [number, number];
type T = [number, number, number];
type S = 'base' | 'second' | 'accent' | 'extra';
/** Glossy black-brown rings, amber legs, cream keel spots, dark umber mouthparts. */
const palette = { base: '#2B2522', second: '#D98A3A', accent: '#F1E4C0', extra: '#7A4E36' };
/** Hoopflare: deep night blue rings, pale gold glowing keels, white-gold glow, dusk violet. */
const flarePal = { base: '#1F2752', second: '#F2D27A', accent: '#FFF6D6', extra: '#6F7FD0' };
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Centre, radius, unit tangent (towards the head) and unit down-normal at body point i. */
function frame(pts: T[], i: number) {
  const [x, y, r] = pts[i] as T;
  const a = pts[Math.max(0, i - 1)] as T;
  const b = pts[Math.min(pts.length - 1, i + 1)] as T;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const tx = (b[0] - a[0]) / l;
  const ty = (b[1] - a[1]) / l;
  return { x, y, r, tx, ty, nx: -ty, ny: tx };
}

/** The ringed body: a tube through `pts` (tail first) and a fine ring seam at every point. */
function rings(pts: T[], fill: S = 'base'): Prim[] {
  const out: Prim[] = [pa(fill, tube(pts))];
  for (let i = 1; i < pts.length - 1; i++) {
    const f = frame(pts, i);
    const bx = f.x - f.tx * f.r * 0.35;
    const by = f.y - f.ty * f.r * 0.35;
    out.push(
      lw(
        `M${r1(bx - f.nx * f.r * 0.92)} ${r1(by - f.ny * f.r * 0.92)}Q${r1(bx + f.tx * 5)} ${r1(by + f.ty * 5)} ${r1(bx + f.nx * f.r * 0.9)} ${r1(by + f.ny * f.r * 0.9)}`,
        0.6,
      ),
    );
  }
  return out;
}

/**
 * Flat keels: on each ring from `from`, a broad side plate along the upper flank whose rear corner
 * juts back past the back line as a small tooth, so the dorsal edge reads as a row of square flanges.
 * Each keel carries a round spot near its outer edge (cream on the ground forms, glow on Hoopflare).
 */
function keels(pts: T[], from: number, to: number, fill: S, spot: S | null, spotR = 6, tall = 1): Prim[] {
  const out: Prim[] = [];
  for (let i = from; i <= to; i++) {
    const f = frame(pts, i);
    const L = Math.max(16, f.r * 1.05);
    const up = (k: number): XY => [f.x - f.nx * f.r * k, f.y - f.ny * f.r * k];
    const P = (p: XY, u: number) => [r1(p[0] + f.tx * u), r1(p[1] + f.ty * u)];
    const lo = up(0.1);
    const hi = up(1.16 * tall);
    const tooth = up(1.32 * tall);
    out.push(
      sub(
        po(
          fill,
          ...P(lo, L * 0.55),
          ...P(hi, L * 0.5),
          ...P(tooth, -L * 0.62),
          ...P(hi, -L * 0.42),
          ...P(lo, -L * 0.5),
        ),
        0.45,
      ),
    );
    if (spot) {
      const c = up(0.62 * tall);
      out.push(sub(ci(spot, r1(c[0] - f.tx * 2), r1(c[1] - f.ty * 2), spotR), 0.4));
    }
  }
  return out;
}

/** Short leg pairs under body points: a single bent capsule pair each, to the ground or dangling. */
function legs(pts: T[], idx: number[], fill: S, r: number, lean = 6, dangle = 22): Prim[] {
  return idx.flatMap((i) => {
    const f = frame(pts, i);
    const hip: XY = [r1(f.x + f.nx * f.r * 0.7), r1(f.y + f.ny * f.r * 0.7)];
    const low = hip[1] > -44;
    const foot: XY = low ? [r1(hip[0] + lean), -5] : [r1(hip[0] + f.nx * dangle + lean), r1(hip[1] + dangle)];
    const knee: XY = [r1((hip[0] + foot[0]) / 2 - 5), r1((hip[1] + foot[1]) / 2 - 2)];
    return jointLeg(fill, [hip, knee, foot], r);
  });
}

/** A rounded millipede head with a cheek plate, a lip and two short elbowed antennae. */
function head(x: number, y: number, s: number, ant: S, cheek: S, lift = 0, nose = false): Prim[] {
  /* `nose`: the head tipped down to the sand, antennae angled forward and down. */
  const a1: XY[] = nose
    ? [
        [x + 6 * s, y - 14 * s],
        [x + 26 * s, y - 18 * s],
        [x + 40 * s, y + 4 * s],
      ]
    : [
        [x + 2 * s, y - 14 * s],
        [x + 10 * s, y - (32 + lift) * s],
        [x + 28 * s, y - (36 + lift) * s],
      ];
  const a2: XY[] = nose
    ? [
        [x + 14 * s, y - 8 * s],
        [x + 34 * s, y - 6 * s],
        [x + 44 * s, y + 16 * s],
      ]
    : [
        [x + 12 * s, y - 10 * s],
        [x + 26 * s, y - (24 + lift) * s],
        [x + 42 * s, y - (20 + lift) * s],
      ];
  return [
    ...jointLeg(ant, a1, 6),
    ...jointLeg(ant, a2, 6),
    el('base', x, y, 23 * s, 19 * s, -10),
    sub(el(cheek, r1(x + 12 * s), r1(y + 10 * s), r1(10 * s), r1(7 * s), -20), 0.45),
    lw(
      `M${r1(x + 10 * s)} ${r1(y + 14 * s)}Q${r1(x + 18 * s)} ${r1(y + 18 * s)} ${r1(x + 24 * s)} ${r1(y + 10 * s)}`,
      0.7,
    ),
  ];
}

/** Hoopcoil, the juvenile: paler dusky taupe rings and keels, cream spots, amber legs. */
const juvPal = { base: '#5E544D', second: '#D98A3A', accent: '#F1E4C0', extra: '#2B2522' };

/* Stage 1: a short, plump juvenile lying flat on the sand, head down, nosing the ground. */
const coilPts: T[] = [
  [-76, -22, 16],
  [-58, -36, 29],
  [-32, -44, 36],
  [-2, -46, 38],
  [26, -42, 34],
  [46, -32, 26],
  [60, -24, 20],
];

const hoopcoil = form({
  id: 'hoopcoil',
  family,
  plan: 'myriapod',
  cls: 's',
  scale: 0.9,
  palette: juvPal,
  surface: 'glossy',
  pieces: [
    px('legsF', 'legBF', 1, { surface: 'chitin' }, ...legs(coilPts, [1, 2, 3, 4, 5], 'second', 5.5, -4)),
    px(
      'body',
      'body',
      3,
      { role: 'hook' },
      ...rings(coilPts),
      ...keels(coilPts, 1, 6, 'base', 'accent', 7.5, 1.02),
    ),
    px('legs', 'legFN', 4, { surface: 'chitin' }, ...legs(coilPts, [1, 2, 3, 4, 5], 'second', 6, 7)),
    px('head', 'head', 5, {}, ...head(72, -24, 1.05, 'second', 'extra', 0, true)),
  ],
  eyes: {
    style: 'round',
    at: [
      [72, -30],
      [86, -28],
    ],
    size: 18,
  },
  head: [72, -24],
  mouth: [90, -12],
  center: [-20, -36],
  motion: motion('slither', 'strike', 0.6, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a short, plump flat-backed body of cream-brown square keels, lying flat with its head down in the sand',
  dx: 0,
});

/* Stage 2: a long marcher, the front third raised high. */
const marchPts: T[] = [
  [-104, -32, 15],
  [-84, -38, 21],
  [-62, -40, 24],
  [-38, -41, 25],
  [-14, -42, 25],
  [10, -48, 25],
  [30, -64, 24],
  [44, -86, 23],
  [52, -110, 22],
];

const hoopmarch = form({
  id: 'hoopmarch',
  family,
  plan: 'myriapod',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'legsF',
      'legBF',
      1,
      { surface: 'chitin' },
      ...legs(marchPts, [1, 2, 3, 4, 5, 7], 'second', 5.5, -4, 18),
    ),
    px(
      'body',
      'body',
      3,
      { role: 'hook' },
      ...rings(marchPts),
      ...keels(marchPts, 1, 8, 'base', 'accent', 6.5),
    ),
    px(
      'legs',
      'legFN',
      4,
      { surface: 'chitin' },
      ...legs(marchPts, [1, 2, 3, 4, 5, 6, 7], 'second', 6, 7, 20),
    ),
    px('head', 'head', 5, {}, ...head(66, -126, 1.1, 'second', 'extra', 4)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [68, -134],
      [84, -132],
    ],
    size: 20,
    lidFill: 'base',
  },
  head: [66, -126],
  mouth: [84, -110],
  center: [-30, -40],
  motion: motion('slither', 'strike', 0.5, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a long march of square keeled rings, cream-spotted, the front third raised',
  dx: 0,
});

/* Branch: a night-blue millipede marching in a high arch, every keel glowing pale gold. */
const flarePts: T[] = [
  [-100, -28, 12],
  [-86, -42, 16],
  [-72, -66, 18],
  [-52, -90, 19],
  [-26, -102, 20],
  [0, -100, 20],
  [22, -84, 20],
  [38, -62, 19],
  [50, -42, 18],
  [64, -32, 17],
];

const hoopflare = form({
  id: 'hoopflare',
  family,
  plan: 'myriapod',
  cls: 'm',
  palette: flarePal,
  surface: 'glossy',
  pieces: [
    px(
      'legsF',
      'legBF',
      1,
      { surface: 'chitin' },
      ...legs(flarePts, [1, 8], 'base', 5.5, -4, 18),
      ...legs(flarePts, [4], 'base', 5.5, 0, 10),
    ),
    px('body', 'body', 3, {}, ...rings(flarePts)),
    px(
      'glow',
      'crest',
      4,
      { role: 'hook', surface: 'gel' },
      ...keels(flarePts, 1, 9, 'second', 'accent', 5.5),
      ca('second', -78, -54, -50, -100, 5),
      ca('second', -44, -110, 22, -96, 5),
      ca('second', 26, -92, 54, -46, 5),
    ),
    px(
      'legs',
      'legFN',
      5,
      { surface: 'chitin' },
      ...legs(flarePts, [1, 2, 7, 8], 'base', 6, 7, 18),
      ...legs(flarePts, [3, 5], 'base', 5.5, 4, 12),
    ),
    px('head', 'head', 6, {}, ...head(80, -32, 1.05, 'second', 'extra', 4)),
  ],
  eyes: {
    style: 'glow',
    at: [
      [80, -38],
      [96, -36],
    ],
    size: 19,
    iris: 'accent',
  },
  head: [80, -32],
  mouth: [98, -18],
  center: [-20, -90],
  motion: motion('slither', 'strike', 0.5, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a lattice of pale gold glowing keels along a night-blue body marching in a high arch',
  dx: -8,
});

export default {
  provenance: provenance('content/families/hoopcoil/brief.ts', 'P06', 2),
  arts: [hoopcoil, hoopmarch, hoopflare],
} satisfies FormArtModule;
