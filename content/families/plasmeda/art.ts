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

/** A spark: a small four-point star. */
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

/** A hanging tentacle: a soft curling tube with charged nodes, ending in a zigzag tip. */
const tentacle = (soft: [number, number, number][], tip: XY[]) => {
  const last = soft[soft.length - 1] as [number, number, number];
  return [
    pa('base', tube(soft)),
    ...zig([[last[0], last[1]], ...tip], 12, 10),
    ...soft.slice(1, -1).map(([x, y]) => sub(ci('accent', x, y, 5.5), 0.4)),
  ];
};

/**
 * The sail: a stiff translucent membrane set along the float, from the front base to the back base,
 * held up by lightning rays whose tips stand past a scalloped free edge (a fin, not a cone).
 */
const sail = (front: XY, back: XY, tips: XY[]) => {
  let d = `M${front[0]} ${front[1]}`;
  let prev = front;
  for (const t of tips) {
    const mx = Math.round((prev[0] + t[0]) / 2);
    const my = Math.round((prev[1] + t[1]) / 2 + 12);
    d += `Q${mx} ${my} ${t[0]} ${t[1]}`;
    prev = t;
  }
  d += `Q${Math.round((prev[0] + back[0]) / 2 - 6)} ${Math.round((prev[1] + back[1]) / 2)} ${back[0]} ${back[1]}Z`;
  const n = tips.length;
  const ribs = tips.map((t, i) => {
    const u = (i + 1) / (n + 1);
    const b0: XY = [
      Math.round(front[0] + (back[0] - front[0]) * u),
      Math.round(front[1] + (back[1] - front[1]) * u),
    ];
    const m1: XY = [Math.round(b0[0] + (t[0] - b0[0]) * 0.4 + 7), Math.round(b0[1] + (t[1] - b0[1]) * 0.4)];
    const m2: XY = [Math.round(b0[0] + (t[0] - b0[0]) * 0.65 - 7), Math.round(b0[1] + (t[1] - b0[1]) * 0.65)];
    return rib([b0, m1, m2, t], 12);
  });
  return [pa('second', d), ...ribs];
};

/** The mantle hanging under the float: a rounded bell with a row of scalloped rim lobes. */
const mantle = (cx: number, cy: number, rx: number, ry: number) => {
  const lobes = [];
  for (let i = 0; i < 5; i++) {
    const x = cx - rx * 0.72 + ((rx * 1.44) / 4) * i;
    const y = cy + ry * (0.9 - 0.25 * Math.abs(i - 2) ** 2 * 0.25);
    lobes.push(sub(ci('base', Math.round(x), Math.round(y), 11), 0.45));
  }
  return [...lobes, el('base', cx, cy, rx, ry)];
};

/** Ring seams on the top of the float. */
const rings = (cx: number, cy: number, rx: number, ry: number) => [
  lw(`M${cx - rx * 0.8} ${cy - 2}Q${cx} ${cy - ry * 1.5} ${cx + rx * 0.8} ${cy - 2}`, 0.8),
  lw(`M${cx - rx * 0.8} ${cy + 8}Q${cx} ${cy + ry * 0.9} ${cx + rx * 0.8} ${cy + 8}`, 0.8),
];

/** Stage 1: a round young float with a low three-ribbed sail, a big mantle face and stubby tentacles. */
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
      { surface: 'gel', role: 'hook' },
      ...sail(
        [40, -128],
        [-64, -120],
        [
          [18, -154],
          [-12, -166],
          [-42, -160],
        ],
      ),
    ),
    px(
      'tentaclesF',
      'tail1',
      2,
      gel,
      ...tentacle(
        [
          [-34, -50, 8],
          [-42, -34, 7],
        ],
        [
          [-34, -22],
          [-42, -12],
          [-36, -4],
        ],
      ),
      ...tentacle(
        [
          [-4, -46, 8],
          [2, -32, 7],
        ],
        [
          [-6, -22],
          [2, -12],
          [-4, -4],
        ],
      ),
      spark(-20, -14, 9),
    ),
    px('float', 'body', 3, { surface: 'glossy' }, el('base', -8, -114, 70, 28), ...rings(-8, -114, 70, 28)),
    px('mantle', 'head', 4, gel, ...mantle(8, -76, 72, 42), lw('M70 -66Q62 -54 50 -54', 0.7)),
    px(
      'tentacles',
      'tail2',
      5,
      gel,
      ...tentacle(
        [
          [26, -44, 8],
          [32, -30, 7],
        ],
        [
          [24, -20],
          [32, -12],
          [26, -4],
        ],
      ),
    ),
    px(
      'arm',
      'armN',
      6,
      gel,
      ...arm(
        [
          [58, -50, 10],
          [74, -36, 8],
          [72, -18, 7],
          [60, -14, 6],
        ],
        [[72, -32]],
      ),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [26, -82],
      [56, -84],
    ],
    size: 27,
    iris: 'second',
  },
  head: [40, -78],
  mouth: [62, -60],
  center: [-4, -94],
  motion: motion('hover', 'strike', 0.35, 0.04),
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'a stiff deep-blue sail ribbed with lightning, set along a ringed oval float',
  batch: 'P11',
});

/**
 * Stage 2: risen high and drifting forward. The sail stands tall and wide with five lightning ribs,
 * the long tentacles stream back and down to the ground, and the front arm reaches out ahead.
 */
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
      { surface: 'gel', role: 'hook' },
      ...sail(
        [72, -222],
        [-140, -202],
        [
          [44, -268],
          [4, -318],
          [-42, -354],
          [-90, -356],
          [-128, -302],
        ],
      ),
    ),
    px(
      'tentaclesF',
      'tail1',
      2,
      gel,
      ...tentacle(
        [
          [-44, -146, 7.5],
          [-58, -118, 6.5],
          [-88, -100, 6],
          [-102, -72, 5.5],
          [-132, -54, 5],
        ],
        [
          [-150, -42],
          [-154, -26],
          [-172, -16],
          [-174, -4],
        ],
      ),
      ...tentacle(
        [
          [-12, -140, 7.5],
          [-22, -112, 6.5],
          [-50, -94, 6],
          [-62, -66, 5.5],
          [-90, -48, 5],
        ],
        [
          [-106, -36],
          [-110, -22],
          [-126, -12],
          [-128, -4],
        ],
      ),
      spark(-104, -70, 12),
    ),
    px(
      'float',
      'body',
      3,
      { surface: 'glossy' },
      el('base', -18, -196, 104, 32),
      ...rings(-18, -196, 104, 32),
    ),
    px('mantle', 'head', 4, gel, ...mantle(6, -162, 82, 34), lw('M76 -156Q68 -142 54 -142', 0.7)),
    px(
      'tentacles',
      'tail2',
      5,
      gel,
      ...tentacle(
        [
          [22, -136, 7.5],
          [16, -108, 6.5],
          [-8, -88, 6],
          [-18, -60, 5.5],
          [-44, -44, 5],
        ],
        [
          [-60, -32],
          [-64, -20],
          [-80, -12],
          [-82, -4],
        ],
      ),
    ),
    px(
      'armB',
      'armF',
      6,
      gel,
      ...arm(
        [
          [-74, -150, 9],
          [-104, -144, 8],
          [-128, -156, 6],
        ],
        [[-104, -140]],
      ),
    ),
    px(
      'arm',
      'armN',
      7,
      gel,
      ...arm(
        [
          [56, -146, 11],
          [88, -128, 9],
          [116, -130, 8],
          [134, -150, 7],
          [128, -170, 6],
        ],
        [
          [84, -124],
          [112, -126],
          [130, -144],
        ],
      ),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [28, -170],
      [58, -172],
    ],
    size: 25,
    iris: 'second',
  },
  head: [42, -166],
  mouth: [66, -148],
  center: [-12, -176],
  k: 0.86,
  dx: 10,
  motion: motion('hover', 'strike', 0.3, 0.04),
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'a tall diagonal sail with five lightning ribs over a ringed float',
  batch: 'P11',
});

export default {
  provenance: provenance('content/families/plasmeda/brief.ts', 'P11', 1),
  arts: [plasmeda, plasmasail],
} satisfies FormArtModule;
