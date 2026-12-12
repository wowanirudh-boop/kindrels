import type { FormArtModule, PaletteSlot, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, claws, el, form, lf, lw, motion, pc, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'bobspin';
/** Glossy pond green, gold paddles and rim, aqua water, dark green antennae and seams. */
const palette = {
  base: '#2E6B4F',
  second: '#F0D77A',
  accent: '#74D4E6',
  extra: '#163828',
};
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/**
 * The beetle is built in its own dorsal frame (x forward, y towards the viewer, z up) and seen a
 * little from above: the lateral axis is foreshortened by `sq`, the view turned `ang` degrees,
 * scaled by `s` and moved to (ox, oy). Seen from above, the wing-case seam, the pronotum and the
 * six legs read as a beetle at once.
 */
interface View {
  ang: number;
  sq: number;
  s: number;
  ox: number;
  oy: number;
}
function view(v: View) {
  const a = (v.ang * Math.PI) / 180;
  const P = (x: number, y: number, z = 0): XY => {
    const X = x;
    const Y = y * v.sq - z;
    return [
      r1(v.ox + (X * Math.cos(a) - Y * Math.sin(a)) * v.s),
      r1(v.oy + (X * Math.sin(a) + Y * Math.cos(a)) * v.s),
    ];
  };
  const k = (n: number) => Math.max(5, r1(n * v.s));
  return {
    P,
    /** A dorsal-plane ellipse at height z. */
    E: (f: PaletteSlot, x: number, y: number, z: number, rx: number, ry: number) =>
      el(f, ...P(x, y, z), k(rx), k(ry * v.sq), v.ang),
    C: (f: PaletteSlot, a: [number, number, number], b: [number, number, number], ra: number, rb: number) =>
      ca(f, ...P(...a), ...P(...b), k(ra), k(rb)),
    /** An interior curve through three dorsal points at height z. */
    L: (p: XY, q: XY, t: XY, z: number, w: number) => {
      const [A, B, D] = [P(p[0], p[1], z), P(q[0], q[1], z), P(t[0], t[1], z)];
      return lw(`M${A[0]} ${A[1]}Q${B[0]} ${B[1]} ${D[0]} ${D[1]}`, w);
    },
  };
}
type V = ReturnType<typeof view>;

/** A short swimming leg: a stub from the body, then a flat fringed paddle lying on the water. */
function paddle(v: V, root: XY, tip: XY, w: number): Prim[] {
  const a = v.P(root[0], root[1], 6);
  const b = v.P(tip[0], tip[1], 0);
  const m: XY = [r1((a[0] + b[0]) / 2), r1((a[1] + b[1]) / 2)];
  const ang = r1((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [
    sub(el('second', m[0], m[1], r1(l / 2), r1(w / 2), ang), 0.5),
    sub(
      tuft(
        'second',
        [r1(m[0] - 4), r1(m[1] + w * 0.3)],
        [r1(m[0] - 14), r1(m[1] + w * 0.3 + 10)],
        3,
        r1(l * 0.45),
      ),
      0.4,
    ),
  ];
}

/** A grown oar leg: a stub from the body, a long flat blade lying on the water, a fringed fan at its tip. */
function oar(v: V, root: XY, tip: XY, w: number): Prim[] {
  const a = v.P(root[0], root[1], 6);
  const b = v.P(tip[0], tip[1], 0);
  const m: XY = [r1(a[0] + (b[0] - a[0]) * 0.3), r1(a[1] + (b[1] - a[1]) * 0.3)];
  const f: XY = [r1(b[0] + (b[0] - m[0]) * 0.32), r1(b[1] + (b[1] - m[1]) * 0.32)];
  return [
    sub(ca('second', ...a, ...m, 7, 6), 0.45),
    sub(
      tuft('second', [r1(b[0] - (b[0] - m[0]) * 0.2), r1(b[1] - (b[1] - m[1]) * 0.2)], f, 4, r1(w * 1.3)),
      0.4,
    ),
    sub(lf('second', ...m, ...b, w, 0), 0.5),
    lw(`M${r1((m[0] + b[0]) / 2)} ${r1((m[1] + b[1]) / 2)}L${b[0]} ${b[1]}`, 0.6),
  ];
}

/**
 * The grown shell: a high glossy dome drawn in screen space (rx long, ry tall, turned `ang`), the
 * wing-case seam along its crest and two striae following its curve, so it reads as a hump.
 */
function dome(c: XY, rx: number, ry: number, ang: number): Prim[] {
  const t = (ang * Math.PI) / 180;
  const Q = (u: number, w: number) =>
    `${r1(c[0] + u * Math.cos(t) - w * Math.sin(t))} ${r1(c[1] + u * Math.sin(t) + w * Math.cos(t))}`;
  const arc = (k: number, dy: number, w: number) =>
    lw(`M${Q(rx * 0.86, dy)}Q${Q(0, -ry * k * 2 + dy)} ${Q(-rx * 0.88, dy + ry * 0.1)}`, w);
  return [
    el('base', ...c, rx, ry, ang),
    arc(0.82, -ry * 0.12, 1.1),
    arc(0.6, ry * 0.12, 0.6),
    arc(0.36, ry * 0.36, 0.6),
  ];
}

/** A long grasping foreleg: femur up to a knee, tibia down to a hooked tarsus. */
function fore(
  v: V,
  hip: [number, number, number],
  knee: [number, number, number],
  hand: [number, number, number],
  rad: number,
): Prim[] {
  const K = v.P(...knee);
  const H = v.P(...hand);
  return [
    v.C('second', hip, knee, rad, rad * 0.9),
    sub(v.C('second', knee, hand, rad * 0.85, rad * 0.7), 0.45),
    sub(ci('second', ...K, Math.max(6, r1(rad * 1.1))), 0.45),
    ...claws('extra', [H], 11, H[0] >= K[0] ? 60 : 120, -0.5),
  ];
}

/** Ripple rings spinning out on the water: nested ellipses, each inner ring a fine seam. */
const ripples = (cx: number, cy: number, rx: number, ry: number, n: number): Prim[] => [
  el('accent', cx, cy, rx, ry),
  ...Array.from({ length: n }, (_, i) =>
    sub(
      el(
        'accent',
        cx + 4 * (i + 1),
        r1(cy - 2 * (i + 1)),
        r1(rx * (0.8 - 0.22 * i)),
        r1(ry * (0.74 - 0.2 * i)),
      ),
      0.4,
    ),
  ),
];

interface Opts {
  id: 'bobspin' | 'bobwhirl';
  cls: 'xs' | 's';
  v: View;
  /** Near foreleg knee and hand (dorsal frame, with height). */
  reach: [[number, number, number], [number, number, number]];
  water: Prim[];
  bubble?: boolean;
  /** Grown: a high humped shell with a keel and a flared gold rim, and long oar paddles. */
  grown?: boolean;
  hook: string;
}

function beetle(o: Opts) {
  const v = view(o.v);
  const { P, E, C, L } = v;
  const [kn, hd] = o.reach;
  const pieces = [
    px('water', 'tail1', 0, { surface: 'gel', role: 'feature' }, ...o.water),
    pc(
      'legsF',
      'legBF',
      1,
      ...fore(v, [48, -26, 10], [kn[0] - 6, -kn[1], kn[2]], [hd[0] - 8, -hd[1], hd[2]], 5.5),
      ...(o.grown
        ? [...oar(v, [-10, -44], [-88, -92], 18), ...oar(v, [-40, -40], [-120, -60], 18)]
        : [...paddle(v, [0, -40], [-30, -76], 16), ...paddle(v, [-30, -38], [-76, -66], 16)]),
    ),
    px(
      'body',
      'body',
      2,
      { surface: 'glossy' },
      // The gold rim of the belly showing under the dome, then the glossy oval wing cases.
      ...(o.grown
        ? [
            // Grown: a wide flared gold rim, the wing cases swollen into a high hump with a keel.
            E('second', -16, 8, 6, 100, 70),
            ...dome(P(-18, 0, 28), r1(98 * o.v.s), r1(54 * o.v.s), o.v.ang),
          ]
        : [
            E('second', -14, 4, 8, 82, 52),
            E('base', -14, 0, 20, 84, 54),
            // The wing-case seam down the middle, and a stria on each wing case.
            L([30, 0], [-30, 2], [-88, 0], 20, 1),
            L([24, 26], [-30, 36], [-80, 18], 20, 0.6),
            L([24, -26], [-30, -36], [-80, -18], 20, 0.6),
          ]),
      ...(o.bubble
        ? [sub(ci('accent', ...P(-94, 0, 14), 14), 0.45), sub(ci('second', ...P(-98, -4, 20), 5), 0.4)]
        : []),
    ),
    pc('pronotum', 'body', 3, E('base', 40, 0, 20, 22, 42), L([30, -38], [22, 0], [30, 38], 20, 0.8)),
    px(
      'paddles',
      'legBN',
      4,
      o.grown ? { role: 'feature' } : {},
      ...(o.grown
        ? [...oar(v, [-6, 58], [-14, 124], 22), ...oar(v, [-50, 54], [-148, 78], 22)]
        : [...paddle(v, [0, 46], [-24, 80], 18), ...paddle(v, [-36, 44], [-80, 72], 18)]),
    ),
    px(
      'head',
      'head',
      5,
      { role: 'hook' },
      E('base', 70, 0, 16, 22, 30),
      // The ridge on the side of the head that splits the eye into an upper and a lower half.
      L([60, 30], [70, 32], [84, 22], 10, 1),
      C('extra', [78, 16, 26], [88, 22, 46], 5, 5),
      sub(el('extra', ...P(90, 24, 52), 7, 5, -50), 0.45),
      C('extra', [78, -16, 26], [88, -22, 46], 5, 5),
      ...claws('extra', [P(90, 6, 4), P(90, -6, 4)], 11, 30 + o.v.ang, 0.5),
    ),
    pc('foreleg', 'legFN', 6, ...fore(v, [48, 30, 10], kn, hd, 6)),
  ];
  return form({
    id: o.id,
    family,
    plan: 'round',
    cls: o.cls,
    palette,
    surface: 'chitin',
    pieces,
    eyes: {
      style: 'bead',
      at: [P(70, 28, 26), P(72, 32, 4)],
      size: o.grown ? 20 : r1(18 * o.v.s),
    },
    head: P(70, 0, 20),
    mouth: P(90, 0, 4),
    center: P(-14, 0, 20),
    motion: motion('bob', 'pounce', o.id === 'bobspin' ? 0.55 : 0.5, 0.04),
    anatomy: ['legs', 'jaws', 'shell'],
    hook: o.hook,
    batch: 'T23d',
  });
}

/** Bobspin: floating level in its ripple rings, seen a little from above, forelegs held out. */
const bobspin = beetle({
  id: 'bobspin',
  cls: 'xs',
  v: { ang: -12, sq: 0.62, s: 1, ox: -2, oy: -72 },
  reach: [
    [94, 56, 34],
    [112, 54, 0],
  ],
  water: ripples(-8, -18, 80, 17, 1),
  hook: 'a glossy oval whirligig seen from above in its ripple rings, wing-case seam and split eyes',
});

/**
 * Bobwhirl: still on the water but lifting its front out of the ripple, forelegs raised to snatch
 * prey; grown, its wing cases swell into a high dome over a flared gold rim and its paddles into
 * long fringed oars braced on the water, a silver air bubble under the wing-case tips.
 */
const wake: Prim[] = [
  ...ripples(-24, -17, 92, 17, 1),
  sub(ci('accent', -100, -96, 7), 0.4),
  sub(ci('accent', -110, -116, 5.5), 0.4),
];
const bobwhirl = beetle({
  id: 'bobwhirl',
  cls: 's',
  v: { ang: -24, sq: 0.62, s: 0.78, ox: 8, oy: -106 },
  reach: [
    [104, 60, 44],
    [134, 54, 56],
  ],
  water: wake,
  bubble: true,
  grown: true,
  hook: 'a big whirligig lifting its front out of its ripple ring, forelegs raised, its shell swollen into a high dome over a gold rim, long fringed oar paddles and an air bubble',
});

export default {
  provenance: provenance('content/families/bobspin/brief.ts', 'T23d', 2),
  arts: growingStages([bobspin, bobwhirl], ['bobtwist', 16, 1, -6, 1, 's']),
} satisfies FormArtModule;
