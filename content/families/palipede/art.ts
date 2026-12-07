import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, claws, el, form, lw, motion, pc, provenance, px, sub, tuft } from '../../art/plans/kit';

type S3 = [number, number, number];
const family = 'palipede';
const palette = { base: '#CFCBE0', second: '#7E7598', accent: '#4FE0C8', extra: '#4A4262' };
const rd = (v: number) => Math.round(v * 10) / 10;
const trip = (d: number[]): S3[] => d.flatMap((v, i) => (i % 3 ? [] : [[v, d[i + 1], d[i + 2]] as S3]));

/** Direction and downward normal of the spine at segment i. */
const frame = (sp: S3[], i: number) => {
  const a = sp[Math.max(0, i - 1)] as S3;
  const b = sp[Math.min(sp.length - 1, i + 1)] as S3;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const [ux, uy] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return { ux, uy, nx: -uy, ny: ux, deg: (Math.atan2(uy, ux) * 180) / Math.PI };
};

/** Jointed legs: one per ring on the near side (every other ring on the far side). */
const legs = (sp: S3[], far: boolean): Prim[] =>
  sp.flatMap(([x, y, r], i) => {
    const f = frame(sp, i);
    if (far ? i % 3 || f.uy < -0.4 : y + r < -60 && i % 2) return [];
    const [bx, by] = [x + f.nx * r * 0.62 + (far ? 8 : 0), y + f.ny * r * 0.62 - (far ? 3 : 0)];
    const low = by > -60;
    const [kx, ky] = low ? [bx - 9, by + (-6 - by) * 0.45] : [bx + f.nx * 14 - 6, by + f.ny * 14 + 4];
    const [ex, ey] = low ? [kx + 3, -5] : [kx + f.nx * 12 + 4, ky + f.ny * 12 + 10];
    const fill = far ? 'second' : 'base';
    if (far) return [ca(fill, rd(bx), rd(by), rd(ex), rd(ey), 5.8, 5.6)];
    return [
      ca(fill, rd(bx), rd(by), rd(kx), rd(ky), 5.8, 5.6),
      sub(ca(fill, rd(kx), rd(ky), rd(ex), rd(ey), 5.6, 5.6), 0.4),
    ];
  });

/** Overlapping ring segments along the spine, tail first, each with a glowing side pore. */
const body = (sp: S3[]): Prim[] => {
  const out: Prim[] = [];
  sp.forEach(([x, y, r], i) => {
    const f = frame(sp, i);
    const seg = el('base', x, y, rd(Math.max(11, r * 0.62)), r, rd(f.deg));
    out.push(i ? sub(seg, 0.5) : seg);
    if (i % 2 === 0) out.push(sub(ci('accent', rd(x + f.nx * r * 0.3), rd(y + f.ny * r * 0.3), 6.5), 0.4));
  });
  return out;
};

/** Head: elbowed antennae with glowing last segments, small forward mandibles and a cheek seam. */
const head = (x: number, y: number, r: number, ant: number[]): Prim[] => [
  ...[0, 1].flatMap((j) => {
    const [kx, ky, tx, ty] = ant.slice(j * 4, j * 4 + 4) as [number, number, number, number];
    const f = j ? 'second' : 'extra';
    return [
      ca(f, x + r * 0.2, y - r * 0.6, kx, ky, 5.8, 5.6),
      sub(ca(f, kx, ky, tx, ty, 5.6, 5.6), 0.45),
      sub(ci('accent', tx, ty, 7.5), 0.45),
    ];
  }),
  el('base', x, y, r, r * 0.88, -10),
  ...claws('extra', [[x + r * 0.72, y + r * 0.56]], 10, 70, 0.5),
  lw(
    `M${rd(x - r * 0.7)} ${rd(y - r * 0.45)}Q${rd(x - r * 0.35)} ${rd(y + r * 0.15)} ${rd(x - r * 0.5)} ${rd(y + r * 0.75)}`,
    0.7,
  ),
  lw(
    `M${rd(x + r * 0.35)} ${rd(y + r * 0.55)}Q${rd(x + r * 0.7)} ${rd(y + r * 0.62)} ${rd(x + r * 0.92)} ${rd(y + r * 0.3)}`,
    0.7,
  ),
];

/** Ghost wisps: the last ring frays into curling, tapering tongues (one tuft per entry). */
const wisps = (ws: number[][]): Prim[] =>
  ws.map(([bx, by, tx, ty, n, w], i) => {
    const t = tuft(
      'base',
      [bx as number, by as number],
      [tx as number, ty as number],
      n as number,
      w as number,
    );
    return i ? sub(t, 0.5) : t;
  });

interface Spec {
  id: string;
  cls: 'xs' | 's' | 'm';
  spine: number[];
  head: [number, number, number];
  ant: number[];
  tail: number[][];
  eyes: [number, number][];
  eye: number;
  k?: number;
  dx?: number;
  dy?: number;
  hook: string;
}

const make = (s: Spec) => {
  const sp = trip(s.spine);
  const [hx, hy, hr] = s.head;
  return form({
    id: s.id,
    family,
    plan: 'myriapod',
    cls: s.cls,
    surface: 'chitin',
    palette,
    pieces: [
      pc('legsF', 'legBF', 1, ...legs(sp, true)),
      px('tail', 'tail1', 2, { role: 'hook', surface: 'gel' }, ...wisps(s.tail)),
      px('body', 'body', 3, { belly: { fill: 'second', depth: 0.22 } }, ...body(sp)),
      pc('legsN', 'legFN', 4, ...legs(sp, false)),
      pc('head', 'head', 5, ...head(hx, hy, hr, s.ant)),
    ],
    eyes: { style: 'glow', at: s.eyes, size: s.eye, iris: 'accent' },
    head: [hx, hy],
    mouth: [hx + hr * 0.8, hy + hr * 0.6],
    center: [0, -40],
    k: s.k,
    dx: s.dx,
    dy: s.dy,
    motion: motion('slither', 'strike', 0.6, 0.025),
    anatomy: ['legs', 'jaws', 'tail'],
    hook: s.hook,
    batch: 'pilot-b',
  });
};

const palipede = make({
  id: 'palipede',
  cls: 'xs',
  spine: [-64, -40, 20, -46, -40, 24, -26, -42, 27, -4, -46, 29, 18, -54, 30, 38, -66, 30],
  head: [62, -92, 34],
  ant: [86, -134, 104, -124, 76, -140, 94, -150],
  tail: [[-56, -44, -120, -96, 2, 40]],
  eyes: [
    [70, -98],
    [88, -96],
  ],
  eye: 22,
  hook: 'a pale ringed grub whose tail tapers into a ghostly wisp, teal pores along its side',
});

const shroudipede = make({
  id: 'shroudipede',
  cls: 's',
  spine: [
    -72, -36, 15, -56, -34, 18, -40, -34, 20, -24, -35, 22, -8, -36, 23, 8, -38, 23, 24, -42, 23, 40, -50, 23,
    54, -62, 22,
  ],
  head: [76, -84, 27],
  ant: [96, -116, 114, -104, 86, -122, 104, -134],
  tail: [[-64, -40, -128, -86, 3, 40]],
  eyes: [
    [82, -90],
    [96, -88],
  ],
  k: 0.95,
  eye: 19,
  hook: 'a longer, lower pale millipede of nine rings whose tail rises into a ghostly wisp',
});

const phantipede = make({
  id: 'phantipede',
  cls: 'm',
  spine: [
    -80, -34, 15, -66, -32, 18, -50, -32, 20, -32, -33, 22, -14, -36, 23, 2, -46, 24, 14, -64, 24, 20, -88,
    24, 28, -110, 23, 42, -128, 23, 60, -138, 22,
  ],
  head: [84, -132, 29],
  ant: [102, -162, 116, -148, 92, -168, 110, -176],
  tail: [
    [-72, -40, -128, -118, 3, 44],
    [-74, -30, -136, -48, 2, 26],
  ],
  eyes: [
    [90, -138],
    [104, -134],
  ],
  k: 0.9,
  eye: 21,
  hook: 'the front third reared into a looming arch, two wisp tails and a row of teal pores',
});

export default {
  provenance: provenance('content/families/palipede/brief.ts', 'pilot-b', 1),
  arts: [palipede, shroudipede, phantipede],
} satisfies FormArtModule;
