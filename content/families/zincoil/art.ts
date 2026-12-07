import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  rr,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'zincoil';
/** Steel-teal zinc rings, pale zinc legs and bevels, brass rivets and mandibles, slate antennae. */
const palette = { base: '#5E8C8F', second: '#D6E0DA', accent: '#D4A742', extra: '#2C3E44' };
const metal = { surface: 'metal' } as const;
type P = [number, number, number];
const rd = (v: number) => Math.round(v * 10) / 10;

/** Points along a spiral around (cx, cy): angle a0 → a1 (degrees), radius r0 → r1, segment radius s0 → s1. */
function spiral(cx: number, cy: number, a0: number, a1: number, r0: number, r1: number, n: number, s0: number, s1: number): P[] {
  const out: P[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const a = ((a0 + (a1 - a0) * t) * Math.PI) / 180;
    const r = r0 + (r1 - r0) * t;
    out.push([rd(cx + Math.cos(a) * r), rd(cy + Math.sin(a) * r), rd(s0 + (s1 - s0) * t)]);
  }
  return out;
}

/**
 * Bevelled zinc ring segments along a chain of [x, y, radius] points (tail first): each a rounded
 * plate across the body, drawn tail to head so every overlap shows a seam, with a bevel line on
 * the outer side and a brass rivet on every other plate. `side` is 1 for the upper side.
 */
function rings(pts: P[], o: { side?: 1 | -1; rivets?: number; bevel?: boolean } = {}): Prim[] {
  const side = o.side ?? 1;
  const out: Prim[] = [];
  const rivets: Prim[] = [];
  for (let i = 0; i < pts.length; i++) {
    const [x, y, r] = pts[i] as P;
    const a = pts[Math.max(0, i - 1)] as P;
    const b = pts[Math.min(pts.length - 1, i + 1)] as P;
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const step = Math.hypot(b[0] - a[0], b[1] - a[1]) / (i === 0 || i === pts.length - 1 ? 1 : 2);
    const nx = Math.sin(ang) * side;
    const ny = -Math.cos(ang) * side;
    out.push(sub(rr('base', x, y, rd(Math.max(12, step * 1.25)), rd(r * 2.1), rd(r * 0.5), rd((ang * 180) / Math.PI)), 0.45));
    if (o.bevel !== false && i % 2 === 0) {
      const tx = Math.cos(ang) * step * 0.4;
      const ty = Math.sin(ang) * step * 0.4;
      out.push(lw(`M${rd(x + nx * r * 0.5 - tx)} ${rd(y + ny * r * 0.5 - ty)}L${rd(x + nx * r * 0.5 + tx)} ${rd(y + ny * r * 0.5 + ty)}`, 0.6));
    }
    if (o.rivets && i % o.rivets === 1) rivets.push(sub(ci('accent', rd(x + nx * r * 0.62), rd(y + ny * r * 0.62), 6.5), 0.4));
  }
  return [...out, ...rivets];
}

/**
 * A fringe of short legs along a chain of [x, y] roots: each leg a tooth from the body edge to its
 * tip `len` further along `dir` (degrees), all one comb so the many legs stay one primitive.
 */
function legComb(roots: [number, number][], len: number, dirDeg: number, w = 11): Prim {
  const a = (dirDeg * Math.PI) / 180;
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const pts: number[] = [];
  const back: number[] = [];
  for (const [x, y] of roots) {
    const px0 = x - uy * w * 0.5;
    const py0 = y + ux * w * 0.5;
    const px1 = x + uy * w * 0.5;
    const py1 = y - ux * w * 0.5;
    pts.push(rd(px1), rd(py1), rd(px1 + ux * len + 3), rd(py1 + uy * len), rd(px0 + ux * len), rd(py0 + uy * len), rd(px0), rd(py0));
    back.unshift(rd(x - ux * 8), rd(y - uy * 8));
  }
  return po('second', ...pts, ...back);
}

/** The head: a rounded zinc helmet with a pale lip, two elbowed slate antennae and small brass mandibles. */
const head = (x: number, y: number, s: number): Prim[] => [
  ca('extra', x - 2 * s, y - 18 * s, x - 6 * s, y - 50 * s, 7, 6.5),
  sub(ca('extra', x - 6 * s, y - 50 * s, x + 14 * s, y - 70 * s, 6.5, 6.5), 0.4),
  el('base', x, y, 30 * s, 26 * s, -10),
  sub(el('second', x + 14 * s, y + 14 * s, 16 * s, 9 * s, -10), 0.45),
  ...claws(
    'accent',
    [
      [x + 20 * s, y + 16 * s],
      [x + 10 * s, y + 20 * s],
    ],
    13 * s,
    100,
    -0.4,
  ),
  ca('extra', x + 14 * s, y - 16 * s, x + 30 * s, y - 44 * s, 7, 6.5),
  sub(ca('extra', x + 30 * s, y - 44 * s, x + 60 * s, y - 40 * s, 6.5, 6.5), 0.4),
];

/** Short jointed legs (femur, tibia, a tarsal hook) hanging from each root, angled `lean` units forward. */
const legs = (roots: [number, number][], len: number, lean: number): Prim[] =>
  roots.flatMap(([x, y]) => [
    ca('second', x, y, x - 6, y + len * 0.55, 7, 6.5),
    sub(ca('second', x - 6, y + len * 0.55, x + lean, y + len, 6.5, 6.5), 0.45),
  ]);

/* Zincoil: rolled into a wheel, tail in the middle, the head lifted out of the coil. */
const coilA = spiral(-24, -90, -400, -40, 26, 66, 14, 13, 22);
const neckA: P[] = [
  [58, -136, 21],
  [72, -156, 20],
  [86, -174, 19],
];
const zincoil = form({
  id: 'zincoil',
  family,
  batch: 'p16',
  plan: 'myriapod',
  cls: 's',
  palette,
  surface: 'metal',
  pieces: [
    pc('legsF', 'legBF', 1, ...legs([[66, -142], [80, -160]], 26, 16)),
    px('coil', 'body', 2, { ...metal, role: 'hook' }, ci('base', -24, -90, 62), ...rings(coilA, { rivets: 3 }), sub(ci('accent', -24, -90, 15), 0.5), sub(ci('extra', -24, -90, 7), 0.4)),
    px('neck', 'body', 3, metal, ...rings(neckA, { rivets: 2 })),
    pc('legs', 'legFN', 4, ...legs([[60, -124], [74, -142], [88, -160]], 26, 20)),
    px('head', 'head', 5, metal, ...head(100, -190, 1)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [100, -198],
      [118, -200],
    ],
    size: 22,
  },
  head: [100, -192],
  mouth: [124, -180],
  center: [-24, -90],
  motion: motion('bob', 'strike', 0.6, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'rolls into a wheel of bevelled zinc rings around a brass hub, the head lifted out',
  k: 0.84,
  dx: -30,
  dy: 23,
});

/** Side keels (stage 2 on): a saw edge of bevelled zinc flanges along the back, one per ring. */
function keels(pts: P[], fill: 'base' | 'accent' = 'base'): Prim {
  const top: number[] = [];
  const back: number[] = [];
  for (let i = 0; i < pts.length; i++) {
    const [x, y, r] = pts[i] as P;
    const a = pts[Math.max(0, i - 1)] as P;
    const b = pts[Math.min(pts.length - 1, i + 1)] as P;
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const nx = Math.sin(ang);
    const ny = -Math.cos(ang);
    const tx = Math.cos(ang);
    const ty = Math.sin(ang);
    const e = r * 0.55;
    top.push(rd(x + nx * e + tx * 9), rd(y + ny * e + ty * 9), rd(x + nx * (r + 18) - tx * 12), rd(y + ny * (r + 18) - ty * 12));
    back.unshift(rd(x + nx * e - tx * 9), rd(y + ny * e - ty * 9));
  }
  return sub(po(fill, ...top, ...back), 0.45);
}

/* Zincrawl: a long crawler, the tail curled into a wheel behind it. */
const coilB = spiral(-74, -60, -330, 70, 16, 40, 12, 10, 20);
const bodyB: P[] = [
  [-48, -30, 20],
  [-20, -28, 21],
  [8, -30, 22],
  [36, -36, 22],
  [62, -52, 21],
  [80, -76, 20],
];
const zincrawl = form({
  id: 'zincrawl',
  family,
  batch: 'p16',
  plan: 'myriapod',
  cls: 'm',
  palette,
  surface: 'metal',
  pieces: [
    pc('legsF', 'legBF', 1, ...[[-40, -14], [-10, -12], [20, -14], [48, -24], [70, -42]].map(([x, y]) => ca('second', x as number, y as number, (x as number) + 8, 0, 7, 6.5))),
    px('keels', 'body', 2, { role: 'feature' }, keels(bodyB)),
    px('coil', 'tail1', 3, { ...metal, role: 'hook' }, ci('base', -74, -60, 50), ...rings(coilB, { rivets: 4, bevel: false }), sub(ci('accent', -74, -60, 12), 0.5), sub(ci('extra', -74, -60, 6.5), 0.4)),
    px('body', 'body', 4, metal, ...rings(bodyB, { rivets: 2 })),
    pc('legs', 'legFN', 5, ...legs([[-46, -16], [-18, -14], [10, -16], [38, -22], [62, -38]], 22, 10).slice(0, 10)),
    px('head', 'head', 6, metal, ...head(98, -100, 1)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [98, -108],
      [116, -110],
    ],
    size: 22,
  },
  head: [98, -100],
  mouth: [120, -86],
  center: [0, -40],
  motion: motion('slither', 'strike', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a long ring-plated crawler whose tail stays curled into a brass-hubbed wheel',
  k: 0.82,
  dx: -22,
  dy: -12,
});

/* Zincarmada: an armoured column rearing up, tail wheel behind, a brass-rimmed fore-shield. */
const coilC = spiral(-78, -66, -330, 70, 18, 46, 12, 12, 24);
const bodyC: P[] = [
  [-50, -30, 23],
  [-20, -28, 25],
  [10, -30, 26],
  [38, -44, 27],
  [54, -76, 27],
  [60, -110, 26],
  [64, -144, 25],
];
const zincarmada = form({
  id: 'zincarmada',
  family,
  batch: 'p16',
  plan: 'myriapod',
  cls: 'l',
  palette,
  surface: 'metal',
  pieces: [
    pc('legsF', 'legBF', 1, ...[[-42, -12], [-12, -10], [18, -12], [44, -22]].map(([x, y]) => ca('second', x as number, y as number, (x as number) + 8, 0, 7, 6.5))),
    px('keels', 'body', 2, { role: 'feature' }, keels(bodyC, 'accent')),
    px('coil', 'tail1', 3, { ...metal, role: 'hook' }, ci('base', -78, -66, 56), ...rings(coilC, { rivets: 4, bevel: false }), sub(ci('accent', -78, -66, 13), 0.5), sub(ci('extra', -78, -66, 6.5), 0.4)),
    px('body', 'body', 4, metal, ...rings(bodyC, { rivets: 2 })),
    pc('legs', 'legFN', 5, ...legs([[-48, -14], [-20, -12], [10, -14], [38, -20]], 22, 12)),
    px('head', 'head', 6, metal, ...head(88, -172, 1.08)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [88, -182],
      [108, -184],
    ],
    size: 23,
  },
  head: [88, -172],
  mouth: [112, -156],
  center: [0, -60],
  motion: motion('slither', 'slam', 0.45, 0.02),
  anatomy: ['legs', 'jaws'],
  hook: 'a rearing column of riveted zinc rings, the tail still a brass-hubbed wheel',
  k: 0.81,
  dx: -8,
  dy: -13,
});

export default {
  provenance: provenance('content/families/zincoil/brief.ts', 'p16', 1),
  arts: [zincoil, zincrawl, zincarmada],
} satisfies FormArtModule;

void pa;
void tube;
