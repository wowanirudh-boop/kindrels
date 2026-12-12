import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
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
  shingles,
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

/** Dragon-scale rows over the wing cases: shingled scales with free edges pointing back. */
const scaleCase = (cx: number, cy: number, rx: number, ry: number) =>
  shingles('base', cx, cy, rx, ry, 4, 5, 20, { tilt: 24 });

/** Small jade ridge plates along the seam of the wing cases. */
const ridge = (pts: XY[], s: number) =>
  pts.map(([x, y]) =>
    sub(po('extra', x - s, y + s * 0.3, x - s * 0.1, y - s * 0.95, x + s * 0.7, y + s * 0.35), 0.45),
  );

/** A charging leg: braced, splayed to the ground, with a tarsal hook. */
const brace = (hip: XY, knee: XY, foot: XY, r: number) =>
  jointLeg('second', [hip, knee, foot], r, { hook: 'second' });

/**
 * A grappling forefoot: the braced foreleg ends in a broad tarsal palm pressed to the ground with
 * three spread digits, like a hand gripping the forest floor.
 */
const hand = (hip: XY, knee: XY, x: number, y: number, r: number, fill = 'second' as const) => [
  ...jointLeg(fill, [hip, knee, [x, y]], r),
  pa(
    fill,
    `M${x - 8} ${y - 8}L${x + 10} ${y - 22}Q${x + 22} ${y - 26} ${x + 20} ${y - 13}L${x + 13} ${y - 6}` +
      `L${x + 26} ${y - 8}Q${x + 34} ${y - 1} ${x + 25} ${y + 4}L${x + 13} ${y + 3}` +
      `L${x + 19} ${y + 6}Q${x + 20} ${y + 12} ${x + 10} ${y + 12}L${x - 6} ${y + 9}Z`,
  ),
];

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
      ...brace([18, -44], [50, -44], [70, -8], 8),
      ...brace([-20, -40], [-4, -30], [-10, -8], 8),
      ...brace([-56, -42], [-88, -38], [-102, -8], 8),
    ),
    pc('tail', 'tail1', 2, sub(lf('extra', -86, -56, -116, -42, 18, 4), 0.45)),
    px(
      'elytra',
      'body',
      3,
      { ...shell, belly: { fill: 'second', depth: 0.22 } },
      el('base', -30, -58, 74, 40, 4),
      ...scaleCase(-34, -62, 58, 28),
      ...ridge(
        [
          [-74, -92],
          [-44, -100],
          [-12, -98],
        ],
        14,
      ),
    ),
    px(
      'pronotum',
      'head',
      4,
      shell,
      el('base', 40, -64, 32, 30, 10),
      sub(lf('base', 18, -86, 62, -80, 18, -3), 0.5),
      el('base', 74, -46, 22, 19, 8),
      lw('M86 -34Q94 -32 98 -38', 0.7),
    ),
    px(
      'horn',
      'crest',
      5,
      { surface: 'glossy', role: 'hook' },
      pa(
        'accent',
        tube([
          [42, -84, 15],
          [68, -94, 13],
          [90, -112, 10],
          [102, -132, 7],
        ]),
      ),
      sub(lf('accent', 100, -128, 104, -152, 13, 2), 0.45),
      lw('M60 -104Q66 -92 62 -80', 0.6),
      lw('M80 -116Q86 -106 82 -96', 0.6),
      lw('M94 -124Q100 -118 98 -110', 0.6),
    ),
    pc('antenna', 'earN', 6, ...antenna(80, -60, 90, -72, 104, -72)),
    px(
      'jaws',
      'jaw',
      7,
      { surface: 'glossy' },
      ...claws('accent', [[90, -40]], 16, 20, 0.4),
      ...claws('accent', [[88, -30]], 14, 10, -0.3),
    ),
    pc(
      'legs',
      'legFN',
      8,
      ...hand([32, -38], [62, -32], 76, -12, 9),
      ...brace([-6, -32], [14, -24], [12, -8], 9),
      ...brace([-46, -34], [-74, -28], [-90, -8], 9),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [68, -54],
      [82, -54],
    ],
    size: 18,
    iris: 'second',
  },
  head: [74, -46],
  mouth: [92, -36],
  center: [-20, -64],
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'horns', 'hands'],
  hook: 'one long pale dragon horn thrust forward from the plated shield, over a low charging crouch',
  dx: -4,
});

export default {
  provenance: provenance('content/families/xylonip/brief.ts', 'p16', 2),
  arts: growingStages([xylonip, xylostag, xylodrake], ['xylobite', 1, 1, -2, 0, 'm']),
} satisfies FormArtModule;
