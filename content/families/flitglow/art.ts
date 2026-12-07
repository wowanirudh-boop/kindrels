import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  glowRim,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  rayFrill,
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
  // Light: a solid white-gold ray frill of skin under the fur tufts, so the corona reads as sunlight.
  const out: Prim[] = [
    rayFrill('accent', c, r * 0.95, r + len * 0.8, a0 - 4, a1 + 4, Math.max(5, Math.round(n * 0.6))),
  ];
  const vary = [1, 0.6, 0.82, 0.68];
  for (let i = 0; i < n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI) / 180;
    const l = r + len * (vary[i % 4] as number);
    const base: XY = [r1(c[0] + Math.cos(a) * r * 0.72), r1(c[1] + Math.sin(a) * r * 0.72)];
    const tip: XY = [r1(c[0] + Math.cos(a + 0.12) * l), r1(c[1] + Math.sin(a + 0.12) * l)];
    out.push(sub(tuft(i % 2 ? 'base' : 'accent', base, tip, 3, r1(Math.max(24, r * 0.7))), 0.45));
  }
  return out;
}

/** A fox-faced bat head: plum skull, small round ears, a pointed muzzle with a pink nose. */
const head = (c: XY, r: number) => [
  ci('second', c[0], c[1], r),
  // Light: the plum skull's crown catches the light.
  glowRim('accent', c[0], c[1], r, r, Math.max(8, r * 0.2), 205, 325),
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
  lf(
    'second',
    r1(c[0] - r * 0.1),
    r1(c[1] - r * 0.6),
    r1(c[0] - r * 0.55),
    r1(c[1] - r * 1.75),
    r1(r * 0.6),
    -3,
  ),
  mk(
    lf(
      'extra',
      r1(c[0] - r * 0.18),
      r1(c[1] - r * 0.72),
      r1(c[0] - r * 0.46),
      r1(c[1] - r * 1.55),
      r1(Math.max(14, r * 0.36)),
      -2,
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

/** The juvenile hangs from its feet, wings wrapped round its body, its face and ruff peeking out below. */
const hc: XY = [14, -64];
const flitglow = form({
  id: 'flitglow',
  family,
  plan: 'chiropter',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      { surface: 'matte' },
      lf('base', -4, -226, -20, -84, 92, 10),
      lw('M-6 -214Q-34 -160 -26 -100', 0.8),
    ),
    pc(
      'feet',
      'legBN',
      2,
      ca('second', -10, -200, -16, -234, 9, 7.5),
      ca('second', 12, -200, 16, -234, 9, 7.5),
      ...claws(
        'accent',
        [
          [-14, -234],
          [18, -234],
        ],
        16,
        -30,
        -0.6,
      ),
    ),
    px('body', 'body', 3, fur, el('second', 2, -150, 36, 64)),
    px(
      'wing',
      'wingN',
      4,
      { surface: 'matte', role: 'feature' },
      pa(
        'base',
        'M6 -228C56 -216 78 -170 66 -118L56 -94Q40 -84 30 -100Q16 -82 2 -98Q-12 -84 -26 -104C-38 -150 -32 -208 6 -228Z',
      ),
      mk(
        pa(
          'extra',
          'M2 -110Q16 -96 30 -112Q42 -98 54 -108L66 -118L56 -94Q40 -84 30 -100Q16 -82 2 -98Q-12 -84 -26 -104L-24 -116Q-10 -102 2 -110Z',
        ),
      ),
      lw('M54 -124Q10 -150 -24 -176', 0.8),
      lw('M54 -122Q14 -122 -22 -124', 0.8),
      lw('M54 -120Q30 -110 2 -102', 0.8),
      ca('second', -16, -214, 56, -124, 10, 7),
      ...claws('accent', [[58, -124]], 14, 10, 0.4),
    ),
    px('ruff', 'crest', 5, { ...fur, role: 'hook' }, ...ruff(hc, 40, 26, 9, 40, 330)),
    pc('ear', 'earN', 6, ...ears(hc, 40)),
    px('head', 'head', 7, fur, ...head(hc, 40)),
  ],
  eyes: {
    style: 'wide',
    at: [
      [hc[0] + 3, hc[1] - 8],
      [hc[0] + 23, hc[1] - 9],
    ],
    size: 28,
    iris: 'base',
  },
  head: hc,
  mouth: [hc[0] + 56, hc[1] + 14],
  center: [2, -150],
  motion: motion('hover', 'swoop', 0.5, 0.03),
  anatomy: ['wings', 'jaws', 'floating'],
  hook: 'a ruff of sun-ray fur tufts round a fox face, peeking out of wrapped wings as it hangs',
  batch: 'p04',
  k: 0.98,
  dx: 0,
});

const flitbeam = bat({
  id: 'flitbeam',
  cls: 's',
  head: [30, -150],
  hr: 36,
  body: [4, -100, 30, 46],
  near: [
    [20, -124],
    [80, -152],
    [
      [118, -126],
      [112, -80],
      [76, -58],
    ],
    [26, -78],
  ],
  far: [
    [-14, -126],
    [-70, -156],
    [
      [-110, -132],
      [-106, -86],
      [-70, -60],
    ],
    [-18, -80],
  ],
  ruff: [34, 11, 30, 330],
  feet: [-8, -58],
  k: 0.92,
  dx: 0,
  hook: 'a ruff of long sun-ray fur tufts round a fox face, wings half open',
});

const flitsolar = bat({
  id: 'flitsolar',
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
  ruff: [44, 14, 25, 335],
  feet: [-8, -58],
  k: 0.75,
  dx: 0,
  hook: 'a full corona of sun-ray fur round the face, between very wide raised wings',
});

export default {
  provenance: provenance('content/families/flitglow/brief.ts', 'p04', 1),
  arts: [flitglow, flitbeam, flitsolar],
} satisfies FormArtModule;
