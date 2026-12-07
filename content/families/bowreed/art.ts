import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  feathers,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  rr,
  sub,
  tube,
  tubeBelly,
} from '../../art/plans/kit';

const family = 'bowreed';
/** Reed green, deep stem green, reed-plume purple, cream blade edges. */
const palette = { base: '#A9C64A', second: '#557F34', accent: '#8C4E96', extra: '#F1EBC2' };
type XY = [number, number];
type T3 = [number, number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A reed stem: a capsule with swollen dark node rings across it at fractions `at`. */
function stem(a: XY, b: XY, ra: number, rb: number, at: number[]) {
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  return [
    ca('base', a[0], a[1], b[0], b[1], ra, rb),
    ...at.map((t) =>
      sub(
        rr(
          'second',
          r1(a[0] + (b[0] - a[0]) * t),
          r1(a[1] + (b[1] - a[1]) * t),
          11,
          r1((ra + (rb - ra) * t) * 2 + 3),
          5,
          r1(ang),
        ),
        0.45,
      ),
    ),
  ];
}

/** Shortens a straight seam "Mx yLx y" about its midpoint to `f` of its length. */
const inset = (d: string, f: number) => {
  const [x1 = 0, y1 = 0, x2 = 0, y2 = 0] = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  return `M${r1(mx + (x1 - mx) * f)} ${r1(my + (y1 - my) * f)}L${r1(mx + (x2 - mx) * f)} ${r1(my + (y2 - my) * f)}`;
};

/** A segmented abdomen: a tube with a seam across it at every inner point. */
const abdomen = (pts: T3[]) => [
  pa('base', tube(pts)),
  ...tubeBelly(pts, 1, 1).scutes.map((d) => lw(inset(d, 0.8), 0.6)),
];

/** Reed-leaf wing cases folded flat: an under wing and a top wing, each with a vein. */
const wings = (root: XY, tip: XY, w: number) => [
  lf('second', root[0], root[1] + 6, tip[0], tip[1] + 10, w * 0.9, 4),
  sub(lf('base', root[0] + 4, root[1], tip[0] + 8, tip[1], w, 6), 0.5),
  lw(
    `M${root[0]} ${root[1]}Q${r1((root[0] + tip[0]) / 2)} ${r1((root[1] + tip[1]) / 2 - 3)} ${r1(tip[0] + 18)} ${r1(tip[1] + 1)}`,
    0.6,
  ),
];

/**
 * A raptorial foreleg: coxa from the shoulder, a reed-blade femur rising to the knee (midrib and
 * dark spines), and a cream crescent scythe tibia from the knee to `tip`, bulging forward by
 * `curve`, `t` thick, with its cutting edge as a fine line.
 */
function scytheArm(sh: XY, elbow: XY, knee: XY, tip: XY, w: number, curve: number, t: number, spines: XY[]) {
  const len = Math.hypot(tip[0] - knee[0], tip[1] - knee[1]);
  const ux = (tip[0] - knee[0]) / len;
  const uy = (tip[1] - knee[1]) / len;
  const ox = uy;
  const oy = -ux;
  const mx = (knee[0] + tip[0]) / 2;
  const my = (knee[1] + tip[1]) / 2;
  const P = (x: number, y: number) => `${r1(x)} ${r1(y)}`;
  const b = t * 0.55;
  return [
    ca('base', sh[0], sh[1], elbow[0], elbow[1], r1(w * 0.36), r1(w * 0.3)),
    sub(lf('base', elbow[0], elbow[1], knee[0], knee[1], w, -2), 0.5),
    lw(
      `M${elbow[0]} ${elbow[1]}L${r1(elbow[0] + (knee[0] - elbow[0]) * 0.8)} ${r1(elbow[1] + (knee[1] - elbow[1]) * 0.8)}`,
      0.6,
    ),
    ...claws('second', spines, 10, 200, -0.4),
    sub(
      pa(
        'extra',
        `M${P(knee[0] + ox * b, knee[1] + oy * b)}Q${P(mx + ox * curve, my + oy * curve)} ${P(tip[0], tip[1])}Q${P(mx + ox * (curve - 2 * t), my + oy * (curve - 2 * t))} ${P(knee[0] - ox * b, knee[1] - oy * b)}Z`,
      ),
      0.5,
    ),
    lw(
      `M${P(knee[0] - ox * b * 0.4, knee[1] - oy * b * 0.4)}Q${P(mx + ox * (curve - 1.5 * t), my + oy * (curve - 1.5 * t))} ${P(tip[0] - ux * 8, tip[1] - uy * 8)}`,
      0.6,
    ),
    sub(el('base', knee[0], knee[1], 9, 9), 0.45),
  ];
}

/** Compound mantis head: a wide crown narrowing to the mouthparts, with small mandibles. */
const headShape = (d: string, jaw: XY) => [
  pa('base', d),
  ...claws(
    'second',
    [
      [jaw[0] - 4, jaw[1] - 2],
      [jaw[0] + 3, jaw[1] - 3],
    ],
    10,
    100,
    0.3,
  ),
];

/** Reed-leaf antennae swept back from the crown. */
const antennae = (a: XY, b: XY, c: XY) => [
  lf('second', a[0], a[1], b[0], b[1], 11, -4),
  lf('second', a[0] + 12, a[1] - 2, c[0], c[1], 11, -4),
];

const bowreed = form({
  id: 'bowreed',
  family,
  plan: 'mantid',
  cls: 'xs',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...jointLeg(
        'second',
        [
          [8, -82],
          [44, -56],
          [58, -6],
        ],
        7,
      ),
      ...jointLeg(
        'second',
        [
          [-18, -82],
          [-56, -58],
          [-70, -6],
        ],
        7,
      ),
    ),
    pc('armF', 'armF', 2, ca('second', 30, -134, 50, -116, 7, 6), lf('second', 50, -116, 70, -152, 16, 3)),
    pc(
      'tail',
      'tail1',
      3,
      ...abdomen([
        [-6, -80, 13],
        [-28, -84, 18],
        [-52, -98, 21],
        [-64, -122, 21],
        [-60, -148, 17],
        [-44, -164, 11],
        [-28, -172, 8],
        [-8, -166, 3],
      ]),
    ),
    pc(
      'body',
      'body',
      4,
      el('base', -4, -82, 22, 17, -15),
      ...stem([4, -90], [34, -150], 13, 11, [0.38, 0.78]),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...jointLeg(
        'base',
        [
          [2, -78],
          [28, -50],
          [38, -6],
        ],
        7.5,
        { hook: 'second' },
      ),
      ...jointLeg(
        'base',
        [
          [-14, -78],
          [-38, -50],
          [-46, -6],
        ],
        7.5,
        { hook: 'second' },
      ),
    ),
    px(
      'arm',
      'armN',
      6,
      { role: 'hook' },
      ...scytheArm([34, -136], [52, -108], [76, -156], [92, -98], 24, 16, 9, [
        [64, -126],
        [70, -140],
      ]),
    ),
    pc(
      'head',
      'head',
      7,
      ...antennae([44, -198], [16, -238], [40, -244]),
      ...headShape('M18 -190Q46 -216 86 -198Q90 -178 72 -158Q64 -150 56 -154Q30 -166 18 -190Z', [62, -154]),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [30, -190],
      [74, -194],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [52, -180],
  mouth: [62, -152],
  center: [-10, -100],
  motion: motion('sway', 'strike', 0.5, 0.03),
  anatomy: ['legs', 'claws', 'jaws'],
  hook: 'small reed-blade forearms folded in prayer',
  batch: 'P01',
  k: 0.97,
  dx: 8,
});

const bowscythe = form({
  id: 'bowscythe',
  family,
  plan: 'mantid',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...jointLeg(
        'second',
        [
          [0, -88],
          [42, -62],
          [60, -6],
        ],
        7,
      ),
      ...jointLeg(
        'second',
        [
          [-24, -88],
          [-66, -62],
          [-84, -6],
        ],
        7,
      ),
    ),
    pc(
      'armF',
      'armF',
      2,
      ca('second', 30, -150, 50, -128, 7, 6),
      lf('second', 50, -128, 74, -168, 18, 3),
      sub(lf('extra', 72, -166, 92, -116, 12, -6), 0.5),
    ),
    pc(
      'tail',
      'tail1',
      3,
      ...abdomen([
        [-8, -88, 15],
        [-40, -96, 22],
        [-72, -106, 24],
        [-100, -118, 18],
        [-118, -130, 9],
        [-128, -136, 3],
      ]),
    ),
    px('wings', 'wingF', 4, { role: 'feature' }, ...wings([-10, -112], [-112, -138], 30)),
    pc(
      'body',
      'body',
      5,
      el('base', -8, -88, 22, 17, -15),
      ...stem([-2, -96], [36, -170], 13, 10, [0.32, 0.66]),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...jointLeg(
        'base',
        [
          [-2, -84],
          [30, -54],
          [42, -6],
        ],
        7.5,
        { hook: 'second' },
      ),
      ...jointLeg(
        'base',
        [
          [-18, -84],
          [-46, -54],
          [-58, -6],
        ],
        7.5,
        { hook: 'second' },
      ),
    ),
    px(
      'arm',
      'armN',
      7,
      { role: 'hook' },
      ...scytheArm([36, -156], [58, -128], [86, -182], [114, -104], 26, 24, 11, [
        [70, -146],
        [78, -162],
      ]),
    ),
    pc(
      'head',
      'head',
      8,
      ...antennae([42, -210], [8, -244], [30, -250]),
      ...headShape('M20 -202Q46 -224 82 -208Q86 -190 70 -172Q62 -164 54 -168Q32 -180 20 -202Z', [60, -168]),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [31, -202],
      [70, -205],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [50, -192],
  mouth: [60, -166],
  center: [-20, -108],
  motion: motion('sway', 'strike', 0.45, 0.025),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'long reed-blade forearms ending in curved cream scythes',
  batch: 'P01',
  k: 0.95,
  dx: 6,
});

const bowreaper = form({
  id: 'bowreaper',
  family,
  plan: 'mantid',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...jointLeg(
        'second',
        [
          [-14, -96],
          [26, -70],
          [42, -6],
        ],
        7,
      ),
      ...jointLeg(
        'second',
        [
          [-38, -96],
          [-78, -70],
          [-96, -6],
        ],
        7,
      ),
    ),
    px(
      'plume',
      'crest',
      2,
      { surface: 'fur', role: 'feature' },
      ...feathers('accent', [8, -214], 196, 262, 4, 40, 14, { bend: -4 }),
    ),
    px(
      'armF',
      'armF',
      2,
      {},
      ...scytheArm([16, -186], [46, -196], [70, -238], [118, -186], 22, 22, 10, [[56, -212]]),
    ),
    pc(
      'tail',
      'tail1',
      3,
      ...abdomen([
        [-20, -98, 17],
        [-52, -104, 25],
        [-84, -104, 26],
        [-108, -92, 19],
        [-120, -76, 9],
        [-126, -66, 3],
      ]),
    ),
    px('wings', 'wingF', 4, { role: 'feature' }, ...wings([-22, -120], [-116, -104], 34)),
    pc(
      'body',
      'body',
      5,
      el('base', -20, -98, 24, 19, -15),
      ...stem([-12, -108], [4, -186], 14, 11, [0.26, 0.52, 0.78]),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...jointLeg(
        'base',
        [
          [-12, -94],
          [18, -62],
          [24, -6],
        ],
        8,
        { hook: 'second' },
      ),
      ...jointLeg(
        'base',
        [
          [-30, -94],
          [-60, -62],
          [-74, -6],
        ],
        8,
        { hook: 'second' },
      ),
    ),
    pc(
      'head',
      'head',
      7,
      ...antennae([24, -222], [54, -248], [68, -240]),
      ...headShape('M-6 -208Q20 -230 56 -214Q60 -196 44 -178Q36 -170 28 -174Q6 -186 -6 -208Z', [34, -174]),
    ),
    px(
      'arm',
      'armN',
      8,
      { role: 'hook' },
      ...scytheArm([8, -170], [40, -150], [86, -170], [118, -98], 28, 28, 12, [
        [56, -164],
        [70, -170],
      ]),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [5, -208],
      [44, -211],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [24, -198],
  mouth: [34, -172],
  center: [-30, -112],
  motion: motion('sway', 'strike', 0.4, 0.025),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'both reed-blade forearms raised as two great curved scythes',
  batch: 'P01',
  k: 0.93,
  dx: 2,
});

export default {
  provenance: provenance('content/families/bowreed/brief.ts', 'P01', 1),
  arts: [bowreed, bowscythe, bowreaper],
} satisfies FormArtModule;
