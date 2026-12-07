import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, el, form, jointLeg, lw, motion, pa, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'fossipinch';
/** Pale limestone shell plates, umber axial knobs, legs and claws, ochre collars, dark umber tips. */
const palette = {
  base: '#CDB58C',
  second: '#7A5A3A',
  accent: '#C8922A',
  extra: '#3E2E22',
};
type XY = [number, number];
const r = Math.round;
const P = (p: XY) => `${r(p[0])} ${r(p[1])}`;

/**
 * The trilobite, side on and facing right. The body is an arch of overlapping thorax plates from
 * the tail plate (x0) to the head shield (x1), peaking at `top`; each plate ends below in a
 * pleural tip pointing back, and carries an umber axial knob (or, grown, a stone spine) on top.
 */
interface Tri {
  x0: number;
  x1: number;
  top: number;
  rim: number;
  n: number;
  /** Knob height above the plate (a tall value makes a spine). */
  spine: number;
  /** Length of the tail spike. */
  tail: number;
}

/** The back: a half-ellipse rising from the tail to its peak under the head shield. */
const arch = (t: Tri, x: number) => {
  const hw = (t.x1 - t.x0) * 0.62;
  const q = Math.min(0.97, Math.abs(x - (t.x1 - hw * 0.62)) / hw);
  return t.rim + (t.top - t.rim) * Math.sqrt(1 - q * q);
};

function plates(t: Tri): Prim[] {
  const out: Prim[] = [];
  const step = (t.x1 - t.x0) / (t.n + 1);
  // Tail plate: a rounded shield.
  const a = t.x0 + step * 1.3;
  const ya = arch(t, a);
  out.push(
    pa(
      'base',
      `M${P([a, t.rim + 4])}L${P([t.x0 + 10, t.rim + 2])}L${P([t.x0 - t.tail, t.rim + 6])}L${P([t.x0 + 2, t.rim - 12])}Q${P([t.x0 + 2, t.rim - 20])} ${P([t.x0 + 4, t.rim - 24])}Q${P([t.x0 + 14, ya - 4])} ${P([a, ya])}Z`,
    ),
  );
  const knobs: Prim[] = [];
  for (let i = 1; i <= t.n; i++) {
    const xb = t.x0 + step * i;
    const xf = xb + step + 6;
    const yb = arch(t, xb);
    const yf = arch(t, xf);
    const mid: XY = [(xb + xf) / 2, Math.min(yb, yf) - 6];
    out.push(
      pa(
        'base',
        `M${P([xb - 9, t.rim + 10])}Q${P([xb - 2, t.rim])} ${P([xb - 1, (yb + t.rim) / 2])}Q${P([xb - 4, yb + 2])} ${P([xb + 2, yb - 2])}Q${P(mid)} ${P([xf, yf - 2])}L${P([xf, t.rim + 2])}Q${P([xb + 4, t.rim + 6])} ${P([xb - 9, t.rim + 10])}Z`,
      ),
    );
    const k: XY = [mid[0] - 2, mid[1] + 3];
    if (t.spine > 16 && (t.n - i) % 2 === 0) {
      const tip: XY = [k[0] - t.spine * 0.45, k[1] - t.spine * (1 - 0.06 * (t.n - i))];
      knobs.push(
        pa(
          'second',
          `M${P([k[0] - 14, k[1] + 6])}Q${P([k[0] - 10, k[1] - t.spine * 0.5])} ${P(tip)}Q${P([k[0] + 10, k[1] - t.spine * 0.35])} ${P([k[0] + 14, k[1] + 6])}Z`,
        ),
      );
    } else knobs.push(sub(el('second', k[0], k[1], 10, Math.min(8, 7 + t.spine * 0.3)), 0.5));
  }
  return [...out, ...knobs];
}

/**
 * The head shield: a high round dome over the face with its rim turned under, a genal spine
 * sweeping back low along the body to `gx`, the umber glabella bulging at the front.
 */
function shield(c: XY, R: number, gx: number, rim: number): Prim[] {
  const [x, y] = c;
  const d =
    `M${P([x + R * 1.05, rim - 4])}` +
    `Q${P([x + R * 1.25, y - R * 0.9])} ${P([x + R * 0.1, y - R * 1.02])}` +
    `Q${P([x - R * 1.0, y - R * 0.98])} ${P([x - R * 1.15, y - R * 0.05])}` +
    `Q${P([x - R * 1.2, rim - 10])} ${P([x - R * 1.0, rim - 8])}` +
    `Q${P([(x - R + gx) / 2, rim - 6])} ${P([gx, rim + 12])}Q${P([(x - R + gx) / 2, rim + 12])} ${P([x - R * 0.5, rim + 8])}` +
    `Q${P([x + R * 0.3, rim + 8])} ${P([x + R * 1.05, rim - 4])}Z`;
  return [
    pa('base', d),
    sub(el('second', x + R * 0.55, y - R * 0.15, R * 0.5, R * 0.4, -28), 0.5),
    lw(`M${P([x - R * 0.95, rim - 10])}Q${P([x + R * 0.1, rim - 2])} ${P([x + R * 0.95, rim - 12])}`, 0.8),
    lw(
      `M${P([x + R * 0.3, y - R * 0.86])}Q${P([x + R * 0.05, y - R * 0.3])} ${P([x + R * 0.3, y + R * 0.2])}`,
      0.6,
    ),
    lw(`M${P([x + R * 0.62, rim - 14])}Q${P([x + R * 0.82, rim - 8])} ${P([x + R * 1.02, rim - 14])}`, 1.2),
  ];
}

/** An eye stalk from the head shield up to `top`, with an ochre collar. */
const stalk = (base: XY, top: XY, w: number): Prim[] => [
  ca('second', base[0], base[1], top[0], top[1], w, w),
  sub(ci('accent', base[0] + (top[0] - base[0]) * 0.35, base[1] + (top[1] - base[1]) * 0.35, w + 0.5), 0.4),
];

/**
 * A chela: an arm from the shoulder `sh` to the wrist `wr`, a broad umber palm along `a` degrees,
 * a fixed upper finger and a hinged lower one gaping by `gape` degrees, both dark-tipped.
 */
function chela(sh: XY, wr: XY, a: number, len: number, gape: number): Prim[] {
  const t = (a * Math.PI) / 180;
  const [c, n] = [Math.cos(t), Math.sin(t)];
  const L = (u: number, v: number): XY => [wr[0] + (c * u - n * v) * len, wr[1] + (n * u + c * v) * len];
  const g = (gape * Math.PI) / 180;
  const [gc, gn] = [Math.cos(g), Math.sin(g)];
  const hinge = L(0.95, 0.18);
  const M = (u: number, v: number): XY => {
    const [x, y] = [u * gc - v * gn, u * gn + v * gc];
    return [hinge[0] + (c * x - n * y) * len, hinge[1] + (n * x + c * y) * len];
  };
  const U = (u: number, v: number) => L(0.95 + u, -0.08 + v);
  const finger = (Q: (u: number, v: number) => XY, sg: number) =>
    `M${P(Q(0, -0.22 * sg))}Q${P(Q(0.5, -0.3 * sg))} ${P(Q(0.95, 0.06 * sg))}Q${P(Q(0.45, 0.06 * sg))} ${P(Q(0, 0.16 * sg))}Z`;
  const tip = (Q: (u: number, v: number) => XY, sg: number) =>
    `M${P(Q(0.58, -0.22 * sg))}Q${P(Q(0.8, -0.17 * sg))} ${P(Q(0.95, 0.06 * sg))}Q${P(Q(0.75, 0.04 * sg))} ${P(Q(0.58, 0.06 * sg))}Z`;
  return [
    ca('second', sh[0], sh[1], wr[0], wr[1], 7, 6.5),
    pa('second', finger(M, -1)),
    sub(pa('extra', tip(M, -1)), 0.45),
    pa('second', finger(U, 1)),
    sub(pa('extra', tip(U, 1)), 0.45),
    po(
      'second',
      ...L(-0.08, 0.36),
      ...L(-0.08, -0.3),
      ...L(0.25, -0.46),
      ...L(0.62, -0.44),
      ...L(1.04, -0.3),
      ...L(1.04, 0.34),
      ...L(0.5, 0.48),
    ),
    sub(ci('accent', ...L(0.44, 0.02), 6), 0.4),
  ];
}

/** Short jointed walking legs from under the plates, hooked dark tips. */
const legs = (list: XY[][], rad: number) =>
  list.flatMap((p) => jointLeg('second', p, rad, { hook: 'extra' }));

/* Stage 1: a small round-backed trilobite, a high head shield with a bulging umber brow, big eyes up on stalks, short genal spines, small claws held low. */
const T1: Tri = { x0: -90, x1: 14, top: -112, rim: -38, n: 5, spine: 4, tail: 14 };
const fossipinch = form({
  id: 'fossipinch',
  family,
  plan: 'crustacean',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        [
          [
            [-40, -40],
            [-28, -26],
            [-34, -6],
          ],
          [
            [8, -40],
            [24, -26],
            [20, -6],
          ],
        ],
        6.5,
      ),
    ),
    pc('clawF', 'armF', 2, ...chela([60, -48], [84, -66], -30, 26, 28)),
    px('body', 'body', 3, { surface: 'stone', belly: { fill: 'second', depth: 0.1 } }, ...plates(T1)),
    pc(
      'legs',
      'legBN',
      4,
      ...legs(
        [
          [
            [-70, -36],
            [-58, -20],
            [-66, -6],
          ],
          [
            [-24, -36],
            [-10, -20],
            [-16, -6],
          ],
          [
            [26, -36],
            [42, -20],
            [38, -6],
          ],
        ],
        7,
      ),
    ),
    px(
      'head',
      'head',
      5,
      { surface: 'stone', role: 'feature', belly: { fill: 'second', depth: 0.14 } },
      ...shield([46, -86], 46, -54, -38),
    ),
    pc(
      'eyes',
      'head',
      6,
      ...stalk([34, -116], [26, -142], 6.5),
      ...stalk([62, -112], [64, -138], 7),
      // Caps behind the eye tops, so the rig frame holds the eye outlines.
      ci('second', 25, -161, 6),
      ci('second', 65, -157, 6),
    ),
    px('claw', 'armN', 7, { role: 'hook' }, ...chela([72, -42], [88, -44], -30, 26, 30)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [25, -148],
      [65, -144],
    ],
    size: 28,
  },
  head: [50, -100],
  mouth: [88, -50],
  center: [-20, -70],
  dx: -18,
  motion: motion('breathe', 'strike', 0.45, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a small limestone trilobite with a row of umber knobs down its back, big eyes up on stalks and two little claws held low',
});

/** The forked horn on the brow. */
function horn(b: XY): Prim[] {
  const t: XY = [b[0] + 30, b[1] - 30];
  return [
    ca('second', b[0], b[1], t[0], t[1], 8, 6.5),
    pa(
      'second',
      `M${P([t[0] - 9, t[1] + 4])}Q${P([t[0] - 4, t[1] - 16])} ${P([t[0] + 2, t[1] - 28])}Q${P([t[0] + 6, t[1] - 10])} ${P([t[0] + 8, t[1] - 4])}Q${P([t[0] + 20, t[1] - 8])} ${P([t[0] + 30, t[1] + 2])}Q${P([t[0] + 12, t[1] + 10])} ${P([t[0] - 2, t[1] + 10])}Z`,
    ),
    sub(ci('extra', t[0] + 1, t[1] + 1, 5.5), 0.4),
  ];
}

/* Stage 2: grown long and high-backed, the knobs grown into tall stone spines, long genal spines, a forked horn on the brow, big claws raised in threat. */
const T2: Tri = { x0: -94, x1: 10, top: -124, rim: -44, n: 6, spine: 48, tail: 14 };
const fossiclast = form({
  id: 'fossiclast',
  family,
  plan: 'crustacean',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        [
          [
            [-44, -46],
            [-30, -30],
            [-38, -6],
          ],
          [
            [6, -46],
            [24, -30],
            [20, -6],
          ],
        ],
        7,
      ),
    ),
    pc('clawF', 'armF', 2, ...chela([52, -76], [62, -128], -80, 30, 34)),
    px('body', 'body', 3, { surface: 'stone', belly: { fill: 'second', depth: 0.1 } }, ...plates(T2)),
    pc(
      'legs',
      'legBN',
      4,
      ...legs(
        [
          [
            [-76, -42],
            [-62, -24],
            [-72, -6],
          ],
          [
            [-26, -42],
            [-10, -24],
            [-18, -6],
          ],
          [
            [26, -42],
            [44, -24],
            [40, -6],
          ],
        ],
        7.5,
      ),
    ),
    px(
      'head',
      'head',
      5,
      { surface: 'stone', role: 'feature', belly: { fill: 'second', depth: 0.14 } },
      ...shield([44, -98], 50, -84, -44),
      ...horn([80, -112]),
    ),
    pc(
      'eyes',
      'head',
      6,
      ...stalk([30, -132], [22, -154], 7),
      ...stalk([60, -128], [60, -150], 7.5),
      ci('second', 21, -173, 6),
      ci('second', 60, -169, 6),
    ),
    px('claw', 'armN', 7, { role: 'hook' }, ...chela([76, -54], [96, -84], -62, 30, 38)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [21, -160],
      [60, -156],
    ],
    size: 28,
  },
  head: [46, -112],
  mouth: [90, -60],
  center: [-24, -80],
  dx: -18,
  k: 0.95,
  motion: motion('breathe', 'strike', 0.4, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a big limestone trilobite with tall stone spines down its back, long genal spines, a forked horn and two crested claws raised in threat',
});

export default {
  provenance: provenance('content/families/fossipinch/brief.ts', 'T23d', 3),
  arts: [fossipinch, fossiclast],
} satisfies FormArtModule;
