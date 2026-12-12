import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ci, el, form, lw, motion, pa, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'plasmeda';
/** Pale cyan mantle and float, deep-blue sail and rings, electric-yellow charge. */
const palette = { base: '#8FE3F0', second: '#2F4C9A', accent: '#FFE45C' };
const gel = { surface: 'gel' } as const;
/** Long trailing strands: no gloss spot (it would sit as a stray blob on a thin diagonal). */
const strand = { surface: 'matte' } as const;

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
  ...beads.map(([x, y]) => sub(ci('second', x, y, 6.5), 0.4)),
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
const tentacle = (soft: [number, number, number][], tip: XY[], zw: [number, number] = [12, 10]) => {
  const last = soft[soft.length - 1] as [number, number, number];
  return [
    pa('base', tube(soft)),
    ...zig([[last[0], last[1]], ...tip], zw[0], zw[1]),
    ...soft.slice(1, -1).map(([x, y]) => sub(ci('accent', x, y, 6.5), 0.4)),
  ];
};

/**
 * The sail: a stiff translucent membrane set along the float, from the front base to the back base,
 * held up by lightning rays whose tips stand past a scalloped free edge (a fin, not a cone).
 */
const sail = (front: XY, back: XY, tips: XY[], rw = 12) => {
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
    return rib([b0, m1, m2, t], rw);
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
        [52, -112],
        [-82, -104],
        [
          [24, -136],
          [-10, -148],
          [-46, -142],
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
          [-44, -40, 8],
          [-52, -28, 7.5],
        ],
        [
          [-44, -18],
          [-52, -10],
          [-46, -4],
        ],
      ),
      ...tentacle(
        [
          [-10, -36, 8],
          [-4, -26, 7.5],
        ],
        [
          [-10, -18],
          [-4, -10],
          [-10, -4],
        ],
      ),
      spark(-26, -12, 9),
    ),
    px('float', 'body', 3, { surface: 'glossy' }, el('base', -10, -98, 86, 26), ...rings(-10, -98, 86, 26)),
    px('mantle', 'head', 4, gel, ...mantle(8, -64, 82, 36), lw('M80 -56Q72 -44 60 -44', 0.7)),
    px(
      'tentacles',
      'tail2',
      5,
      gel,
      ...tentacle(
        [
          [28, -34, 8],
          [34, -24, 7.5],
        ],
        [
          [28, -16],
          [34, -10],
          [28, -4],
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
          [66, -46, 10],
          [90, -40, 8.5],
          [100, -22, 7.5],
          [88, -10, 7],
        ],
        [[92, -36]],
      ),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [26, -70],
      [56, -72],
    ],
    size: 27,
    iris: 'second',
  },
  head: [40, -66],
  mouth: [62, -48],
  center: [-6, -80],
  k: 1.12,
  dx: -6,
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
        [70, -194],
        [-132, -176],
        [
          [44, -236],
          [6, -272],
          [-36, -294],
          [-80, -292],
          [-118, -252],
        ],
        14,
      ),
    ),
    px(
      'tentaclesF',
      'tail1',
      2,
      strand,
      ...tentacle(
        [
          [-44, -118, 8],
          [-56, -94, 7.5],
          [-82, -78, 7],
          [-94, -54, 7],
          [-120, -38, 7],
        ],
        [
          [-136, -28],
          [-140, -16],
          [-156, -10],
          [-158, -4],
        ],
        [15, 13],
      ),
      ...tentacle(
        [
          [-12, -114, 8],
          [-20, -90, 7.5],
          [-44, -74, 7],
          [-54, -50, 7],
          [-78, -36, 7],
        ],
        [
          [-94, -26],
          [-98, -14],
          [-112, -8],
          [-114, -2],
        ],
        [15, 13],
      ),
      spark(-98, -62, 14),
    ),
    px(
      'float',
      'body',
      3,
      { surface: 'glossy' },
      el('base', -16, -170, 102, 30),
      ...rings(-16, -170, 102, 30),
    ),
    px('mantle', 'head', 4, gel, ...mantle(6, -138, 80, 32), lw('M76 -132Q68 -118 54 -118', 0.7)),
    px(
      'tentacles',
      'tail2',
      5,
      strand,
      ...tentacle(
        [
          [22, -112, 8],
          [18, -88, 7.5],
          [-2, -72, 7],
          [-10, -48, 7],
          [-32, -34, 7],
        ],
        [
          [-48, -24],
          [-52, -14],
          [-66, -8],
          [-68, -2],
        ],
        [15, 13],
      ),
    ),
    px(
      'armB',
      'armF',
      6,
      strand,
      ...arm(
        [
          [-74, -126, 9],
          [-102, -120, 8],
          [-124, -130, 7],
        ],
        [[-102, -116]],
      ),
    ),
    px(
      'arm',
      'armN',
      7,
      gel,
      ...arm(
        [
          [56, -122, 11],
          [86, -106, 9],
          [112, -108, 8],
          [128, -126, 7],
          [122, -144, 7],
        ],
        [
          [84, -102],
          [110, -104],
          [126, -120],
        ],
      ),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [28, -146],
      [58, -148],
    ],
    size: 26,
    iris: 'second',
  },
  head: [42, -142],
  mouth: [66, -124],
  center: [-12, -150],
  k: 0.78,
  dx: 10,
  motion: motion('hover', 'strike', 0.3, 0.04),
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'a tall diagonal sail with five lightning ribs over a ringed float',
  batch: 'P11',
});

export default {
  provenance: provenance('content/families/plasmeda/brief.ts', 'P11', 1),
  arts: growingStages([plasmeda, plasmasail], ['plasmarc', 3, 1, 0, 0, 'm']),
} satisfies FormArtModule;
