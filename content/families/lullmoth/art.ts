import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  jointLeg,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'lullmoth';
/** Lavender wings and body, deep plum antennae and legs, aurora green eye rings, pale rose ruff. */
const palette = { base: '#A68ADB', second: '#3F2E66', accent: '#5EDDB9', extra: '#F7D3EA' };
const fur = { surface: 'fur' } as const;
const wingS = { surface: 'matte' } as const;
const batch = 'P08';
type XY = [number, number];
const r = Math.round;

/** A ringed eye-spot: aurora ring, plum pupil and a pale glint, as sub-parts. */
const eyeSpot = (x: number, y: number, s: number) => [
  sub(ci('accent', x, y, s), 0.5),
  sub(ci('second', x, y, r(s * 0.58)), 0.45),
  sub(ci('extra', r(x + s * 0.22), r(y - s * 0.24), Math.max(6, r(s * 0.2))), 0.35),
];

/** Wing veins: fine lines fanning from the root. */
const veins = (root: XY, tips: XY[]) =>
  tips.map(([x, y]) =>
    lw(`M${root[0]} ${root[1]}Q${r((root[0] + x) / 2)} ${r((root[1] + y) / 2 - 8)} ${x} ${y}`, 0.6),
  );

/** A feathered antenna: a curved plum frond with a shaft and chevron barbs. */
function plume(x0: number, y0: number, x1: number, y1: number, w: number, bend: number) {
  const L = Math.hypot(x1 - x0, y1 - y0);
  const ux = (x1 - x0) / L;
  const uy = (y1 - y0) / L;
  const P = (t: number, o: number) => `${r(x0 + ux * L * t - uy * o)} ${r(y0 + uy * L * t + ux * o)}`;
  const o = (t: number) => bend * 4 * t * (1 - t);
  const barb = (t: number) =>
    lw(`M${P(t - 0.16, o(t) + w * 0.4)}L${P(t, o(t))}L${P(t - 0.16, o(t) - w * 0.4)}`, 0.6);
  return [
    sub({ ...lf('second', x0, y0, x1, y1, w, bend) }, 0.5),
    lw(`M${P(0.05, 0)}Q${P(0.5, bend * 2)} ${P(0.92, 0)}`, 0.6),
    barb(0.45),
    barb(0.75),
  ];
}

/** Jointed plum legs hanging under the thorax. */
const legs = (pts: XY[][], w = 5) => pts.flatMap((p) => jointLeg('second', p, w, { hook: 'second' }));

/** Furred body: a round thorax over a ringed abdomen that hangs back and down. */
const body = (tx: number, ty: number, s: number) => [
  ca('base', tx - 6, ty + 6, r(tx - 42 * s), r(ty + 62 * s), r(21 * s), r(13 * s)),
  lw(
    `M${r(tx - 26 * s)} ${r(ty + 14 * s)}Q${r(tx - 14 * s)} ${r(ty + 30 * s)} ${r(tx - 2 * s)} ${r(ty + 24 * s)}`,
    0.6,
  ),
  lw(
    `M${r(tx - 38 * s)} ${r(ty + 34 * s)}Q${r(tx - 26 * s)} ${r(ty + 50 * s)} ${r(tx - 16 * s)} ${r(ty + 44 * s)}`,
    0.6,
  ),
  sub(ci('base', tx, ty, r(24 * s)), 0.5),
];

const lullmoth = form({
  id: 'lullmoth',
  family,
  plan: 'moth',
  batch,
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      wingS,
      pa('base', 'M18 -128Q22 -206 62 -236Q92 -230 96 -206Q80 -196 90 -178Q66 -150 30 -116Z'),
      ...veins([22, -126], [[66, -220]]),
    ),
    px(
      'hindwing',
      'wingN',
      2,
      wingS,
      pa(
        'base',
        'M4 -110Q-60 -132 -108 -120Q-122 -96 -108 -78Q-108 -54 -84 -46Q-60 -52 -46 -66Q-20 -78 4 -94Z',
      ),
      ...eyeSpot(-82, -88, 14),
      ...veins([0, -104], [[-100, -108]]),
    ),
    px(
      'wing',
      'wingN',
      3,
      { ...wingS, role: 'hook' },
      pa(
        'base',
        'M4 -122C-8 -180 -40 -230 -80 -240Q-112 -242 -122 -216Q-110 -204 -122 -188Q-108 -176 -116 -160Q-96 -152 -96 -136Q-56 -122 0 -110Z',
      ),
      ...eyeSpot(-74, -192, 26),
      ...veins(
        [0, -118],
        [
          [-40, -222],
          [-108, -150],
        ],
      ),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...legs([
        [
          [30, -104],
          [50, -88],
          [56, -64],
        ],
        [
          [18, -98],
          [28, -74],
          [22, -54],
        ],
        [
          [4, -94],
          [2, -70],
          [-10, -54],
        ],
      ]),
    ),
    px('body', 'body', 5, fur, ...body(16, -118, 1)),
    pc('ruff', 'body', 6, sub(tuft('extra', [24, -134], [6, -100], 4, 42), 0.45)),
    px(
      'head',
      'head',
      7,
      fur,
      ...plume(44, -150, 86, -206, 22, 9),
      ...plume(30, -152, 8, -210, 18, -7),
      ci('base', 40, -132, 24),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [38, -136],
      [54, -134],
    ],
    size: 20,
    iris: 'second',
  },
  head: [40, -132],
  mouth: [56, -120],
  center: [-8, -140],
  motion: motion('hover', 'swoop', 0.6, 0.04),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'ringed aurora eye-spots on raised lavender forewings',
});

/** A swallow tail: a ribbon tapering from the hindwing, flaring into a paddle with an iris spot. */
const curtain = (pts: [number, number, number][], tip: XY, w: number) => {
  const e = pts[pts.length - 1] as [number, number, number];
  const mx = r((e[0] + tip[0]) / 2);
  const my = r((e[1] + tip[1]) / 2);
  return [
    pa('base', tube(pts)),
    sub(lf('base', e[0], e[1], tip[0], tip[1], w, 2), 0.5),
    ...eyeSpot(mx, my, r(w * 0.42)).slice(0, 2),
  ];
};

const lulliris = form({
  id: 'lulliris',
  family,
  plan: 'moth',
  batch,
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      wingS,
      pa('base', 'M24 -146Q54 -214 104 -226Q126 -214 122 -194Q106 -190 112 -170Q82 -148 34 -128Z'),
      ...veins([28, -142], [[100, -212]]),
    ),
    px(
      'tails',
      'wingN',
      2,
      wingS,
      ...curtain(
        [
          [-96, -112, 14],
          [-110, -84, 8],
          [-106, -64, 6],
        ],
        [-122, -30],
        24,
      ),
      ...curtain(
        [
          [-50, -108, 20],
          [-74, -72, 10],
          [-74, -48, 6],
        ],
        [-100, -4],
        30,
      ),
      lw('M-52 -100Q-70 -76 -72 -54', 0.6),
    ),
    px(
      'hindwing',
      'wingN',
      3,
      wingS,
      pa(
        'base',
        'M6 -122Q-54 -142 -112 -136Q-126 -116 -114 -100Q-104 -86 -84 -88Q-60 -92 -44 -100Q-18 -106 6 -108Z',
      ),
      mk(el('accent', -64, -96, 64, 9, -4)),
      ...veins(
        [2, -116],
        [
          [-104, -124],
          [-62, -98],
        ],
      ),
    ),
    px(
      'wing',
      'wingN',
      4,
      { ...wingS, role: 'hook' },
      pa(
        'base',
        'M6 -140C-20 -184 -72 -214 -114 -212Q-130 -198 -122 -182Q-128 -168 -114 -160Q-116 -146 -98 -144Q-60 -134 2 -126Z',
      ),
      ...eyeSpot(-78, -176, 24),
      ...veins(
        [2, -136],
        [
          [-60, -206],
          [-112, -170],
        ],
      ),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...legs(
        [
          [
            [34, -124],
            [54, -110],
            [62, -88],
          ],
          [
            [22, -118],
            [32, -94],
            [26, -76],
          ],
        ],
        7,
      ),
    ),
    px('body', 'body', 6, fur, ...body(20, -138, 1.1)),
    pc('ruff', 'body', 7, sub(tuft('extra', [28, -156], [6, -116], 5, 50), 0.45)),
    px(
      'head',
      'head',
      8,
      fur,
      ...plume(50, -172, 98, -232, 24, 10),
      ...plume(36, -174, 12, -238, 20, -8),
      ci('base', 46, -154, 25),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [44, -158],
      [60, -156],
    ],
    size: 21,
    iris: 'second',
  },
  head: [46, -154],
  mouth: [62, -142],
  center: [-10, -150],
  motion: motion('hover', 'swoop', 0.5, 0.05),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'iris eye-spots on wide-open wings, the hindwings trailing long aurora-curtain tails',
  k: 0.92,
  dx: 8,
});

export default {
  provenance: provenance('content/families/lullmoth/brief.ts', 'P08', 1),
  arts: growingStages([lullmoth, lulliris], ['lullveil', 2, 1, 13, 43, 'm']),
} satisfies FormArtModule;
