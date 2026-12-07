import type { FormArtModule } from '../../../src/contracts/art';
import { ca, el, form, ln, motion, po, provenance, px } from '../../art/plans/kit';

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
          [-4, -96],
          [22, -150],
          [-8, -170],
          [16, -228],
        ],
        30,
        16,
      ),
      bolt(
        [
          [16, -146],
          [56, -168],
          [48, -196],
        ],
        18,
        12,
      ),
    ),
    px(
      'legsF',
      'legFF',
      1,
      stone,
      ca('base', -64, -40, -70, -14, 16, 13),
      ca('base', 26, -40, 30, -14, 16, 13),
    ),
    px(
      'body',
      'body',
      2,
      strata,
      po('base', -96, -30, -102, -84, -62, -128, 8, -138, 74, -118, 100, -70, 96, -30),
      ln('M42 -60Q54 -53 66 -61'),
    ),
    px(
      'legs',
      'legFN',
      3,
      stone,
      ca('base', -40, -44, -44, -16, 18, 15),
      ca('base', 52, -44, 56, -16, 18, 15),
      el('second', -44, -11, 22, 9),
      el('second', 58, -11, 22, 9),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [28, -86],
      [66, -88],
    ],
    size: 32,
    iris: 'accent',
  },
  head: [46, -86],
  mouth: [54, -56],
  center: [0, -70],
  motion: motion('pulse', 'slam', 0.6, 0.02),
  anatomy: ['legs'],
  hook: 'a sandstone block on stubby legs with one frozen-lightning glass tube',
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
          [0, -120],
          [26, -170],
          [-8, -196],
          [12, -240],
        ],
        44,
        22,
      ),
      bolt(
        [
          [-4, -160],
          [-56, -176],
          [-50, -204],
          [-104, -222],
        ],
        28,
        16,
      ),
      bolt(
        [
          [18, -146],
          [70, -160],
          [64, -190],
          [104, -206],
        ],
        28,
        16,
      ),
    ),
    px(
      'sparks',
      'crest',
      2,
      { surface: 'gel', role: 'feature' },
      bolt(
        [
          [108, -244],
          [124, -226],
          [106, -218],
          [120, -196],
        ],
        14,
        12,
        'extra',
      ),
    ),
    px(
      'legsF',
      'legFF',
      2,
      stone,
      ca('base', -4, -52, -6, -16, 20, 16),
      ca('base', 30, -120, 76, -100, 16, 13),
    ),
    px(
      'body',
      'body',
      3,
      strata,
      po('base', -62, -44, -70, -140, -34, -176, 22, -184, 62, -160, 70, -100, 62, -44),
      ln('M14 -96Q28 -88 42 -97'),
    ),
    px(
      'legs',
      'legFN',
      4,
      stone,
      ca('base', -30, -56, -34, -20, 22, 18),
      el('second', -32, -11, 26, 10),
      el('second', 2, -11, 24, 9),
      ca('base', -44, -120, -84, -96, 16, 13),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [0, -122],
      [38, -124],
    ],
    size: 32,
    iris: 'accent',
  },
  head: [18, -122],
  mouth: [28, -92],
  center: [0, -90],
  motion: motion('pulse', 'slam', 0.4, 0.02),
  anatomy: ['legs'],
  hook: 'a branching tree of lightning glass on a sandstone body with sturdy legs',
  k: 0.93,
  dx: -2,
});

export default {
  provenance: provenance('content/families/zapsand/brief.ts'),
  arts: [zapsand, glasstorm],
} satisfies FormArtModule;
