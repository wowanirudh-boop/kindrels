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
function keels(pts: T[], from: number, to: number, fill: S, spot: S | null, spotR = 6): Prim[] {
  const out: Prim[] = [];
  for (let i = from; i <= to; i++) {
    const f = frame(pts, i);
    const L = Math.max(16, f.r * 1.05);
    const up = (k: number): XY => [f.x - f.nx * f.r * k, f.y - f.ny * f.r * k];
    const P = (p: XY, u: number) => [r1(p[0] + f.tx * u), r1(p[1] + f.ty * u)];
    const lo = up(0.1);
    const hi = up(1.16);
    const tooth = up(1.32);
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
      const c = up(0.62);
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
function head(x: number, y: number, s: number, ant: S, cheek: S, lift = 0): Prim[] {
  return [
    ...jointLeg(
      ant,
      [
        [x + 2 * s, y - 14 * s],
        [x + 10 * s, y - (32 + lift) * s],
        [x + 28 * s, y - (36 + lift) * s],
      ],
      6,
    ),
    ...jointLeg(
      ant,
      [
        [x + 12 * s, y - 10 * s],
        [x + 26 * s, y - (24 + lift) * s],
        [x + 42 * s, y - (20 + lift) * s],
      ],
      6,
    ),
    el('base', x, y, 23 * s, 19 * s, -10),
    sub(el(cheek, r1(x + 12 * s), r1(y + 10 * s), r1(10 * s), r1(7 * s), -20), 0.45),
    lw(
      `M${r1(x + 10 * s)} ${r1(y + 14 * s)}Q${r1(x + 18 * s)} ${r1(y + 18 * s)} ${r1(x + 24 * s)} ${r1(y + 10 * s)}`,
      0.7,
    ),
  ];
}

/* Stage 1: a short flat-backed millipede lying in a loose S on the ground. */
const coilPts: T[] = [
  [-108, -24, 10],
  [-92, -38, 13],
  [-72, -52, 15],
  [-50, -56, 17],
  [-28, -46, 18],
  [-4, -34, 19],
  [20, -32, 19],
  [42, -40, 18],
  [56, -54, 17],
];

const hoopcoil = form({
  id: 'hoopcoil',
  family,
  plan: 'myriapod',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    px('legsF', 'legBF', 1, { surface: 'chitin' }, ...legs(coilPts, [1, 2, 4, 6, 7], 'second', 5.5, -4)),
    px('body', 'body', 3, { role: 'hook' }, ...rings(coilPts), ...keels(coilPts, 1, 8, 'base', 'accent', 6)),
    px('legs', 'legFN', 4, { surface: 'chitin' }, ...legs(coilPts, [1, 3, 4, 5, 6, 7], 'second', 5.5, 7)),
    px('head', 'head', 5, {}, ...head(70, -70, 1, 'second', 'extra', 8)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [70, -76],
      [84, -74],
    ],
    size: 18,
  },
  head: [70, -70],
  mouth: [86, -58],
  center: [-20, -46],
  motion: motion('slither', 'strike', 0.6, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a flat-backed body of square keels, each with a cream spot, lying in a loose S',
  k: 1,
  dx: -4,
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
