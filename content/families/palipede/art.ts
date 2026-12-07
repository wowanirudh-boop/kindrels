import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, claws, el, form, lw, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'palipede';
/** Pale lilac rings, dusky underside, legs and antennae, glowing teal pores, deep dusk seams. */
const palette = { base: '#CFCBE0', second: '#7E7598', accent: '#4FE0C8', extra: '#4A4262' };

type XY = [number, number];
/** Spine point x, y, ring radius; spines run tail first. */
type S3 = [number, number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;
const trip = (...d: number[]): S3[] => d.flatMap((v, i) => (i % 3 ? [] : [[v, d[i + 1], d[i + 2]] as S3]));

/** Local frame at ring i: u along the spine towards the head, v towards the underside (`side` flips it). */
function frame(sp: S3[], i: number, side: number) {
  const a = sp[Math.max(0, i - 1)] as S3;
  const b = sp[Math.min(sp.length - 1, i + 1)] as S3;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const ux = (b[0] - a[0]) / l;
  const uy = (b[1] - a[1]) / l;
  const [x, y] = sp[i] as S3;
  const L = (u: number, v: number): XY => [r1(x + ux * u - uy * v * side), r1(y + uy * u + ux * v * side)];
  return { deg: (Math.atan2(uy, ux) * 180) / Math.PI, down: ux * side, L };
}

interface Spec {
  id: string;
  cls: 'xs' | 's' | 'm';
  sp: S3[];
  /** -1 when the body curls with its underside inwards (the coiled juvenile). */
  side?: number;
  /** Rings from this index on carry no legs (the thinning ghost tail). */
  legFrom: number;
  head: [number, number, number, number];
  /** Two antennae, each base, elbow, tip. */
  ant: XY[][];
  /** Ghost wisps: centre lines of tapering streamers ([x, y, radius] points). */
  wisps: number[][];
  eyes: XY[];
  eye: number;
  k?: number;
  dx?: number;
  dy?: number;
  /** Ring length as a share of the radius. */
  len?: number;
  hook: string;
  center: XY;
}

/**
 * The millipede: overlapping ring plates (a teal glow pore on every other ring), two short legs per
 * ring (the far one dusky) that stand on the ground where the ring is low and hang free where it is
 * raised, the last rings thinning into ghost wisps instead of ending.
 */
function make(s: Spec) {
  const side = s.side ?? 1;
  const rings: Prim[] = [];
  const near: Prim[] = [];
  const far: Prim[] = [];
  s.sp.forEach(([, , r], i) => {
    const f = frame(s.sp, i, side);
    const [cx, cy] = f.L(0, 0);
    const ring = el('base', cx, cy, r1(Math.max(7, r * (s.len ?? 0.7))), r, r1(f.deg));
    rings.push(i ? sub(ring, 0.5) : ring);
    if (i % 2 === 1 && r > 12) rings.push(sub(ci('accent', ...f.L(-r * 0.05, r * 0.25), 6.2), 0.4));
    if (i < s.legFrom) return;
    const hip = f.L(0, r * 0.72);
    const stands = f.down > 0.7 && hip[1] > -60;
    const foot: XY = stands ? [r1(hip[0] - 9), -7] : f.L(-6, r + 18);
    near.push(ca('second', hip[0], hip[1], foot[0], foot[1], 6.2, 6.2));
    if (i % 2 === 0 && side > 0)
      far.push(ca('extra', hip[0] + 6, hip[1] - 4, foot[0] + 8, foot[1] - 2, 6.2, 6.2));
  });
  const [hx, hy, hr, tilt] = s.head;
  const head: Prim[] = [
    ...s.ant.flatMap(([b, k, t]) => [
      ca('base', ...(b as XY), ...(k as XY), 6.2, 6.2),
      sub(ca('second', ...(k as XY), ...(t as XY), 6.2, 7.2), 0.45),
    ]),
    el('base', hx, hy, hr, r1(hr * 0.85), tilt),
    sub(el('second', r1(hx + hr * 0.2), r1(hy + hr * 0.55), r1(hr * 0.55), r1(hr * 0.3), tilt), 0.45),
    ...claws('extra', [[r1(hx + hr * 0.6), r1(hy + hr * 0.6)]], 11, tilt + 80, 0.4),
    lw(
      `M${r1(hx - hr * 0.55)} ${r1(hy - hr * 0.6)}Q${r1(hx - hr * 0.2)} ${r1(hy)} ${r1(hx - hr * 0.5)} ${r1(hy + hr * 0.7)}`,
      0.7,
    ),
  ];
  const wisps = s.wisps.map((w, i) => {
    const p = pa('base', tube(trip(...w)));
    return i ? sub(p, 0.5) : p;
  });
  return form({
    id: s.id,
    family,
    plan: 'myriapod',
    cls: s.cls,
    surface: 'chitin',
    palette,
    pieces: [
      px('tail', 'tail1', 0, { role: 'hook', surface: 'gel' }, ...wisps),
      ...(far.length ? [pc('legsF', 'legBF', 1, ...far)] : []),
      px('body', 'body', 3, { belly: { fill: 'second', depth: 0.2 } }, ...rings),
      pc('legsN', 'legFN', 4, ...near),
      pc('head', 'head', 5, ...head),
    ],
    eyes: { style: 'sleepy', at: s.eyes, size: s.eye, iris: 'accent', lid: 0.35 },
    head: [hx, hy],
    mouth: [r1(hx + hr * 0.7), r1(hy + hr * 0.6)],
    center: s.center,
    k: s.k,
    dx: s.dx,
    dy: s.dy,
    motion: motion('slither', 'strike', 0.6, 0.025),
    anatomy: ['legs', 'jaws', 'tail'],
    hook: s.hook,
  });
}

/* Stage 1: a short juvenile curled into a C on its side, legs inward, the tail wisp drifting up. */
const palipede = make({
  id: 'palipede',
  cls: 'xs',
  side: -1,
  sp: trip(
    ...[30, -132, 12, 8, -138, 16, -16, -130, 20, -38, -112, 23, -50, -86, 25, -50, -58, 25],
    ...[-38, -34, 24, -16, -20, 23, 10, -18, 22],
  ),
  legFrom: 4,
  head: [36, -30, 26, -20],
  ant: [
    [
      [44, -50],
      [64, -66],
      [82, -60],
    ],
    [
      [36, -52],
      [46, -76],
      [64, -84],
    ],
  ],
  wisps: [
    [30, -132, 11, 50, -144, 12, 60, -162, 10, 54, -180, 8, 62, -196, 6.5, 76, -202, 5.5],
    [32, -126, 9, 54, -122, 8, 72, -128, 6.5, 86, -122, 5.5],
  ],
  len: 0.85,
  k: 1.1,
  dy: -4,
  eyes: [
    [42, -34],
    [56, -30],
  ],
  eye: 20,
  center: [-10, -78],
  hook: 'a pale juvenile millipede curled in a C on its side, glowing teal pores along it and its tail thinning into ghost wisps',
});

/* Stage 2: long and low, crawling on a fringe of short legs, the tail rings thinning into a raised drift. */
const shroudipede = make({
  id: 'shroudipede',
  cls: 's',
  sp: trip(
    ...[-96, -62, 9, -84, -54, 13, -70, -48, 17, -54, -44, 20, -36, -42, 22, -18, -42, 23],
    ...[0, -42, 23, 18, -42, 23, 36, -43, 23, 54, -45, 22, 70, -50, 21],
  ),
  legFrom: 2,
  head: [92, -48, 23, 10],
  ant: [
    [
      [96, -66],
      [114, -84],
      [134, -80],
    ],
    [
      [90, -68],
      [100, -92],
      [118, -104],
    ],
  ],
  wisps: [
    [-94, -60, 10, -108, -74, 13, -112, -96, 10, -104, -114, 8, -108, -132, 6.5, -122, -142, 5.5],
    [-96, -58, 8, -112, -62, 8, -124, -74, 6.5, -138, -80, 5.5],
  ],
  k: 0.84,
  dx: -2,
  eyes: [
    [96, -54],
    [108, -50],
  ],
  eye: 22,
  center: [-10, -40],
  hook: 'a long, low pale millipede whose tail rings thin into a drifting ghost wisp, teal pores glowing along the side',
});

/* Stage 3: the front half reared and arched over, legs hanging, a long double wisp streaming back. */
const phantipede = make({
  id: 'phantipede',
  cls: 'm',
  sp: trip(
    ...[-80, -46, 10, -66, -41, 15, -50, -38, 19, -33, -38, 22, -16, -42, 24],
    ...[0, -54, 28, 12, -74, 29, 18, -98, 29, 24, -122, 29, 36, -144, 28, 54, -158, 27, 72, -162, 25],
  ),
  legFrom: 2,
  head: [94, -150, 30, 40],
  ant: [
    [
      [98, -172],
      [118, -184],
      [134, -172],
    ],
    [
      [90, -174],
      [98, -196],
      [116, -206],
    ],
  ],
  wisps: [
    [-78, -46, 10, -96, -62, 14, -102, -88, 13, -94, -112, 9, -98, -136, 7, -112, -150, 6],
    [-80, -44, 8, -98, -48, 8, -110, -60, 6.5, -124, -64, 5.5],
  ],
  k: 0.86,
  dx: -4,
  eyes: [
    [94, -154],
    [106, -144],
  ],
  eye: 22,
  center: [-10, -60],
  hook: 'the front half reared into a looming arch with its legs hanging free, the tail streaming back in ghost wisps, teal pores glowing',
});

export default {
  provenance: provenance('content/families/palipede/brief.ts', 'T23d', 2),
  arts: [palipede, shroudipede, phantipede],
} satisfies FormArtModule;
