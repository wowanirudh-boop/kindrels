import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  el,
  form,
  lf,
  limb,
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

const family = 'fumarax';
/** Crimson hide, sulfur crust and belly, obsidian horns, claws and membranes, ember glow. */
const palette = { base: '#B8362C', second: '#F2D24B', accent: '#4A3A52', extra: '#FF8A2A' };
const scales = { surface: 'glossy' } as const;
type XY = [number, number];

/** A heavy leg; the near legs carry obsidian claws. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, near = true) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t * 0.78,
    shin: t * 0.66,
    fill: 'base',
    foot: 'paw',
    footLen: t * 2.3,
    toes: 2,
    ...(near ? { claws: 'accent' as const } : {}),
  });

/** A fumarole cone: a sulfur-crusted cone with an ember throat and a puff of flame. */
const vent = (x: number, y: number, h: number, w: number) => [
  po('second', x - w, y + 10, x - w * 0.45, y - h, x + w * 0.45, y - h, x + w, y + 10),
  sub(el('extra', x, y - h, w * 0.45, 6.5), 0.4),
  sub(lf('extra', x - 1, y - h - 2, x + 5, y - h - h * 0.7, 16, 4), 0.4),
];

/** A leathery wing: arm bones to a wrist, three finger struts, a scalloped obsidian membrane. */
const wing = (sh: XY, el0: XY, wr: XY, tips: XY[], end: XY, r: number) => {
  const [a, b, c] = tips as [XY, XY, XY];
  const m = (p: XY, q: XY, k: number): string =>
    `${Math.round((p[0] + q[0]) / 2 + k)} ${Math.round((p[1] + q[1]) / 2 + k)}`;
  return [
    pa(
      'accent',
      `M${wr[0]} ${wr[1]}L${a[0]} ${a[1]}Q${m(a, b, 16)} ${b[0]} ${b[1]}Q${m(b, c, 16)} ${c[0]} ${c[1]}Q${m(c, end, 8)} ${end[0]} ${end[1]}L${el0[0]} ${el0[1]}Z`,
    ),
    ...tips.map((t) =>
      lw(
        `M${wr[0]} ${wr[1]}L${Math.round(t[0] * 0.92 + wr[0] * 0.08)} ${Math.round(t[1] * 0.92 + wr[1] * 0.08)}`,
        1.3,
      ),
    ),
    ca('base', sh[0], sh[1], el0[0], el0[1], r + 2, r),
    sub(ca('base', el0[0], el0[1], wr[0], wr[1], r, r * 0.8), 0.45),
  ];
};

const neck: [number, number, number][] = [
  [20, -110, 26],
  [50, -142, 17],
  [74, -168, 15],
];
const tail: [number, number, number][] = [
  [-90, -104, 24],
  [-122, -96, 16],
  [-142, -72, 11],
  [-146, -44, 8],
];

const fumarax = form({
  id: 'fumarax',
  family,
  plan: 'drake',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      ...wing(
        [-8, -132],
        [12, -186],
        [-18, -244],
        [
          [-90, -240],
          [-104, -200],
          [-86, -170],
        ],
        [-40, -150],
        8,
      ),
    ),
    pc(
      'legsF',
      'legFF',
      2,
      ...leg([22, -92], [34, -54], [28, -18], 17, false),
      ...leg([-80, -92], [-58, -54], [-82, -18], 18, false),
    ),
    px(
      'tail',
      'tail1',
      3,
      scales,
      pa('base', tube(tail)),
      po('accent', -156, -46, -132, -44, -142, -10),
      po('accent', -128, -110, -118, -128, -108, -104),
      lw('M-110 -110Q-116 -100 -112 -86', 0.6),
      lw('M-132 -84Q-140 -78 -136 -64', 0.6),
    ),
    px(
      'body',
      'body',
      5,
      { ...scales, belly: { fill: 'second', depth: 0.26 } },
      el('base', -30, -102, 80, 38, -4),
      pa('base', tube(neck)),
      lw('M-70 -72L-68 -64', 0.6),
      lw('M-38 -68L-38 -60', 0.6),
      lw('M-6 -70L-8 -62', 0.6),
      lw('M22 -82L18 -72', 0.6),
    ),
    px(
      'wing',
      'wingN',
      6,
      { role: 'feature' },
      ...wing(
        [4, -124],
        [26, -178],
        [0, -244],
        [
          [-54, -252],
          [-76, -214],
          [-60, -178],
        ],
        [-22, -144],
        8,
      ),
    ),
    px(
      'vents',
      'crest',
      7,
      { surface: 'stone', role: 'hook' },
      ...vent(-104, -120, 28, 16),
      ...vent(-74, -134, 36, 19),
      ...vent(-42, -138, 28, 16),
    ),
    pc(
      'legs',
      'legFN',
      8,
      ...leg([36, -90], [50, -54], [42, -16], 19),
      ...leg([-64, -92], [-40, -54], [-66, -16], 21),
    ),
    px(
      'head',
      'head',
      9,
      scales,
      lf('accent', 74, -196, 26, -220, 20, -6),
      po('base', 58, -186, 90, -206, 118, -200, 150, -184, 150, -172, 112, -168, 62, -160),
      sub(po('base', 76, -170, 146, -172, 138, -154, 94, -146), 0.5),
      sub(lf('extra', 96, -166, 144, -170, 13, 1), 0.4),
      sub(po('base', 80, -196, 116, -200, 112, -186, 86, -184), 0.5),
      sub(po('second', 128, -168, 136, -168, 132, -155), 0.4),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [98, -182],
      [116, -183],
    ],
    size: 24,
    iris: 'extra',
    tilt: 0.3,
  },
  head: [106, -182],
  mouth: [144, -164],
  center: [-30, -102],
  k: 0.78,
  dx: 3,
  motion: motion('breathe', 'swoop', 0.35, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'three steaming sulfur-crusted vent cones along the spine',
});

export default {
  provenance: provenance('content/families/fumarax/brief.ts', 'p04', 1),
  arts: [fumarax],
} satisfies FormArtModule;
