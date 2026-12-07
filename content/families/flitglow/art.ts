import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'flitglow';
/** Apricot membranes, plum fur, white-gold ray tips, dawn-pink membrane bands. */
const palette = { base: '#F2A93B', second: '#5A3A66', accent: '#FFF0A8', extra: '#F7A6B4' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;
const lerp = (a: XY, b: XY, t: number): XY => [r1(a[0] + (b[0] - a[0]) * t), r1(a[1] + (b[1] - a[1]) * t)];
const P = (p: XY) => `${p[0]} ${p[1]}`;

/**
 * A membrane wing: shoulder S, wrist W, finger tips T (front to back) and the body attachment B.
 * The trailing edge scallops between the tips; finger bones run from the wrist; the outer part of
 * the membrane is a dawn-pink band; a plum furred forearm runs along the leading edge to a thumb claw.
 */
function wing(S: XY, W: XY, T: XY[], B: XY, band = 0.62): Prim[] {
  const edge = [...T, B];
  let d = `M${P(S)}L${P(W)}L${P(edge[0] as XY)}`;
  for (let i = 1; i < edge.length; i++) {
    const a = edge[i - 1] as XY;
    const b = edge[i] as XY;
    d += `Q${P(lerp(lerp(a, b, 0.5), W, 0.22))} ${P(b)}`;
  }
  const inner = T.map((t) => lerp(W, t, band));
  let m = '';
  for (let i = 1; i < T.length; i++) {
    const a = T[i - 1] as XY;
    const b = T[i] as XY;
    m += `M${P(inner[i - 1] as XY)}L${P(a)}Q${P(lerp(lerp(a, b, 0.5), W, 0.22))} ${P(b)}L${P(inner[i] as XY)}Z`;
  }
  const up = W[0] >= S[0] ? 1 : -1;
  return [
    pa('base', `${d}Z`),
    mk(pa('extra', m)),
    ...T.map((t) => lw(`M${P(W)}L${P(lerp(W, t, 0.94))}`, 0.8)),
    ca('second', S[0], S[1], W[0], W[1], 10, 7),
    ...claws('accent', [W], 13, up === 1 ? -70 : -110, up === 1 ? 0.3 : -0.3),
  ];
}

/** The sun-ray ruff: `n` pointed fur rays round the face, alternating long and short. */
function ruff(c: XY, r: number, len: number, n: number, a0: number, a1: number): Prim[] {
  const out: Prim[] = [];
  const step = (a1 - a0) / (n - 1);
  for (let i = 0; i < n; i++) {
    const deg = a0 + step * i;
    const l = r + len * (i % 2 ? 0.6 : 1);
    const pt = (d: number, rr: number) => {
      const a = (d * Math.PI) / 180;
      return [r1(c[0] + Math.cos(a) * rr), r1(c[1] + Math.sin(a) * rr)];
    };
    const half = step * (i % 2 ? 0.62 : 0.8);
    out.push(
      sub(
        po(
          i % 2 ? 'base' : 'accent',
          ...pt(deg - half, r * 0.8),
          ...pt(deg - half * 0.25, r + (l - r) * 0.55),
          ...pt(deg, l),
          ...pt(deg + half * 0.35, r + (l - r) * 0.5),
          ...pt(deg + half, r * 0.8),
        ),
        0.45,
      ),
    );
  }
  return out;
}

/** A fox-faced bat head: plum skull, small round ears, a pointed muzzle with a pink nose. */
const head = (c: XY, r: number) => [
  ci('second', c[0], c[1], r),
  sub(
    lf(
      'second',
      r1(c[0] + r * 0.45),
      r1(c[1] + r * 0.14),
      r1(c[0] + r * 1.66),
      r1(c[1] + r * 0.2),
      r1(r * 0.6),
      -2,
    ),
    0.5,
  ),
  sub(
    el(
      'extra',
      r1(c[0] + r * 1.58),
      r1(c[1] + r * 0.12),
      r1(Math.max(8, r * 0.17)),
      r1(Math.max(7, r * 0.14)),
      10,
    ),
    0.4,
  ),
  lw(
    `M${r1(c[0] + r * 1.46)} ${r1(c[1] + r * 0.3)}Q${r1(c[0] + r * 1.1)} ${r1(c[1] + r * 0.42)} ${r1(c[0] + r * 0.7)} ${r1(c[1] + r * 0.34)}`,
    0.8,
  ),
];
const ears = (c: XY, r: number) => [
  el('second', r1(c[0] - r * 0.28), r1(c[1] - r * 0.92), r1(r * 0.26), r1(r * 0.34), -12),
  mk(
    el(
      'extra',
      r1(c[0] - r * 0.25),
      r1(c[1] - r * 0.9),
      r1(Math.max(7, r * 0.14)),
      r1(Math.max(8, r * 0.2)),
      -12,
    ),
  ),
];

/** Small hind feet trailing under the body, with hooked toe claws. */
const feet = (x: number, y: number, s: number) => [
  ca('second', x, y, x - s * 0.3, y + s * 1.1, 8, 7),
  ca('second', x + s * 0.8, y, x + s * 0.6, y + s * 1.15, 8, 7),
  ...claws(
    'accent',
    [
      [x - s * 0.3, y + s * 1.1],
      [x + s * 0.6, y + s * 1.15],
    ],
    11,
    100,
    0.4,
  ),
];

interface Pose {
  id: string;
  cls: 's' | 'm' | 'xs';
  head: XY;
  hr: number;
  body: [number, number, number, number];
  near: [XY, XY, XY[], XY];
  far: [XY, XY, XY[], XY];
  ruff: [number, number, number, number];
  feet: XY;
  k: number;
  dx: number;
  hook: string;
}

const bat = (o: Pose) =>
  form({
    id: o.id,
    family,
    plan: 'chiropter',
    cls: o.cls,
    palette,
    surface: 'fur',
    pieces: [
      px('wingF', 'wingF', 1, { surface: 'matte' }, ...wing(...o.far)),
      pc('feet', 'legBN', 2, ...feet(...o.feet, 22)),
      px(
        'body',
        'body',
        3,
        fur,
        el('second', o.body[0], o.body[1], o.body[2], o.body[3], 8),
        sub(
          tuft(
            'second',
            [o.body[0] - 4, o.body[1] + o.body[3] * 0.7],
            [o.body[0] - 8, o.body[1] + o.body[3] * 1.2],
            3,
            o.body[2],
          ),
          0.45,
        ),
      ),
      px('wing', 'wingN', 4, { surface: 'matte', role: 'feature' }, ...wing(...o.near)),
      px('ruff', 'crest', 5, { ...fur, role: 'hook' }, ...ruff(o.head, o.hr, ...o.ruff)),
      pc('ear', 'earN', 6, ...ears(o.head, o.hr)),
      px('head', 'head', 7, fur, ...head(o.head, o.hr)),
    ],
    eyes: {
      style: 'wide',
      at: [
        [o.head[0] + o.hr * 0.08, o.head[1] - o.hr * 0.2],
        [o.head[0] + o.hr * 0.58, o.head[1] - o.hr * 0.22],
      ],
      size: Math.max(o.hr * 0.7, 24.5 / o.k),
      iris: 'base',
    },
    head: o.head,
    mouth: [o.head[0] + o.hr * 1.4, o.head[1] + o.hr * 0.35],
    center: [o.body[0], o.body[1]],
    motion: motion('hover', 'swoop', 0.6, 0.04),
    anatomy: ['wings', 'jaws', 'floating'],
    hook: o.hook,
    batch: 'p04',
    k: o.k,
    dx: o.dx,
  });

const flitglow = bat({
  id: 'flitglow',
  cls: 'xs',
  head: [26, -148],
  hr: 38,
  body: [2, -94, 32, 40],
  near: [
    [22, -112],
    [84, -178],
    [
      [124, -212],
      [134, -142],
      [98, -100],
    ],
    [26, -76],
  ],
  far: [
    [-16, -112],
    [-74, -180],
    [
      [-112, -214],
      [-126, -148],
      [-92, -102],
    ],
    [-20, -78],
  ],
  ruff: [30, 11, 40, 320],
  feet: [-10, -62],
  k: 0.88,
  dx: 0,
  hook: 'a ruff of sun-ray fur tufts round a fox-faced head',
});

const flitbeam = bat({
  id: 'flitbeam',
  cls: 's',
  head: [30, -150],
  hr: 35,
  body: [4, -100, 30, 46],
  near: [
    [20, -120],
    [92, -184],
    [
      [140, -216],
      [148, -140],
      [104, -88],
    ],
    [24, -72],
  ],
  far: [
    [-14, -122],
    [-80, -186],
    [
      [-124, -220],
      [-140, -146],
      [-100, -92],
    ],
    [-18, -74],
  ],
  ruff: [38, 13, 30, 330],
  feet: [-8, -58],
  k: 0.82,
  dx: 0,
  hook: 'a ruff of long sun-ray beams round a fox-faced head, on wide gliding wings',
});

const flitcorona = bat({
  id: 'flitcorona',
  cls: 'm',
  head: [28, -158],
  hr: 34,
  body: [4, -106, 32, 52],
  near: [
    [20, -126],
    [96, -212],
    [
      [132, -262],
      [160, -176],
      [124, -104],
    ],
    [24, -70],
  ],
  far: [
    [-14, -128],
    [-86, -214],
    [
      [-118, -264],
      [-156, -180],
      [-114, -104],
    ],
    [-18, -72],
  ],
  ruff: [46, 17, 25, 335],
  feet: [-8, -58],
  k: 0.75,
  dx: 0,
  hook: 'a full corona of sun-ray fur round the face, between very wide raised wings',
});

export default {
  provenance: provenance('content/families/flitglow/brief.ts', 'p04', 1),
  arts: [flitglow, flitbeam, flitcorona],
} satisfies FormArtModule;
