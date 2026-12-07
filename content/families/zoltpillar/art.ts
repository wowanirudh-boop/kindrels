import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  lf,
  ln,
  lw,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'zoltpillar';
/** Acid yellow-green fur, violet body and venom spines, electric yellow sparks, dark plum head and legs. */
const palette = { base: '#B5C93A', second: '#7A3FA0', accent: '#FFE53B', extra: '#3E2450' };
const rd = (v: number) => Math.round(v * 10) / 10;
type XY = [number, number];

/** A spark: a zigzag bolt with mitred corners, half-width tapering from w0 to w1. */
function bolt(pts: XY[], w0: number, w1: number): Prim {
  const left: number[] = [];
  const right: number[] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [x, y] = pts[i] as XY;
    const [ax, ay] = pts[Math.max(0, i - 1)] as XY;
    const [bx, by] = pts[Math.min(n - 1, i + 1)] as XY;
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const w = (w0 + ((w1 - w0) * i) / (n - 1)) / 2;
    left.push(rd(x - ((by - ay) / l) * w), rd(y + ((bx - ax) / l) * w));
    right.unshift(rd(y - ((bx - ax) / l) * w));
    right.unshift(rd(x + ((by - ay) / l) * w));
  }
  return po('accent', ...left, ...right);
}

/** A stubby proleg with a dark sole, gripping the ground. */
const proleg = (x: number, fill: 'second' | 'extra'): Prim[] => [
  ca(fill, x, -22, x - 2, -7, 8, 7),
  sub(el('extra', x - 2, -5, 10, 5), 0.45),
];

/** A jointed true leg under the head: two segments and a hooked tip. */
const trueLeg = (x: number, y: number): Prim[] => [
  ca('extra', x, y, x + 6, y + 12, 6, 5.5),
  sub(ca('extra', x + 6, y + 12, x + 12, y + 20, 5.5, 5), 0.45),
];

/** The underbody: a violet segmented tube with seams between the rings. */
const bodyPts: [number, number, number][] = [
  [-100, -22, 14],
  [-62, -25, 18],
  [-24, -28, 20],
  [12, -36, 20],
  [40, -52, 18],
  [56, -66, 16],
];

/** A venom spine: a violet point with a bulb at its base, poking out through the coat. */
const spine = (x: number, y: number, tx: number, ty: number): Prim[] => [
  sub(lf('second', x, y, tx, ty, 13, 0), 0.45),
  sub(ci('second', x, y, 6), 0.45),
];

const zoltpillar = form({
  id: 'zoltpillar',
  family,
  batch: 'p16',
  plan: 'myriapod',
  cls: 's',
  palette,
  pieces: [
    px(
      'legsF',
      'legBF',
      1,
      { surface: 'matte' },
      ...proleg(-74, 'extra'),
      ...proleg(-40, 'extra'),
      ...proleg(-6, 'extra'),
      ...trueLeg(54, -52),
    ),
    px(
      'body',
      'body',
      2,
      { surface: 'glossy' },
      pa('second', tube(bodyPts)),
      lw('M-80 -38L-80 -10', 0.6),
      lw('M-44 -42L-44 -10', 0.6),
      lw('M-6 -46L-6 -12', 0.6),
      lw('M26 -58L32 -26', 0.6),
    ),
    px(
      'legs',
      'legFN',
      3,
      { surface: 'matte' },
      ...proleg(-60, 'second'),
      ...proleg(-26, 'second'),
      ...proleg(8, 'second'),
    ),
    px(
      'coat',
      'body',
      4,
      { surface: 'fur' },
      pa(
        'base',
        'M-110 -24C-116 -58 -84 -84 -44 -88C-6 -92 24 -100 46 -108C62 -112 72 -104 70 -90C66 -80 56 -72 46 -62C30 -48 -40 -36 -110 -24Z',
      ),
      sub(tuft('base', [-86, -34], [-98, -14], 3, 26), 0.45),
      sub(tuft('base', [-50, -36], [-58, -16], 3, 26), 0.45),
      sub(tuft('base', [-14, -40], [-20, -20], 3, 26), 0.45),
      sub(tuft('base', [22, -50], [12, -30], 3, 22), 0.45),
      lw('M-84 -66Q-66 -60 -56 -46', 0.6),
      lw('M-40 -76Q-20 -68 -12 -52', 0.6),
      lw('M4 -84Q24 -78 30 -62', 0.6),
    ),
    px(
      'spines',
      'body',
      5,
      { surface: 'glossy', role: 'feature' },
      ...spine(-70, -80, -104, -102),
      ...spine(-28, -86, -62, -112),
      ...spine(12, -94, -20, -122),
    ),
    px('tailTuft', 'tail1', 1, { surface: 'fur' }, tuft('base', [-98, -40], [-120, -80], 4, 34)),
    px(
      'head',
      'head',
      6,
      { surface: 'glossy' },
      ...trueLeg(60, -62),
      el('extra', 80, -78, 24, 22, 20),
      sub(el('extra', 96, -62, 11, 9, 30), 0.45),
      ln('M90 -54L104 -60'),
    ),
    px(
      'crest',
      'crest',
      7,
      { surface: 'fur' },
      tuft('base', [30, -104], [2, -146], 3, 28),
      tuft('base', [-8, -92], [-40, -140], 3, 32),
      tuft('base', [-48, -86], [-82, -128], 3, 30),
    ),
    px(
      'sparks',
      'crest',
      8,
      { surface: 'gel', role: 'hook' },
      bolt(
        [
          [4, -142],
          [-2, -160],
          [8, -164],
          [0, -184],
        ],
        13,
        10,
      ),
      bolt(
        [
          [-38, -136],
          [-46, -156],
          [-36, -160],
          [-46, -182],
        ],
        14,
        10,
      ),
      bolt(
        [
          [-80, -124],
          [-90, -140],
          [-82, -146],
          [-94, -164],
        ],
        13,
        10,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [80, -86],
      [96, -80],
    ],
    size: 18,
    iris: 'second',
  },
  head: [80, -78],
  mouth: [98, -58],
  center: [-14, -50],
  motion: motion('slither', 'strike', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a swept crest of acid-green hair whose tips crackle into yellow zigzag sparks',
  dx: 8,
});

export default {
  provenance: provenance('content/families/zoltpillar/brief.ts', 'p16', 2),
  arts: [zoltpillar],
} satisfies FormArtModule;
