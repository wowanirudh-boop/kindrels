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
        [52, -146],
        [-88, -136],
        [
          [24, -168],
          [-6, -188],
          [-36, -204],
          [-64, -208],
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
          [-40, -66, 7],
          [-50, -46, 6.5],
          [-40, -30, 6],
        ],
        [
          [-50, -20],
          [-40, -12],
          [-48, -4],
        ],
      ),
      ...tentacle(
        [
          [-8, -62, 7],
          [-2, -42, 6.5],
          [-10, -28, 6],
        ],
        [
          [0, -18],
          [-10, -10],
          [-2, -4],
        ],
      ),
      spark(-24, -12, 10),
    ),
    px('float', 'body', 3, { surface: 'glossy' }, el('base', -10, -128, 88, 32), ...rings(-10, -128, 88, 32)),
    px('mantle', 'head', 4, gel, ...mantle(8, -94, 74, 36), lw('M70 -86Q62 -74 50 -74', 0.7)),
    px(
      'tentacles',
      'tail2',
      5,
      gel,
      ...tentacle(
        [
          [24, -60, 7],
          [32, -40, 6.5],
          [22, -26, 6],
        ],
        [
          [32, -16],
          [22, -10],
          [30, -4],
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
          [56, -64, 10],
          [76, -48, 8],
          [80, -28, 7],
          [68, -18, 6],
        ],
        [
          [70, -52],
          [78, -34],
        ],
      ),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [30, -100],
      [56, -102],
    ],
    size: 22,
    iris: 'second',
  },
  head: [40, -96],
  mouth: [62, -80],
  center: [-6, -104],
  motion: motion('hover', 'strike', 0.35, 0.04),
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'a stiff deep-blue sail ribbed with lightning, set along a ringed oval float',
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
      { surface: 'gel', role: 'hook' },
      ...sail(
        [62, -136],
        [-104, -126],
        [
          [36, -162],
          [8, -190],
          [-22, -214],
          [-52, -232],
          [-82, -226],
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
          [-56, -58, 7.5],
          [-66, -40, 7],
          [-56, -26, 6],
        ],
        [
          [-66, -16],
          [-56, -10],
          [-64, -4],
        ],
      ),
      ...tentacle(
        [
          [-24, -54, 7.5],
          [-18, -36, 7],
          [-26, -24, 6],
        ],
        [
          [-16, -16],
          [-26, -10],
          [-18, -4],
        ],
      ),
      spark(-40, -12, 11),
    ),
    px(
      'float',
      'body',
      3,
      { surface: 'glossy' },
      el('base', -14, -116, 100, 32),
      ...rings(-14, -116, 100, 32),
    ),
    px('mantle', 'head', 4, gel, ...mantle(4, -82, 84, 34), lw('M76 -76Q68 -62 54 -62', 0.7)),
    px(
      'tentacles',
      'tail2',
      5,
      gel,
      ...tentacle(
        [
          [12, -50, 7.5],
          [22, -34, 7],
          [12, -22, 6],
        ],
        [
          [22, -14],
          [12, -8],
          [20, -4],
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
          [-78, -56, 9],
          [-90, -38, 8],
          [-80, -20, 6],
        ],
        [[-88, -34]],
      ),
    ),
    px(
      'arm',
      'armN',
      7,
      gel,
      ...arm(
        [
          [54, -54, 11],
          [78, -38, 9],
          [86, -18, 7],
          [74, -6, 6],
          [60, -10, 5.5],
        ],
        [
          [72, -42],
          [82, -26],
          [78, -10],
        ],
      ),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [26, -90],
      [56, -92],
    ],
    size: 24,
    iris: 'second',
  },
  head: [40, -86],
  mouth: [64, -68],
  center: [-8, -92],
  motion: motion('hover', 'strike', 0.3, 0.04),
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'a tall diagonal sail with five lightning ribs over a ringed float',
  batch: 'P11',
});

export default {
  provenance: provenance('content/families/plasmeda/brief.ts', 'P11', 1),
  arts: [plasmeda, plasmasail],
} satisfies FormArtModule;
