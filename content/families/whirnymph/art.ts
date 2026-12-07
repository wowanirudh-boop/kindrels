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
  tube,
} from '../../art/plans/kit';

const family = 'whirnymph';
/** Gold-yellow chitin, pale glassy wings, electric cyan rings and spark, dark ink legs. */
const palette = { base: '#F2C434', second: '#CDE8F2', accent: '#38C8E8', extra: '#3A3446' };
const chitin = { surface: 'chitin' } as const;
type XY = [number, number];

/** The family hook: a segmented gold abdomen ringed in electric cyan. */
const abdomen = (pts: [number, number, number][], n: number, angle = 0) =>
  px(
    'abdomen',
    'tail1',
    2,
    { ...chitin, role: 'hook', marking: { kind: 'bands', fill: 'accent', n, size: 0.15, angle } },
    pa('base', tube(pts)),
  );

/** A glassy wing: a pale leaf with a zigzag vein (`zig` kinks) and a gold vein at its root. */
const wing = (a: XY, b: XY, w: number, bend: number, zig: number) => {
  const pts: string[] = [];
  for (let i = 0; i <= zig; i++) {
    const t = 0.08 + (0.82 * i) / zig;
    const off = i % 2 ? w * 0.16 : -w * 0.16;
    const x = a[0] + (b[0] - a[0]) * t;
    const y = a[1] + (b[1] - a[1]) * t;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    pts.push(`${Math.round(x - ((b[1] - a[1]) / len) * off)} ${Math.round(y + ((b[0] - a[0]) / len) * off)}`);
  }
  return [lf('second', a[0], a[1], b[0], b[1], w, bend), lw(`M${pts.join('L')}`, 0.6)];
};

/** Jointed gold legs with dark hooked feet. */
const legs = (hips: XY[], knees: XY[], feet: XY[], r: number) =>
  hips.flatMap((h, i) => jointLeg('base', [h, knees[i] as XY, feet[i] as XY], r, { hook: 'extra' }));

const whirnymph = form({
  id: 'whirnymph',
  family,
  plan: 'insect',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      chitin,
      ...legs(
        [
          [20, -52],
          [-2, -52],
          [-18, -52],
        ],
        [
          [44, -40],
          [12, -34],
          [-42, -38],
        ],
        [
          [52, -6],
          [16, -6],
          [-52, -6],
        ],
        7,
      ),
    ),
    px(
      'tail',
      'tail2',
      1,
      chitin,
      lf('base', -70, -120, -82, -156, 14, 0),
      lf('base', -74, -116, -100, -142, 14, 4),
      lf('base', -66, -118, -60, -152, 14, -4),
    ),
    abdomen(
      [
        [6, -62, 26],
        [-30, -64, 34],
        [-58, -82, 28],
        [-70, -114, 14],
      ],
      3,
      -40,
    ),
    px('body', 'body', 3, chitin, el('base', 18, -66, 32, 28, -8)),
    px(
      'buds',
      'wingN',
      4,
      { ...chitin, role: 'feature' },
      sub(lf('second', 16, -88, -30, -112, 24, -4), 0.5),
      sub(lf('second', 8, -84, -26, -96, 20, -2), 0.5),
    ),
    px(
      'legs',
      'legFN',
      5,
      chitin,
      ...legs(
        [
          [32, -50],
          [10, -48],
          [-8, -50],
        ],
        [
          [60, -36],
          [24, -30],
          [-32, -32],
        ],
        [
          [70, -6],
          [30, -6],
          [-40, -6],
        ],
        7.5,
      ),
    ),
    px(
      'head',
      'head',
      6,
      chitin,
      el('base', 58, -76, 34, 28, 0),
      sub(el('base', 72, -60, 20, 9, 0), 0.45),
      lw('M86 -64Q74 -54 58 -58', 0.7),
    ),
    px(
      'mask',
      'jaw',
      7,
      { ...chitin, role: 'feature' },
      ca('base', 56, -52, 92, -46, 9, 7),
      sub(ca('base', 92, -46, 106, -62, 8, 7), 0.45),
      ...claws(
        'extra',
        [
          [106, -64],
          [104, -58],
        ],
        12,
        -60,
        -0.5,
      ),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [52, -88],
      [78, -88],
    ],
    size: 28,
    iris: 'accent',
  },
  head: [58, -76],
  mouth: [100, -56],
  center: [-20, -60],
  k: 1.06,
  dx: 0,
  motion: motion('bob', 'pounce', 0.6, 0.03),
  anatomy: ['legs', 'jaws', 'tail', 'wings'],
  hook: 'a gold water-nymph with a cyan-ringed abdomen, wing buds and a hinged jaw that shoots forward',
});

const whirdart = form({
  id: 'whirdart',
  family,
  plan: 'insect',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    px(
      'wingsF',
      'wingF',
      1,
      { ...chitin, role: 'feature' },
      ...wing([0, -128], [-60, -200], 30, -6, 4),
      ...wing([-10, -124], [-98, -168], 26, -6, 4),
    ),
    px(
      'legsF',
      'legFF',
      1,
      chitin,
      ...legs(
        [
          [12, -106],
          [-2, -106],
        ],
        [
          [30, -96],
          [8, -92],
        ],
        [
          [34, -76],
          [2, -74],
        ],
        7,
      ),
    ),
    abdomen(
      [
        [-10, -118, 17],
        [-60, -112, 10],
        [-110, -104, 9],
        [-134, -100, 7],
      ],
      6,
    ),
    px('body', 'body', 3, chitin, el('base', 8, -120, 32, 25, -12)),
    px(
      'legs',
      'legFN',
      4,
      chitin,
      ...legs(
        [
          [22, -104],
          [6, -104],
        ],
        [
          [42, -94],
          [18, -88],
        ],
        [
          [46, -72],
          [14, -68],
        ],
        7.5,
      ),
    ),
    px(
      'wings',
      'wingN',
      5,
      chitin,
      ...wing([10, -134], [-30, -214], 32, 8, 4),
      ...wing([0, -130], [-84, -196], 28, 6, 4),
    ),
    px(
      'head',
      'head',
      6,
      chitin,
      el('base', 44, -128, 24, 22, 0),
      sub(el('base', 54, -114, 14, 8, 0), 0.45),
      lw('M64 -116Q56 -108 46 -112', 0.7),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [40, -140],
      [60, -140],
    ],
    size: 28,
    iris: 'accent',
  },
  head: [44, -128],
  mouth: [60, -112],
  center: [-30, -130],
  k: 1.0,
  dx: 16,
  dy: 50,
  motion: motion('hover', 'swoop', 0.7, 0.04),
  anatomy: ['legs', 'jaws', 'tail', 'wings', 'floating'],
  hook: 'a gold dragonfly with a long cyan-ringed abdomen on two pairs of glassy wings',
});

/** A spark at the tail tip: a four-point cyan star. */
const spark = (x: number, y: number, r: number) =>
  po(
    'accent',
    x,
    y - r,
    x + r * 0.28,
    y - r * 0.28,
    x + r,
    y,
    x + r * 0.28,
    y + r * 0.28,
    x,
    y + r,
    x - r * 0.28,
    y + r * 0.28,
    x - r,
    y,
    x - r * 0.28,
    y - r * 0.28,
  );

const whirbolt = form({
  id: 'whirbolt',
  family,
  plan: 'insect',
  cls: 'l',
  palette,
  surface: 'chitin',
  pieces: [
    px(
      'wingsF',
      'wingF',
      1,
      { ...chitin, role: 'feature' },
      ...wing([0, -134], [-6, -254], 44, -6, 6),
      ...wing([-6, -128], [-140, -176], 46, -6, 6),
      ...wing([-4, -122], [-138, -94], 40, 6, 6),
    ),
    px(
      'legsF',
      'legFF',
      1,
      chitin,
      ...legs(
        [
          [14, -108],
          [-2, -108],
        ],
        [
          [34, -98],
          [10, -94],
        ],
        [
          [38, -78],
          [4, -76],
        ],
        7,
      ),
    ),
    abdomen(
      [
        [-10, -120, 19],
        [-70, -116, 12],
        [-124, -122, 10],
        [-148, -146, 8],
      ],
      8,
    ),
    px('spark', 'tail3', 2, { surface: 'gel', role: 'feature' }, spark(-150, -158, 22)),
    px('body', 'body', 3, chitin, el('base', 8, -122, 36, 28, -12)),
    px(
      'legs',
      'legFN',
      4,
      chitin,
      ...legs(
        [
          [24, -106],
          [8, -106],
        ],
        [
          [46, -96],
          [20, -90],
        ],
        [
          [50, -74],
          [16, -70],
        ],
        7.5,
      ),
    ),
    px('wings', 'wingN', 5, chitin, ...wing([12, -140], [-60, -262], 52, 8, 6)),
    px(
      'head',
      'head',
      6,
      chitin,
      el('base', 48, -132, 26, 24, 0),
      sub(el('base', 58, -116, 15, 8, 0), 0.45),
      lw('M70 -118Q60 -110 50 -114', 0.7),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [44, -146],
      [66, -146],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [48, -132],
  mouth: [64, -114],
  center: [-30, -130],
  k: 0.9,
  dx: 30,
  dy: 30,
  motion: motion('hover', 'swoop', 0.6, 0.04),
  anatomy: ['legs', 'jaws', 'tail', 'wings', 'floating'],
  hook: 'a huge gold griffinfly with zigzag-veined wings and a long cyan-ringed tail tipped with a spark',
});

export default {
  provenance: provenance('content/families/whirnymph/brief.ts', 'p15', 1),
  arts: [whirnymph, whirdart, whirbolt],
} satisfies FormArtModule;
