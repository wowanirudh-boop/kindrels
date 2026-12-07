import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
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
    px(
      'legsF',
      'legFF',
      1,
      fur,
      ...leg([14, -50], [22, -32], [22, -14], 16, 34),
      ...leg([-62, -54], [-70, -32], [-64, -14], 16, 34),
    ),
    px('tail', 'tail1', 2, fur, ...tail([-82, -84], [-104, -150], 42)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.24 } },
      pa('base', trunk(-96, 44, -118, -100, -40)),
      ...belly(-40, [-70, -36, -2], 20),
      ...frost([[16, -104]], 22),
    ),
    px(
      'legs',
      'legFN',
      5,
      { ...fur, role: 'hook' },
      ...leg([30, -46], [38, -30], [40, -14], 18, 40, 16),
      ...leg([-46, -52], [-54, -30], [-48, -14], 18, 40, 14),
      ...hocks([[-62, -36]], 14),
    ),
    px('ear', 'earN', 6, fur, ...ear(30, -150, 15)),
    px('head', 'head', 7, fur, ...head(62, -118, 44)),
  ],
  eyes: {
    style: 'round',
    at: [
      [66, -124],
      [92, -126],
    ],
    size: 26,
    iris: 'second',
  },
  head: [62, -118],
  mouth: [108, -102],
  center: [-22, -72],
  motion: motion('breathe', 'pounce', 0.5, 0.035),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'broad slate paws with long ice-white claws, on a round, flat-headed cub',
  k: 0.95,
  dx: -2,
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
    px('tail', 'tail1', 2, fur, ...tail([-100, -104], [-118, -180], 46)),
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
    px('ear', 'earN', 6, fur, ...ear(58, -122, 15)),
    px('head', 'head', 7, fur, ...head(86, -94, 33)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [90, -99],
      [110, -101],
    ],
    size: 23,
    iris: 'second',
    lidFill: 'second',
  },
  head: [86, -94],
  mouth: [122, -82],
  center: [-20, -86],
  motion: motion('breathe', 'pounce', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'broad slate paws with long ice claws, on a long hip-high arched back with a pale side stripe',
  k: 0.86,
  dx: 4,
});

const kryofang = form({
  id: 'kryofang',
  family,
  plan: 'quadruped',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      fur,
      ...leg([38, -64], [50, -40], [48, -16], 24, 52),
      ...leg([-78, -70], [-90, -42], [-82, -16], 24, 52),
    ),
    px('tail', 'tail1', 2, fur, ...tail([-104, -110], [-122, -184], 50)),
    px(
      'ice',
      'crest',
      3,
      { surface: 'glossy', role: 'feature' },
      ...shard(-92, -128, 30, 11, -8),
      ...shard(-66, -146, 52, 14, -6),
      ...shard(-38, -150, 38, 13, -2),
      ...shard(-10, -146, 50, 14, 2),
      ...shard(18, -136, 30, 11, 6),
      ...shard(42, -124, 38, 12, 9),
    ),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.24 } },
      pa('base', trunk(-122, 76, -152, -120, -46)),
      saddle(-122, 76, -152, -120, 20),
      ...belly(-46, [-94, -58, -22, 14], 26),
      ...frost(
        [
          [38, -122],
          [60, -112],
        ],
        26,
      ),
    ),
    px(
      'legs',
      'legFN',
      6,
      { ...fur, role: 'hook' },
      ...leg([60, -60], [70, -36], [72, -16], 26, 58, 24),
      ...leg([-62, -66], [-74, -38], [-66, -16], 27, 58, 20),
      ...hocks(
        [
          [-84, -40],
          [46, -40],
        ],
        18,
      ),
    ),
    px('ear', 'earN', 7, fur, ...ear(76, -116, 16)),
    px('head', 'head', 8, fur, ...head(108, -84, 34)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [112, -89],
      [133, -91],
    ],
    size: 24,
    iris: 'second',
    lidFill: 'second',
  },
  head: [108, -84],
  mouth: [144, -72],
  center: [-20, -96],
  motion: motion('breathe', 'slam', 0.32, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'huge slate paws with long ice claws; head low under the arched back, now ridged with staggered ice shards',
  k: 0.78,
  dx: -8,
});

export default {
  provenance: provenance('content/families/kryokit/brief.ts', 'P07', 1),
  arts: [kryokit, kryoprowl, kryofang],
} satisfies FormArtModule;
