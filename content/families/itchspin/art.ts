import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  jointLeg,
  motion,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'itchspin';
const batch = 'p04';
/** Poison violet, warning yellow, dark joints, pale bristle tips. */
const palette = { base: '#8A4FB0', second: '#F2E15A', accent: '#3A2A44', extra: '#F4F0E6' };
type XY = [number, number];

/** A spider leg: femur and tibia, a dark knee, a yellow band on the tibia and a dark tarsal claw. */
function leg(pts: XY[], w: number, band = true): Prim[] {
  const k = pts[1] as XY;
  const f = pts[2] as XY;
  const out = jointLeg('base', pts, w, { hook: 'accent' });
  out.push(sub(ci('accent', k[0], k[1], Math.max(6.5, w * 1.05)), 0.45));
  if (band) {
    const a: XY = [k[0] + (f[0] - k[0]) * 0.38, k[1] + (f[1] - k[1]) * 0.38];
    const b: XY = [k[0] + (f[0] - k[0]) * 0.58, k[1] + (f[1] - k[1]) * 0.58];
    out.push(
      sub(
        ca(
          'second',
          Math.round(a[0]),
          Math.round(a[1]),
          Math.round(b[0]),
          Math.round(b[1]),
          Math.max(5.5, w * 0.95),
          Math.max(5.5, w * 0.9),
        ),
        0.4,
      ),
    );
  }
  return out;
}

/** A bristle tuft: pale-tipped hairs fanning up from the abdomen. */
const bristle = (base: XY, tip: XY, spread: number) => tuft('extra', base, tip, 3, spread);

/** Chelicerae: two dark fangs under the face. */
const fangs = (x: number, y: number, s: number) => [
  sub(ca('base', x, y, x + 4 * s, y + 16 * s, 8 * s, 7 * s), 0.45),
  ...claws(
    'accent',
    [
      [x + 4 * s, y + 18 * s],
      [x - 10 * s, y + 16 * s],
    ],
    12 * s,
    110,
    -0.3,
  ),
];

const itchspin = form({
  id: 'itchspin',
  family,
  batch,
  plan: 'arachnid',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg(
        [
          [44, -60],
          [86, -80],
          [100, -8],
        ],
        6.5,
        false,
      ),
      ...leg(
        [
          [24, -62],
          [36, -112],
          [50, -8],
        ],
        6.5,
        false,
      ),
      ...leg(
        [
          [8, -62],
          [-60, -100],
          [-90, -8],
        ],
        6.5,
        false,
      ),
    ),
    px(
      'bristles',
      'crest',
      2,
      { role: 'hook' },
      bristle([-80, -104], [-100, -138], 28),
      bristle([-52, -118], [-56, -156], 30),
      bristle([-22, -110], [-8, -144], 26),
    ),
    px(
      'body',
      'body',
      3,
      { marking: { kind: 'stripes', fill: 'second', n: 3, size: 0.13, angle: -30 } },
      el('base', -50, -76, 52, 44, -12),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...leg(
        [
          [44, -50],
          [94, -94],
          [116, -6],
        ],
        7.5,
      ),
      ...leg(
        [
          [32, -50],
          [64, -126],
          [76, -6],
        ],
        7.5,
      ),
      ...leg(
        [
          [18, -50],
          [-10, -122],
          [-22, -6],
        ],
        7.5,
      ),
      ...leg(
        [
          [8, -52],
          [-48, -112],
          [-82, -6],
        ],
        7.5,
      ),
    ),
    px(
      'head',
      'head',
      5,
      { belly: { fill: 'accent', depth: 0.22 } },
      ci('base', 34, -68, 38),
      ...fangs(54, -40, 1),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [36, -78],
      [60, -80],
    ],
    size: 28,
  },
  head: [34, -68],
  mouth: [58, -36],
  center: [-20, -72],
  motion: motion('breathe', 'pounce', 0.6, 0.03),
  anatomy: ['legs', 'jaws', 'stinger'],
  hook: 'three pale-tipped bristle tufts on a striped round abdomen',
  dx: -6,
});

const itchweaver = form({
  id: 'itchweaver',
  family,
  batch,
  plan: 'arachnid',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg(
        [
          [40, -66],
          [70, -126],
          [104, -8],
        ],
        7,
        false,
      ),
      ...leg(
        [
          [8, -66],
          [-30, -150],
          [-66, -8],
        ],
        7,
        false,
      ),
    ),
    pc('silk', 'tail1', 1, ca('extra', -74, -96, -92, -10, 5.5, 5.5), sub(ci('extra', -92, -14, 9), 0.4)),
    px(
      'bristles',
      'crest',
      2,
      { role: 'hook' },
      bristle([-80, -184], [-104, -212], 26),
      bristle([-50, -204], [-58, -238], 28),
      bristle([-18, -194], [-4, -226], 26),
      bristle([-96, -146], [-122, -158], 22),
    ),
    px(
      'body',
      'body',
      3,
      { marking: { kind: 'stripes', fill: 'second', n: 4, size: 0.11, angle: -55 } },
      el('base', -50, -150, 50, 66, 30),
      sub(el('accent', -74, -94, 12, 10, 30), 0.45),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...leg(
        [
          [44, -60],
          [88, -150],
          [132, -6],
        ],
        7.5,
      ),
      ...leg(
        [
          [32, -58],
          [52, -174],
          [76, -6],
        ],
        7.5,
      ),
      ...leg(
        [
          [16, -58],
          [-10, -176],
          [-28, -6],
        ],
        7.5,
      ),
      ...leg(
        [
          [6, -60],
          [-50, -150],
          [-112, -6],
        ],
        7.5,
      ),
    ),
    px(
      'head',
      'head',
      5,
      { belly: { fill: 'accent', depth: 0.22 } },
      el('base', 32, -80, 38, 34),
      ...fangs(52, -56, 0.95),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [34, -90],
      [58, -92],
    ],
    size: 24,
  },
  head: [32, -80],
  mouth: [52, -52],
  center: [-30, -120],
  motion: motion('breathe', 'pounce', 0.45, 0.025),
  anatomy: ['legs', 'jaws', 'stinger'],
  hook: 'a tall striped orb-weaver abdomen covered in bristle tufts, trailing silk',
  k: 0.9,
  dx: -4,
});

const itchpounce = form({
  id: 'itchpounce',
  family,
  batch,
  plan: 'arachnid',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg(
        [
          [40, -96],
          [84, -164],
          [110, -158],
        ],
        8,
      ),
      ...leg(
        [
          [20, -72],
          [30, -112],
          [44, -8],
        ],
        7,
        false,
      ),
      ...leg(
        [
          [2, -74],
          [-60, -100],
          [-86, -8],
        ],
        7,
        false,
      ),
    ),
    px(
      'bristles',
      'crest',
      2,
      { role: 'hook' },
      bristle([-82, -124], [-106, -156], 28),
      bristle([-52, -140], [-54, -176], 30),
      bristle([-104, -90], [-128, -104], 22),
    ),
    px(
      'body',
      'body',
      3,
      { marking: { kind: 'stripes', fill: 'second', n: 3, size: 0.13, angle: -20 } },
      el('base', -60, -94, 54, 46, -8),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...leg(
        [
          [34, -66],
          [62, -104],
          [74, -6],
        ],
        8,
      ),
      ...leg(
        [
          [18, -66],
          [-6, -116],
          [-18, -6],
        ],
        8,
      ),
      ...leg(
        [
          [4, -68],
          [-40, -106],
          [-70, -6],
        ],
        8,
      ),
    ),
    px(
      'head',
      'head',
      5,
      { belly: { fill: 'accent', depth: 0.2 } },
      el('base', 24, -98, 50, 46, -4),
      sub(tuft('base', [6, -136], [-8, -176], 4, 50), 0.45),
      ...fangs(56, -62, 1.1),
    ),
    pc(
      'arm',
      'armN',
      4,
      ...leg(
        [
          [50, -84],
          [96, -144],
          [124, -120],
        ],
        9,
      ),
      sub(tuft('base', [78, -128], [82, -160], 3, 26), 0.45),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [36, -104],
      [68, -104],
    ],
    size: 40,
  },
  head: [24, -98],
  mouth: [60, -60],
  center: [-20, -96],
  motion: motion('bob', 'pounce', 0.6, 0.035),
  anatomy: ['legs', 'jaws', 'stinger'],
  hook: 'bristle tufts on the abdomen and a fluffy bristle crest; front legs raised to pounce',
  k: 0.9,
  dx: -2,
});

export default {
  provenance: provenance('content/families/itchspin/brief.ts', 'p04', 1),
  arts: [itchspin, itchweaver, itchpounce],
} satisfies FormArtModule;
