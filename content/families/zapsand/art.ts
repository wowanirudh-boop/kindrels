import type { FormArtModule } from '../../../src/contracts/art';
import { form, limb, ln, lw, motion, po, provenance, px, sub } from '../../art/plans/kit';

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
          [-14, -140],
          [6, -186],
          [-20, -206],
          [0, -250],
        ],
        34,
        16,
      ),
      bolt(
        [
          [-24, -160],
          [-66, -172],
          [-62, -198],
          [-104, -216],
        ],
        26,
        13,
      ),
      bolt(
        [
          [2, -176],
          [46, -190],
          [42, -218],
        ],
        22,
        12,
      ),
      spark(-104, -218, 14),
      bolt(
        [
          [-70, -118],
          [-86, -150],
          [-78, -164],
        ],
        18,
        11,
      ),
      bolt(
        [
          [40, -130],
          [58, -162],
          [52, -176],
        ],
        18,
        11,
      ),
    ),
    px(
      'legsF',
      'legFF',
      1,
      stone,
      ...stoneLeg([-64, -70], [-86, -50], [-80, -16], 20, -1),
      ...stoneLeg([30, -80], [40, -48], [36, -16], 20),
    ),
    px(
      'tail',
      'tail1',
      1,
      stone,
      po('base', -86, -92, -134, -46, -130, -30, -80, -50),
      plate(-100, -76, -122, -52, -110, -44, -92, -64),
    ),
    px(
      'body',
      'body',
      2,
      strata,
      po('base', -92, -50, -96, -96, -60, -136, -6, -152, 50, -140, 86, -104, 84, -62, 40, -42, -60, -38),
      sub(po('second', 20, -60, 70, -66, 80, -92, 60, -48, 26, -44), 0.45),
      plate(-84, -98, -64, -134, -36, -136, -50, -102),
      plate(-40, -138, -8, -156, 22, -146, -4, -124),
      plate(18, -146, 50, -144, 72, -116, 40, -114),
      lw('M-30 -60L-24 -100', 0.6),
    ),
    px(
      'head',
      'head',
      3,
      stone,
      po('base', 66, -118, 104, -124, 132, -104, 138, -74, 122, -54, 82, -52, 64, -76),
      sub(po('second', 86, -70, 124, -68, 136, -76, 122, -54, 88, -54), 0.45),
      plate(68, -118, 96, -132, 118, -122, 100, -110),
      ln('M106 -64Q120 -60 132 -68'),
    ),
    px(
      'legs',
      'legFN',
      4,
      stone,
      ...stoneLeg([-44, -62], [-64, -42], [-58, -14], 24, -1),
      ...stoneLeg([50, -74], [62, -44], [58, -14], 24),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [96, -100],
      [120, -102],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [100, -92],
  mouth: [128, -64],
  center: [0, -100],
  k: 0.86,
  dx: -2,
  motion: motion('pulse', 'slam', 0.4, 0.02),
  anatomy: ['legs', 'jaws', 'tail', 'claws'],
  hook: 'a massive high-shouldered stone beast on four pillar legs; the glass on its back branches three ways into a storm tree with a live spark, and shards break out along the spine',
  batch: 'pilot-b',
});

export default {
  provenance: provenance('content/families/zapsand/brief.ts', 'pilot-b', 5),
  arts: [zapsand, glasstorm],
} satisfies FormArtModule;
