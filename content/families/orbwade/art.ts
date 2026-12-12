import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'orbwade';
/** Cream plumage, indigo hood and wingtips, gold crescent bill, periwinkle star dots. */
const palette = { base: '#F3EEE2', second: '#2C2D6E', accent: '#E9B23C', extra: '#B9C6FF' };
const down = { surface: 'fur' } as const;
const stars = (seed: number, n = 6) =>
  ({ surface: 'fur', marking: { kind: 'spots', fill: 'extra', n, size: 0.15, seed } }) as const;
type XY = [number, number];

/** A stilt leg: feathered thigh, tibia, ankle joint, tarsus and long toes (on the ground at y 0). */
function stilt(hip: XY, knee: XY, foot: XY, lifted = false, r = 6) {
  const [fx, fy] = foot;
  const toes = lifted
    ? [
        sub(lf('second', fx - 2, fy, fx + 14, fy + 22, r * 2, 2), 0.45),
        sub(lf('second', fx, fy, fx + 22, fy + 14, r * 2, 2), 0.45),
      ]
    : [
        sub(lf('second', fx - 4, fy - r, fx + 34, fy - r, r * 2, 0), 0.45),
        sub(lf('second', fx + 2, fy - r, fx - 18, fy - r, r * 2, 0), 0.45),
        lw(`M${fx + 4} ${fy - 8}L${fx + 22} ${fy - 6}`, 0.6),
      ];
  return [
    ca('second', hip[0], hip[1], knee[0], knee[1], r + 0.5, r),
    sub(ca('second', knee[0], knee[1], fx, fy - r, r, r), 0.45),
    sub(ci('second', knee[0], knee[1], r + 1.5), 0.45),
    ...toes,
  ];
}

/** The crescent bill: a smooth gold moon-curve from the face to a blunt tip, with a gape seam. */
const bill = (x: number, y: number, s: number) => [
  pa(
    'accent',
    `M${x} ${y - 12 * s}Q${x + 62 * s} ${y - 16 * s} ${x + 58 * s} ${y + 62 * s}Q${x + 50 * s} ${y + 66 * s} ${x + 46 * s} ${y + 60 * s}Q${x + 44 * s} ${y + 10 * s} ${x} ${y + 9 * s}Z`,
  ),
  lw(`M${x + 6 * s} ${y - 1 * s}Q${x + 46 * s} ${y + 2 * s} ${x + 52 * s} ${y + 56 * s}`, 0.7),
  lw(`M${x + 10 * s} ${y - 8 * s}Q${x + 18 * s} ${y - 9 * s} ${x + 24 * s} ${y - 7 * s}`, 0.6),
];

/** Indigo primaries or train: a solid leaf under fanned feathers (so the star dots have a field). */
const plumes = (root: XY, a0: number, a1: number, n: number, len: number, w: number) => {
  const a = (((a0 + a1) / 2) * Math.PI) / 180;
  return [
    lf(
      'second',
      root[0],
      root[1],
      root[0] + Math.cos(a) * len * 0.9,
      root[1] + Math.sin(a) * len * 0.9,
      w * 1.4,
      0,
    ),
    ...feathers('second', root, a0, a1, n, len, w),
  ];
};

/** A folded wing: a teardrop of pale coverts pointing back, scalloped covert rows and seams. */
const wing = (x: number, y: number) => [
  pa(
    'base',
    `M${x} ${y}C${x - 26} ${y - 12} ${x - 78} ${y + 4} ${x - 108} ${y + 32}C${x - 74} ${y + 36} ${x - 30} ${y + 42} ${x - 6} ${y + 34}C${x + 8} ${y + 26} ${x + 10} ${y + 8} ${x} ${y}Z`,
  ),
  sub(
    pa(
      'base',
      `M${x - 2} ${y + 6}C${x - 20} ${y + 2} ${x - 44} ${y + 10} ${x - 60} ${y + 24}Q${x - 46} ${y + 20} ${x - 40} ${y + 30}Q${x - 26} ${y + 22} ${x - 20} ${y + 32}Q${x - 8} ${y + 24} ${x} ${y + 26}C${x + 6} ${y + 18} ${x + 4} ${y + 10} ${x - 2} ${y + 6}Z`,
    ),
    0.5,
  ),
  lw(`M${x - 64} ${y + 28}Q${x - 80} ${y + 26} ${x - 94} ${y + 32}`, 0.6),
];

/** S-neck in cream with the indigo hood running down its upper half, and a throat fold seam. */
const neck = (pts: [number, number, number][]) => {
  const [mx, my] = pts[1] as [number, number, number];
  return [
    pa('base', tube(pts)),
    mk(pa('second', tube(pts.slice(2)))),
    lw(`M${mx + 6} ${my + 10}Q${mx + 10} ${my} ${mx + 2} ${my - 10}`, 0.6),
  ];
};

const orbwade = form({
  id: 'orbwade',
  family,
  plan: 'wader',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legFF', 1, ...stilt([-22, -114], [-32, -62], [-26, 0])),
    px('tips', 'wingF', 2, stars(3, 6), ...plumes([-40, -130], 164, 184, 3, 78, 22)),
    pc('tail', 'tail1', 2, ...feathers('base', [-62, -136], 172, 192, 3, 36, 16)),
    px('body', 'body', 3, down, el('base', -8, -142, 64, 34, -8), lw('M40 -124Q22 -110 -4 -110', 0.6)),
    pc('legs', 'legFN', 4, ...stilt([8, -114], [-2, -62], [8, 0])),
    px('wing', 'wingN', 5, down, ...wing(34, -164)),
    px(
      'neck',
      'body',
      5,
      down,
      ...neck([
        [28, -158, 17],
        [48, -182, 11],
        [42, -202, 11],
        [54, -220, 13],
      ]),
    ),
    px(
      'head',
      'head',
      6,
      stars(7, 4),
      ci('second', 62, -222, 24),
      sub(lf('second', 46, -226, 20, -236, 14, -4), 0.45),
      sub(lf('second', 46, -220, 22, -222, 12, 4), 0.45),
    ),
    px('bill', 'jaw', 7, { surface: 'glossy', role: 'hook' }, ...bill(78, -222, 1)),
  ],
  eyes: {
    style: 'oval',
    at: [
      [60, -228],
      [73, -229],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [62, -222],
  mouth: [130, -166],
  center: [-8, -142],
  motion: motion('bob', 'strike', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs', 'tail'],
  hook: 'a long gold bill curved like a crescent moon',
  batch: 'P10',
  k: 0.93,
  dx: -4,
});

const orbcrescent = form({
  id: 'orbcrescent',
  family,
  plan: 'wader',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legFF', 1, ...stilt([-24, -116], [-36, -64], [-28, 0], false, 6.8)),
    px('train', 'tail1', 2, stars(11, 6), ...plumes([-56, -134], 118, 148, 4, 128, 24)),
    px('tips', 'wingF', 2, stars(5, 6), ...plumes([-42, -134], 164, 184, 3, 68, 22)),
    px('body', 'body', 3, down, el('base', -10, -146, 66, 36, -12), lw('M40 -126Q22 -112 -6 -112', 0.6)),
    pc('legs', 'legFN', 4, ...stilt([8, -116], [30, -84], [50, -70], true, 6.8)),
    px('wing', 'wingN', 5, down, ...wing(34, -170)),
    px(
      'neck',
      'body',
      5,
      down,
      ...neck([
        [28, -164, 18],
        [50, -194, 11],
        [40, -218, 11],
        [54, -238, 13],
      ]),
    ),
    px(
      'crest',
      'crest',
      5,
      { surface: 'gel', role: 'feature' },
      pa('base', 'M56 -252Q20 -306 -38 -276Q4 -286 40 -238Z'),
      lw('M48 -254Q18 -286 -20 -280', 0.6),
    ),
    px(
      'head',
      'head',
      6,
      stars(9, 4),
      ci('second', 62, -240, 24),
      sub(lf('second', 46, -238, 22, -240, 14, 4), 0.45),
    ),
    px('bill', 'jaw', 7, { surface: 'glossy', role: 'hook' }, ...bill(78, -240, 1.1)),
  ],
  eyes: {
    style: 'oval',
    at: [
      [60, -246],
      [73, -247],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [62, -240],
  mouth: [140, -176],
  center: [-10, -146],
  motion: motion('bob', 'strike', 0.3, 0.025),
  anatomy: ['beak', 'wings', 'legs', 'tail'],
  hook: 'the crescent bill, now under a pale crescent crest plume, with a star-spotted train',
  batch: 'P10',
  k: 0.75,
  dx: 10,
});

export default {
  provenance: provenance('content/families/orbwade/brief.ts', 'P10', 1),
  arts: growingStages([orbwade, orbcrescent], ['orbstride', 0, 0.93, -4, 0, 'm']),
} satisfies FormArtModule;
