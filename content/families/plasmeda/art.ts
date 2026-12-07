import type { FormArtModule } from '../../../src/contracts/art';
import { ci, el, form, lw, motion, pa, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'plasmeda';
/** Pale cyan mantle and float, deep-blue sail and rings, electric-yellow charge. */
const palette = { base: '#8FE3F0', second: '#2F4C9A', accent: '#FFE45C' };
const gel = { surface: 'gel' } as const;

type XY = [number, number];

/** A zigzag charged tentacle: a mitred polyline tapering from w0 to w1, with yellow nodes at the kinks. */
function zig(pts: XY[], w0: number, w1: number) {
  const left: number[] = [];
  const right: number[] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [x, y] = pts[i] as XY;
    const [ax, ay] = pts[Math.max(0, i - 1)] as XY;
    const [bx, by] = pts[Math.min(n - 1, i + 1)] as XY;
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const w = (w0 + ((w1 - w0) * i) / (n - 1)) / 2;
    const nx = (-(by - ay) / l) * w;
    const ny = ((bx - ax) / l) * w;
    left.push(Math.round(x + nx), Math.round(y + ny));
    right.push(Math.round(x - nx), Math.round(y - ny));
  }
  const r: number[] = [];
  for (let i = right.length - 2; i >= 0; i -= 2) r.push(right[i] as number, right[i + 1] as number);
  return [
    po('base', ...left, ...r),
    ...pts.filter((_, i) => i % 2 === 1 && i < n - 1).map(([x, y]) => sub(ci('accent', x, y, 6.5), 0.4)),
  ];
}

/** A soft arm curling forward, with sucker beads along its underside. */
const arm = (pts: [number, number, number][], beads: XY[]) => [
  pa('base', tube(pts)),
  ...beads.map(([x, y]) => sub(ci('second', x, y, 5.5), 0.4)),
];

/** A yellow lightning rib across the sail: a mitred zigzag at least 10 units wide. */
function rib(pts: XY[], w: number) {
  const left: number[] = [];
  const right: number[] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [x, y] = pts[i] as XY;
    const [ax, ay] = pts[Math.max(0, i - 1)] as XY;
    const [bx, by] = pts[Math.min(n - 1, i + 1)] as XY;
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const h = (w * (1 - (0.15 * i) / (n - 1))) / 2;
    left.push(Math.round(x - ((by - ay) / l) * h), Math.round(y + ((bx - ax) / l) * h));
    right.push(Math.round(x + ((by - ay) / l) * h), Math.round(y - ((bx - ax) / l) * h));
  }
  const r: number[] = [];
  for (let i = right.length - 2; i >= 0; i -= 2) r.push(right[i] as number, right[i + 1] as number);
  return sub(po('accent', ...left, ...r), 0.4);
}

/** A tentacle tip spark: a small four-point star. */
const spark = (x: number, y: number, r: number) =>
  sub(
    po(
      'accent',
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

const plasmeda = form({
  id: 'plasmeda',
  family,
  plan: 'tentacled',
  cls: 's',
  palette,
  surface: 'gel',
  pieces: [
    px(
      'sail',
      'crest',
      1,
      { surface: 'glossy', role: 'hook' },
      pa(
        'second',
        'M0 -150C8 -186 0 -218 -24 -238C-36 -228 -50 -226 -60 -214C-60 -202 -72 -196 -82 -186C-78 -176 -86 -166 -94 -156Z',
      ),
      rib(
        [
          [-28, -160],
          [-18, -184],
          [-32, -200],
          [-26, -226],
        ],
        12,
      ),
      rib(
        [
          [-60, -160],
          [-54, -176],
          [-68, -186],
          [-66, -200],
        ],
        11,
      ),
    ),
    px(
      'tentaclesF',
      'armF',
      2,
      gel,
      ...zig(
        [
          [-28, -74],
          [-40, -60],
          [-28, -46],
          [-40, -32],
          [-30, -18],
          [-38, -6],
        ],
        15,
        10,
      ),
      ...zig(
        [
          [0, -70],
          [12, -56],
          [0, -42],
          [12, -28],
          [4, -14],
        ],
        15,
        10,
      ),
    ),
    px(
      'mantle',
      'body',
      3,
      { surface: 'glossy' },
      el('base', -30, -128, 50, 42, -28),
      lw('M-70 -140Q-50 -168 -14 -160', 0.8),
      lw('M-66 -118Q-46 -146 -10 -138', 0.8),
    ),
    px(
      'tentacles',
      'tail1',
      4,
      gel,
      ...zig(
        [
          [-56, -92],
          [-70, -78],
          [-56, -62],
          [-70, -46],
          [-58, -30],
          [-68, -16],
        ],
        15,
        10,
      ),
      spark(-68, -12, 10),
    ),
    px(
      'head',
      'head',
      5,
      gel,
      el('base', 16, -98, 48, 36, -6),
      pa(
        'base',
        'M-32 -84Q-26 -64 -14 -78Q-4 -60 8 -74Q20 -58 32 -74Q44 -60 54 -76Q64 -66 66 -82L60 -92L-28 -96Z',
      ),
      lw('M-20 -106Q-8 -90 6 -88', 0.7),
    ),
    px(
      'arm',
      'armN',
      6,
      gel,
      ...arm(
        [
          [34, -76, 11],
          [58, -56, 9],
          [64, -32, 7],
          [50, -20, 6],
        ],
        [
          [52, -60],
          [58, -40],
        ],
      ),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [12, -106],
      [40, -108],
    ],
    size: 24,
    iris: 'second',
  },
  head: [16, -100],
  mouth: [34, -82],
  center: [-10, -112],
  motion: motion('hover', 'strike', 0.35, 0.04),
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'a deep-blue crested sail standing on a ringed gas float',
  batch: 'P11',
});

const plasmasail = form({
  id: 'plasmasail',
  family,
  plan: 'tentacled',
  cls: 'm',
  palette,
  surface: 'gel',
  pieces: [
    px(
      'sail',
      'crest',
      1,
      { surface: 'glossy', role: 'hook' },
      pa(
        'second',
        'M10 -136C22 -178 14 -216 -8 -238C-22 -228 -38 -228 -48 -216C-50 -204 -64 -200 -74 -190C-72 -180 -84 -172 -94 -162C-92 -152 -100 -144 -110 -136Z',
      ),
      rib(
        [
          [-74, -140],
          [-66, -158],
          [-80, -168],
          [-76, -184],
        ],
        11,
      ),
      rib(
        [
          [-42, -146],
          [-32, -170],
          [-46, -186],
          [-40, -212],
        ],
        12,
      ),
      rib(
        [
          [-10, -150],
          [0, -174],
          [-14, -192],
          [-8, -222],
        ],
        12,
      ),
    ),
    px(
      'tentaclesF',
      'armF',
      2,
      gel,
      ...zig(
        [
          [-34, -66],
          [-48, -52],
          [-34, -38],
          [-48, -24],
          [-38, -10],
        ],
        16,
        10,
      ),
      spark(-38, -12, 10),
      ...zig(
        [
          [-4, -62],
          [10, -48],
          [-4, -34],
          [8, -20],
          [0, -6],
        ],
        16,
        10,
      ),
    ),
    px(
      'mantle',
      'body',
      3,
      { surface: 'glossy' },
      el('base', -40, -118, 60, 48, -28),
      lw('M-88 -130Q-64 -164 -20 -156', 0.8),
      lw('M-84 -106Q-60 -138 -16 -132', 0.8),
    ),
    px(
      'tentacles',
      'tail1',
      4,
      gel,
      ...zig(
        [
          [-70, -80],
          [-86, -64],
          [-70, -48],
          [-86, -32],
          [-72, -16],
          [-82, -4],
        ],
        16,
        10,
      ),
      ...zig(
        [
          [-50, -70],
          [-56, -54],
          [-44, -40],
          [-54, -24],
        ],
        14,
        10,
      ),
    ),
    px(
      'head',
      'head',
      5,
      gel,
      el('base', 12, -90, 58, 40, -6),
      pa(
        'base',
        'M-46 -76Q-40 -54 -26 -70Q-14 -50 0 -66Q14 -48 28 -66Q42 -50 54 -68Q66 -56 70 -76L64 -88L-42 -92Z',
      ),
      lw('M-32 -100Q-18 -82 -2 -80', 0.7),
      lw('M64 -104Q72 -92 66 -80', 0.7),
    ),
    px(
      'armB',
      'armF',
      6,
      gel,
      ...arm(
        [
          [-16, -66, 11],
          [-24, -44, 9],
          [-12, -22, 7],
        ],
        [[-22, -40]],
      ),
    ),
    px(
      'arm',
      'armN',
      7,
      gel,
      ...arm(
        [
          [34, -66, 13],
          [64, -48, 10],
          [78, -22, 8],
          [64, -8, 7],
          [48, -12, 6],
        ],
        [
          [60, -52],
          [74, -32],
          [70, -14],
        ],
      ),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [6, -98],
      [38, -100],
    ],
    size: 26,
    iris: 'second',
  },
  head: [12, -94],
  mouth: [34, -72],
  center: [-14, -104],
  motion: motion('hover', 'strike', 0.3, 0.04),
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'a tall deep-blue sail ribbed with yellow lightning over a ringed float',
  batch: 'P11',
});

export default {
  provenance: provenance('content/families/plasmeda/brief.ts', 'P11', 1),
  arts: [plasmeda, plasmasail],
} satisfies FormArtModule;
