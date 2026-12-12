import type { ArtPiece, FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  claws,
  form,
  lf,
  ln,
  lw,
  mk,
  motion,
  pa,
  provenance,
  px,
  sub,
  tube,
  tubeBelly,
} from '../../art/plans/kit';

const family = 'prowlasp';
/** Violet scales, a pale lilac belly and frill, acid-green warning bands and venom, a plum crest. */
const palette = { base: '#9A5FC0', second: '#EDE1F2', accent: '#A8D43A', extra: '#4A2A63' };
const scales = { surface: 'glossy' } as const;
const r1 = (v: number) => Math.round(v * 10) / 10;

type P = [number, number, number];
/** Unit normal at point i of a centre line (towards the belly for a body running right). */
function normal(pts: P[], i: number): [number, number] {
  const a = pts[Math.max(0, i - 1)] as P;
  const b = pts[Math.min(pts.length - 1, i + 1)] as P;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
}

/** Warning bands: short marks across the tube at the given points (clipped to the body). */
const bands = (pts: P[], at: number[]): Prim[] =>
  at.map((i) => {
    const [x, y, r] = pts[i] as P;
    const [nx, ny] = normal(pts, i);
    return mk(
      ca('accent', r1(x - nx * (r + 4)), r1(y - ny * (r + 4)), r1(x + nx * (r + 4)), r1(y + ny * (r + 4)), 6),
    );
  });

/** Scale-row seams: short chevrons along the back. */
const rows = (pts: P[], at: number[]): Prim[] =>
  at.map((i) => {
    const [x, y, r] = pts[i] as P;
    const [nx, ny] = normal(pts, i);
    const tx = ny;
    const ty = -nx;
    const cx = x - nx * r * 0.45;
    const cy = y - ny * r * 0.45;
    return lw(
      `M${r1(cx - tx * 6 - nx * 5)} ${r1(cy - ty * 6 - ny * 5)}L${r1(cx)} ${r1(cy)}L${r1(cx - tx * 6 + nx * 5)} ${r1(cy - ty * 6 + ny * 5)}`,
      0.6,
    );
  });

/**
 * A rib-flap frill along points i0..i1 on one side (-1 back, 1 belly): a scalloped membrane whose
 * ribs end in points `ext` units past the body, with a rib line to each point.
 */
function frill(
  pts: P[],
  i0: number,
  i1: number,
  ext: number[],
  side: 1 | -1,
  o: { ribs?: boolean; fill?: 'base' | 'second'; depth?: number; drops?: number[] } = {},
) {
  const ribs = o.ribs ?? true;
  const depth = o.depth ?? 0.62;
  const O: [number, number][] = [];
  const I: [number, number][] = [];
  for (let i = i0; i <= i1; i++) {
    const [x, y, r] = pts[i] as P;
    const [nx, ny] = normal(pts, i);
    const e = ext[i - i0] ?? 0;
    O.push([x + side * nx * (r + e), y + side * ny * (r + e)]);
    I.push([x + side * nx * r * 0.3, y + side * ny * r * 0.3]);
  }
  const f = (p: [number, number]) => `${r1(p[0])} ${r1(p[1])}`;
  let d = `M${f(I[0] as [number, number])}L${f(O[0] as [number, number])}`;
  for (let j = 1; j < O.length; j++) {
    const a = O[j - 1] as [number, number];
    const b = O[j] as [number, number];
    const ia = I[j - 1] as [number, number];
    const ib = I[j] as [number, number];
    const m: [number, number] = [
      ((a[0] + b[0]) / 2) * depth + ((ia[0] + ib[0]) / 2) * (1 - depth),
      ((a[1] + b[1]) / 2) * depth + ((ia[1] + ib[1]) / 2) * (1 - depth),
    ];
    d += `Q${f(m)} ${f(b)}`;
  }
  for (let j = I.length - 1; j >= 0; j--) d += `L${f(I[j] as [number, number])}`;
  const out: Prim[] = [pa(o.fill ?? 'second', `${d}Z`)];
  const dropAt = o.drops ?? [];
  if (ribs)
    for (let j = 0; j < O.length; j++) {
      if (dropAt.includes(j)) continue;
      const [x, y, r] = pts[i0 + j] as P;
      const [nx, ny] = normal(pts, i0 + j);
      const o = O[j] as [number, number];
      const sx = x + side * nx * r;
      const sy = y + side * ny * r;
      out.push(lw(`M${r1(sx)} ${r1(sy)}L${r1(sx + (o[0] - sx) * 0.82)} ${r1(sy + (o[1] - sy) * 0.82)}`, 0.6));
    }
  for (const j of o.drops ?? []) {
    // A venom drip hanging straight down from the rib tip: a point at the tip, a round bulb below.
    const [x, y] = O[j] as [number, number];
    const q = (dx: number, dy: number) => `${r1(x + dx)} ${r1(y + dy)}`;
    out.push(
      sub(
        pa(
          'accent',
          `M${q(0, 0)}C${q(4, 8)} ${q(9, 13)} ${q(8, 19)}C${q(7, 25)} ${q(-7, 25)} ${q(-8, 19)}C${q(-9, 13)} ${q(-4, 8)} ${q(0, 0)}Z`,
        ),
        0.45,
      ),
    );
  }
  return out;
}

/** The pale belly band with scute seams, drawn over the body tube. */
function belly(pts: P[], from: number, z: number): ArtPiece {
  const b = tubeBelly(pts.slice(from), 0.32, 1);
  const band: P[] = b.band.map(([x, y, r]) => [x, y, Math.max(6.5, r)]);
  const prim = { ...pa('second', tube(band)), noOutline: true };
  return px('belly', 'body', z, scales, prim, ...b.scutes.map((d) => lw(d, 0.55)));
}

/** A viper head facing right: skull, plum crest spikes, an open jaw, two fangs and a venom drip. */
function head(x: number, y: number, s: number, tilt: number): Prim[] {
  const R = (dx: number, dy: number): [number, number] => {
    const a = (tilt * Math.PI) / 180;
    return [
      r1(x + (dx * Math.cos(a) - dy * Math.sin(a)) * s),
      r1(y + (dx * Math.sin(a) + dy * Math.cos(a)) * s),
    ];
  };
  const P2 = (dx: number, dy: number) => R(dx, dy).join(' ');
  return [
    sub(lf('extra', ...R(-2, -16), ...R(-16, -40), 13, -2), 0.5),
    sub(lf('extra', ...R(-12, -14), ...R(-34, -32), 13, -2), 0.5),
    sub(lf('extra', ...R(-20, -8), ...R(-46, -18), 13, -2), 0.5),
    pa(
      'base',
      `M${P2(-30, 6)}Q${P2(-32, -20)} ${P2(-6, -20)}Q${P2(24, -20)} ${P2(40, -8)}Q${P2(42, 0)} ${P2(34, 4)}L${P2(-20, 14)}Z`,
    ),
    sub(lf('second', ...R(-22, 12), ...R(34, 18), 14, 2), 0.5),
    ...claws('second', [R(28, 2), R(16, 3)], 13 * s, tilt + 96, 0.12),
    sub(pa('accent', `M${P2(29, 15)}Q${P2(37, 26)} ${P2(31, 31)}Q${P2(24, 26)} ${P2(29, 15)}Z`), 0.45),
    lw(`M${P2(-8, -14)}Q${P2(6, -18)} ${P2(18, -12)}`, 0.7),
    ln(`M${P2(-24, 8)}Q${P2(0, 6)} ${P2(14, 4)}`),
  ];
}

// Prowlasp: coiled low, neck raised, a short ribbed sail along the back.
const COIL: P[] = [
  [-104, -52, 7],
  [-118, -32, 10],
  [-100, -15, 13],
  [-70, -16, 16],
  [-38, -21, 19],
  [-4, -24, 21],
  [30, -23, 21],
  [60, -33, 20],
  [76, -64, 18],
  [64, -96, 17],
  [66, -118, 16],
];
const prowlasp = form({
  id: 'prowlasp',
  family,
  plan: 'serpent',
  cls: 's',
  palette,
  pieces: [
    px(
      'frill',
      'body',
      0,
      { ...scales, role: 'hook' },
      ...frill(COIL, 3, 7, [10, 24, 28, 26, 12], -1, { fill: 'base', depth: 0.55, drops: [2] }),
    ),
    px(
      'body',
      'body',
      1,
      scales,
      pa('base', tube(COIL)),
      ...bands(COIL, [1, 3, 5, 7, 9]),
      ...rows(COIL, [2, 4, 6, 8]),
    ),
    belly(COIL, 2, 2),
    px('head', 'head', 3, scales, ...head(88, -128, 1, -6)),
  ],
  eyes: {
    style: 'slit',
    at: [
      [80, -136],
      [96, -138],
    ],
    size: 21,
    iris: 'accent',
    lid: 0.2,
    tilt: 0.4,
  },
  head: [86, -128],
  mouth: [124, -122],
  center: [-4, -30],
  motion: motion('slither', 'strike', 0.5, 0.04),
  anatomy: ['noLegs', 'jaws', 'tail'],
  hook: 'a short ribbed sail of rib flaps along the back',
  batch: 'P11',
  k: 0.92,
  dx: -2,
  dy: -2,
});

// Prowlglider: airborne, the rib flaps spread into a broad scalloped frill above and below.
const GLIDE: P[] = [
  [-118, -214, 6],
  [-122, -180, 9],
  [-110, -150, 11],
  [-94, -132, 12],
  [-62, -126, 15],
  [-30, -138, 17],
  [2, -142, 18],
  [32, -126, 18],
  [58, -108, 17],
  [84, -118, 15],
  [94, -150, 14],
];
const prowlglider = form({
  id: 'prowlglider',
  family,
  plan: 'serpent',
  cls: 'm',
  palette,
  pieces: [
    px(
      'frill',
      'body',
      0,
      { ...scales, role: 'hook' },
      ...frill(GLIDE, 3, 9, [10, 32, 42, 44, 40, 30, 10], -1, { fill: 'base', depth: 0.5, drops: [1, 3, 5] }),
      ...frill(GLIDE, 3, 8, [8, 24, 30, 30, 24, 8], 1, { ribs: false, fill: 'base', depth: 0.5 }),
    ),
    px(
      'body',
      'body',
      1,
      scales,
      pa('base', tube(GLIDE)),
      ...bands(GLIDE, [2, 4, 6, 8]),
      ...rows(GLIDE, [3, 5, 7]),
    ),
    belly(GLIDE, 1, 2),
    px('head', 'head', 3, scales, ...head(108, -172, 1.06, -18)),
  ],
  eyes: {
    style: 'slit',
    at: [
      [98, -184],
      [115, -190],
    ],
    size: 22,
    iris: 'accent',
    lid: 0.25,
    tilt: 0.4,
  },
  head: [104, -172],
  mouth: [142, -176],
  center: [-10, -128],
  motion: motion('hover', 'strike', 0.45, 0.035),
  anatomy: ['noLegs', 'jaws', 'tail'],
  hook: 'a broad scalloped glide frill of ribs above and below the body',
  batch: 'P11',
  k: 0.84,
  dx: -6,
  dy: -4,
});

export default {
  provenance: provenance('content/families/prowlasp/brief.ts', 'P11', 1),
  arts: growingStages([prowlasp, prowlglider], ['prowlsting', 0, 1, 2, 1, 'm']),
} satisfies FormArtModule;
