import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  claws,
  el,
  form,
  jointLeg,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'kuprapede';
/** Hammered copper, verdigris green, dark umber head parts, pale brass legs and ore. */
const palette = { base: '#C8642A', second: '#4FA88A', accent: '#4A3022', extra: '#EDB868' };
type P = [number, number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Unit direction and ventral normal at point i of a centre line. */
function frame(pts: P[], i: number) {
  const a = pts[Math.max(0, i - 1)] as P;
  const b = pts[Math.min(pts.length - 1, i + 1)] as P;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const dx = (b[0] - a[0]) / l;
  const dy = (b[1] - a[1]) / l;
  return { dx, dy, nx: -dy, ny: dx, ang: (Math.atan2(dy, dx) * 180) / Math.PI };
}

/** Ring plates along a centre line: a verdigris ring with a copper plate set forward over it. */
function rings(pts: P[]): Prim[] {
  const out: Prim[] = [];
  pts.forEach(([x, y, r], i) => {
    const f = frame(pts, i);
    out.push(sub(el('second', x, y, r1(r * 0.74), r, r1(f.ang)), 0.5));
    const px2 = x + f.dx * 4.5 - f.nx * 1.5;
    const py2 = y + f.dy * 4.5 - f.ny * 1.5;
    out.push(sub(el('base', r1(px2), r1(py2), r1(r * 0.6), r1(r * 0.88), r1(f.ang)), 0.45));
  });
  return out;
}

/**
 * Terra cue: spoil-heap soil caked along the underside of rings `from`..`to`: one dark umber crust
 * hugging the ventral edge, its upper edge broken into broad jagged teeth (one per ring).
 */
function crust(pts: P[], from: number, to: number, depth = 0.5): Prim {
  const outer: string[] = [];
  const inner: string[] = [];
  for (let i = from; i <= to; i++) {
    const [x, y, r] = pts[i] as P;
    const f = frame(pts, i);
    outer.push(`${r1(x + f.nx * r * 0.8)} ${r1(y + f.ny * r * 0.8)}`);
    const tooth = r * (1 - depth * 1.5);
    inner.unshift(`${r1(x + f.nx * tooth)} ${r1(y + f.ny * tooth)}`);
    if (i < to) {
      const [x2, y2, rr] = pts[i + 1] as P;
      const g = frame(pts, i + 1);
      const v = ((r + rr) / 2) * (1 - depth * 0.6);
      inner.unshift(
        `${r1((x + x2) / 2 + ((f.nx + g.nx) / 2) * v)} ${r1((y + y2) / 2 + ((f.ny + g.ny) / 2) * v)}`,
      );
    }
  }
  return pa('extra', `M${outer.join('L')}L${inner.join('L')}Z`);
}

/** Hammer seams: a short ridge arc across each other plate. */
const ridges = (pts: P[], every = 2) =>
  pts
    .filter((_, i) => i % every === 1)
    .map(([x, y, r]) =>
      lw(`M${r1(x + 2)} ${r1(y - r * 0.6)}Q${r1(x + 7)} ${r1(y)} ${r1(x + 2)} ${r1(y + r * 0.5)}`, 0.6),
    );

/** One short leg per ring on the ventral side; legs under a level body reach the ground. */
function legs(pts: P[], near: boolean, shift: number, skip: number[] = []): Prim[] {
  const out: Prim[] = [];
  pts.forEach(([x, y, r], i) => {
    if (skip.includes(i)) return;
    const f = frame(pts, i);
    const hx = x + f.nx * r * 0.6 + shift;
    const hy = y + f.ny * r * 0.6;
    let knee: [number, number];
    let foot: [number, number];
    if (f.ny > 0.75) {
      knee = [hx + 7, (hy - 4) / 2 - 3];
      foot = [hx + 3, -5];
    } else {
      knee = [hx + f.nx * 10 + f.dx * 2, hy + f.ny * 10 + 4];
      foot = [hx + f.nx * 15 + f.dx * 6, hy + f.ny * 15 + 9];
    }
    const h: [number, number] = [r1(hx), r1(hy)];
    const f2: [number, number] = [r1(foot[0]), r1(foot[1])];
    if (near) out.push(...jointLeg('accent', [h, [r1(knee[0]), r1(knee[1])], f2], 5.4));
    else out.push(ca('accent', h[0], h[1], f2[0], f2[1], 5.4, 5.4));
  });
  return out;
}

/** Legs on the reared front half, splayed forward and down, as it rears to strike. */
const reach = (pts: P[], at: number[], len: number): Prim[] =>
  at.map((i) => {
    const [x, y, r] = pts[i] as P;
    const f = frame(pts, i);
    const hx = x + f.nx * r * 0.5;
    const hy = y + f.ny * r * 0.5;
    const a = Math.atan2(f.ny + 0.9, f.nx + 0.2);
    return ca('accent', r1(hx), r1(hy), r1(hx + Math.cos(a) * len), r1(hy + Math.sin(a) * len), 5.6, 5);
  });

/** The head: a dark capsule head behind a verdigris collar, mandibles and two jointed antennae. */
function head(x: number, y: number, s: number, tilt: number, ant: [number, number] = [1, 1]): Prim[] {
  const a = (tilt * Math.PI) / 180;
  const fx = Math.cos(a);
  const fy = Math.sin(a);
  return [
    ...jointLeg(
      'extra',
      [
        [r1(x + 8 * s), r1(y - 16 * s)],
        [r1(x + 20 * s * ant[0]), r1(y - 42 * s * ant[1])],
        [r1(x + 44 * s * ant[0]), r1(y - 56 * s * ant[1])],
      ],
      5.4,
    ),
    sub(el('second', r1(x - 14 * s * fx), r1(y - 14 * s * fy), r1(14 * s), r1(24 * s), tilt), 0.5),
    el('accent', x, y, r1(28 * s), r1(22 * s), tilt),
    sub(el('base', r1(x - 4 * s), r1(y - 9 * s), r1(18 * s), r1(10 * s), tilt), 0.45),
    ...claws(
      'extra',
      [
        [r1(x + 24 * s * fx), r1(y + 10 * s)],
        [r1(x + 18 * s * fx), r1(y + 16 * s)],
      ],
      r1(13 * s),
      tilt + 70,
      0.5,
    ),
  ];
}

const body1: P[] = [
  [-100, -30, 15],
  [-86, -33, 20],
  [-62, -35, 23],
  [-36, -36, 25],
  [-8, -38, 26],
  [20, -44, 26],
  [44, -58, 24],
];

/** Terra cue: the heap of loose spoil its rear end is still half sunk in, with a dark soil band. */
const dirt = (x: number, w: number, h: number): Prim[] => [
  pa(
    'extra',
    `M${x - w / 2} 0Q${x - w * 0.5} ${-h * 0.62} ${x - w * 0.28} ${-h * 0.66}Q${x - w * 0.2} ${-h * 1.05} ${x + w * 0.04} ${-h}Q${x + w * 0.22} ${-h * 1.02} ${x + w * 0.28} ${-h * 0.6}Q${x + w * 0.5} ${-h * 0.5} ${x + w / 2} 0Z`,
  ),
  mk(
    pa(
      'accent',
      `M${x - w / 2} ${-h * 0.5}Q${x - w * 0.15} ${-h * 0.72} ${x + w * 0.1} ${-h * 0.52}Q${x + w * 0.3} ${-h * 0.38} ${x + w / 2} ${-h * 0.5}L${x + w / 2} ${-h * 0.18}Q${x + w * 0.2} ${-h * 0.08} ${x} ${-h * 0.26}Q${x - w * 0.25} ${-h * 0.4} ${x - w / 2} ${-h * 0.2}Z`,
    ),
  ),
];

/**
 * Kuprocoil's head shield: a broad hammered-copper shovel plate over the brow, lipped in verdigris
 * and banded with soil, that it ploughs through ore ground with.
 */
function shield(x: number, y: number): Prim[] {
  return [
    pa(
      'base',
      `M${x - 36} ${y - 14}Q${x - 30} ${y - 50} ${x + 8} ${y - 56}Q${x + 42} ${y - 60} ${x + 54} ${y - 38}L${x + 56} ${y - 14}L${x + 44} ${y - 24}L${x + 36} ${y - 12}L${x + 28} ${y - 26}Q${x + 10} ${y - 28} ${x - 4} ${y - 22}Q${x - 22} ${y - 18} ${x - 36} ${y - 14}Z`,
    ),
    mk(
      pa(
        'second',
        `M${x + 54} ${y - 38}L${x + 55} ${y - 26}Q${x + 30} ${y - 34} ${x - 4} ${y - 22}Q${x - 22} ${y - 18} ${x - 36} ${y - 14}Q${x - 26} ${y - 30} ${x - 2} ${y - 37}Q${x + 30} ${y - 46} ${x + 54} ${y - 38}Z`,
      ),
    ),
  ];
}

/** Tail forceps: a pair of hooked umber pincers on the last ring. */
const forceps = (x: number, y: number, len: number): Prim[] => [
  ...claws('extra', [[x, y - 7]], len, -30, 0.7),
  ...claws('extra', [[x, y + 7]], len, 30, -0.7),
];

const kuprapede = form({
  id: 'kuprapede',
  family,
  batch: 'P07',
  plan: 'myriapod',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc('legsF', 'legBF', 1, ...legs(body1, false, -9, [0])),
    pc(
      'antF',
      'earF',
      2,
      ...jointLeg(
        'extra',
        [
          [64, -104],
          [70, -130],
          [94, -146],
        ],
        5.4,
      ),
    ),
    px('body', 'body', 3, { surface: 'metal', role: 'hook' }, ...rings(body1), ...ridges(body1)),
    px('soil', 'body', 3, { surface: 'stone' }, crust(body1, 0, 5, 0.72)),
    pc('legs', 'legFN', 4, ...legs(body1, true, 0, [0])),
    px('head', 'head', 5, { surface: 'chitin' }, ...head(70, -86, 1, -24)),
    px('dirt', 'root', 6, { surface: 'stone' }, ...dirt(-88, 56, 42)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [74, -92],
      [90, -98],
    ],
    size: 19,
  },
  head: [70, -86],
  mouth: [96, -70],
  center: [-20, -40],
  motion: motion('slither', 'strike', 0.6, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a run of hammered copper ring plates, each with a green verdigris rim',
});

/** Kuprocoil: the tail coils on the ground and the front half rears up, head bent forward. */
const body2: P[] = [
  [-62, -74, 12],
  [-86, -70, 15],
  [-100, -48, 18],
  [-88, -27, 21],
  [-62, -29, 24],
  [-36, -31, 26],
  [-10, -33, 28],
  [14, -46, 30],
  [28, -72, 30],
  [32, -102, 30],
  [30, -132, 29],
  [38, -160, 26],
];

/** Ore nodules: faceted brass nuggets standing along the raised neck, each with a facet seam. */
const ore = (pts: [number, number, number][]) =>
  pts.flatMap(([x, y, r]) => [
    sub(
      po(
        'extra',
        x - r,
        y + r * 0.3,
        x - r * 0.5,
        y - r * 0.8,
        x + r * 0.5,
        y - r,
        x + r,
        y,
        x + r * 0.4,
        y + r,
        x - r * 0.6,
        y + r * 0.9,
      ),
      0.5,
    ),
  ]);

const kuprocoil = form({
  id: 'kuprocoil',
  family,
  batch: 'P07',
  plan: 'myriapod',
  cls: 'l',
  palette,
  surface: 'chitin',
  pieces: [
    pc('legsF', 'legBF', 1, ...legs(body2, false, -8, [0, 1, 2, 3, 5, 7, 8, 9, 10, 11])),
    pc('forceps', 'tail2', 2, ...forceps(-60, -74, 30)),
    pc(
      'antF',
      'earF',
      2,
      ...jointLeg(
        'extra',
        [
          [56, -190],
          [64, -220],
          [88, -228],
        ],
        5.4,
      ),
    ),
    px(
      'crest',
      'crest',
      2,
      { surface: 'stone', role: 'feature' },
      ...ore([
        [-8, -102, 15],
        [-8, -134, 17],
        [8, -166, 18],
      ]),
    ),
    px('body', 'body', 3, { surface: 'metal', role: 'hook' }, ...rings(body2)),
    px('soil', 'body', 3, { surface: 'stone' }, crust(body2, 3, 8, 0.72)),
    pc(
      'legs',
      'legFN',
      4,
      ...legs(body2, true, 0, [0, 1, 2, 4, 8, 9, 10, 11]),
      ...reach(body2, [7, 8, 9, 10], 34),
    ),
    px('head', 'head', 5, { surface: 'chitin' }, ...head(64, -172, 1.05, -10, [1.12, 1.04])),
    px('shield', 'head', 6, { surface: 'metal', role: 'feature' }, ...shield(64, -172)),
    px('dirt', 'root', 6, { surface: 'stone' }, ...dirt(-86, 60, 40)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [68, -178],
      [86, -182],
    ],
    size: 19,
  },
  head: [64, -172],
  mouth: [92, -160],
  center: [-10, -60],
  motion: motion('slither', 'slam', 0.45, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'copper ring plates with verdigris rims, reared up from a coil with an ore-nodule crest',
});

export default {
  provenance: provenance('content/families/kuprapede/brief.ts', 'P07', 1),
  arts: growingStages([kuprapede, kuprocoil], ['kupracoil', 0, 1, -1, -1, 'm']),
} satisfies FormArtModule;
