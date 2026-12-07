import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  feathers,
  form,
  jointLeg,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  shingles,
  sub,
  tuft,
} from '../../art/plans/kit';

type XY = [number, number];
const family = 'knotnymph';
/** Pine-green chitin, bark-brown cone scales and spines, fresh needle green, pale lichen. */
const palette = { base: '#4F7A3A', second: '#80522F', accent: '#A9C94E', extra: '#DCE2B4' };
const cone = { surface: 'glossy' } as const;

/** A pine-cone abdomen: a brown body under rows of scales whose free edges point back. */
const abdomen = (x: number, y: number, rx: number, ry: number, n: number) => [
  el('second', x, y, rx, ry),
  ...shingles('second', x - rx * 0.06, y, rx * 0.92, ry * 0.86, 3, n, ry * 0.8, { tilt: 18 }),
  sub(el('base', x + rx * 0.86, y - 2, ry * 0.42, ry * 0.7), 0.5),
];

/** Walking legs: two pairs, `f` far-side, `n` near-side; each a hip, a knee and a foot. */
const legs = (pts: XY[][], r: number, hook: boolean) =>
  pts.flatMap((p) => jointLeg('base', p, r, hook ? { hook: 'second' } : {}));

/** A triangular mantis head with mouthparts and two jointed antennae. */
function head(x: number, y: number, s: number, ar = 6.5) {
  const P = (u: number, v: number) => `${Math.round(x + u * s)} ${Math.round(y + v * s)}`;
  return [
    ...jointLeg(
      'base',
      [
        [x - 4 * s, y - 30 * s],
        [x - 2 * s, y - 56 * s],
        [x + 18 * s, y - 70 * s],
      ],
      ar,
    ),
    ...jointLeg(
      'base',
      [
        [x + 8 * s, y - 30 * s],
        [x + 20 * s, y - 52 * s],
        [x + 42 * s, y - 60 * s],
      ],
      ar,
    ),
    pa(
      'base',
      `M${P(-36, -14)}Q${P(-30, -36)} ${P(0, -34)}Q${P(34, -36)} ${P(38, -16)}Q${P(34, 6)} ${P(14, 28)}Q${P(6, 36)} ${P(-2, 28)}Q${P(-30, 6)} ${P(-36, -14)}Z`,
    ),
    sub(el('second', x + 6 * s, y + 24 * s, 9 * s, 7 * s), 0.45),
    lw(`M${P(-14, 10)}Q${P(-2, 18)} ${P(4, 12)}`, 0.6),
  ];
}

/** A raptorial foreleg: a coxa, then a femur made of a bundle of needles in a bark sheath, spined. */
function raptor(sh: XY, el0: XY, tip: XY, n: number, w: number) {
  const ang = (Math.atan2(tip[1] - el0[1], tip[0] - el0[0]) * 180) / Math.PI;
  const len = Math.hypot(tip[0] - el0[0], tip[1] - el0[1]);
  const mx = (el0[0] + tip[0]) / 2;
  const my = (el0[1] + tip[1]) / 2;
  return [
    ca('base', sh[0], sh[1], el0[0], el0[1], w, w * 0.8),
    ca('base', tip[0], tip[1], el0[0] + (tip[0] - el0[0]) * 0.25 + w * 1.4, el0[1] + 4, w * 0.75, 8),
    ...feathers('accent', el0, ang - 6, ang + 6, n, len * 1.2, Math.max(13, w), { shrink: 0.1 }),
    sub(el('second', el0[0], el0[1], w * 0.95, w * 0.8, ang), 0.5),
    ...claws(
      'second',
      [
        [mx - 2, my + 4],
        [el0[0] + (tip[0] - el0[0]) * 0.78, el0[1] + (tip[1] - el0[1]) * 0.78],
      ],
      w * 1.1,
      ang + 150,
      -0.25,
    ),
  ];
}

const lichen = (b: XY, t: XY, s: number) => sub(tuft('extra', b, t, 3, s), 0.45);

const knotnymph = form({
  id: 'knotnymph',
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
      ...legs(
        [
          [
            [-16, -60],
            [-40, -44],
            [-52, -6],
          ],
          [
            [4, -62],
            [20, -42],
            [26, -6],
          ],
        ],
        6,
        false,
      ),
    ),
    px('tail', 'tail1', 2, { ...cone, role: 'hook' }, ...abdomen(-58, -80, 50, 34, 3)),
    pc('body', 'body', 3, ca('base', -6, -68, 10, -110, 18, 14), lichen([-14, -92], [-30, -104], 18)),
    pc(
      'legs',
      'legFN',
      4,
      ...legs(
        [
          [
            [-4, -64],
            [-26, -40],
            [-36, -6],
          ],
          [
            [12, -68],
            [38, -44],
            [48, -6],
          ],
        ],
        7,
        true,
      ),
    ),
    pc(
      'arm',
      'armN',
      5,
      ca('base', 14, -104, 34, -84, 11, 9),
      sub(ca('base', 36, -84, 40, -116, 10, 8), 0.5),
      ...claws(
        'second',
        [
          [36, -96],
          [37, -108],
        ],
        11,
        200,
        -0.3,
      ),
    ),
    pc('head', 'head', 6, ...head(22, -148, 1.05)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [0, -160],
      [44, -162],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [22, -148],
  mouth: [30, -122],
  center: [-20, -80],
  motion: motion('sway', 'strike', 0.5, 0.03),
  anatomy: ['legs', 'claws', 'jaws'],
  hook: 'a pine-cone abdomen of shingled bark scales, curled up behind',
  k: 1.05,
});

const knotprowl = form({
  id: 'knotprowl',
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
      ...legs(
        [
          [
            [-30, -74],
            [-62, -54],
            [-82, -6],
          ],
          [
            [-6, -78],
            [18, -52],
            [30, -6],
          ],
        ],
        8,
        false,
      ),
    ),
    pc('armF', 'armF', 1, ...raptor([30, -140], [80, -110], [84, -164], 3, 10)),
    px('tail', 'tail1', 2, { ...cone, role: 'hook' }, ...abdomen(-76, -88, 72, 34, 4)),
    pc(
      'body',
      'body',
      3,
      ca('base', -16, -84, 30, -156, 19, 13),
      lichen([-6, -112], [-24, -126], 20),
      lichen([14, -138], [0, -154], 16),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...legs(
        [
          [
            [-16, -78],
            [-44, -48],
            [-58, -6],
          ],
          [
            [8, -86],
            [40, -54],
            [56, -6],
          ],
        ],
        7.5,
        true,
      ),
    ),
    px('arm', 'armN', 5, { role: 'feature' }, ...raptor([30, -132], [94, -100], [106, -160], 4, 12)),
    pc('head', 'head', 6, ...head(56, -192, 0.95, 7.5)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [36, -203],
      [76, -205],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [56, -192],
  mouth: [64, -168],
  center: [-20, -100],
  motion: motion('sway', 'strike', 0.4, 0.025),
  anatomy: ['legs', 'claws', 'jaws'],
  hook: 'a pine-cone abdomen and folded raptor arms made of pine-needle bundles',
  k: 0.86,
  dx: 8,
});

const knotscythe = form({
  id: 'knotscythe',
  family,
  plan: 'mantid',
  cls: 'l',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        [
          [
            [-26, -84],
            [-60, -60],
            [-80, -6],
          ],
          [
            [-4, -88],
            [22, -60],
            [34, -6],
          ],
        ],
        8.5,
        false,
      ),
    ),
    pc('armF', 'armF', 1, ...raptor([14, -178], [70, -170], [96, -232], 3, 11)),
    px('tail', 'tail1', 2, { ...cone, role: 'hook' }, ...abdomen(-74, -100, 68, 38, 4)),
    pc(
      'body',
      'body',
      3,
      ca('base', -14, -90, 18, -196, 21, 14),
      lichen([-12, -124], [-30, -136], 22),
      lichen([0, -158], [-18, -170], 18),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...legs(
        [
          [
            [-12, -86],
            [-44, -54],
            [-58, -6],
          ],
          [
            [8, -94],
            [42, -60],
            [60, -6],
          ],
        ],
        8,
        true,
      ),
    ),
    px(
      'crest',
      'crest',
      5,
      { role: 'feature' },
      ...feathers('accent', [24, -238], 185, 300, 7, 74, 15, { shrink: 0.2 }),
      sub(tuft('extra', [8, -232], [-24, -270], 4, 34), 0.45),
    ),
    px('arm', 'armN', 6, { role: 'feature' }, ...raptor([16, -170], [88, -160], [122, -226], 4, 13)),
    pc('head', 'head', 7, ...head(34, -222, 0.95, 8)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [14, -233],
      [54, -235],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [34, -222],
  mouth: [42, -196],
  center: [-20, -110],
  motion: motion('sway', 'strike', 0.35, 0.025),
  anatomy: ['legs', 'claws', 'jaws'],
  hook: 'a pine-cone abdomen, needle-bundle scythes raised high and a hood of needles and lichen',
  k: 0.79,
});

export default {
  provenance: provenance('content/families/knotnymph/brief.ts', 'P07', 1),
  arts: [knotnymph, knotprowl, knotscythe],
} satisfies FormArtModule;
