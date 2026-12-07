import type { FormArtModule } from '../../../src/contracts/art';
import { ca, form, lf, limb, lw, motion, pa, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'zastrino';
/** Slate wool, pale frost-rimed fringe and snout, glacier-ice horns, dark slate hide and feet. */
const palette = { base: '#7D8FA0', second: '#DCE6EE', accent: '#9FE8F6', extra: '#3C4A5A' };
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

/** A frost-rimed wool fringe hanging from a line (x, y) points: each lock a soft tuft. */
const fringe = (pts: [number, number, number][], fill: 'base' | 'second' = 'base') =>
  pts.map(([x, y, l]) => sub(tuft(fill, [x, y - 8], [x - 8, y + l], 3, l * 0.8), 0.45));

/** Shaggy locks laid along the back, each swept towards the tail (x, y, length). */
const shag = (pts: [number, number, number][]) =>
  pts.map(([x, y, l]) => sub(tuft('second', [x, y + 10], [x - l * 0.9, y - l * 0.4], 3, l * 0.75), 0.45));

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
      lw('M-50 -140Q-40 -110 -46 -80', 0.6),
      lw('M10 -160Q22 -128 16 -96', 0.6),
      lw('M-84 -120Q-74 -100 -78 -78', 0.5),
    ),
    px(
      'wool',
      'body',
      3.5,
      { surface: 'fur', role: 'feature' },
      ...fringe([
        [-84, -60, 20],
        [-58, -54, 26],
        [-30, -52, 30],
        [0, -52, 30],
        [28, -54, 26],
      ]),
      ...shag([
        [-30, -150, 34],
        [2, -162, 38],
        [38, -176, 40],
        [72, -160, 30],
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
      ...fringe(
        [
          [76, -66, 32],
          [98, -52, 24],
        ],
        'base',
      ),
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
      pa('accent', 'M106 -118C108 -132 114 -146 124 -154C124 -140 122 -126 120 -112Z'),
      lw('M112 -120L122 -148', 0.5),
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
  hook: 'a long, flat, forward-swept horn of faceted glacier ice above a low shaggy rhinoceros head',
  k: 0.74,
  dx: -26,
});

export default {
  provenance: provenance('content/families/zastrino/brief.ts', 'p16', 2),
  arts: [zastrino],
} satisfies FormArtModule;
