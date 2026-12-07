import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  jointLeg,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'thrumbit';
/** Brass plates over slate seams, cream legs, cyan sparks. */
const palette = { base: '#E0B03A', second: '#F6EBC8', accent: '#5BC8E8', extra: '#3A3550' };
const mo = motion('slither', 'strike', 0.6, 0.025);
type P3 = [number, number, number];
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A jagged spark star: `n` sharp points around (x, y). */
const spark = (x: number, y: number, r: number, n = 5, rot = -90): Prim => {
  const d: number[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = ((rot + (i * 180) / n) * Math.PI) / 180;
    const rr = i % 2 ? r * 0.42 : r * (i % 4 ? 0.8 : 1);
    d.push(r1(x + Math.cos(a) * rr), r1(y + Math.sin(a) * rr));
  }
  return sub(po('accent', ...d), 0.4);
};
/** A forked zigzag spark: a bolt from (x, y) splitting into two tines. */
const fork = (x: number, y: number, s: number): Prim =>
  sub(
    po(
      'accent',
      x - 4 * s,
      y,
      x + 2 * s,
      y - 9 * s,
      x - 3 * s,
      y - 11 * s,
      x + 4 * s,
      y - 22 * s,
      x + 9 * s,
      y - 11 * s,
      x + 5 * s,
      y - 10 * s,
      x + 14 * s,
      y - 18 * s,
      x + 9 * s,
      y - 4 * s,
      x + 4 * s,
      y - 5 * s,
    ),
    0.4,
  );

/** Segment plates over the slate body: the dark tube shows between plates as seam bands. */
function body(pts: P3[], from = 1, node = false): Prim[] {
  const out: Prim[] = [pa('extra', tube(pts))];
  for (let i = from; i < pts.length; i++) {
    const [x, y, r] = pts[i] as P3;
    const a = pts[i - 1] as P3;
    const b = pts[Math.min(pts.length - 1, i + 1)] as P3;
    const rot = r1((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI);
    const step = Math.hypot(b[0] - a[0], b[1] - a[1]) / (i + 1 < pts.length ? 2 : 1);
    out.push(sub(el('base', x, y, r1(step * 0.66), r1(r * 1.02), rot), 0.55));
    if (node) {
      const t = ((rot - 90) * Math.PI) / 180;
      out.push(sub(ci('accent', r1(x + Math.cos(t) * r * 0.55), r1(y + Math.sin(t) * r * 0.55), 7), 0.4));
    }
  }
  return out;
}

/** Near legs: two-joint cream legs from under a plate to the ground. */
const legs = (at: [number, number, number][]): Prim[] =>
  at.flatMap(([x, y, lean]) =>
    jointLeg(
      'second',
      [
        [x, y],
        [x + lean, r1(y / 2 - 4)],
        [x + lean * 0.4, -4],
      ],
      7,
    ),
  );
const farLegs = (at: [number, number, number][]): Prim[] =>
  at.map(([x, y, lean]) => ca('second', x, y, x + lean, -4, 7, 6.5));

/** Head: a round capsule with a cream lip, mandibles and two jointed antennae (the hook). */
const head = (x: number, y: number, r: number): Prim[] => [
  ci('base', x, y, r),
  sub(el('second', r1(x + r * 0.55), r1(y + r * 0.55), r1(r * 0.5), r1(r * 0.32), -20), 0.45),
  ...claws(
    'extra',
    [
      [x + r * 0.7, y + r * 0.7],
      [x + r * 0.4, y + r * 0.85],
    ],
    Math.max(10, r * 0.45),
    60,
    0.5,
  ),
  lw(
    `M${r1(x - r * 0.7)} ${r1(y - r * 0.3)}Q${r1(x - r * 0.2)} ${r1(y + r * 0.1)} ${r1(x - r * 0.4)} ${r1(y + r * 0.7)}`,
    0.7,
  ),
];
const antenna = (pts: XY[]): Prim[] => jointLeg('extra', pts, 6.5);

const thrumbit = form({
  id: 'thrumbit',
  family,
  plan: 'myriapod',
  cls: 'xs',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...farLegs([
        [-80, -40, -6],
        [-46, -46, -6],
        [-12, -48, -4],
        [22, -54, -2],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      {},
      ...body([
        [-80, -112, 14],
        [-104, -90, 19],
        [-108, -60, 23],
        [-86, -44, 27],
        [-54, -50, 30],
        [-20, -54, 32],
        [14, -60, 32],
        [42, -78, 30],
      ]),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...legs([
        [-90, -28, 6],
        [-58, -30, 8],
        [-24, -32, 8],
        [10, -36, 10],
        [38, -56, 12],
      ]),
    ),
    px('head', 'head', 5, {}, ...head(70, -106, 38)),
    px(
      'antennae',
      'crest',
      6,
      { role: 'hook', surface: 'glossy' },
      ...antenna([
        [58, -138],
        [52, -164],
        [62, -188],
      ]),
      ...antenna([
        [84, -136],
        [102, -160],
        [118, -172],
      ]),
      spark(64, -196, 22),
      spark(124, -178, 22, 5, -60),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [74, -114],
      [96, -110],
    ],
    size: 24,
  },
  head: [70, -106],
  mouth: [98, -82],
  center: [-30, -60],
  motion: mo,
  anatomy: ['legs', 'jaws'],
  hook: 'antennae tipped with cyan zigzag sparks',
  k: 0.92,
  dx: 4,
});

/** A coil: an expanding spiral (1.5 turns) ending at the bottom, then the front runs forward. */
function coil(cx: number, cy: number, r0: number, R: number, t0: number, t1: number): P3[] {
  const out: P3[] = [];
  const n = 11;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = ((450 + 450 * (1 - t)) * Math.PI) / 180;
    const rr = r0 + (R - r0) * t;
    out.push([r1(cx + Math.cos(a) * rr), r1(cy + Math.sin(a) * rr), r1(t0 + (t1 - t0) * t)]);
  }
  return out;
}
const coilPts: P3[] = [...coil(-36, -98, 12, 64, 13, 28), [2, -32, 28], [36, -40, 28], [62, -66, 27]];

const thrumcoil = form({
  id: 'thrumcoil',
  family,
  plan: 'myriapod',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...farLegs([
        [-60, -30, -8],
        [-28, -30, -4],
        [10, -36, -2],
        [40, -46, 0],
      ]),
    ),
    px('body', 'body', 3, {}, ...body(coilPts, 2, true)),
    pc(
      'legs',
      'legFN',
      4,
      ...legs([
        [-70, -14, -4],
        [-44, -10, 2],
        [-8, -12, 8],
        [24, -16, 8],
        [50, -44, 12],
      ]),
    ),
    px('head', 'head', 5, {}, ...head(76, -100, 34)),
    px(
      'antennae',
      'crest',
      6,
      { role: 'hook', surface: 'glossy' },
      ...antenna([
        [66, -130],
        [58, -164],
        [68, -198],
      ]),
      ...antenna([
        [88, -128],
        [112, -152],
        [136, -160],
      ]),
      spark(70, -206, 22),
      spark(144, -162, 22, 5, -50),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [80, -106],
      [100, -102],
    ],
    size: 22,
  },
  head: [76, -100],
  mouth: [102, -78],
  center: [-30, -90],
  motion: mo,
  anatomy: ['legs', 'jaws'],
  hook: 'coiled like a wire spring, spark-tipped antennae raised',
  k: 0.92,
});

/** Charged back spines: sharp cyan thorns standing on the plates. */
const spines = (at: [number, number, number, number][]): Prim[] =>
  at.map(([x, y, h, lean]) => sub(po('accent', x - 9, y + 4, x + lean, y - h, x + 9, y + 4), 0.45));

const linePts: P3[] = [
  [-150, -36, 14],
  [-124, -40, 20],
  [-96, -44, 23],
  [-66, -46, 25],
  [-36, -46, 26],
  [-6, -46, 26],
  [24, -50, 26],
  [48, -66, 25],
  [62, -94, 24],
];

const thrumline = form({
  id: 'thrumline',
  family,
  plan: 'myriapod',
  cls: 'l',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...farLegs([
        [-112, -34, -6],
        [-80, -36, -6],
        [-50, -38, -6],
        [-20, -38, -4],
        [10, -40, -4],
        [38, -56, -2],
      ]),
    ),
    px(
      'spines',
      'crest',
      2,
      { surface: 'glossy', role: 'feature' },
      ...spines([
        [-124, -58, 22, -6],
        [-96, -64, 28, -6],
        [-66, -68, 32, -4],
        [-36, -70, 32, -4],
        [-6, -70, 30, -2],
        [24, -74, 28, 0],
        [46, -88, 22, 2],
      ]),
    ),
    px('body', 'body', 3, {}, ...body(linePts)),
    pc(
      'legs',
      'legFN',
      4,
      ...legs([
        [-126, -26, 4],
        [-98, -28, 6],
        [-68, -28, 6],
        [-38, -28, 6],
        [-8, -28, 8],
        [22, -32, 8],
        [44, -52, 12],
      ]),
    ),
    px('head', 'head', 5, {}, ...head(76, -120, 30)),
    px(
      'antennae',
      'crest',
      6,
      { role: 'hook', surface: 'glossy' },
      ...antenna([
        [66, -146],
        [58, -180],
        [70, -206],
      ]),
      ...antenna([
        [86, -144],
        [110, -168],
        [134, -176],
      ]),
      fork(66, -204, 1.3),
      fork(132, -172, 1.3),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [80, -126],
      [98, -122],
    ],
    size: 20,
  },
  head: [76, -120],
  mouth: [100, -98],
  center: [-40, -50],
  motion: motion('slither', 'strike', 0.5, 0.02),
  anatomy: ['legs', 'jaws'],
  hook: 'spark-fork antennae over a long tram-length body with charged spines',
  k: 0.82,
  dx: 12,
});

export default {
  provenance: provenance('content/families/thrumbit/brief.ts', 'P14', 1),
  arts: [thrumbit, thrumcoil, thrumline],
} satisfies FormArtModule;
