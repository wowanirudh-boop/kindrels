import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ci,
  earLeaf,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'leerpine';
/** Inky indigo fur, a cream bib, a near-black mask and gloves, amber eyes. */
const palette = { base: '#3F4582', second: '#F2E3BF', accent: '#1E1A30', extra: '#E3A93E' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
type S = 'base' | 'accent';

const leg = (
  hip: XY,
  knee: XY,
  ankle: XY,
  thigh: number,
  shin: number,
  fill: S = 'base',
  foot: 'paw' | 'sole' = 'paw',
) => limb({ hip, knee, ankle, thigh, shin, fill, foot, toes: 3, claws: 'second' });

/** The plumed tail: a thick tube with a cream brush tip and fur seams. */
const plume = (pts: [number, number, number][], tip: [XY, XY], seams: string[]) => [
  pa('base', tube(pts)),
  sub(tuft('second', tip[0], tip[1], 3, 36), 0.45),
  ...seams.map((d) => lw(d, 0.7)),
];

/** Head: skull, cream muzzle, mask band, cheek tuft. */
const face = (x: number, y: number, rad: number, rot: number) => [
  ci('base', x, y, rad),
  mk(el('accent', x + rad * 0.34, y - rad * 0.12, rad * 0.95, rad * 0.36, -4)),
  ...muzzle('second', x + rad * 0.82, y + rad * 0.22, rad * 0.52, rad * 0.4, { nose: 'accent', rot }),
  sub(tuft('second', [x - rad * 0.2, y + rad * 0.62], [x - rad * 0.35, y + rad * 1.1], 3, rad * 0.6), 0.45),
];

const leerpine = form({
  id: 'leerpine',
  family,
  plan: 'climber',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      { ...fur, role: 'hook' },
      ...plume(
        [
          [-46, -62, 14],
          [-94, -80, 26],
          [-118, -128, 32],
          [-102, -178, 28],
          [-66, -194, 20],
          [-46, -174, 14],
        ],
        [
          [-64, -188],
          [-34, -158],
        ],
        ['M-104 -104Q-96 -130 -106 -158', 'M-86 -84Q-76 -98 -82 -116', 'M-86 -170Q-74 -178 -64 -170'],
      ),
    ),
    px('earF', 'earF', 2, fur, lf('base', 70, -136, 80, -164, 24, 4)),
    px('armF', 'armF', 2, fur, ...leg([22, -74], [14, -42], [22, -12], 11, 10)),
    px('legsF', 'legBF', 2, fur, ...leg([-50, -62], [-66, -38], [-52, -12], 13, 10)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.25 } },
      el('base', -6, -68, 58, 38, -6),
      mk(el('second', 40, -74, 20, 28, -10)),
      lw('M-40 -94Q-20 -102 0 -98', 0.7),
    ),
    px('legs', 'legBN', 4, fur, ...leg([-32, -64], [-46, -36], [-30, -12], 16, 10)),
    px('arm', 'armN', 5, fur, ...leg([36, -72], [46, -42], [46, -12], 12, 10)),
    px('ear', 'earN', 6, fur, ...earLeaf('base', 'second', [42, -134], [36, -164], 26, -4)),
    px('head', 'head', 7, fur, ...face(58, -110, 38, -6)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [60, -116],
      [82, -118],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [58, -110],
  mouth: [94, -96],
  center: [-6, -70],
  motion: motion('sway', 'pounce', 0.5, 0.03),
  anatomy: ['legs', 'tail', 'hands', 'jaws', 'claws'],
  hook: 'a huge plumed tail with a cream tip, curled up behind like a question mark',
  k: 0.88,
  dx: 10,
  dy: -2,
});

const leersable = form({
  id: 'leersable',
  family,
  plan: 'climber',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      { ...fur, role: 'hook' },
      ...plume(
        [
          [-14, -64, 14],
          [-64, -52, 22],
          [-108, -80, 28],
          [-112, -136, 28],
          [-80, -168, 24],
          [-84, -212, 18],
        ],
        [
          [-82, -198],
          [-88, -238],
        ],
        ['M-70 -66Q-90 -72 -100 -92', 'M-98 -116Q-104 -134 -96 -150', 'M-82 -178Q-90 -190 -84 -202'],
      ),
    ),
    px('earF', 'earF', 2, fur, lf('base', 78, -208, 90, -234, 22, 4)),
    px('armF', 'armF', 2, fur, ...leg([40, -158], [76, -166], [100, -184], 11, 10, 'accent')),
    px('legsF', 'legBF', 2, fur, ...leg([-12, -76], [8, -44], [-6, -12], 14, 13, 'base', 'sole')),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.22 } },
      el('base', 12, -112, 72, 38, -58),
      mk(el('second', 38, -144, 18, 34, -58)),
      lw('M-18 -104Q-4 -132 14 -150', 0.7),
    ),
    px('legs', 'legBN', 4, fur, ...leg([-4, -78], [24, -46], [6, -12], 18, 13, 'base', 'sole')),
    px(
      'arm',
      'armN',
      5,
      { ...fur, role: 'feature' },
      ...leg([50, -132], [86, -124], [110, -108], 12, 11, 'accent'),
    ),
    px('ear', 'earN', 6, fur, ...earLeaf('base', 'second', [50, -206], [42, -234], 24, -4)),
    px('head', 'head', 7, fur, ...face(68, -184, 34, -10)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [70, -190],
      [90, -192],
    ],
    size: 22,
    iris: 'extra',
    lid: 0.25,
    tilt: 0.3,
  },
  head: [68, -184],
  mouth: [100, -170],
  center: [12, -112],
  motion: motion('sway', 'pounce', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'hands', 'jaws', 'claws'],
  hook: 'a long plumed tail sweeping up in an S behind a sneaking, tiptoe thief with black gloves',
  k: 0.84,
  dx: 2,
  dy: -2,
});

export default {
  provenance: provenance('content/families/leerpine/brief.ts', 'P08', 1),
  arts: growingStages([leerpine, leersable], ['leerbough', 1, 1, 7, 1, 'm']),
} satisfies FormArtModule;
