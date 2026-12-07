import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'gluedrip';
/** Crimson body, leaf-green legs and wings, a violet venom drip, amber resin globs. */
const palette = { base: '#A3243F', second: '#2F5A2E', accent: '#8E3FC4', extra: '#E8B23A' };
const chitin = { surface: 'chitin' } as const;
type XY = [number, number];

/** A foreleg held up, its foot buried in a glob of amber resin with a hanging drip. */
const glueLeg = (pts: XY[], r: number, g: number) => {
  const f = pts[pts.length - 1] as XY;
  return [
    ...jointLeg('base', pts, r, { knees: true }),
    sub(ci('extra', f[0], f[1], g), 0.5),
    sub(lf('extra', f[0] - g * 0.2, f[1] + g * 0.4, f[0] - g * 0.1, f[1] + g * 2.3, g * 0.9, 1), 0.5),
  ];
};

/** A long head with a curved beak (with a violet venom drip at the tip) and a neck. */
const head = (neck: XY, c: XY, tip: XY, r: number) => [
  ca('base', neck[0], neck[1], c[0], c[1], r * 0.7, r),
  sub(
    pa(
      'second',
      `M${c[0]} ${c[1] + r * 0.5}Q${tip[0] + r * 0.2} ${c[1] + r * 0.2} ${tip[0]} ${tip[1]}L${tip[0] - r * 0.7} ${tip[1] - r * 0.3}Q${tip[0] - r * 0.4} ${c[1] + r * 0.9} ${c[0] - r * 0.3} ${c[1] + r * 0.9}Z`,
    ),
    0.5,
  ),
  sub(lf('accent', tip[0] - 2, tip[1] + 2, tip[0] - 1, tip[1] + r * 1.3, r * 0.75, 0), 0.45),
];

const gluedrip = form({
  id: 'gluedrip',
  family,
  plan: 'insect',
  cls: 'xs',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...jointLeg(
        'base',
        [
          [0, -60],
          [26, -98],
          [52, -8],
        ],
        8,
        { hook: 'second' },
      ),
      ...jointLeg(
        'base',
        [
          [-40, -62],
          [-68, -100],
          [-104, -8],
        ],
        8,
        { hook: 'second' },
      ),
      ...glueLeg(
        [
          [40, -84],
          [74, -128],
          [112, -130],
        ],
        8,
        15,
      ),
    ),
    px(
      'abdomen',
      'body',
      2,
      { ...chitin, marking: { kind: 'bands', fill: 'second', n: 4, size: 0.12, angle: 0 } },
      el('base', -54, -78, 72, 50, -6),
    ),
    px(
      'thorax',
      'body',
      3,
      chitin,
      el('base', 18, -90, 34, 30, -10),
      sub(lf('second', 18, -108, -56, -106, 26, -4), 0.5),
      lw('M10 -108Q-20 -112 -48 -106', 0.6),
    ),
    pc(
      'legsN',
      'legFN',
      4,
      ...jointLeg(
        'base',
        [
          [14, -66],
          [44, -106],
          [76, -8],
        ],
        8,
        { hook: 'second', knees: true },
      ),
      ...jointLeg(
        'base',
        [
          [-30, -60],
          [-54, -108],
          [-80, -8],
        ],
        8,
        { hook: 'second', knees: true },
      ),
    ),
    px('head', 'head', 5, chitin, ...head([40, -104], [76, -114], [114, -82], 23)),
    pc(
      'antenna',
      'earN',
      2,
      ...jointLeg(
        'second',
        [
          [78, -128],
          [92, -172],
          [124, -196],
        ],
        7.5,
      ),
    ),
    px(
      'foreleg',
      'legFN',
      7,
      { role: 'hook' },
      ...glueLeg(
        [
          [46, -76],
          [90, -96],
          [132, -66],
        ],
        8,
        18,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [78, -120],
      [92, -122],
    ],
    size: 23,
  },
  head: [76, -114],
  mouth: [112, -84],
  center: [-30, -80],
  motion: motion('bob', 'pounce', 0.6, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'forelegs held out in front, each foot buried in a dripping glob of amber resin',
  batch: 'P05',
  k: 0.82,
  dx: -12,
});

/** The spined shoulder shield: a crimson plate with two lateral thorns. */
const shield = (x: number, y: number) => [
  el('base', x, y, 40, 44, -30),
  sub(po('base', x - 4, y - 30, x - 38, y - 58, x - 16, y - 20), 0.5),
  sub(po('base', x + 16, y - 36, x + 6, y - 74, x + 30, y - 30), 0.5),
  lw(`M${x - 30} ${y + 10}Q${x - 6} ${y - 4} ${x + 20} ${y - 34}`, 0.7),
];

const gluelance = form({
  id: 'gluelance',
  family,
  plan: 'insect',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...jointLeg(
        'base',
        [
          [-10, -100],
          [10, -124],
          [36, -8],
        ],
        9,
        { hook: 'second' },
      ),
      ...jointLeg(
        'base',
        [
          [-60, -82],
          [-86, -112],
          [-124, -8],
        ],
        9,
        { hook: 'second' },
      ),
      ...glueLeg(
        [
          [24, -168],
          [20, -226],
          [64, -268],
        ],
        9,
        16,
      ),
    ),
    px('wingF', 'body', 2, chitin, lf('second', -2, -150, -150, -132, 44, 10)),
    px(
      'abdomen',
      'body',
      3,
      { ...chitin, marking: { kind: 'bands', fill: 'second', n: 4, size: 0.12, angle: 20 } },
      el('base', -70, -92, 82, 44, 16),
    ),
    px(
      'wing',
      'body',
      4,
      chitin,
      lf('second', 4, -138, -146, -96, 46, -8),
      lw('M-4 -136Q-70 -118 -132 -100', 0.8),
      lw('M-50 -124Q-74 -136 -98 -132', 0.6),
      lw('M-60 -110Q-84 -104 -104 -94', 0.6),
    ),
    pc(
      'legsN',
      'legFN',
      5,
      ...jointLeg(
        'base',
        [
          [0, -98],
          [32, -126],
          [64, -8],
        ],
        9,
        { hook: 'second', knees: true },
      ),
      ...jointLeg(
        'base',
        [
          [-40, -84],
          [-60, -124],
          [-92, -8],
        ],
        9,
        { hook: 'second', knees: true },
      ),
    ),
    px('thorax', 'body', 6, chitin, ...shield(22, -150)),
    px('head', 'head', 7, chitin, ...head([40, -180], [66, -214], [104, -176], 24)),
    pc(
      'antenna',
      'earN',
      2,
      ...jointLeg(
        'second',
        [
          [62, -228],
          [60, -276],
          [24, -300],
        ],
        8.5,
      ),
    ),
    px(
      'foreleg',
      'legFN',
      9,
      { role: 'hook' },
      ...glueLeg(
        [
          [40, -160],
          [92, -196],
          [118, -252],
        ],
        9,
        19,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [66, -222],
      [80, -222],
    ],
    size: 26,
  },
  head: [66, -214],
  mouth: [100, -178],
  center: [-40, -100],
  motion: motion('sway', 'pounce', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'both forelegs raised high, each foot a dripping glob of amber resin, over a spined shoulder shield',
  batch: 'P05',
  k: 0.72,
  dx: 6,
});

export default {
  provenance: provenance('content/families/gluedrip/brief.ts', 'P05', 2),
  arts: [gluedrip, gluelance],
} satisfies FormArtModule;
