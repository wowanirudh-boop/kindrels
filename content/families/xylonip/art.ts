import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  claws,
  el,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'xylonip';
/** Chestnut chitin, amber legs and underside, pale antler-bone mandibles, dark heartwood. */
const palette = { base: '#8A4E2B', second: '#D9973A', accent: '#F0DDB0', extra: '#4A2A1A' };
type XY = [number, number];
const shell = { surface: 'chitin' } as const;

/** An antler mandible: a smooth tapering beam through `beam` ending in a point, pointed tines. */
const antler = (beam: XY[], tines: [XY, XY][], r: number) => {
  const n = beam.length;
  const p = beam[n - 2] as XY;
  const q = beam[n - 1] as XY;
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  const tip: XY = [Math.round(q[0] + ((q[0] - p[0]) / l) * 14), Math.round(q[1] + ((q[1] - p[1]) / l) * 14)];
  return [
    pa('accent', tube(beam.map(([x, y], i) => [x, y, Math.max(6, r * (1 - (0.3 * i) / (n - 1)))]))),
    sub(lf('accent', p[0], p[1], tip[0], tip[1], 13), 0.45),
    ...tines.map(([a, b]) => {
      const e: XY = [Math.round(b[0] + (b[0] - a[0]) * 0.35), Math.round(b[1] + (b[1] - a[1]) * 0.35)];
      return sub(lf('accent', a[0], a[1], e[0], e[1], 13, 2), 0.45);
    }),
  ];
};

/** An elbowed antenna ending in a fan club (stag beetles' lamellate club). */
const antenna = (x: number, y: number, ex: number, ey: number, tx: number, ty: number) => [
  ...jointLeg(
    'base',
    [
      [x, y],
      [ex, ey],
      [tx, ty],
    ],
    5,
  ),
  sub(po('extra', tx - 2, ty + 6, tx + 10, ty - 10, tx + 16, ty - 2, tx + 8, ty + 8), 0.45),
];

/** Three legs of one side, jointed, with tarsal hooks. */
const legs = (fill: 'second', hips: XY[], dx: number, r: number) =>
  hips.flatMap(([x, y], i) =>
    jointLeg(
      fill,
      [
        [x, y],
        [x + dx * (i === 0 ? 1 : i === 1 ? 0.4 : -1), y + (y > -60 ? 16 : 26)],
        [x + dx * (i === 0 ? 1.3 : i === 1 ? 0.2 : -1.3), -6],
      ],
      r,
      { hook: 'second' },
    ),
  );

const xylonip = form({
  id: 'xylonip',
  family,
  plan: 'insect',
  cls: 'xs',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...legs(
        'second',
        [
          [20, -50],
          [-14, -50],
          [-48, -50],
        ],
        22,
        6,
      ),
    ),
    pc(
      'mandibleF',
      'earF',
      2,
      ...antler(
        [
          [68, -102],
          [84, -122],
          [92, -142],
          [84, -158],
        ],
        [
          [
            [86, -126],
            [104, -134],
          ],
        ],
        7,
      ),
    ),
    px(
      'elytra',
      'body',
      3,
      { ...shell, belly: { fill: 'second', depth: 0.22 } },
      el('base', -42, -72, 64, 50, -8),
      lw('M18 -108Q-40 -124 -98 -84', 0.8),
      lw('M-10 -100Q-50 -102 -80 -70', 0.6),
      sub(el('base', 14, -78, 28, 32, -6), 0.5),
    ),
    pc('antenna', 'earN', 4, ...antenna(62, -118, 70, -140, 88, -146)),
    px('head', 'head', 5, shell, ci('base', 50, -88, 40), lw('M72 -64Q82 -60 88 -68', 0.7)),
    px(
      'mandible',
      'crest',
      6,
      { surface: 'glossy', role: 'hook' },
      ...antler(
        [
          [76, -74],
          [98, -70],
          [114, -82],
          [114, -104],
        ],
        [
          [
            [98, -70],
            [110, -56],
          ],
        ],
        8,
      ),
    ),
    pc(
      'legs',
      'legFN',
      7,
      ...legs(
        'second',
        [
          [30, -44],
          [-4, -42],
          [-40, -44],
        ],
        24,
        6.5,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [50, -98],
      [72, -100],
    ],
    size: 24,
  },
  head: [50, -88],
  mouth: [86, -70],
  center: [-30, -72],
  motion: motion('bob', 'pounce', 0.6, 0.04),
  anatomy: ['legs', 'jaws'],
  hook: 'pale antler-like mandibles on a small chestnut stag beetle',
  dx: -6,
});

const xylostag = form({
  id: 'xylostag',
  family,
  plan: 'insect',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...legs(
        'second',
        [
          [20, -76],
          [-20, -76],
          [-60, -76],
        ],
        26,
        7,
      ),
    ),
    pc(
      'mandibleF',
      'earF',
      2,
      ...antler(
        [
          [66, -132],
          [90, -160],
          [84, -196],
          [94, -222],
        ],
        [
          [
            [88, -164],
            [110, -172],
          ],
        ],
        8,
      ),
    ),
    px(
      'elytra',
      'body',
      3,
      { ...shell, belly: { fill: 'second', depth: 0.2 } },
      el('base', -40, -98, 74, 42, -6),
      lw('M30 -132Q-40 -146 -110 -106', 0.8),
      lw('M0 -124Q-50 -124 -90 -94', 0.6),
      lw('M-20 -114Q-60 -110 -96 -84', 0.6),
      sub(el('base', 34, -106, 30, 30, -10), 0.5),
    ),
    pc('antenna', 'earN', 4, ...antenna(66, -136, 72, -158, 90, -164)),
    px('head', 'head', 5, shell, el('base', 62, -116, 32, 28, -10), lw('M78 -96Q88 -92 92 -100', 0.7)),
    px(
      'mandible',
      'crest',
      6,
      { surface: 'glossy', role: 'hook' },
      ...antler(
        [
          [80, -118],
          [106, -146],
          [104, -188],
          [114, -216],
        ],
        [
          [
            [104, -150],
            [120, -140],
          ],
          [
            [104, -186],
            [82, -206],
          ],
        ],
        9,
      ),
    ),
    pc(
      'legs',
      'legFN',
      7,
      ...legs(
        'second',
        [
          [34, -70],
          [-6, -68],
          [-46, -70],
        ],
        28,
        7.5,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [62, -124],
      [80, -126],
    ],
    size: 20,
  },
  head: [62, -116],
  mouth: [90, -100],
  center: [-30, -98],
  motion: motion('breathe', 'slam', 0.4, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'branching antler mandibles held high on a long chestnut stag beetle',
});

/** Triangular dragon plates down the wing cases, as sub-parts with a fine seam. */
const plates = (pts: XY[], s: number) =>
  pts.map(([x, y]) =>
    sub(po('extra', x - s, y + s * 0.4, x + s * 0.2, y - s * 0.9, x + s * 0.6, y + s * 0.6), 0.45),
  );

const xylodrake = form({
  id: 'xylodrake',
  family,
  plan: 'insect',
  cls: 'm',
  palette: { base: '#8A3F27', second: '#D9973A', accent: '#F0DDB0', extra: '#2F6E5C' },
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...jointLeg(
        'second',
        [
          [-30, -70],
          [-62, -42],
          [-70, -9],
        ],
        8,
        { hook: 'second' },
      ),
      ...jointLeg(
        'second',
        [
          [-14, -80],
          [10, -44],
          [2, -9],
        ],
        8,
        { hook: 'second' },
      ),
    ),
    pc(
      'armF',
      'armF',
      2,
      ...jointLeg(
        'second',
        [
          [4, -150],
          [-14, -120],
          [24, -118],
        ],
        8,
      ),
      sub(ci('second', 30, -118, 12), 0.45),
    ),
    px(
      'abdomen',
      'body',
      3,
      { ...shell, belly: { fill: 'second', depth: 0.25 } },
      el('base', -26, -104, 46, 76, 22),
      ...plates(
        [
          [-56, -60],
          [-60, -96],
          [-56, -130],
          [-44, -160],
        ],
        14,
      ),
      sub(el('base', 4, -156, 30, 26, 30), 0.5),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...jointLeg(
        'second',
        [
          [-10, -58],
          [24, -36],
          [16, -9],
        ],
        9,
        { hook: 'second' },
      ),
      ...jointLeg(
        'second',
        [
          [-34, -50],
          [-40, -28],
          [-60, -9],
        ],
        9,
        { hook: 'second' },
      ),
    ),
    px(
      'horns',
      'earN',
      5,
      { surface: 'glossy', role: 'feature' },
      pa('extra', 'M8 -192Q-30 -196 -56 -218Q-14 -220 20 -206Z'),
      sub(pa('extra', 'M18 -204Q-4 -220 -30 -230Q10 -228 32 -212Z'), 0.45),
    ),
    px(
      'head',
      'head',
      6,
      shell,
      el('base', 30, -188, 36, 28, -12),
      sub(el('base', 64, -190, 22, 15, -14), 0.5),
      sub(lf('base', 14, -206, 60, -206, 14, -3), 0.5),
      lw('M70 -196Q80 -196 84 -188', 0.7),
      lw('M40 -170Q52 -166 60 -172', 0.7),
    ),
    px(
      'jaws',
      'crest',
      7,
      { surface: 'glossy', role: 'hook' },
      ...antler(
        [
          [58, -204],
          [86, -222],
          [110, -228],
        ],
        [
          [
            [84, -222],
            [82, -232],
          ],
        ],
        9,
      ),
      ...claws('accent', [[118, -230]], 14, 100, 0.3),
      ...antler(
        [
          [58, -176],
          [86, -164],
          [110, -164],
        ],
        [
          [
            [84, -166],
            [84, -150],
          ],
        ],
        8,
      ),
      ...claws('accent', [[118, -166]], 14, -100, -0.3),
    ),
    pc(
      'arm',
      'armN',
      8,
      ...jointLeg(
        'second',
        [
          [20, -144],
          [18, -108],
          [58, -116],
        ],
        9,
      ),
      sub(ci('second', 66, -118, 15), 0.45),
      lw('M66 -128L70 -110', 0.6),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [32, -194],
      [50, -196],
    ],
    size: 20,
    iris: 'second',
  },
  head: [30, -188],
  mouth: [62, -180],
  center: [-20, -110],
  motion: motion('breathe', 'strike', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'horns', 'hands'],
  hook: 'the antler mandibles now open like fanged dragon jaws either side of a horned snout',
  dx: -4,
});

export default {
  provenance: provenance('content/families/xylonip/brief.ts', 'p16', 1),
  arts: [xylonip, xylostag, xylodrake],
} satisfies FormArtModule;
