import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  jointLeg,
  lf,
  ln,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  tubeBelly,
  wraps,
} from '../../art/plans/kit';

const family = 'brawlkin';
/** Sea green shell, pale belly, red clubs, violet eyes bands and tail spots. */
const palette = { base: '#3BA37A', second: '#E3F0C6', accent: '#E0413A', extra: '#5A55C4' };
const shell = { surface: 'chitin' } as const;
type XY = [number, number];
type T3 = [number, number, number];

/** A segmented body: tube, a pale belly band along its right-hand side, a seam at each point. */
const segments = (pts: T3[], share = 0.4) => {
  const b = tubeBelly(pts, share, 1);
  return [
    pa('base', tube(pts)),
    sub(pa('second', tube(b.band)), 0.4),
    ...tubeBelly(pts, 1, 1).scutes.map((d) => lw(d, 0.6)),
  ];
};

/** A tail fan: a central telson and two violet uropods fanning from `root` between angles. */
const fan = (root: XY, a: number, len: number) => {
  const at = (deg: number, l: number): XY => [
    Math.round(root[0] + Math.cos((deg * Math.PI) / 180) * l),
    Math.round(root[1] + Math.sin((deg * Math.PI) / 180) * l),
  ];
  const u1 = at(a - 34, len);
  const u2 = at(a + 34, len);
  const t = at(a, len * 0.9);
  return [
    lf('extra', root[0], root[1], u1[0], u1[1], len * 0.55, 0),
    lf('extra', root[0], root[1], u2[0], u2[1], len * 0.55, 0),
    sub(lf('base', root[0], root[1], t[0], t[1], len * 0.5, 0), 0.5),
    lw(
      `M${root[0]} ${root[1]}L${Math.round((root[0] + t[0] * 3) / 4)} ${Math.round((root[1] + t[1] * 3) / 4)}`,
      0.6,
    ),
  ];
};

/**
 * A raptorial arm: an upper segment from the shoulder to the wrist, the forearm (propodus) out to
 * the club, and the club itself: the swollen, faceted heel of the folded dactyl, green with a red
 * striking face at the front, a facet seam, and the cream dactyl spike folded back along the
 * forearm from a hinge seam. `s` sizes the club.
 */
const fist = (sh: XY, wr: XY, c: XY, s: number, fill: 'base' | 'second' = 'base') => {
  const r = Math.round;
  const a = Math.atan2(c[1] - wr[1], c[0] - wr[0]);
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  // "Up" across the arm (towards -y when the arm points right).
  const vx = uy;
  const vy = -ux;
  const L = (u: number, v: number): [number, number] => [
    r(c[0] + ux * u * s + vx * v * s),
    r(c[1] + uy * u * s + vy * v * s),
  ];
  const P = (...pts: [number, number][]) => pts.flat();
  const ang = (a * 180) / Math.PI;
  const hinge = L(-0.35, 0.62);
  return [
    ca(fill, sh[0], sh[1], wr[0], wr[1], r(s * 0.42), r(s * 0.45)),
    // Fighting cue: the arm bound in two broad violet wraps up to the wrist, like a taped fist.
    ...wraps('extra', sh, wr, s * 0.45, { n: 2, from: 0.4, to: 0.88, band: Math.max(10, s * 0.55) }),
    sub(ca(fill, wr[0], wr[1], ...L(-0.5, 0), r(s * 0.44), r(s * 0.56)), 0.5),
    sub(
      po(
        'base',
        ...P(
          L(-0.7, 0.55),
          L(-0.1, 0.8),
          L(0.55, 0.62),
          L(0.95, 0.15),
          L(0.85, -0.5),
          L(0.35, -0.82),
          L(-0.45, -0.62),
          L(-0.8, -0.05),
        ),
      ),
      0.5,
    ),
    sub(
      po(
        'accent',
        ...P(
          L(0.25, 0.72),
          L(0.55, 0.62),
          L(0.95, 0.15),
          L(0.85, -0.5),
          L(0.35, -0.82),
          L(0.12, -0.76),
          L(0.08, -0.1),
        ),
      ),
      0.45,
    ),
    lw(`M${L(-0.1, 0.78).join(' ')}L${L(-0.15, -0.68).join(' ')}`, 0.6),
    lw(`M${hinge.join(' ')}L${L(0.1, 0.2).join(' ')}`, 0.6),
    ...claws('second', [hinge], r(s * 1.25), ang + 180, ang > 90 || ang < -90 ? 0.25 : -0.25),
  ];
};

/** Eye stalks: two capsules up from the head with the eyes drawn at their tips. */
const stalks = (a: XY, b: XY, c: XY, d: XY) => [
  ca('base', a[0], a[1], b[0], b[1], 6, 6),
  ca('base', c[0], c[1], d[0], d[1], 6, 6),
];

/** Small walking legs. */
const legs = (fill: 'base' | 'second', ...ls: XY[][]) => ls.flatMap((p) => jointLeg(fill, p, 5.5));

/** Violet antennal scales (paddles) and a whip antenna from the front of the head. */
const scales = (root: XY, a: XY, b: XY, tip: XY) => [
  ca('base', root[0], root[1], Math.round((root[0] + tip[0]) / 2), Math.round((root[1] + tip[1]) / 2), 5, 5),
  lf('extra', root[0], root[1], a[0], a[1], 18, -2),
  sub(lf('extra', root[0] + 2, root[1] + 4, b[0], b[1], 16, -2), 0.45),
];

/** The mouthparts: two small cream maxilliped hooks. */
const mouth = (x: number, y: number) =>
  claws(
    'second',
    [
      [x, y],
      [x + 6, y + 4],
    ],
    10,
    100,
    0.2,
  );

const brawlkin = form({
  id: 'brawlkin',
  family,
  plan: 'crustacean',
  cls: 'xs',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        'second',
        [
          [6, -62],
          [24, -34],
          [22, -5],
        ],
        [
          [-18, -54],
          [-12, -28],
          [-20, -5],
        ],
      ),
    ),
    pc('fistF', 'armF', 2, ...fist([34, -96], [58, -78], [70, -92], 16, 'second')),
    px(
      'tail',
      'tail1',
      3,
      shell,
      ...fan([-86, -58], 215, 38),
      ...segments([
        [-86, -58, 12],
        [-74, -42, 17],
        [-50, -34, 23],
        [-20, -40, 27],
        [8, -62, 30],
      ]),
    ),
    px(
      'body',
      'body',
      4,
      shell,
      el('base', 26, -92, 40, 34, -25),
      sub(po('base', 6, -116, 44, -132, 68, -112, 30, -96), 0.5),
      ln('M0 -104Q16 -92 26 -64'),
    ),
    pc(
      'legs',
      'legBN',
      5,
      ...legs(
        'base',
        [
          [16, -62],
          [36, -34],
          [34, -5],
        ],
        [
          [-6, -50],
          [4, -26],
          [-4, -5],
        ],
      ),
    ),
    pc(
      'head',
      'head',
      6,
      ...stalks([50, -114], [40, -162], [62, -114], [74, -158]),
      sub(lf('base', 52, -112, 88, -108, 12, 2), 0.5),
      ...mouth(68, -94),
    ),
    px('fist', 'armN', 7, { role: 'hook' }, ...fist([42, -92], [66, -68], [86, -78], 20)),
  ],
  eyes: {
    style: 'bar',
    at: [
      [40, -152],
      [74, -148],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [56, -124],
  mouth: [70, -94],
  center: [-10, -70],
  motion: motion('bob', 'strike', 0.6, 0.04),
  anatomy: ['claws', 'legs', 'shell', 'tail'],
  hook: 'two red club fists tucked under the chin',
  batch: 'P01',
});

const brawlprawn = form({
  id: 'brawlprawn',
  family,
  plan: 'crustacean',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        'second',
        [
          [10, -76],
          [32, -44],
          [30, -5],
        ],
        [
          [-12, -62],
          [-6, -32],
          [-14, -5],
        ],
      ),
    ),
    pc('fistF', 'armF', 2, ...fist([30, -132], [56, -110], [72, -120], 18, 'second')),
    px(
      'tail',
      'tail1',
      3,
      shell,
      ...fan([-84, -54], 220, 36),
      ...segments([
        [-84, -54, 12],
        [-74, -34, 18],
        [-50, -26, 23],
        [-18, -34, 27],
        [6, -58, 29],
        [18, -92, 29],
      ]),
    ),
    px(
      'body',
      'body',
      4,
      shell,
      el('base', 26, -120, 34, 44, -20),
      sub(po('base', 12, -152, 50, -170, 66, -146, 36, -126), 0.5),
      ln('M4 -128Q20 -110 22 -84'),
    ),
    pc(
      'legs',
      'legBN',
      5,
      ...legs(
        'base',
        [
          [20, -76],
          [44, -42],
          [42, -5],
        ],
        [
          [0, -60],
          [10, -30],
          [2, -5],
        ],
      ),
    ),
    px('scales', 'earN', 6, { role: 'feature' }, ...scales([56, -156], [92, -194], [100, -170], [114, -214])),
    pc(
      'head',
      'head',
      7,
      ...stalks([44, -158], [34, -206], [56, -158], [68, -202]),
      sub(lf('base', 44, -156, 82, -150, 12, 2), 0.5),
      ...mouth(62, -134),
    ),
    px('fist', 'armN', 8, { role: 'hook' }, ...fist([40, -128], [70, -110], [92, -128], 22)),
  ],
  eyes: {
    style: 'bar',
    at: [
      [34, -196],
      [68, -192],
    ],
    size: 25,
    iris: 'extra',
  },
  head: [50, -166],
  mouth: [64, -134],
  center: [-10, -80],
  motion: motion('bob', 'strike', 0.5, 0.035),
  anatomy: ['claws', 'legs', 'shell', 'tail'],
  hook: 'red club fists cocked up in front of the face',
  batch: 'P01',
});

const brawlhammer = form({
  id: 'brawlhammer',
  family,
  plan: 'crustacean',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        'second',
        [
          [-4, -76],
          [20, -44],
          [26, -5],
        ],
        [
          [-14, -60],
          [-2, -30],
          [-6, -5],
        ],
      ),
    ),
    px(
      'shield',
      'crest',
      2,
      { surface: 'chitin', role: 'feature' },
      po(
        'base',
        -34,
        -126,
        -50,
        -150,
        -36,
        -154,
        -44,
        -178,
        -24,
        -176,
        -24,
        -202,
        -4,
        -186,
        4,
        -206,
        16,
        -182,
        10,
        -150,
      ),
      lw('M-36 -154L-18 -150', 0.6),
      lw('M-24 -176L-6 -164', 0.6),
    ),
    px(
      'tail',
      'tail1',
      4,
      shell,
      ...fan([-34, -24], 190, 48),
      ...segments(
        [
          [-34, -24, 15],
          [-38, -52, 22],
          [-32, -86, 28],
          [-20, -118, 30],
          [-6, -146, 29],
        ],
        0.42,
      ),
    ),
    px(
      'body',
      'body',
      5,
      shell,
      el('base', 4, -166, 34, 30, -30),
      sub(po('base', -8, -184, 30, -206, 50, -184, 18, -164), 0.5),
    ),
    pc(
      'legs',
      'legBN',
      6,
      ...legs(
        'base',
        [
          [-10, -94],
          [28, -74],
          [32, -38],
          [46, -5],
        ],
        [
          [-22, -74],
          [6, -50],
          [4, -24],
          [14, -5],
        ],
      ),
    ),
    px('scales', 'earN', 7, {}, ...scales([46, -192], [78, -226], [84, -204], [102, -240])),
    pc(
      'head',
      'head',
      8,
      ...stalks([30, -194], [20, -230], [42, -194], [54, -226]),
      sub(lf('base', 30, -190, 66, -184, 12, 2), 0.5),
      ...mouth(50, -170),
    ),
    pc('fistF', 'armF', 9, ...fist([10, -160], [34, -168], [58, -190], 20, 'second')),
    px('fist', 'armN', 10, { role: 'hook' }, ...fist([20, -150], [64, -144], [98, -152], 26)),
  ],
  eyes: {
    style: 'bar',
    at: [
      [20, -221],
      [54, -217],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [38, -200],
  mouth: [52, -170],
  center: [-14, -110],
  motion: motion('bob', 'strike', 0.45, 0.03),
  anatomy: ['claws', 'legs', 'shell', 'tail'],
  hook: 'a boxer stance on its tail fan: one red club jabbing, the other guarding the face',
  batch: 'P01',
  dx: -4,
});

export default {
  provenance: provenance('content/families/brawlkin/brief.ts', 'P01', 1),
  arts: [brawlkin, brawlprawn, brawlhammer],
} satisfies FormArtModule;
