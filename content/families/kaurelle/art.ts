import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  jointLeg,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'kaurelle';
/** Indigo wings and fur, a cream ruff and antennae, aurora green and violet curtains. */
const palette = { base: '#3B3F8F', second: '#F1E6CC', accent: '#5EF0B0', extra: '#B57BFF' };

/** An aurora curtain: a wavy band of light hanging from the wing's top edge, tapering as it falls. */
const curtain = (fill: 'accent' | 'extra', x: number, y: number, w: number, h: number, lean: number) =>
  mk(
    pa(
      fill,
      `M${x} ${y}C${x + w * 0.8} ${y + h * 0.25} ${x - w * 0.6 + lean * 0.4} ${y + h * 0.5} ${x + lean * 0.7} ${y + h * 0.75}Q${x + lean} ${y + h} ${x + lean + w * 0.5} ${y + h}C${x + w * 0.9 + lean * 0.6} ${y + h * 0.7} ${x + w * 0.2 + lean * 0.4} ${y + h * 0.5} ${x + w * 1.3} ${y + h * 0.22}L${x + w * 1.2} ${y}Z`,
    ),
  );

/** A feathery antenna: a long narrow comb leaf with its rachis. */
const antenna = (x: number, y: number, tx: number, ty: number, bend: number) => [
  lf('second', x, y, tx, ty, 13, bend),
  lw(
    `M${x} ${y}Q${(x + tx) / 2 + bend * 0.6} ${(y + ty) / 2 - Math.abs(bend) * 0.3} ${tx - (tx - x) * 0.15} ${ty - (ty - y) * 0.15}`,
    0.6,
  ),
];

/** A star speck: a small pale dot with no outline. */
const star = (x: number, y: number, r = 5.5) => ({ ...ci('second', x, y, r), noOutline: true });

const kaurelle = form({
  id: 'kaurelle',
  family,
  plan: 'moth',
  cls: 'xl',
  palette,
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      { surface: 'matte' },
      pa('base', 'M20 -140C34 -200 70 -236 104 -238C112 -200 96 -160 32 -126Z'),
      curtain('accent', 62, -222, 14, 54, 10),
      lw('M28 -140Q60 -180 98 -226', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...jointLeg(
        'base',
        [
          [18, -110],
          [40, -88],
          [44, -62],
        ],
        6.8,
      ),
      ...jointLeg(
        'base',
        [
          [6, -100],
          [16, -76],
          [10, -52],
        ],
        6.8,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'fur' },
      ca('base', -6, -46, 6, -112, 16, 22),
      lw('M-12 -70Q-2 -64 12 -72', 0.6),
      lw('M-12 -86Q0 -80 14 -88', 0.6),
      lw('M-14 -58Q-6 -54 4 -58', 0.6),
    ),
    px(
      'hindwing',
      'wingN',
      4,
      {
        surface: 'matte',
        marking: { kind: 'spots', fill: 'second', n: 6, size: 0.06, seed: 3, area: [0.05, 0.2, 0.8, 0.9] },
      },
      pa(
        'base',
        'M2 -118C-50 -132 -108 -116 -114 -80C-118 -56 -100 -44 -84 -50C-82 -30 -96 -12 -104 -2C-80 -8 -62 -30 -60 -48C-40 -38 -20 -56 -2 -96Z',
      ),
      lw('M-2 -110Q-50 -104 -92 -66', 0.6),
      lw('M-4 -104Q-34 -84 -50 -48', 0.6),
    ),
    px(
      'wing',
      'wingN',
      5,
      { surface: 'matte', role: 'hook' },
      pa(
        'base',
        'M4 -132C-20 -190 -64 -244 -110 -246C-126 -232 -128 -206 -118 -190C-124 -170 -114 -150 -96 -142C-70 -128 -30 -120 4 -120Z',
      ),
      curtain('accent', -104, -240, 20, 90, 18),
      curtain('extra', -74, -230, 18, 88, 20),
      curtain('accent', -46, -208, 14, 72, 18),
      lw('M2 -128L-104 -232', 0.6),
      lw('M2 -126Q-60 -164 -116 -194', 0.6),
      lw('M2 -124Q-56 -136 -104 -148', 0.6),
      star(-90, -214, 6),
      star(-78, -200),
      star(-56, -180, 6),
      star(-30, -156),
      star(-108, -188),
    ),
    px(
      'thorax',
      'body',
      6,
      { surface: 'fur' },
      el('second', 18, -122, 26, 24, -24),
      lw('M2 -110Q8 -104 4 -96', 0.6),
      lw('M14 -104Q20 -98 16 -90', 0.6),
      lw('M28 -104Q34 -100 34 -92', 0.6),
    ),
    px(
      'head',
      'head',
      7,
      { surface: 'fur', role: 'feature' },
      ...antenna(40, -166, 62, -258, 10),
      ...antenna(56, -158, 128, -206, -10),
      ci('base', 42, -146, 22),
      sub(el('extra', 46, -162, 8, 6.5, -10), 0.4),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [44, -144],
      [58, -142],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [42, -146],
  mouth: [62, -134],
  center: [0, -110],
  motion: motion('hover', 'swoop', 0.4, 0.035),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'two pairs of broad indigo wings hung with aurora curtains and star specks',
  k: 0.93,
  dx: -4,
});

export default {
  provenance: provenance('content/families/kaurelle/brief.ts', 'P07', 1),
  arts: growingStages([kaurelle], ['aurachime', 3, 0.9634, 2, 1, 'm'], ['kaurlet', 19, 0.971, -3, 1, 'xs']),
} satisfies FormArtModule;
