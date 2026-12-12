import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, form, limb, ln, lw, motion, pa, po, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'dolmenhide';
/** Lilac-grey stone, pale lime stockings and horns, moss in the joints, dark hooves and nose. */
const palette = { base: '#8C8798', second: '#E2DACA', accent: '#7FAA4E', extra: '#3C3742' };
const stone = { surface: 'stone' } as const;
type XY = [number, number];

/** The ridge of the back, rump to withers, and the joint lines below it (two courses of blocks). */
const TOP: XY[] = [
  [-118, -112],
  [-84, -144],
  [-48, -162],
  [-12, -176],
  [24, -184],
  [56, -160],
  [80, -110],
];
const MID: XY[] = [
  [-112, -80],
  [-78, -110],
  [-50, -120],
  [-6, -136],
  [22, -132],
  [52, -122],
  [74, -84],
];
/** The lower course is staggered: its joints fall between the joints above. */
const LOW: XY[] = [
  [-100, -54],
  [-62, -70],
  [-26, -82],
  [8, -90],
  [40, -88],
  [64, -64],
];
/** How far each ridge block stands proud of the hide, so the ridge steps irregularly. */
const PROUD = [4, 10, 2, 12, 6, 9];

/** A fitted block between two joint lines, columns i and i + 1, with a bulge `up` on its top edge. */
function block(a: XY[], b: XY[], i: number, up: number) {
  const [p, q, s, t] = [a[i], a[i + 1], b[i + 1], b[i]] as [XY, XY, XY, XY];
  const m: XY = [(p[0] + q[0]) / 2 + 3, (p[1] + q[1]) / 2 - up];
  return sub(
    po('base', p[0], p[1] - up * 0.4, m[0], m[1], q[0], q[1] - up * 0.4, s[0], s[1], t[0], t[1]),
    0.55,
  );
}

/** A staggered lower block: its top edge runs along MID across one upper joint. */
function lowBlock(j: number) {
  const a = MID[j] as XY;
  const b = MID[j + 1] as XY;
  const c = MID[j + 2] ?? b;
  const l0 = (j === 0 ? [a[0] + 4, a[1] + 8] : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]) as XY;
  const l1 = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2] as XY;
  const [p, q] = [LOW[j], LOW[j + 1]] as [XY, XY];
  return sub(po('base', l0[0], l0[1], b[0], b[1], l1[0], l1[1], q[0], q[1], p[0], p[1]), 0.55);
}

/** A stone leg: haunch, a pillar shin, a pale stocking and a dark hoof. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number) => [
  ...limb({ hip, knee, ankle, thigh: t, shin: t * 0.76, fill: 'base', foot: 'hoof', footFill: 'extra' }),
  sub(ca('second', knee[0], knee[1] + 16, ankle[0], ankle[1] - 2, t * 0.52, t * 0.5), 0.45),
];

/** A moss tuft hanging from a joint. */
const moss = (x: number, y: number, s: number) =>
  sub(tuft('accent', [x, y - 4], [x - 2, y + s], 3, s * 1.3), 0.4);

const outline = [...TOP, [76, -62], [30, -48], [-40, -46], [-106, -52]]
  .map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`)
  .join('');

const dolmenhide = form({
  id: 'dolmenhide',
  family,
  plan: 'heavy',
  cls: 'colossal',
  palette,
  surface: 'stone',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      stone,
      ...leg([40, -84], [46, -46], [44, -14], 24),
      ...leg([-84, -84], [-92, -46], [-86, -14], 25),
    ),
    px(
      'tail',
      'tail1',
      2,
      stone,
      ca('base', -108, -96, -124, -54, 9, 7),
      sub(tuft('extra', [-124, -60], [-126, -30], 3, 18), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'stone', role: 'hook' },
      pa('base', `${outline}Z`),
      ...PROUD.map((u, i) => block(TOP, MID, i, u)),
      ...[0, 1, 2, 3, 4].map(lowBlock),
      moss(-50, -120, 16),
      moss(22, -132, 18),
      moss(-78, -110, 14),
      moss(52, -122, 14),
    ),
    px(
      'legs',
      'legFN',
      4,
      stone,
      ...leg([56, -80], [62, -44], [60, -14], 26),
      ...leg([-66, -82], [-74, -44], [-66, -14], 27),
    ),
    px(
      'horn',
      'earN',
      5,
      { surface: 'glossy', role: 'feature' },
      pa('second', 'M80 -112C62 -136 78 -162 106 -162C92 -152 88 -138 98 -118Z'),
      lw('M78 -130Q84 -128 90 -132', 0.6),
      lw('M82 -146Q88 -142 94 -148', 0.6),
    ),
    px(
      'head',
      'head',
      6,
      stone,
      pa('base', 'M64 -104L100 -118L124 -100L132 -64L122 -34L92 -30L70 -50Z'),
      sub(po('base', 70, -112, 104, -124, 128, -100, 102, -92, 72, -96), 0.55),
      sub(
        pa('second', 'M100 -62C116 -68 132 -62 134 -48C134 -36 124 -30 110 -30C98 -30 92 -40 94 -50Z'),
        0.5,
      ),
      lw('M120 -54Q126 -56 128 -50', 0.7),
      ln('M100 -38Q112 -34 126 -38'),
      lw('M76 -86L84 -60', 0.6),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [96, -82],
      [114, -84],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [100, -76],
  mouth: [124, -40],
  center: [-14, -110],
  motion: motion('breathe', 'slam', 0.25, 0.02),
  anatomy: ['legs', 'jaws', 'horns', 'tail'],
  hook: 'a hide of tight-fitted many-sided stone blocks rising into a stepped shoulder hump',
  batch: 'p03',
  k: 0.89,
  dx: -2,
  dy: -1.5,
});

export default {
  provenance: provenance('content/families/dolmenhide/brief.ts', 'p03', 1),
  arts: growingStages(
    [dolmenhide],
    ['megalith', 14, 0.9272, 2, 0, 'm'],
    ['cairnlet', 14, 0.9953, 2, 0, 'xs'],
  ),
} satisfies FormArtModule;
