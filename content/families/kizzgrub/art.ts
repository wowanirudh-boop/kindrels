import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, el, form, motion, pa, pc, po, provenance, px, sub, tube } from '../../art/plans/kit';

type XY = [number, number];
type Seg = [number, number, number];
const family = 'kizzgrub';
/** Heath-green body, near-black rings, electric-yellow warts and sparks, olive true legs and mouth. */
const palette = { base: '#9CCB34', second: '#353B47', accent: '#FFD23C', extra: '#5E7A22' };
const r = (v: number) => Math.round(v);

/** A spark: a four-point star (a bristle tuft that crackles), as a sub-part. */
const spark = (x: number, y: number, s: number, a = 0): Prim => {
  const pts: number[] = [];
  for (let i = 0; i < 8; i++) {
    const t = a + (i * Math.PI) / 4;
    const l = i % 2 === 0 ? s : s * 0.36;
    pts.push(r(x + Math.cos(t) * l), r(y + Math.sin(t) * l));
  }
  return sub(po('accent', ...pts), 0.4);
};

/**
 * The dorsal warts: one bristle-tuft spark on the back of each body point (the side to the left of
 * the tail-to-head direction), `s` across, skipping the first and the last point.
 */
function warts(pts: Seg[], s: number, lift = 0.85): Prim[] {
  return pts.slice(1, -1).flatMap((p, j) => {
    const a = pts[j] as Seg;
    const b = pts[j + 2] as Seg;
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const l = Math.hypot(dx, dy) || 1;
    const [nx, ny] = [dy / l, -dx / l];
    const [x, y] = [p[0] + nx * p[2] * lift, p[1] + ny * p[2] * lift];
    return [
      sub(ci('accent', r(x), r(y), r(s * 0.34)), 0.4),
      spark(x + nx * s * 0.3, y + ny * s * 0.3, s * 0.62, Math.atan2(ny, nx)),
    ];
  });
}

/** Near-black rings across the tube at each body point and between them (the segment bands). */
function rings(pts: Seg[], w: number): Prim[] {
  const out: Prim[] = [];
  for (let j = 1; j < pts.length - 1; j++) {
    const a = pts[j - 1] as Seg;
    const p = pts[j] as Seg;
    const b = pts[j + 1] as Seg;
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const l = Math.hypot(dx, dy) || 1;
    const [nx, ny] = [dy / l, -dx / l];
    const m: Seg = [(p[0] + b[0]) / 2, (p[1] + b[1]) / 2, (p[2] + b[2]) / 2];
    for (const q of j % 2 === 1 || j === pts.length - 2 ? [p] : [m]) {
      const h = q[2] * 0.92;
      out.push(
        sub(ca('second', r(q[0] + nx * h), r(q[1] + ny * h), r(q[0] - nx * h), r(q[1] - ny * h), w, w), 0.4),
      );
    }
  }
  return out;
}

/** A zigzag spark (a mitred polyline tube) in the accent slot. */
function zig(pts: XY[], w: number): Prim {
  const L: number[] = [];
  const R: number[] = [];
  pts.forEach(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)] as XY;
    const [bx, by] = pts[Math.min(pts.length - 1, i + 1)] as XY;
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const [nx, ny] = [(-(by - ay) / l) * (w / 2), ((bx - ax) / l) * (w / 2)];
    L.push(r(x + nx), r(y + ny));
    R.unshift(r(x - nx), r(y - ny));
  });
  return sub(po('accent', ...L, ...R), 0.45);
}

/** Stubby green prolegs gripping the ground under the rear segments. */
const prolegs = (xs: number[], w: number): Prim[] =>
  xs.map((x) => sub(ca('base', x, -w * 1.6, x - 2, -w, w, w), 0.45));

/** The banded body tube, with a pale underside. */
const body = (pts: Seg[], n: number) =>
  px('body', 'body', 3, { surface: 'matte' }, pa('base', tube(pts)), ...rings(pts, n));

const g1: Seg[] = [
  [-100, -24, 16],
  [-84, -32, 22],
  [-50, -38, 25],
  [-14, -40, 26],
  [22, -42, 26],
  [52, -50, 24],
  [74, -64, 22],
];
const kizzgrub = form({
  id: 'kizzgrub',
  family,
  plan: 'myriapod',
  cls: 'xs',
  palette,
  pieces: [
    pc('legsF', 'legBF', 1, ...prolegs([-90, -54, -18], 9)),
    body(g1, 6.5),
    pc(
      'legs',
      'legFN',
      4,
      ...prolegs([-80, -44, -8, 20], 10),
      ca('extra', 56, -34, 62, -9, 7, 6.5),
      ca('extra', 72, -46, 82, -16, 7, 6.5),
    ),
    pc('warts', 'crest', 5, ...warts(g1, 17)),
    px(
      'head',
      'head',
      6,
      { surface: 'glossy' },
      el('base', 94, -84, 30, 27, -20),
      sub(el('extra', 112, -68, 10, 8, 20), 0.4),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [90, -94],
      [112, -90],
    ],
    size: 24,
    iris: 'second',
  },
  head: [96, -86],
  mouth: [114, -66],
  center: [-10, -44],
  k: 0.9,
  motion: motion('slither', 'strike', 0.55, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'a heath-green caterpillar with near-black bands, each ring crowned with an electric-yellow spark tuft',
});

const g2: Seg[] = [
  [-150, -18, 11],
  [-100, -32, 26],
  [-62, -38, 30],
  [-24, -46, 32],
  [6, -76, 32],
  [16, -122, 30],
  [8, -166, 28],
  [26, -200, 24],
];
const kizzbristle = form({
  id: 'kizzbristle',
  family,
  plan: 'myriapod',
  cls: 'm',
  palette,
  pieces: [
    pc('legsF', 'legBF', 1, ...prolegs([-108, -70, -32], 11), ca('extra', 38, -150, 62, -146, 8, 7.5)),
    body(g2, 7),
    pc(
      'legs',
      'legFN',
      4,
      ...prolegs([-96, -56, -18], 12),
      ca('extra', 40, -136, 66, -120, 8, 7.5),
      ca('extra', 42, -110, 66, -92, 8, 7.5),
    ),
    pc('warts', 'crest', 5, ...warts(g2, 22, 0.9)),
    px(
      'bolts',
      'crest',
      6,
      { surface: 'gel', role: 'feature' },
      zig(
        [
          [-58, -92],
          [-44, -112],
          [-60, -126],
          [-30, -150],
        ],
        16,
      ),
      zig(
        [
          [-104, -74],
          [-88, -90],
          [-108, -104],
        ],
        16,
      ),
    ),
    px(
      'head',
      'head',
      7,
      { surface: 'glossy' },
      el('base', 46, -222, 34, 30, 15),
      sub(el('extra', 68, -206, 11, 9, 40), 0.4),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [40, -234],
      [64, -226],
    ],
    size: 24,
    iris: 'second',
    lidFill: 'base',
  },
  head: [46, -222],
  mouth: [68, -204],
  center: [-30, -80],
  k: 0.8,
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'a great caterpillar reared up like a sphinx on its gripping prolegs, its spark tufts arcing with lightning between the rings',
});

export default {
  provenance: provenance('content/families/kizzgrub/brief.ts', 'P07', 1),
  arts: [kizzgrub, kizzbristle],
} satisfies FormArtModule;
