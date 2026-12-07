import type { FormArtModule } from '../../../src/contracts/art';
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
          [-6, -150],
          [18, -196],
          [-12, -214],
          [8, -252],
        ],
        34,
        16,
      ),
      bolt(
        [
          [-20, -164],
          [-62, -180],
          [-58, -206],
          [-100, -226],
        ],
        26,
        13,
      ),
      bolt(
        [
          [14, -176],
          [58, -192],
          [54, -220],
        ],
        22,
        12,
      ),
      spark(-100, -228, 14),
    ),
    px(
      'armF',
      'armF',
      1,
      stone,
      ca('base', -44, -150, -70, -104, 20, 17),
      ca('base', -70, -104, -58, -64, 17, 15),
      ...claws(
        'second',
        [
          [-56, -60],
          [-66, -56],
        ],
        16,
        80,
        0.3,
      ),
    ),
    px('legsF', 'legBF', 1, stone, ...stoneLeg([-30, -66], [-44, -36], [-36, -14], 20)),
    px(
      'body',
      'body',
      2,
      strata,
      po('base', -58, -60, -66, -130, -44, -172, 6, -186, 48, -170, 64, -128, 52, -70, 0, -52),
      sub(po('second', 6, -128, 46, -132, 52, -86, 20, -66, 2, -88), 0.45),
      plate(-60, -134, -50, -170, -18, -182, -28, -144),
      plate(-24, -176, 8, -192, 40, -172, 6, -160),
    ),
    px('legs', 'legFN', 3, stone, ...stoneLeg([22, -66], [34, -36], [30, -14], 22)),
    px(
      'head',
      'head',
      4,
      stone,
      po('base', 30, -178, 66, -190, 96, -172, 104, -144, 90, -126, 54, -124, 34, -140),
      sub(po('second', 54, -140, 92, -140, 100, -150, 92, -126, 58, -124), 0.45),
      plate(34, -176, 62, -196, 90, -184, 70, -170),
      ln('M74 -136Q86 -132 98 -138'),
    ),
    px(
      'armN',
      'armN',
      5,
      stone,
      ca('base', 40, -150, 76, -110, 22, 19),
      sub(ca('base', 76, -110, 104, -76, 19, 17), 0.45),
      ...claws(
        'second',
        [
          [106, -66],
          [96, -62],
          [112, -76],
        ],
        18,
        70,
        0.3,
      ),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [62, -160],
      [84, -162],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [66, -156],
  mouth: [90, -132],
  center: [0, -120],
  k: 0.92,
  dx: 2,
  motion: motion('pulse', 'slam', 0.4, 0.02),
  anatomy: ['legs', 'jaws', 'hands', 'claws'],
  hook: 'stands up on heavy stone legs; the glass branches three ways into a storm tree with a live spark',
});

export default {
  provenance: provenance('content/families/zapsand/brief.ts', 'pilot-a-v3', 4),
  arts: [zapsand, glasstorm],
} satisfies FormArtModule;
