import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  lf,
  limb,
  ln,
  mk,
  motion,
  muzzle,
  pa,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'kryokit';
/** Icy pale-blue fur, slate legs, mask, saddle and tail, ice-white claws and band, a dark nose. */
const palette = { base: '#A9CFE0', second: '#4E687E', accent: '#EAF7FC', extra: '#26303F' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];

/** A short slate leg on a broad plantigrade paw with long ice claws (`cl` long; 0 hides them). */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, foot: number, cl = 0): Prim[] => {
  const front = ankle[0] + foot * 0.72;
  const h = Math.max(11, t * 0.9);
  return [
    ...limb({
      hip,
      knee,
      ankle,
      thigh: t * 0.8,
      shin: t * 0.72,
      fill: 'second',
      foot: 'paw',
      toes: 3,
      footLen: foot,
    }),
    ...(cl
      ? claws(
          'accent',
          [
            [front - 4, -h * 0.8],
            [front - foot * 0.2, -h * 0.72],
            [front - foot * 0.38, -h * 0.66],
          ],
          cl,
          10,
          0.3,
        )
      : []),
  ];
};

/** A small rounded wolverine ear with a slate inner ear. */
const ear = (x: number, y: number, r: number): Prim[] => [
  el('base', x, y, r, r * 0.86),
  mk(el('second', x + 2, y + 2, r * 0.55, r * 0.45)),
];

/** A bushy tail: a slate brush with a tufted tip. */
const tail = (root: XY, tip: XY, w: number): Prim[] => [
  lf('second', root[0], root[1], tip[0], tip[1], w, -10),
  sub(
    tuft(
      'second',
      [tip[0] * 0.3 + root[0] * 0.7, tip[1] * 0.3 + root[1] * 0.7],
      [tip[0] - 6, tip[1] - 8],
      3,
      w * 0.8,
    ),
    0.45,
  ),
];

/**
 * Broad, flat wolverine head: a dark slate face and short muzzle under a pale forehead band that
 * runs back towards the ear, with shaggy cheek tufts behind the jaw.
 */
const head = (x: number, y: number, r: number): Prim[] => [
  el('second', x, y, r * 1.22, r * 0.82, -4),
  mk(
    pa(
      'base',
      `M${x - r * 1.3} ${y - r * 0.1}C${x - r * 0.8} ${y - r * 0.9} ${x + r * 0.5} ${y - r} ${x + r * 1.1} ${y - r * 0.55}L${x + r * 1.1} ${y - r * 0.3}C${x + r * 0.4} ${y - r * 0.62} ${x - r * 0.6} ${y - r * 0.5} ${x - r * 1.3} ${y + r * 0.3}Z`,
    ),
  ),
  ...muzzle('second', x + r * 0.95, y + r * 0.22, r * 0.4, r * 0.3, { nose: 'extra', rot: -4 }),
  sub(tuft('second', [x - r * 0.6, y + r * 0.5], [x - r * 0.9, y + r * 1.05], 3, r * 0.8), 0.45),
];

/** Shaggy tufts hanging along the belly line (x positions on the belly at y), pointing down and back. */
const belly = (y: number, xs: number[], len: number): Prim[] =>
  xs.map((x) => sub(tuft('base', [x, y - 6], [x - len * 0.3, y + len * 0.7], 3, len * 1.1), 0.45));

/** Shaggy tufts on the backs of the near legs. */
const hocks = (pts: XY[], len: number): Prim[] =>
  pts.map(([x, y]) => sub(tuft('second', [x, y], [x - len, y + len * 0.4], 3, len * 0.9), 0.45));

/** Frost-tipped guard hairs on the shoulders. */
const frost = (pts: XY[], len: number): Prim[] =>
  pts.map(([x, y]) => sub(tuft('accent', [x, y + 6], [x - len * 0.4, y - len], 3, len * 0.9), 0.45));

/**
 * The wolverine body: a long, low back arching highest at the hips. `sh` is the shoulder height,
 * `hip` the hip height, `x0`/`x1` the rump and chest, `by` the belly line.
 */
const trunk = (x0: number, x1: number, hip: number, sh: number, by: number): string =>
  `M${x0} ${by - 26}C${x0 - 4} ${hip + 24} ${x0 + 24} ${hip} ${x0 + 56} ${hip}C${x0 + 110} ${hip} ${x1 - 40} ${sh} ${x1 - 14} ${sh + 14}C${x1 + 10} ${sh + 28} ${x1 + 10} ${by - 10} ${x1 - 10} ${by}C${x1 - 60} ${by + 6} ${x0 + 40} ${by + 6} ${x0 + 12} ${by - 4}C${x0 + 2} ${by - 10} ${x0} ${by - 18} ${x0} ${by - 26}Z`;

/**
 * The slate saddle over the back; below it the pale side stripe runs from the shoulder along the
 * flank and up over the rump to the tail base (the slate lower flank is the piece's belly).
 */
const saddle = (x0: number, x1: number, hip: number, sh: number, w: number): Prim =>
  mk(
    pa(
      'second',
      `M${x0 + 26} ${hip + w * 0.9}C${x0 + 20} ${hip - 8} ${x0 + 40} ${hip - 6} ${x0 + 60} ${hip - 6}C${x0 + 110} ${hip - 6} ${x1 - 40} ${sh - 6} ${x1 - 6} ${sh + 10}L${x1 - 20} ${sh + w}C${x1 - 60} ${sh + w * 0.6} ${x0 + 110} ${hip + w} ${x0 + 60} ${hip + w}C${x0 + 44} ${hip + w} ${x0 + 34} ${hip + w * 1.2} ${x0 + 26} ${hip + w * 0.9}Z`,
    ),
  );

/** A frost-faceted ice shard: a tall hexagonal crystal with one facet seam. */
const shard = (x: number, y: number, h: number, w: number, lean: number): Prim[] => [
  sub(
    po(
      'accent',
      x - w,
      y,
      x - w * 0.8 + lean * 0.6,
      y - h * 0.7,
      x + lean,
      y - h,
      x + w * 0.8 + lean * 0.6,
      y - h * 0.7,
      x + w,
      y,
    ),
    0.5,
  ),
  ln(`M${x + lean * 0.3} ${y - 2}L${x + lean} ${y - h + 4}`),
];

const kryokit = form({
  id: 'kryokit',
  family,
  plan: 'quadruped',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    px('tail', 'tail1', 1, fur, ...tail([-56, -34], [-118, -52], 38)),
    px('legsB', 'legBF', 2, fur, ...leg([-50, -52], [-34, -30], [-26, -14], 18, 36)),
    px('legsF', 'legFF', 3, fur, ...leg([2, -92], [4, -52], [4, -14], 15, 32)),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.2 } },
      pa(
        'base',
        'M-62 -22C-86 -60 -74 -112 -34 -132C-2 -148 32 -134 40 -102C48 -70 38 -34 20 -18C0 -6 -42 -4 -62 -22Z',
      ),
      ...frost([[10, -122]], 20),
    ),
    px(
      'legs',
      'legFN',
      5,
      { ...fur, role: 'hook' },
      ...leg([-40, -50], [-20, -32], [-10, -14], 22, 40, 14),
      ...leg([18, -92], [24, -52], [26, -14], 16, 36, 15),
    ),
    px('ear', 'earN', 6, fur, ...ear(-2, -180, 15)),
    px('head', 'head', 7, fur, ...head(30, -148, 40)),
  ],
  eyes: {
    style: 'round',
    at: [
      [34, -153],
      [57, -155],
    ],
    size: 25,
    iris: 'second',
  },
  head: [30, -148],
  mouth: [72, -134],
  center: [-18, -76],
  motion: motion('breathe', 'pounce', 0.5, 0.035),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'broad slate paws with long ice-white claws, on a round cub sitting up on its haunches',
  dx: 10,
});

const kryoprowl = form({
  id: 'kryoprowl',
  family,
  plan: 'quadruped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      fur,
      ...leg([32, -58], [42, -36], [40, -14], 20, 44),
      ...leg([-70, -64], [-80, -38], [-72, -14], 20, 44),
    ),
    px('tail', 'tail1', 2, fur, ...tail([-100, -104], [-118, -176], 44)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.24 } },
      pa('base', trunk(-108, 62, -140, -114, -42)),
      saddle(-108, 62, -140, -114, 18),
      ...belly(-42, [-82, -48, -14, 18], 22),
      ...frost(
        [
          [22, -118],
          [42, -110],
        ],
        24,
      ),
    ),
    px(
      'legs',
      'legFN',
      5,
      { ...fur, role: 'hook' },
      ...leg([46, -54], [54, -34], [56, -14], 21, 50, 20),
      ...leg([-54, -60], [-64, -34], [-56, -14], 22, 50, 17),
      ...hocks(
        [
          [-72, -38],
          [32, -36],
        ],
        16,
      ),
    ),
    px('ear', 'earN', 6, fur, ...ear(62, -104, 15)),
    px('head', 'head', 7, fur, ...head(94, -74, 33)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [98, -79],
      [118, -81],
    ],
    size: 23,
    iris: 'second',
    lidFill: 'second',
  },
  head: [94, -74],
  mouth: [130, -62],
  center: [-20, -86],
  motion: motion('breathe', 'pounce', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'broad slate paws with long ice claws, on a long hip-high arched back with a pale side stripe',
  k: 0.84,
  dx: 0,
});

/** A raised foreleg: upper arm and forearm to a broad slate paw, ice claws splayed forward and down. */
const arm = (sh: XY, el0: XY, paw: XY, t: number, cl: number, ang: number): Prim[] => [
  sub(el('second', (sh[0] + el0[0]) / 2, (sh[1] + el0[1]) / 2, t * 1.5, t, 30), 0.55),
  ca('second', el0[0], el0[1], paw[0], paw[1], t * 0.8, t * 0.7),
  sub(el('second', paw[0] + 4, paw[1] + 2, t * 1.15, t * 0.85, ang), 0.5),
  ...claws(
    'accent',
    [
      [paw[0] + t * 0.9, paw[1] - t * 0.3],
      [paw[0] + t * 0.8, paw[1] + t * 0.3],
      [paw[0] + t * 0.4, paw[1] + t * 0.8],
    ],
    cl,
    ang + 30,
    0.3,
  ),
];

const kryofang = form({
  id: 'kryofang',
  family,
  plan: 'quadruped',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    px('tail', 'tail1', 1, fur, ...tail([-62, -44], [-136, -16], 44)),
    px('legsB', 'legBF', 2, fur, ...leg([-56, -66], [-40, -40], [-46, -16], 26, 52)),
    px('armF', 'legFF', 3, fur, ...arm([6, -150], [50, -140], [84, -150], 15, 26, -10)),
    px(
      'ice',
      'crest',
      4,
      { surface: 'glossy', role: 'feature' },
      ...shard(-84, -82, 32, 11, -22),
      ...shard(-80, -114, 48, 13, -28),
      ...shard(-64, -146, 52, 14, -26),
      ...shard(-40, -172, 42, 13, -20),
      ...shard(-14, -192, 30, 11, -12),
    ),
    px(
      'body',
      'body',
      5,
      { ...fur, belly: { fill: 'second', depth: 0.22 } },
      pa(
        'base',
        'M-70 -22C-100 -60 -94 -132 -56 -170C-30 -196 8 -210 30 -192C52 -172 48 -124 34 -90C20 -54 -4 -22 -36 -14C-50 -10 -62 -12 -70 -22Z',
      ),
      mk(pa('second', 'M-88 -60C-94 -120 -66 -168 -22 -194L-8 -180C-48 -158 -68 -118 -68 -62Z')),
      ...frost(
        [
          [28, -164],
          [38, -136],
        ],
        24,
      ),
    ),
    px(
      'legs',
      'legBN',
      6,
      { ...fur, role: 'hook' },
      ...leg([-34, -64], [-6, -40], [-10, -16], 30, 62, 22),
      ...hocks([[-40, -34]], 18),
    ),
    px('arm', 'legFN', 7, fur, ...arm([18, -134], [52, -110], [88, -112], 17, 28, 14)),
    px('ear', 'earN', 8, fur, ...ear(18, -230, 15)),
    px('head', 'head', 9, fur, ...head(48, -202, 32)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [52, -207],
      [71, -209],
    ],
    size: 23,
    iris: 'second',
    lidFill: 'second',
  },
  head: [48, -202],
  mouth: [84, -190],
  center: [-24, -110],
  motion: motion('breathe', 'slam', 0.32, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'reared up on its hind legs, huge slate forepaws raised with long ice claws, an ice-shard ridge down its back',
  k: 0.9,
  dx: 14,
});

export default {
  provenance: provenance('content/families/kryokit/brief.ts', 'P07', 1),
  arts: [kryokit, kryoprowl, kryofang],
} satisfies FormArtModule;
