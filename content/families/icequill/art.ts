import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, el, form, lf, lw, motion, pa, pc, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'icequill';
const batch = 'p04';
/** Glacial aqua, frost white, toxic violet rings, deep blue suckers and eye rims. */
const palette = { base: '#7FD3E0', second: '#E8F8FA', accent: '#8A4FB0', extra: '#2E5E8C' };
const r = Math.round;
type P3 = [number, number, number];

/**
 * An arm: a tapering tube through [x, y, radius] points, faceted ice quills on its outer side
 * (`side` 1 or -1 picks which) at the listed point indices, and suckers on the inner side.
 */
function arm(pts: P3[], side: 1 | -1, quills: number[], len: number, suckers: number[], tip = false): Prim[] {
  const out: Prim[] = [pa('base', tube(pts))];
  const at = (i: number) => {
    const p = pts[i] as P3;
    const a = pts[Math.max(0, i - 1)] as P3;
    const b = pts[Math.min(pts.length - 1, i + 1)] as P3;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const ux = (b[0] - a[0]) / l;
    const uy = (b[1] - a[1]) / l;
    return { p, ux, uy, nx: uy * side, ny: -ux * side };
  };
  for (const i of suckers) {
    const { p, nx, ny } = at(i);
    out.push(sub(ci('extra', r(p[0] - nx * p[2] * 0.62), r(p[1] - ny * p[2] * 0.62), 6.5), 0.4));
  }
  for (const i of quills) {
    const { p, ux, uy, nx, ny } = at(i);
    const b = p[2] * 0.7;
    const L = len * (p[2] / (pts[0] as P3)[2]) ** 0.4;
    const q = (u: number, v: number) => [r(p[0] + ux * u + nx * v), r(p[1] + uy * u + ny * v)];
    // A hexagonal ice needle: wide base, faceted shoulders, a point leaning towards the arm tip.
    out.push(
      sub(
        po(
          'second',
          ...q(-10, b),
          ...q(-6, b + L * 0.5),
          ...q(L * 0.4, b + L),
          ...q(7, b + L * 0.42),
          ...q(10, b),
        ),
        0.45,
      ),
    );
  }
  if (tip) {
    const e = pts[pts.length - 1] as P3;
    const d = pts[pts.length - 2] as P3;
    out.push(
      sub(
        lf('accent', d[0], d[1], r(e[0] + (e[0] - d[0]) * 0.8), r(e[1] + (e[1] - d[1]) * 0.8), 14, 0),
        0.45,
      ),
    );
  }
  return out;
}

/** The mantle: a tilted bulb with violet warning rings, and the head below with a siphon. */
function mantle(cx: number, cy: number, rx: number, ry: number, tilt: number): Prim[] {
  return [
    el('base', cx, cy, rx, ry, tilt),
    lw(
      `M${r(cx - rx * 0.4)} ${r(cy + ry * 0.7)}Q${r(cx + rx * 0.2)} ${r(cy + ry * 0.4)} ${r(cx + rx * 0.7)} ${r(cy + ry * 0.62)}`,
      0.7,
    ),
  ];
}

const icequill = form({
  id: 'icequill',
  family,
  batch,
  plan: 'tentacled',
  cls: 's',
  palette,
  surface: 'gel',
  pieces: [
    pc(
      'armsF',
      'armF',
      1,
      ...arm(
        [
          [-20, -96, 14],
          [-54, -72, 12],
          [-80, -40, 10],
          [-98, -14, 8],
          [-116, -16, 6.5],
          [-116, -32, 6.5],
        ],
        -1,
        [1, 2],
        30,
        [3],
      ),
      ...arm(
        [
          [24, -94, 14],
          [50, -56, 12],
          [62, -22, 9],
          [80, -8, 7],
          [92, -18, 6.5],
        ],
        1,
        [],
        0,
        [2],
      ),
    ),
    px(
      'mantle',
      'body',
      2,
      { marking: { kind: 'rings', fill: 'accent', n: 5, size: 0.13, seed: 3, area: [0, 0, 1, 0.8] } },
      ...mantle(-22, -164, 62, 70, -24),
    ),
    px(
      'head',
      'head',
      3,
      { belly: { fill: 'second', depth: 0.3 } },
      el('base', 16, -112, 56, 40),
      sub(ca('base', -26, -104, -46, -86, 10, 8), 0.45),
      sub(el('extra', -46, -86, 6, 6), 0.4),
    ),
    px(
      'arms',
      'armN',
      4,
      { role: 'hook' },
      ...arm(
        [
          [44, -100, 17],
          [74, -76, 14],
          [92, -40, 11],
          [108, -12, 8],
          [124, -14, 6],
          [124, -30, 6.5],
        ],
        1,
        [1, 2, 3],
        36,
        [2, 3],
      ),
      ...arm(
        [
          [0, -92, 17],
          [-12, -56, 14],
          [-34, -26, 11],
          [-58, -10, 8],
          [-74, -16, 6],
          [-72, -32, 6.5],
        ],
        -1,
        [1, 2, 3],
        36,
        [2, 3],
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [22, -122],
      [52, -124],
    ],
    size: 30,
    iris: 'extra',
  },
  head: [20, -118],
  mouth: [44, -92],
  center: [-4, -130],
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['tentacles', 'noLegs'],
  hook: 'a small octopus whose curled arms carry rows of faceted ice quills',
  k: 0.86,
  dx: 4,
  dy: -2,
});

/** A crown of ice spikes around the top of the mantle. */
function crown(cx: number, cy: number, rad: number, a0: number, a1: number, n: number, len: number): Prim[] {
  const out: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI) / 180;
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    const q = (u: number, v: number) => [r(cx + ux * (rad + u) - uy * v), r(cy + uy * (rad + u) + ux * v)];
    const l = len * (i % 2 ? 0.7 : 1);
    out.push(po('second', ...q(-6, -9), ...q(l * 0.5, -9), ...q(l, 0), ...q(l * 0.5, 9), ...q(-6, 9)));
  }
  return out;
}

const icenettle = form({
  id: 'icenettle',
  family,
  batch,
  plan: 'tentacled',
  cls: 'm',
  palette,
  surface: 'gel',
  pieces: [
    pc(
      'armsF',
      'armF',
      1,
      ...arm(
        [
          [-30, -100, 15],
          [-66, -86, 13],
          [-94, -56, 10],
          [-104, -22, 8],
          [-92, -8, 7],
        ],
        -1,
        [1, 2],
        32,
        [2],
        true,
      ),
      ...arm(
        [
          [0, -92, 15],
          [-10, -52, 12],
          [-30, -20, 9],
          [-54, -8, 7],
        ],
        -1,
        [],
        0,
        [1],
        true,
      ),
    ),
    px(
      'crown',
      'crest',
      2,
      { surface: 'glossy', role: 'feature' },
      ...crown(-20, -170, 60, -170, -50, 5, 34),
    ),
    px(
      'mantle',
      'body',
      3,
      { marking: { kind: 'rings', fill: 'accent', n: 6, size: 0.13, seed: 5, area: [0, 0, 1, 0.8] } },
      ...mantle(-20, -170, 64, 74, -20),
    ),
    px(
      'head',
      'head',
      4,
      { belly: { fill: 'second', depth: 0.3 } },
      el('base', 18, -116, 58, 42),
      sub(ca('base', -26, -106, -48, -88, 11, 9), 0.45),
      sub(el('extra', -48, -88, 7, 7), 0.4),
    ),
    px(
      'arms',
      'armN',
      5,
      { role: 'hook' },
      ...arm(
        [
          [50, -112, 18],
          [84, -128, 15],
          [106, -158, 12],
          [108, -194, 9],
          [88, -210, 7],
        ],
        -1,
        [1, 2, 3],
        38,
        [2, 3],
        true,
      ),
      ...arm(
        [
          [18, -94, 18],
          [40, -58, 15],
          [62, -26, 12],
          [92, -10, 9],
          [114, -14, 7],
        ],
        1,
        [1, 2, 3],
        36,
        [2, 3],
        true,
      ),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [26, -126],
      [54, -128],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [22, -122],
  mouth: [46, -96],
  center: [-4, -134],
  motion: motion('sway', 'strike', 0.35, 0.03),
  anatomy: ['tentacles', 'noLegs'],
  hook: 'long arms spread wide with ice quill rows and violet stinging tips, under a crown of ice spikes',
  k: 0.86,
  dx: -6,
  dy: -3,
});

export default {
  provenance: provenance('content/families/icequill/brief.ts', 'p04', 1),
  arts: growingStages([icequill, icenettle], ['iceplume', 1, 0.971, -9, 0, 'm']),
} satisfies FormArtModule;
