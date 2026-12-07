import type { FormArtModule } from '../../../src/contracts/art';
import { ca, el, form, lf, limb, lw, motion, pa, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'zastrusk';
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
    thigh: t,
    shin: t * 0.72,
    fill: 'base',
    foot: 'paw',
    footFill: 'extra',
    toes: 3,
    footLen: t * 2,
  });

/** A frost-rimed wool fringe hanging from a line (x, y) points: each lock a soft tuft. */
const fringe = (pts: [number, number, number][], fill: 'base' | 'second' = 'second') =>
  pts.map(([x, y, l]) => sub(tuft(fill, [x, y - 6], [x - 4, y + l], 3, l * 0.9), 0.45));

const zastrusk = form({
  id: 'zastrusk',
  family,
  plan: 'heavy',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    px('legsF', 'legFF', 1, fur, ...leg([36, -80], [40, -44], [40, -16], 20), ...leg([-80, -84], [-86, -46], [-82, -16], 21)),
    px(
      'tail',
      'tail1',
      2,
      fur,
      ca('base', -110, -112, -126, -84, 7, 5),
      sub(tuft('extra', [-125, -88], [-130, -62], 3, 14), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'second', depth: 0.16 } },
      pa(
        'base',
        'M-118 -96C-120 -130 -92 -152 -50 -156C-14 -160 14 -182 44 -180C70 -178 86 -152 90 -120L86 -66C60 -52 20 -50 -20 -52C-60 -52 -96 -56 -112 -66C-118 -74 -118 -86 -118 -96Z',
      ),
      lw('M-60 -140Q-50 -110 -56 -80', 0.6),
      lw('M10 -160Q22 -128 16 -96', 0.6),
      lw('M-96 -120Q-86 -100 -90 -78', 0.5),
    ),
    px(
      'wool',
      'body',
      3.5,
      { surface: 'fur', role: 'feature' },
      ...fringe([
        [-96, -62, 22],
        [-70, -56, 26],
        [-42, -54, 28],
        [-12, -54, 28],
        [16, -56, 26],
      ]),
      sub(tuft('base', [-20, -170], [10, -196], 4, 50), 0.45),
      sub(tuft('base', [30, -178], [52, -200], 4, 44), 0.45),
    ),
    px('legs', 'legFN', 4, fur, ...leg([54, -78], [60, -42], [58, -16], 22), ...leg([-62, -82], [-68, -44], [-62, -16], 23)),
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
          [72, -64, 30],
          [92, -50, 24],
        ],
        'second',
      ),
      sub(el('second', 144, -60, 16, 14, -20), 0.5),
      lw('M128 -48Q140 -44 154 -54', 0.8),
      lw('M146 -72Q150 -70 152 -66', 0.7),
      lw('M88 -126Q98 -110 96 -92', 0.5),
    ),
    px(
      'ear',
      'earN',
      6,
      fur,
      lf('base', 70, -142, 62, -176, 16, -3),
      sub(lf('second', 69, -148, 63, -170, 8, -3), 0.4),
    ),
    px(
      'horns',
      'crest',
      7,
      { surface: 'glossy', role: 'hook' },
      pa('accent', 'M126 -96C130 -120 146 -152 178 -178C170 -150 160 -120 150 -88Z'),
      lw('M134 -98L170 -168', 0.6),
      lw('M140 -118L152 -116', 0.5),
      lw('M146 -136L158 -134', 0.5),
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
    size: 19,
    lidFill: 'extra',
  },
  head: [100, -96],
  mouth: [148, -50],
  center: [-14, -104],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['legs', 'jaws', 'horns', 'tail'],
  hook: 'a long, flat, forward-swept horn of faceted glacier ice above a low shaggy rhinoceros head',
  k: 0.8,
  dx: -6,
});

export default {
  provenance: provenance('content/families/zastrusk/brief.ts', 'p16', 2),
  arts: [zastrusk],
} satisfies FormArtModule;
