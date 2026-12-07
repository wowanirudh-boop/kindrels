import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, claws, form, jointLeg, lf, lw, motion, pa, pc, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'rusejab';
/** Crimson chitin, pale blush joints and belly, gold comet clubs, indigo star dots. */
const palette = { base: '#A63A4A', second: '#F2D6C9', accent: '#F4D77A', extra: '#3B3D80' };
const chitin = { surface: 'chitin' } as const;
const R = Math.round;
type XY = [number, number];

/** A segmented abdomen: a tube through [x, y, r] points with a pale belly seam across each segment. */
function abdomen(pts: [number, number, number][], every = 1): Prim[] {
  const out: Prim[] = [pa('base', tube(pts))];
  for (let i = 1; i < pts.length - 1; i += every) {
    const [x, y, r] = pts[i] as [number, number, number];
    const [ax, ay] = pts[i - 1] as [number, number, number];
    const [bx, by] = pts[i + 1] as [number, number, number];
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const nx = -(by - ay) / l;
    const ny = (bx - ax) / l;
    out.push(lw(`M${R(x - nx * r * 0.9)} ${R(y - ny * r * 0.9)}Q${R(x + (bx - ax) * 0.08)} ${R(y + (by - ay) * 0.08)} ${R(x + nx * r * 0.9)} ${R(y + ny * r * 0.9)}`, 0.7));
  }
  return out;
}

/** A cluster of three indigo star dots on a club of radius r, joined by fine lines. */
const stars = (x: number, y: number, r: number): Prim[] => {
  const p: XY[] = [
    [R(x - r * 0.35), R(y - r * 0.3)],
    [R(x + r * 0.35), R(y - r * 0.05)],
    [R(x - r * 0.1), R(y + r * 0.42)],
  ];
  return [
    lw(`M${p.map((q) => q.join(' ')).join('L')}`, 0.6),
    ...p.map(([a, b]) => sub(ci('extra', a, b, Math.max(5.6, R(r * 0.2))), 0.4)),
  ];
};

/**
 * A comet fist: a round gold club with an indigo star-dot cluster, spines along the forearm and
 * the raptorial arm (coxa down to the elbow, femur up to the club).
 */
function cometArm(shoulder: XY, elbow: XY, club: XY, r: number, t: number): Prim[] {
  const [cx, cy] = club;
  return [
    ca('base', shoulder[0], shoulder[1], elbow[0], elbow[1], t, R(t * 0.85)),
    sub(ca('base', elbow[0], elbow[1], cx, cy, R(t * 0.95), R(t * 0.8)), 0.45),
    sub(ci('second', elbow[0], elbow[1], R(t * 0.8)), 0.45),
    ...claws(
      'second',
      [
        [R(elbow[0] + (cx - elbow[0]) * 0.5), R(elbow[1] + (cy - elbow[1]) * 0.5)],
      ],
      11,
      Math.atan2(cy - elbow[1], cx - elbow[0]) * (180 / Math.PI) + 110,
      0.3,
    ),
    sub(ci('accent', cx, cy, r), 0.55),
    ...stars(cx + r * 0.1, cy - r * 0.05, r),
  ];
}

/** The triangular mantis head with mouthparts, two swept antennae (as fine capsules). */
const mantisHead = (x: number, y: number, s: number, ant: XY[]): Prim[] => [
  ...ant.map(([ax, ay]) => sub(ca('base', R(x + s * 0.1), R(y - s * 0.5), ax, ay, 6, 5.6), 0.4)),
  pa(
    'base',
    `M${R(x - s * 0.9)} ${R(y - s * 0.5)}Q${R(x)} ${R(y - s * 1.05)} ${R(x + s * 0.95)} ${R(y - s * 0.55)}Q${R(x + s * 0.7)} ${R(y + s * 0.2)} ${R(x + s * 0.2)} ${R(y + s * 0.75)}Q${R(x - s * 0.5)} ${R(y + s * 0.2)} ${R(x - s * 0.9)} ${R(y - s * 0.5)}Z`,
  ),
  sub(po('second', R(x + s * 0.06), R(y + s * 0.42), R(x + s * 0.38), R(y + s * 0.42), R(x + s * 0.22), R(y + s * 0.82)), 0.45),
  lw(`M${R(x - s * 0.5)} ${R(y + s * 0.05)}Q${R(x)} ${R(y + s * 0.2)} ${R(x + s * 0.5)} ${R(y + s * 0.02)}`, 0.6),
];

/** The trapezoid shoulder shield (pronotum) with a ridge seam. */
const shield = (x0: number, y0: number, x1: number, y1: number, w0: number, w1: number): Prim[] => [
  sub(
    po(
      'base',
      R(x0 - w0),
      R(y0 + 4),
      R(x1 - w1),
      R(y1),
      R(x1 + w1),
      R(y1 - 4),
      R(x0 + w0),
      R(y0),
    ),
    0.55,
  ),
  lw(`M${x0} ${y0}L${x1} ${y1}`, 0.7),
];

const walk = (pts: XY[], r: number, knees = true) => jointLeg('base', pts, r, { hook: 'second', knees });

const rusejab = form({
  k: 0.97,
  id: 'rusejab',
  family,
  plan: 'mantid',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...walk(
        [
          [-14, -80],
          [-52, -70],
          [-80, -4],
        ],
        6.2,
      ),
      ...walk(
        [
          [2, -84],
          [32, -74],
          [46, -4],
        ],
        6.2,
      ),
    ),
    px(
      'armF',
      'armF',
      1,
      { ...chitin, role: 'feature' },
      ...cometArm([6, -146], [30, -112], [54, -150], 18, 9),
    ),
    px(
      'tail',
      'tail1',
      2,
      { ...chitin, belly: { fill: 'second', depth: 0.3 } },
      ...abdomen([
        [-6, -86, 15],
        [-32, -90, 18],
        [-54, -104, 19],
        [-64, -128, 16],
        [-58, -150, 13],
        [-42, -160, 9],
      ]),
    ),
    pc(
      'legs',
      'legFN',
      3,
      ...walk(
        [
          [-10, -82],
          [-42, -64],
          [-60, -4],
        ],
        6.6,
      ),
      ...walk(
        [
          [6, -86],
          [44, -72],
          [64, -4],
        ],
        6.6,
      ),
    ),
    px(
      'body',
      'body',
      4,
      chitin,
      ca('base', -6, -88, 14, -150, 20, 14),
      ...shield(-2, -110, 14, -146, 22, 16),
    ),
    px(
      'head',
      'head',
      5,
      chitin,
      ...mantisHead(26, -176, 30, [
        [-14, -226],
        [8, -234],
      ]),
    ),
    px(
      'arm',
      'armN',
      6,
      { ...chitin, role: 'hook' },
      ...cometArm([16, -142], [44, -100], [84, -128], 22, 10),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [8, -188],
      [42, -192],
    ],
    size: 22,
  },
  head: [26, -176],
  mouth: [32, -156],
  center: [-10, -110],
  motion: motion('sway', 'strike', 0.45, 0.03),
  anatomy: ['legs', 'claws', 'jaws'],
  hook: 'raptorial forearms ending in round gold comet-head fists dotted with star clusters',
});

/** Comet-tail streamers: tapering wavy tubes flowing back from a club, alternately gold and pale. */
const cometTail = (lines: XY[][], w: number): Prim[] =>
  lines.map((pts, i) =>
    sub(
      pa(
        i % 2 ? 'second' : 'accent',
        tube(pts.map(([x, y], j) => [x, y, Math.max(5.6, w * (1 - j / pts.length))] as [number, number, number])),
      ),
      0.45,
    ),
  );

const rusecomet = form({
  id: 'rusecomet',
  family,
  plan: 'mantid',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...walk(
        [
          [-30, -86],
          [-68, -76],
          [-92, -4],
        ],
        7.2,
        false,
      ),
      ...walk(
        [
          [-6, -90],
          [26, -78],
          [38, -4],
        ],
        7.2,
        false,
      ),
    ),
    px(
      'armF',
      'armF',
      1,
      { ...chitin, role: 'feature' },
      ...cometTail(
        [
          [
            [60, -186],
            [40, -204],
            [16, -208],
            [-8, -222],
          ],
        ],
        12,
      ),
      ...cometArm([2, -166], [28, -134], [60, -186], 18, 10),
    ),
    px(
      'tail',
      'tail1',
      2,
      { ...chitin, belly: { fill: 'second', depth: 0.3 } },
      ...abdomen([
        [-10, -94, 17],
        [-44, -94, 22],
        [-78, -86, 22],
        [-104, -72, 17],
        [-120, -58, 11],
      ]),
    ),
    px(
      'wing',
      'wingF',
      3,
      chitin,
      lf('base', -2, -126, -116, -86, 40, 6),
      lw('M-6 -124Q-60 -116 -106 -88', 0.6),
      lw('M-40 -122L-70 -100', 0.6),
      lw('M-70 -112L-96 -92', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...walk(
        [
          [-24, -86],
          [-56, -68],
          [-72, -4],
        ],
        7.6,
        false,
      ),
      ...walk(
        [
          [-2, -90],
          [44, -76],
          [62, -4],
        ],
        7.6,
        false,
      ),
    ),
    px(
      'body',
      'body',
      5,
      chitin,
      ca('base', -12, -96, 12, -178, 18, 13),
      ...shield(-6, -124, 12, -172, 22, 15),
    ),
    px(
      'head',
      'head',
      6,
      chitin,
      ...mantisHead(32, -204, 28, [
        [-16, -248],
        [4, -256],
      ]),
    ),
    px(
      'arm',
      'armN',
      7,
      { ...chitin, role: 'hook' },
      ...cometArm([10, -166], [56, -134], [108, -150], 22, 11),
      ...cometTail(
        [
          [
            [108, -150],
            [80, -172],
            [52, -176],
            [30, -194],
            [6, -196],
          ],
          [
            [108, -150],
            [78, -126],
            [50, -118],
            [28, -102],
          ],
          [
            [108, -150],
            [74, -150],
            [52, -150],
          ],
        ],
        15,
      ),
      sub(ci('accent', 108, -150, 22), 0.55),
      ...stars(110, -151, 22),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [14, -216],
      [46, -220],
    ],
    size: 21,
  },
  head: [32, -204],
  mouth: [38, -184],
  center: [-14, -110],
  k: 0.92,
  dx: 2,
  motion: motion('sway', 'strike', 0.45, 0.03),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'comet-head fists dotted with stars, trailing comet-tail streamers as it jabs',
});

export default {
  provenance: provenance('content/families/rusejab/brief.ts', 'P12', 1),
  arts: [rusejab, rusecomet],
} satisfies FormArtModule;
