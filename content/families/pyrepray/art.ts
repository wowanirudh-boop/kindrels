import type { FormArtModule } from '../../../src/contracts/art';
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

const pyrepray = form({
  id: 'pyrepray',
  family,
  plan: 'mantid',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    px(
      'legsF',
      'legBF',
      1,
      chitin,
      ...jointLeg(
        'base',
        [
          [-20, -66],
          [-66, -114],
          [-114, -6],
        ],
        5.5,
      ),
      ...jointLeg(
        'base',
        [
          [4, -70],
          [28, -118],
          [44, -6],
        ],
        5.5,
      ),
    ),
    px(
      'tail',
      'tail1',
      2,
      { ...chitin, belly: { fill: 'second', depth: 0.34 } },
      petal('extra', [-34, -60], [-40, -28], 24, 6),
      petal('extra', [-66, -62], [-80, -32], 24, 6),
      petal('extra', [-96, -78], [-122, -62], 22, 6),
      el('base', -58, -76, 62, 30, 10),
      lw('M-38 -102Q-28 -76 -32 -48', 0.7),
      lw('M-64 -104Q-54 -76 -60 -48', 0.7),
      lw('M-90 -96Q-80 -76 -86 -58', 0.7),
    ),
    px(
      'legs',
      'legFN',
      3,
      chitin,
      ...petalLeg(
        [
          [-12, -68],
          [-50, -120],
          [-88, -6],
        ],
        6,
        20,
      ),
      ...petalLeg(
        [
          [12, -72],
          [56, -120],
          [96, -6],
        ],
        6,
        20,
      ),
    ),
    px(
      'body',
      'body',
      4,
      chitin,
      ca('base', -4, -70, 22, -148, 17, 12),
      sub(el('base', 12, -116, 13, 26, 18), 0.45),
    ),
    px(
      'head',
      'head',
      5,
      chitin,
      ca('base', 22, -178, -14, -206, 5, 5),
      po('base', 0, -172, 80, -182, 48, -138),
      sub(po('second', 38, -154, 60, -156, 50, -138), 0.45),
      lw('M30 -164L66 -168', 0.6),
    ),
    px(
      'arm',
      'armN',
      6,
      { ...chitin, role: 'hook' },
      ...shield([24, -124], [58, -70], 34, -6),
      ca('base', 16, -138, 54, -100, 14, 12),
      sub(ca('base', 54, -100, 84, -142, 14, 11), 0.45),
      sub(ca('accent', 58, -108, 80, -136, 5, 5), 0.4),
      sub(ca('base', 86, -146, 76, -98, 10, 8), 0.45),
      ...claws(
        'accent',
        [
          [80, -122],
          [76, -134],
        ],
        11,
        200,
        -0.2,
      ),
      ...claws('base', [[76, -98]], 13, 150, 0.3),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [14, -174],
      [66, -179],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [42, -164],
  mouth: [50, -142],
  center: [-10, -84],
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
    px(
      'legsF',
      'legBF',
      1,
      chitin,
      ...jointLeg(
        'base',
        [
          [-20, -70],
          [-66, -122],
          [-108, -6],
        ],
        6,
      ),
      ...jointLeg(
        'base',
        [
          [4, -74],
          [30, -126],
          [46, -6],
        ],
        6,
      ),
    ),
    px(
      'tail',
      'tail1',
      2,
      { ...chitin, belly: { fill: 'second', depth: 0.34 } },
      petal('extra', [-34, -64], [-40, -30], 26, 6),
      petal('extra', [-66, -66], [-82, -34], 26, 6),
      petal('extra', [-92, -84], [-110, -62], 24, 6),
      petal('accent', [-94, -100], [-108, -134], 22, -6),
      petal('extra', [-100, -96], [-116, -120], 18, -4),
      el('base', -56, -82, 64, 32, 14),
      lw('M-36 -110Q-26 -82 -30 -52', 0.7),
      lw('M-62 -110Q-52 -82 -58 -52', 0.7),
      lw('M-88 -104Q-78 -84 -84 -62', 0.7),
    ),
    px(
      'legs',
      'legFN',
      3,
      chitin,
      ...petalLeg(
        [
          [-12, -72],
          [-52, -128],
          [-90, -6],
        ],
        6.5,
        22,
      ),
      ...petalLeg(
        [
          [12, -76],
          [58, -128],
          [100, -6],
        ],
        6.5,
        22,
      ),
    ),
    px(
      'body',
      'body',
      4,
      chitin,
      ca('base', -4, -74, 22, -150, 18, 13),
      sub(el('base', 12, -118, 14, 28, 18), 0.45),
    ),
    px(
      'hood',
      'crest',
      5,
      { role: 'feature' },
      pa(
        'base',
        'M4 -168C-6 -190 6 -212 22 -240C26 -218 34 -208 42 -204C42 -214 48 -222 58 -228C66 -206 64 -186 58 -172Z',
      ),
      sub(
        pa(
          'accent',
          'M14 -174C10 -190 16 -204 24 -220C28 -204 34 -196 41 -192C42 -200 46 -206 52 -210C56 -196 54 -184 48 -174Z',
        ),
        0.4,
      ),
    ),
    px(
      'head',
      'head',
      6,
      chitin,
      po('base', 0, -168, 80, -178, 48, -132),
      sub(po('second', 38, -148, 60, -150, 50, -132), 0.45),
      lw('M30 -160L66 -164', 0.6),
    ),
    px(
      'arm',
      'armN',
      7,
      { ...chitin, role: 'hook' },
      ...shield([24, -128], [58, -68], 38, -6),
      ca('base', 16, -140, 56, -108, 15, 13),
      sub(ca('base', 56, -108, 88, -166, 15, 12), 0.45),
      sub(ca('accent', 62, -118, 84, -158, 5.5, 5.5), 0.4),
      sub(pa('base', 'M84 -176C110 -172 120 -140 114 -92L102 -94C106 -132 100 -152 82 -158Z'), 0.45),
      ...claws(
        'accent',
        [
          [104, -130],
          [100, -146],
        ],
        12,
        190,
        -0.2,
      ),
      petal('accent', [108, -98], [106, -70], 18, 0),
      petal('extra', [110, -104], [116, -80], 16, 2),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [14, -170],
      [66, -175],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [42, -158],
  mouth: [50, -136],
  center: [-10, -90],
  motion: motion('sway', 'strike', 0.35, 0.025),
  anatomy: ['legs', 'claws', 'jaws'],
  hook: 'raised scythe arms tipped with flame petals under a tall flame-shaped hood',
  batch: 'P11',
});

export default {
  provenance: provenance('content/families/pyrepray/brief.ts', 'P11', 1),
  arts: [pyrepray, pyrescythe],
} satisfies FormArtModule;
