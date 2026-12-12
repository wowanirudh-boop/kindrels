import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, claws, el, form, limb, ln, lw, motion, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'zapsand';
/** Rose sandstone, pale rose sand, cyan fulgurite glass, yellow spark. */
const palette = { base: '#B8655E', second: '#F2D2C4', accent: '#4FD8F0', extra: '#FFD84A' };
const stone = { surface: 'stone' } as const;
const strata = { ...stone, marking: { kind: 'bands', fill: 'second', n: 2, size: 0.07, angle: 82 } } as const;

/** A zigzag glass tube: a polyline with sharp (mitred) joins, half-width tapering from w0 to w1. */
function bolt(pts: [number, number][], w0: number, w1: number, fill: 'accent' | 'extra' = 'accent') {
  const left: number[] = [];
  const right: number[] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [x, y] = pts[i] as [number, number];
    const [ax, ay] = pts[Math.max(0, i - 1)] as [number, number];
    const [bx, by] = pts[Math.min(n - 1, i + 1)] as [number, number];
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const w = (w0 + ((w1 - w0) * i) / (n - 1)) / 2;
    const nx = (-(by - ay) / l) * w;
    const ny = ((bx - ax) / l) * w;
    left.push(Math.round(x + nx), Math.round(y + ny));
    right.unshift(Math.round(x - nx), Math.round(y - ny));
  }
  // keep (x, y) pairs in order when reversing
  const r: number[] = [];
  for (let i = 0; i < right.length; i += 2) r.push(right[i] as number, right[i + 1] as number);
  return po(fill, ...left, ...r);
}

/** A yellow spark: a small four-point star at a glass tip. */
const spark = (x: number, y: number, r: number) =>
  sub(
    po(
      'extra',
      x,
      y - r,
      x + r * 0.3,
      y - r * 0.3,
      x + r,
      y,
      x + r * 0.3,
      y + r * 0.3,
      x,
      y + r,
      x - r * 0.3,
      y + r * 0.3,
      x - r,
      y,
      x - r * 0.3,
      y - r * 0.3,
    ),
    0.4,
  );

/** An angular sandstone plate on the back or brow, as a sub-part with a fine seam. */
const plate = (...pts: number[]) => sub(po('base', ...pts), 0.5);

/** A sandstone leg: haunch, shin and a broad clawed foot. */
const stoneLeg = (
  hip: [number, number],
  knee: [number, number],
  ankle: [number, number],
  t: number,
  dir: 1 | -1 = 1,
) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.72,
    fill: 'base',
    foot: 'paw',
    footFill: 'base',
    toes: 3,
    claws: 'second',
    footLen: t * 2.4,
    dir,
  });

const zapsand = form({
  id: 'zapsand',
  family,
  plan: 'mineral',
  surface: 'stone',
  cls: 's',
  palette,
  pieces: [
    px(
      'glass',
      'crest',
      1,
      { surface: 'gel', role: 'hook' },
      bolt(
        [
          [-14, -88],
          [6, -128],
          [-16, -146],
          [2, -190],
        ],
        28,
        14,
      ),
      bolt(
        [
          [4, -124],
          [40, -140],
          [36, -164],
        ],
        18,
        11,
      ),
      spark(2, -192, 13),
    ),
    px(
      'legsF',
      'legFF',
      1,
      stone,
      ...stoneLeg([-66, -58], [-92, -46], [-88, -16], 14, -1),
      ...stoneLeg([40, -58], [62, -44], [62, -16], 14),
    ),
    px(
      'tail',
      'tail1',
      1,
      stone,
      po('base', -78, -70, -122, -44, -126, -30, -78, -40),
      lw('M-96 -56L-100 -40', 0.6),
    ),
    px(
      'body',
      'body',
      2,
      stone,
      po('base', -88, -38, -84, -76, -50, -98, 18, -100, 58, -84, 70, -52, 56, -34, -70, -30),
      plate(-74, -78, -54, -104, -26, -96, -40, -76),
      plate(-36, -92, -12, -110, 14, -100, 0, -84),
      plate(4, -98, 30, -108, 50, -88, 30, -80),
    ),
    px(
      'head',
      'head',
      3,
      stone,
      po('base', 52, -96, 86, -112, 118, -98, 128, -72, 112, -52, 70, -50, 50, -66),
      sub(po('second', 72, -66, 112, -62, 124, -70, 112, -50, 74, -50), 0.45),
      plate(56, -98, 82, -116, 104, -108, 90, -96),
      ln('M96 -64Q108 -60 120 -66'),
      lw('M118 -88L124 -84', 0.6),
    ),
    px(
      'legs',
      'legFN',
      4,
      stone,
      ...stoneLeg([-44, -54], [-64, -40], [-58, -14], 16, -1),
      ...stoneLeg([30, -52], [52, -38], [54, -14], 16),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [82, -86],
      [106, -88],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [88, -80],
  mouth: [116, -60],
  center: [-6, -66],
  k: 0.88,
  motion: motion('pulse', 'slam', 0.6, 0.02),
  anatomy: ['legs', 'jaws', 'tail', 'claws'],
  hook: 'a sandstone lizard with one forked frozen-lightning glass tube growing from its back',
});

/** A long knuckle-walking stone arm: upper arm, forearm and a clenched fist planted on the ground. */
const knuckleArm = (
  shoulder: [number, number],
  elbow: [number, number],
  wrist: [number, number],
  t: number,
) => [
  ca('base', shoulder[0], shoulder[1], elbow[0], elbow[1], t, t * 0.86),
  sub(ca('base', elbow[0], elbow[1], wrist[0], wrist[1], t * 0.86, t * 0.95), 0.5),
  sub(el('base', wrist[0] + 6, -t * 0.82, t * 1.15, t * 0.8), 0.5),
  ...claws(
    'second',
    [
      [wrist[0] + t * 1.05, -t * 0.75],
      [wrist[0] + t * 0.85, -t * 0.4],
    ],
    t * 0.7,
    18,
    0.3,
  ),
];

const glasstorm = form({
  id: 'glasstorm',
  family,
  plan: 'mineral',
  surface: 'stone',
  cls: 'l',
  palette,
  pieces: [
    px(
      'glass',
      'crest',
      1,
      { surface: 'gel', role: 'hook' },
      bolt(
        [
          [-24, -200],
          [-2, -246],
          [-28, -266],
          [-8, -312],
        ],
        36,
        16,
      ),
      bolt(
        [
          [-30, -224],
          [-72, -236],
          [-68, -262],
          [-110, -280],
        ],
        26,
        13,
      ),
      bolt(
        [
          [-8, -238],
          [36, -252],
          [32, -280],
        ],
        22,
        12,
      ),
      spark(-110, -282, 15),
      bolt(
        [
          [-56, -150],
          [-92, -170],
          [-88, -190],
        ],
        20,
        11,
      ),
    ),
    px('armF', 'armF', 1, stone, ...knuckleArm([4, -176], [24, -108], [40, -26], 22)),
    px(
      'tail',
      'tail1',
      1,
      stone,
      po('base', -48, -104, -112, -56, -166, -22, -164, -8, -112, -18, -58, -50),
      plate(-96, -70, -128, -44, -114, -34, -84, -54),
    ),
    px('legsF', 'legBF', 2, stone, ...stoneLeg([-56, -82], [-30, -54], [-50, -16], 22, -1)),
    px(
      'body',
      'body',
      3,
      strata,
      po('base', -66, -64, -74, -132, -50, -184, -4, -214, 46, -206, 74, -168, 70, -112, 46, -70, -10, -52),
      sub(po('second', 46, -170, 72, -160, 70, -112, 48, -76, 28, -100), 0.45),
      plate(-72, -134, -60, -176, -30, -190, -42, -142),
      plate(-36, -194, -6, -222, 28, -212, 2, -186),
      plate(22, -210, 50, -208, 66, -178, 36, -180),
      lw('M-30 -80L-20 -130', 0.6),
    ),
    px('legs', 'legBN', 4, stone, ...stoneLeg([-34, -74], [-2, -46], [-22, -14], 26, -1)),
    px(
      'head',
      'head',
      6,
      stone,
      po('base', 50, -200, 90, -222, 126, -208, 142, -178, 130, -150, 84, -144, 54, -164),
      sub(po('second', 82, -162, 126, -164, 140, -172, 128, -148, 86, -146), 0.45),
      plate(52, -200, 84, -228, 116, -218, 96, -202),
      ln('M104 -156Q118 -152 134 -160'),
      lw('M134 -190L140 -186', 0.6),
    ),
    px('armN', 'armN', 5, stone, ...knuckleArm([40, -170], [72, -104], [88, -26], 26)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [90, -188],
      [118, -190],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [96, -180],
  mouth: [130, -156],
  center: [0, -134],
  k: 0.72,
  dx: 4,
  motion: motion('pulse', 'slam', 0.4, 0.02),
  anatomy: ['legs', 'jaws', 'tail', 'claws'],
  hook: 'a massive stone ape-lizard reared up on its hind legs and knuckles; the glass on its shoulders branches three ways into a storm tree with a live spark',
  batch: 'pilot-b',
});

export default {
  provenance: provenance('content/families/zapsand/brief.ts', 'pilot-b', 5),
  arts: growingStages([zapsand, glasstorm], ['zapdune', 10, 1, -1, -1, 'm']),
} satisfies FormArtModule;
