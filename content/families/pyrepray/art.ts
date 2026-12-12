import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  claws,
  el,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'pyrepray';
/** Flame-orange chitin, pale apricot bands, ember-yellow glow, crimson blossom petals. */
const palette = { base: '#E86A2C', second: '#FBD9A6', accent: '#FFD23F', extra: '#B42A2A' };
const chitin = { surface: 'chitin' } as const;

type XY = [number, number];

/** A walking leg (hip, knee, foot) with a crimson petal lobe hanging from the femur. */
const petalLeg = (pts: XY[], r: number, lobe: number) => {
  const [h, k] = pts as [XY, XY];
  const mx = Math.round((h[0] * 0.4 + k[0] * 0.6) * 10) / 10;
  const my = Math.round((h[1] * 0.4 + k[1] * 0.6) * 10) / 10;
  const out = Math.sign(k[0] - h[0]) || 1;
  return [
    ...jointLeg('base', pts, r),
    sub(lf('extra', mx, my, mx + out * 8, my + lobe * 1.25, lobe, out * -6), 0.45),
  ];
};

/** A teardrop petal (point outwards) as a sub-part. */
const petal = (fill: 'extra' | 'accent' | 'base', a: XY, b: XY, w: number, bend = 0) =>
  sub(lf(fill, a[0], a[1], b[0], b[1], w, bend), 0.45);

/** A blossom shield: a crimson petal with an ember-yellow glowing rim. */
const shield = (a: XY, b: XY, w: number, bend: number) => [
  lf('accent', a[0], a[1], b[0], b[1], w, bend),
  sub(
    lf(
      'extra',
      a[0] + (b[0] - a[0]) * 0.05,
      a[1] + (b[1] - a[1]) * 0.05,
      a[0] + (b[0] - a[0]) * 0.86,
      a[1] + (b[1] - a[1]) * 0.86,
      w * 0.72,
      bend,
    ),
    0.4,
  ),
];

/** Mid and hind walking legs: thin, jointed, knees raised above the abdomen, feet splayed. */
const legPair = (dx: number, r: number, lobes: boolean) => {
  const hind: XY[] = [
    [-18 + dx, -54],
    [-54 + dx, -94],
    [-92 + dx * 2, -6],
  ];
  const mid: XY[] = [
    [4 + dx, -58],
    [34 + dx, -96],
    [58 + dx * 2, -6],
  ];
  return lobes
    ? [...petalLeg(hind, r, 20), ...petalLeg(mid, r, 20)]
    : [...jointLeg('base', hind, r), ...jointLeg('base', mid, r)];
};

/** The long low abdomen with petal flaps along its underside and segment seams. */
const abdomen = (len: number, tip: boolean) => [
  petal('extra', [-28, -40], [-34, -16], 22, 6),
  petal('extra', [-58, -40], [-70, -16], 22, 6),
  petal('extra', [-88, -44], [-106 - (len - 64) * 0.5, -24], 22, 6),
  ...(tip
    ? [
        petal('accent', [-36 - len, -64], [-44 - len, -100], 22, -6),
        petal('extra', [-40 - len, -60], [-60 - len, -78], 18, -4),
      ]
    : []),
  el('base', -54, -56, len, 24, 4),
  lw('M-34 -78Q-28 -56 -32 -34', 0.7),
  lw('M-60 -80Q-54 -56 -58 -34', 0.7),
  lw('M-86 -78Q-80 -58 -84 -38', 0.7),
];

const pyrepray = form({
  id: 'pyrepray',
  family,
  plan: 'mantid',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    px('legsF', 'legBF', 1, chitin, ...legPair(-8, 5.5, false)),
    px('tail', 'tail1', 2, { ...chitin, belly: { fill: 'second', depth: 0.36 } }, ...abdomen(66, false)),
    px('legs', 'legFN', 3, chitin, ...legPair(0, 6, true)),
    px(
      'body',
      'body',
      4,
      chitin,
      sub(el('base', 4, -60, 20, 16, -30), 0.5),
      ca('base', 2, -58, 50, -146, 14, 10),
      sub(el('base', 38, -124, 11, 20, 30), 0.45),
    ),
    px(
      'head',
      'head',
      5,
      chitin,
      ca('base', 54, -176, 18, -212, 5, 5),
      po('base', 28, -164, 98, -180, 72, -132),
      sub(po('second', 62, -150, 82, -152, 72, -134), 0.45),
      lw('M58 -160L88 -165', 0.6),
    ),
    px(
      'arm',
      'armN',
      6,
      { ...chitin, role: 'hook' },
      ...shield([46, -118], [80, -76], 30, -6),
      ca('base', 42, -128, 66, -92, 12, 11),
      sub(ca('base', 66, -92, 98, -138, 13, 10), 0.45),
      sub(ca('accent', 70, -100, 92, -132, 5, 5), 0.4),
      sub(ca('base', 100, -142, 88, -96, 9, 7), 0.45),
      ...claws(
        'accent',
        [
          [92, -118],
          [88, -128],
        ],
        10,
        200,
        -0.2,
      ),
      ...claws('base', [[88, -94]], 12, 160, 0.3),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [44, -168],
      [84, -176],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [64, -160],
  mouth: [72, -138],
  center: [-20, -70],
  motion: motion('sway', 'strike', 0.45, 0.025),
  anatomy: ['legs', 'claws', 'jaws'],
  hook: 'folded raptor arms with a crimson blossom shield and coal-glowing yellow edges',
  batch: 'P11',
});

const pyrescythe = form({
  id: 'pyrescythe',
  family,
  plan: 'mantid',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    px('legsF', 'legBF', 1, chitin, ...legPair(-6, 6, false)),
    px('tail', 'tail1', 2, { ...chitin, belly: { fill: 'second', depth: 0.36 } }, ...abdomen(58, true)),
    px('legs', 'legFN', 3, chitin, ...legPair(2, 6.5, true)),
    px(
      'body',
      'body',
      4,
      chitin,
      sub(el('base', 4, -60, 22, 18, -30), 0.5),
      ca('base', 2, -58, 48, -152, 15, 11),
      sub(el('base', 36, -128, 12, 22, 30), 0.45),
    ),
    px(
      'hood',
      'crest',
      5,
      { role: 'feature' },
      pa(
        'base',
        'M32 -166C22 -186 32 -206 46 -232C50 -212 58 -204 66 -200C66 -210 72 -218 82 -224C90 -204 90 -186 82 -174Z',
      ),
      sub(
        pa(
          'accent',
          'M42 -170C38 -186 42 -198 48 -212C52 -200 58 -192 65 -188C66 -196 70 -202 76 -206C80 -194 78 -182 72 -172Z',
        ),
        0.4,
      ),
    ),
    px(
      'head',
      'head',
      6,
      chitin,
      po('base', 26, -166, 98, -182, 72, -134),
      sub(po('second', 62, -152, 82, -154, 72, -136), 0.45),
      lw('M56 -162L88 -167', 0.6),
    ),
    px(
      'arm',
      'armN',
      7,
      { ...chitin, role: 'hook' },
      ...shield([44, -122], [76, -76], 32, -6),
      ca('base', 40, -132, 62, -98, 13, 11),
      sub(ca('base', 62, -98, 100, -122, 13, 10), 0.45),
      sub(ca('accent', 68, -106, 94, -122, 5, 5), 0.4),
      sub(pa('base', 'M96 -132C114 -120 120 -98 114 -66L102 -68C106 -92 102 -108 92 -114Z'), 0.45),
      ...claws(
        'accent',
        [
          [108, -100],
          [102, -112],
        ],
        11,
        190,
        -0.2,
      ),
      petal('accent', [108, -70], [106, -44], 18, 0),
      petal('extra', [110, -76], [116, -54], 16, 2),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [42, -170],
      [84, -178],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [62, -160],
  mouth: [72, -140],
  center: [-20, -72],
  motion: motion('sway', 'strike', 0.35, 0.025),
  anatomy: ['legs', 'claws', 'jaws'],
  hook: 'half-opened scythe arms tipped with flame petals under a tall flame-shaped hood',
  batch: 'P11',
});

export default {
  provenance: provenance('content/families/pyrepray/brief.ts', 'P11', 1),
  arts: growingStages([pyrepray, pyrescythe], ['pyrefan', 0, 1, 5, 1, 'm']),
} satisfies FormArtModule;
