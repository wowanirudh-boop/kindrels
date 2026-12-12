import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, form, lf, limb, lw, motion, pa, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'zastrino';
/** Russet-ginger wool, pale frost tips on the fringe, glacier-ice horns, dark umber hide, snout and feet. */
const palette = { base: '#A45F33', second: '#EFE6DA', accent: '#9FE8F6', extra: '#4A3024' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];

/** A short pillar leg on a broad three-toed foot with dark nails. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t * 0.8,
    shin: t * 0.72,
    fill: 'base',
    foot: 'paw',
    footFill: 'extra',
    toes: 3,
    footLen: t * 2,
  });

/** A thick russet wool fringe hanging from a line of (x, y, length) points, each lock tipped with frost. */
const fringe = (pts: [number, number, number][]) =>
  pts.flatMap(([x, y, l]) => [
    sub(tuft('base', [x, y - 8], [x - 8, y + l], 3, l * 0.85), 0.45),
    sub(tuft('second', [x - 6, y + l * 0.62], [x - 9, y + l * 0.95], 3, l * 0.42), 0.35),
  ]);

/**
 * The mane: long russet locks rising off the shoulder hump and swept back towards the tail
 * (x, y, length), each tipped white with hoar frost, so the hump carries a frosted crest.
 */
const mane = (pts: [number, number, number][]): Prim[] =>
  pts.flatMap(([x, y, l]) => {
    const tx = x - l * 0.9;
    const ty = y - l * 0.5;
    return [
      sub(lf('base', x, y + 8, tx, ty, l * 0.44, -5), 0.4),
      sub(lf('second', x - l * 0.4, y - l * 0.2, tx, ty, l * 0.32, -3), 0.35),
    ];
  });

const zastrino = form({
  id: 'zastrino',
  family,
  plan: 'heavy',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      fur,
      ...leg([36, -80], [40, -44], [40, -16], 20),
      ...leg([-64, -84], [-70, -46], [-66, -16], 21),
    ),
    px(
      'tail',
      'tail1',
      2,
      fur,
      ca('base', -96, -116, -110, -86, 11, 10),
      sub(tuft('extra', [-110, -90], [-114, -62], 3, 18), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'second', depth: 0.16 } },
      pa(
        'base',
        'M-102 -96C-104 -130 -80 -150 -44 -154C-12 -158 14 -182 44 -180C70 -178 86 -152 90 -120L86 -66C60 -52 20 -50 -20 -52C-56 -52 -84 -56 -96 -66C-102 -74 -102 -86 -102 -96Z',
      ),
      lw('M-60 -136q8 6 4 14q-6 8 2 16', 0.6),
      lw('M0 -150q8 6 4 14q-6 8 2 16q6 8 0 16', 0.6),
      lw('M-86 -116q6 6 2 12q-4 8 2 14', 0.5),
      lw('M40 -150q8 6 4 14q-6 8 2 16', 0.5),
    ),
    px(
      'wool',
      'body',
      3.5,
      { surface: 'fur', role: 'feature' },
      ...fringe([
        [-76, -58, 24],
        [-40, -52, 30],
        [-4, -52, 30],
        [28, -54, 26],
      ]),
      ...mane([
        [-20, -150, 44],
        [20, -166, 52],
        [60, -176, 50],
      ]),
    ),
    px(
      'legs',
      'legFN',
      4,
      fur,
      ...leg([54, -78], [60, -42], [58, -16], 22),
      ...leg([-46, -82], [-52, -44], [-46, -16], 23),
    ),
    px(
      'head',
      'head',
      5,
      fur,
      pa(
        'base',
        'M60 -150C82 -150 104 -126 122 -104C134 -90 150 -82 156 -70C160 -58 152 -44 138 -42C118 -40 100 -46 86 -54C70 -64 58 -84 56 -110Z',
      ),
      ...fringe([
        [76, -66, 32],
        [98, -52, 24],
      ]),
      sub(
        pa('extra', 'M140 -78C150 -78 158 -70 158 -60C158 -50 152 -44 142 -44C146 -54 146 -68 140 -78Z'),
        0.5,
      ),
      lw('M128 -50Q142 -48 156 -56', 0.8),
      lw('M150 -70Q153 -68 154 -64', 0.7),
      lw('M88 -126Q98 -110 96 -92', 0.5),
    ),
    px('ear', 'earN', 6, fur, lf('base', 72, -140, 62, -180, 18, -4), lw('M70 -146Q66 -160 64 -172', 0.6)),
    px(
      'horns',
      'crest',
      7,
      { surface: 'glossy', role: 'hook' },
      pa('accent', 'M124 -94C134 -122 150 -154 184 -186C178 -156 168 -116 152 -84Z'),
      lw('M134 -96C146 -126 160 -152 180 -178', 0.6),
      lw('M138 -110L158 -104', 0.5),
      lw('M148 -130L168 -124', 0.5),
      lw('M160 -150L176 -146', 0.5),
      pa('accent', 'M100 -122C102 -146 112 -172 132 -190C132 -164 128 -138 122 -114Z'),
      lw('M108 -124C112 -146 118 -164 128 -182', 0.5),
      lw('M110 -146L124 -142', 0.5),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [102, -112],
      [114, -114],
    ],
    size: 25,
    lidFill: 'extra',
  },
  head: [100, -96],
  mouth: [148, -50],
  center: [-14, -104],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['legs', 'jaws', 'horns', 'tail'],
  hook: 'two horns of faceted glacier ice, a long forward-swept one and a tall one behind it, under a frost-tipped wool mane on the hump',
  k: 0.74,
  dx: -26,
  batch: 'art2-d',
});

export default {
  provenance: provenance('content/families/zastrino/brief.ts', 'art2-d', 4),
  arts: growingStages([zastrino], ['astrino', 18, 0.9093, 19, -1, 'm'], ['zasplet', 0, 1, 13, -1, 'xs']),
} satisfies FormArtModule;
