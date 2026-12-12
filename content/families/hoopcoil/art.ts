import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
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
  rayFrill,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'hoopcoil';
type XY = [number, number];
type T = [number, number, number];
type S = 'base' | 'second' | 'accent' | 'extra';
/**
 * One glossy black-brown body colour on every form; only the keel plates change: taupe on the
 * juvenile, rust-umber on Hoopmarch, glowing pale gold on Hoopflare. Amber legs, cream spots.
 */
const BODY = '#3A2F2A';
const palette = { base: BODY, second: '#D98A3A', accent: '#F1E4C0', extra: '#9A5A34' };
/** Hoopflare: the same body; pale gold glowing keels, white-gold glow, amber legs. */
const flarePal = { base: BODY, second: '#D98A3A', accent: '#F4D57E', extra: '#FFF6D6' };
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

/** Hoopcoil, the juvenile: the same body with dusky taupe keels, cream spots, amber legs. */
const juvPal = { base: BODY, second: '#D98A3A', accent: '#F1E4C0', extra: '#8C7A6C' };

/* Stage 1: a short young millipede of few rings, flat on the sand, lifting its head to sniff the air. */
const coilPts: T[] = [
  [-92, -16, 12],
  [-76, -25, 18],
  [-54, -31, 23],
  [-28, -34, 25],
  [-2, -35, 25],
  [24, -35, 24],
  [44, -36, 22],
  [58, -40, 19],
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
      ...keels(coilPts, 1, 7, 'extra', 'accent', 6.5, 0.95),
    ),
    px('legs', 'legFN', 4, { surface: 'chitin' }, ...legs(coilPts, [1, 2, 3, 4, 5, 6], 'second', 6, 7, 16)),
    px('head', 'head', 5, {}, ...head(70, -46, 1.1, 'second', 'base', 22)),
  ],
  eyes: {
    style: 'round',
    at: [
      [72, -54],
      [88, -52],
    ],
    size: 21,
  },
  head: [70, -46],
  mouth: [90, -32],
  center: [-16, -30],
  motion: motion('slither', 'strike', 0.6, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a short young millipede of taupe square keels with cream spots, flat on the sand with its head lifted',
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
      ...keels(marchPts, 1, 8, 'extra', 'accent', 6.5),
    ),
    px(
      'legs',
      'legFN',
      4,
      { surface: 'chitin' },
      ...legs(marchPts, [1, 2, 3, 4, 5, 6, 7], 'second', 6, 7, 20),
    ),
    px('head', 'head', 5, {}, ...head(66, -126, 1.1, 'second', 'base', 4)),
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
  hook: 'a long march of rust square keels with cream spots, the front third raised',
  dx: 0,
});

/*
 * Branch: the same black-brown millipede glowing in the Starwell night: it lies in a low U, the
 * tail curled up behind and the head raised, every keel a pale gold lamp and a radiant gold
 * frill fanned behind its head.
 */
const flarePts: T[] = [
  [-84, -112, 6],
  [-98, -102, 10],
  [-101, -80, 14],
  [-95, -56, 17],
  [-79, -38, 19],
  [-57, -30, 20],
  [-33, -29, 21],
  [-9, -31, 21],
  [14, -38, 21],
  [31, -52, 20],
  [41, -72, 19],
  [46, -94, 18],
];

const hoopflare = form({
  id: 'hoopflare',
  family,
  plan: 'myriapod',
  cls: 'm',
  palette: flarePal,
  surface: 'glossy',
  pieces: [
    px('glowF', 'crest', 0, { surface: 'gel' }, rayFrill('accent', [46, -110], 22, 56, 120, 330, 7)),
    px('legsF', 'legBF', 1, { surface: 'chitin' }, ...legs(flarePts, [5, 7], 'second', 5.5, -4, 18)),
    px('body', 'body', 3, {}, ...rings(flarePts)),
    px(
      'glow',
      'crest',
      4,
      { role: 'hook', surface: 'gel' },
      ...keels(flarePts, 3, 11, 'accent', 'extra', 6, 1.05),
    ),
    px(
      'legs',
      'legFN',
      5,
      { surface: 'chitin' },
      ...legs(flarePts, [4, 5, 6, 7, 8, 9], 'second', 6, 7, 18),
      ...legs(flarePts, [2, 3], 'second', 5.5, 6, 14),
    ),
    px('head', 'head', 6, {}, ...head(60, -110, 1.1, 'second', 'base', 4)),
  ],
  eyes: {
    style: 'glow',
    at: [
      [62, -118],
      [78, -116],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [60, -110],
  mouth: [78, -94],
  center: [-30, -40],
  motion: motion('slither', 'strike', 0.5, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a black-brown millipede in a low U, every keel a pale gold lamp, a radiant gold frill behind its head',
  dx: 4,
});

export default {
  provenance: provenance('content/families/hoopcoil/brief.ts', 'P06', 2),
  arts: growingStages([hoopcoil, hoopmarch, hoopflare], ['hoophelix', 0, 1, -12, 0, 'm']),
} satisfies FormArtModule;
