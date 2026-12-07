import type { FormArtModule } from '../../../src/contracts/art';
import { form, ln, mk, motion, pc, po, provenance, rr } from '../../art/plans/kit';

const family = 'zapsand';
const palette = { base: '#CFA866', second: '#F4E7C6', accent: '#4FD8F0', extra: '#FFD84A' };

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
  cls: 's',
  palette,
  pieces: [
    pc(
      'glass',
      'crest',
      1,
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
    pc(
      'body',
      'body',
      2,
      po('base', -100, 0, -108, -60, -64, -112, 8, -126, 72, -104, 104, -52, 100, 0),
      mk(rr('second', 0, -40, 230, 20, 4, -4)),
      ln('M30 -62Q40 -56 50 -62'),
    ),
  ],
  eyes: {
    style: 'visor',
    at: [
      [8, -82],
      [56, -84],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [30, -80],
  mouth: [40, -60],
  center: [0, -60],
  motion: motion('pulse', 'slam', 0.6, 0.02),
  anatomy: ['noLegs'],
  hook: 'a sand lump with one frozen-lightning glass tube',
});

const glasstorm = form({
  id: 'glasstorm',
  family,
  plan: 'mineral',
  cls: 'l',
  palette,
  pieces: [
    pc(
      'glass',
      'crest',
      1,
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
    pc(
      'sparks',
      'crest',
      2,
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
    pc(
      'body',
      'body',
      3,
      po('base', -84, 0, -94, -84, -52, -134, 18, -146, 72, -124, 94, -72, 88, 0),
      mk(rr('second', 0, -44, 220, 22, 4, -4)),
      mk(rr('second', 0, -12, 220, 14, 4, -4)),
      ln('M18 -70Q30 -63 42 -70'),
    ),
  ],
  eyes: {
    style: 'visor',
    at: [
      [-8, -98],
      [48, -100],
    ],
    size: 28,
    iris: 'accent',
  },
  head: [30, -80],
  mouth: [42, -56],
  center: [0, -80],
  motion: motion('pulse', 'slam', 0.4, 0.02),
  anatomy: ['noLegs'],
  hook: 'a branching tree of lightning glass on a sandstone base',
  k: 0.96,
  dx: -2,
});

export default {
  provenance: provenance('content/families/zapsand/brief.ts'),
  arts: [zapsand, glasstorm],
} satisfies FormArtModule;
