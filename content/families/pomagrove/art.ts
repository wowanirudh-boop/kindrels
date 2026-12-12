import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ci,
  claws,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'pomagrove';
/** Moss fur, umber clay and wood, blossom-pink flowers and fruit, ivory claws and muzzle. */
const palette = { base: '#5E8C3A', second: '#8E5F38', accent: '#F28CA8', extra: '#EFE3C2' };
const fur = { surface: 'fur' } as const;

/** A flat-bottomed clay clod on the back, with a dried crack. */
const clod = (x: number, y: number, w: number, h: number, tilt = 0) => [
  sub(
    pa(
      'second',
      `M${x - w} ${y + tilt}Q${x - w} ${y - h} ${x} ${y - h}Q${x + w} ${y - h} ${x + w} ${y - tilt}Z`,
    ),
    0.5,
  ),
  lw(`M${x - w * 0.3} ${y - h * 0.8}L${x - w * 0.05} ${y - h * 0.4}L${x - w * 0.25} ${y - 2}`, 0.7),
];

/** A bough: a tapering wood tube with a leaf pair at its tip. */
const bough = (pts: [number, number, number][], leafA: [number, number], leafB: [number, number]) => {
  const tip = pts[pts.length - 1] as [number, number, number];
  return [
    pa('second', tube(pts)),
    sub(lf('base', tip[0], tip[1], leafA[0], leafA[1], 20, 4), 0.45),
    sub(lf('base', tip[0], tip[1], leafB[0], leafB[1], 18, -4), 0.45),
  ];
};

const pomagrove = form({
  id: 'pomagrove',
  family,
  plan: 'heavy',
  cls: 'xl',
  batch: 'P11',
  palette,
  surface: 'fur',
  pieces: [
    // The mane: fruit boughs growing out of the shoulder hump, swept back.
    px(
      'boughs',
      'crest',
      1,
      { surface: 'matte', role: 'hook' },
      ...bough(
        [
          [60, -132, 10],
          [52, -172, 8],
          [20, -198, 7],
          [-14, -206, 6],
        ],
        [-36, -224],
        [-34, -194],
      ),
      ...bough(
        [
          [30, -152, 10],
          [10, -196, 8],
          [-40, -222, 7],
          [-72, -222, 6],
        ],
        [-96, -238],
        [-96, -210],
      ),
      ...bough(
        [
          [-6, -156, 10],
          [-46, -184, 8],
          [-96, -188, 7],
          [-118, -176, 6],
        ],
        [-138, -188],
        [-134, -158],
      ),
      sub(lf('base', 44, -180, 64, -206, 18, -4), 0.45),
      sub(lf('base', -6, -206, 2, -236, 18, 4), 0.45),
      sub(lf('base', -60, -190, -66, -164, 16, 4), 0.45),
      sub(ci('accent', 30, -194, 9), 0.4),
      sub(ci('accent', -26, -220, 9), 0.4),
      sub(ci('accent', -78, -190, 9), 0.4),
      sub(el('accent', 8, -214, 10, 12), 0.45),
      sub(el('accent', -48, -236, 10, 12), 0.45),
      sub(el('accent', -110, -200, 10, 12), 0.45),
    ),
    pc(
      'legsF',
      'legFF',
      2,
      ...limb({
        hip: [24, -100],
        knee: [38, -58],
        ankle: [34, -18],
        thigh: 20,
        shin: 16,
        fill: 'base',
        toes: 1,
      }),
      ...limb({
        hip: [-92, -84],
        knee: [-80, -48],
        ankle: [-90, -16],
        thigh: 22,
        shin: 17,
        fill: 'base',
        toes: 1,
      }),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      pa(
        'base',
        'M-118 -78C-122 -118 -98 -142 -60 -150C-30 -166 0 -178 30 -170C60 -160 78 -136 84 -104C88 -76 74 -54 46 -50L-84 -48C-106 -50 -116 -60 -118 -78Z',
      ),
      sub(tuft('base', [58, -128], [44, -160], 3, 36), 0.45),
      sub(tuft('base', [28, -148], [10, -180], 3, 40), 0.45),
      sub(tuft('base', [-8, -152], [-30, -180], 3, 38), 0.45),
      sub(tuft('base', [-112, -88], [-128, -70], 3, 26), 0.45),
      ...clod(-90, -114, 22, 22, 6),
      ...clod(-56, -134, 26, 26, 8),
      ...clod(-20, -150, 22, 20, 6),
    ),
    pc(
      'legBN',
      'legBN',
      4,
      ...limb({
        hip: [-70, -86],
        knee: [-56, -48],
        ankle: [-66, -16],
        thigh: 23,
        shin: 19,
        fill: 'base',
        footLen: 52,
        claws: 'extra',
      }),
    ),
    px(
      'head',
      'head',
      5,
      fur,
      el('base', 100, -102, 38, 32, 12),
      el('base', 80, -130, 12, 12),
      mk(el('second', 118, -98, 30, 15, 22)),
      ...muzzle('extra', 138, -78, 26, 16, { nose: 'second', rot: 24 }),
      sub(tuft('base', [72, -84], [54, -58], 4, 36), 0.45),
    ),
    pc(
      'legFN',
      'legFN',
      6,
      ...limb({
        hip: [44, -112],
        knee: [60, -64],
        ankle: [72, -26],
        thigh: 21,
        shin: 19,
        fill: 'base',
        foot: 'none',
      }),
      sub(el('base', 80, -14, 26, 14), 0.5),
      ...claws(
        'extra',
        [
          [98, -26],
          [92, -20],
          [84, -15],
        ],
        26,
        4,
        0.42,
      ),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [104, -110],
      [122, -110],
    ],
    size: 23,
  },
  head: [100, -100],
  mouth: [146, -70],
  center: [-20, -100],
  k: 0.79,
  dx: -8,
  motion: motion('breathe', 'slam', 0.25, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'blossoming fruit boughs growing from the shoulder hump as a swept-back mane, over a back plated with clay clods',
});

export default {
  provenance: provenance('content/families/pomagrove/brief.ts', 'P11', 1),
  arts: growingStages([pomagrove], ['orchardle', 18, 0.9106, 8, 0, 'm'], ['pomapip', 1, 1, -5, 0, 'xs']),
} satisfies FormArtModule;
