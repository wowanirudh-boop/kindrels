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

/** Broad wolverine head: a pale brow band over a dark slate face and a short dark muzzle. */
const head = (x: number, y: number, r: number): Prim[] => [
  el('base', x, y, r * 1.08, r),
  mk(
    pa(
      'second',
      `M${x - r * 0.5} ${y + r * 0.2}C${x - r * 0.2} ${y - r * 0.4} ${x + r * 0.7} ${y - r * 0.5} ${x + r * 1.1} ${y - r * 0.15}L${x + r * 1.1} ${y + r}L${x - r * 0.4} ${y + r}Z`,
    ),
  ),
  ...muzzle('second', x + r * 0.78, y + r * 0.34, r * 0.42, r * 0.3, { nose: 'extra', rot: -6 }),
];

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
      ...leg([16, -58], [22, -34], [22, -14], 15, 34),
      ...leg([-64, -58], [-72, -34], [-66, -14], 15, 34),
    ),
    px('tail', 'tail1', 2, fur, ...tail([-76, -86], [-116, -136], 42)),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -22, -72, 66, 48),
      sub(tuft('base', [-60, -100], [-84, -110], 3, 26), 0.45),
    ),
    px('ear', 'earN', 4, fur, ...ear(16, -168, 16)),
    px(
      'legs',
      'legFN',
      5,
      { ...fur, role: 'hook' },
      ...leg([34, -54], [40, -32], [42, -14], 17, 40, 16),
      ...leg([-48, -54], [-56, -32], [-50, -14], 17, 40, 14),
    ),
    px('head', 'head', 6, fur, ...head(52, -130, 50), sub(tuft('base', [8, -108], [-8, -92], 3, 26), 0.45)),
  ],
  eyes: {
    style: 'round',
    at: [
      [52, -140],
      [78, -142],
    ],
    size: 28,
    iris: 'second',
  },
  head: [52, -130],
  mouth: [100, -106],
  center: [-22, -72],
  motion: motion('breathe', 'pounce', 0.5, 0.035),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'broad slate paws with long ice-white claws, on a round masked cub',
  k: 0.92,
  dx: 4,
});

/** The slate side band from shoulder to haunch, edged with frost-white guard hairs. */
const band = (d: string, frost: [XY, XY][]): Prim[] => [
  mk(pa('second', d)),
  ...frost.map(([b, t]) => sub(tuft('accent', b, t, 3, 22), 0.45)),
];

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
      ...leg([28, -60], [38, -36], [36, -14], 17, 42),
      ...leg([-74, -60], [-86, -36], [-78, -14], 17, 42),
    ),
    px('tail', 'tail1', 2, fur, ...tail([-92, -96], [-114, -158], 44)),
    px(
      'body',
      'body',
      3,
      fur,
      pa(
        'base',
        'M-108 -70C-110 -124 -74 -150 -30 -148C14 -146 56 -124 68 -96C76 -66 50 -40 -14 -40C-74 -40 -108 -48 -108 -70Z',
      ),
      ...band('M-108 -84C-60 -114 10 -118 62 -100C68 -92 66 -86 60 -84C10 -100 -56 -96 -106 -66Z', []),
      sub(tuft('base', [-80, -50], [-90, -28], 3, 28), 0.45),
      sub(tuft('base', [-36, -44], [-40, -22], 3, 30), 0.45),
      sub(tuft('base', [4, -46], [4, -24], 3, 26), 0.45),
      sub(tuft('base', [-60, -140], [-84, -150], 3, 30), 0.45),
    ),
    px('ear', 'earN', 4, fur, ...ear(48, -130, 14)),
    px(
      'legs',
      'legFN',
      5,
      { ...fur, role: 'hook' },
      ...leg([44, -58], [54, -34], [56, -14], 19, 48, 20),
      ...leg([-58, -58], [-70, -34], [-62, -14], 19, 48, 17),
    ),
    px('head', 'head', 6, fur, ...head(80, -100, 36), sub(tuft('base', [48, -112], [36, -96], 3, 22), 0.45)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [82, -108],
      [102, -110],
    ],
    size: 22,
    iris: 'second',
    lidFill: 'second',
  },
  head: [80, -100],
  mouth: [114, -82],
  center: [-14, -90],
  motion: motion('breathe', 'pounce', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'broad slate paws with long ice claws; a pale ice band now runs along each flank under a slate saddle',
  k: 0.9,
  dx: 6,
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
      ...leg([30, -66], [44, -40], [42, -16], 22, 50),
      ...leg([-74, -66], [-88, -40], [-80, -16], 22, 50),
    ),
    px('tail', 'tail1', 2, fur, ...tail([-100, -96], [-126, -156], 48)),
    px(
      'ice',
      'crest',
      3,
      { surface: 'glossy', role: 'feature' },
      ...shard(-58, -156, 44, 13, -6),
      ...shard(-26, -162, 60, 15, -2),
      ...shard(6, -158, 46, 14, 4),
      ...shard(34, -144, 32, 11, 8),
    ),
    px(
      'body',
      'body',
      4,
      fur,
      pa(
        'base',
        'M-112 -80C-114 -140 -70 -166 -24 -164C24 -160 66 -134 76 -100C84 -68 54 -44 -12 -44C-76 -44 -112 -54 -112 -80Z',
      ),
      ...band('M-114 -92C-60 -128 14 -132 68 -110C74 -100 72 -94 66 -92C14 -112 -58 -108 -112 -76Z', []),
      sub(tuft('base', [-84, -54], [-94, -30], 3, 30), 0.45),
      sub(tuft('base', [-38, -48], [-42, -24], 3, 32), 0.45),
      sub(tuft('base', [6, -50], [6, -26], 3, 28), 0.45),
    ),
    px('ear', 'earN', 5, fur, ...ear(72, -118, 14)),
    px(
      'legs',
      'legFN',
      6,
      { ...fur, role: 'hook' },
      ...leg([52, -64], [64, -38], [66, -16], 24, 56, 24),
      ...leg([-58, -64], [-72, -38], [-62, -16], 24, 56, 20),
    ),
    px('head', 'head', 7, fur, ...head(102, -88, 38), sub(tuft('base', [70, -92], [58, -72], 3, 26), 0.45)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [104, -96],
      [124, -98],
    ],
    size: 24,
    iris: 'second',
    lidFill: 'second',
  },
  head: [102, -88],
  mouth: [136, -68],
  center: [-14, -100],
  motion: motion('breathe', 'slam', 0.32, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'huge slate paws with long ice claws; head low, flank band, and a ridge of ice shards along the back',
  k: 0.8,
  dx: -2,
});

export default {
  provenance: provenance('content/families/kryokit/brief.ts', 'P07', 1),
  arts: [kryokit, kryoprowl, kryofang],
} satisfies FormArtModule;
