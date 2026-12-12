import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, el, form, jointLeg, lw, motion, pa, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'fossipinch';
/** Pale limestone shell, umber axial ridge, glabella, legs and claws, ochre collars, dark umber tips. */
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
 * A trilobite seen from above, three-quarter on, laid out in its own frame: `u` runs from the
 * tail tip (-1) to the front of the head shield (1), `v` across from the far edge (-1) to the near
 * edge (1). (cx, cy) is the centre; `L` and `W` the half-length and the (foreshortened) half-width,
 * `vx` slants the cross axis, and `rot` tilts the whole animal (negative rears the head up).
 */
interface Shell {
  cx: number;
  cy: number;
  L: number;
  W: number;
  vx: number;
  rot: number;
  /** Thorax segments. */
  n: number;
  /** Genal spine length back along the body (in u) and how far it splays (in v). */
  genal: number;
  splay: number;
}

const HS = 0.16; // where the head shield's rear edge lies
const PY = -0.55; // where the tail shield starts

/** Half-width at `u`: a round head shield, a gently tapering thorax, a tapering tail shield. */
function half(u: number): number {
  if (u > HS) return Math.sqrt(Math.max(0, 1 - ((u - HS) / (1 - HS)) ** 2));
  if (u > PY) return 1 - 0.2 * ((HS - u) / (HS - PY));
  return 0.8 * Math.sqrt(Math.max(0, 1 - ((u - PY) / (1 + PY)) ** 2)) ** 0.8;
}

const at = (s: Shell, u: number, v: number): XY => {
  const a = (s.rot * Math.PI) / 180;
  const x = u * s.L + v * s.vx;
  const y = v * s.W;
  return [s.cx + x * Math.cos(a) - y * Math.sin(a), s.cy + x * Math.sin(a) + y * Math.cos(a)];
};
/** Segment boundaries of the thorax, front to back. */
const bounds = (s: Shell) => Array.from({ length: s.n + 1 }, (_, i) => HS - ((HS - PY) * i) / s.n);

/** Thorax and tail shield: saw-toothed pleural tips pointing back, a rounded tapering tail. */
function trunk(s: Shell): Prim {
  const b = bounds(s);
  const side = (sg: 1 | -1): XY[] => {
    const out: XY[] = [at(s, HS + 0.1, sg * 0.9)];
    for (let k = 1; k < b.length; k++) {
      out.push(at(s, (b[k - 1] as number) - 0.01, sg * half(b[k - 1] as number) * 0.97));
      out.push(at(s, (b[k] as number) - 0.02, sg * half(b[k] as number) * 1.13));
    }
    for (let i = 1; i <= 6; i++) {
      const u = PY - ((1 + PY) * i) / 6;
      out.push(at(s, u, sg * half(u)));
    }
    return out;
  };
  const pts = [...side(1), ...side(-1).reverse()];
  return pa('base', `M${pts.map(P).join('L')}Z`);
}

/** The raised umber axial lobe: one ring per segment, tapering into the tail shield. */
function axis(s: Shell): Prim[] {
  const b = bounds(s);
  const seg = ((HS - PY) / s.n) * s.L;
  const out: Prim[] = [];
  for (let k = s.n; k >= 1; k--) {
    const u = ((b[k - 1] as number) + (b[k] as number)) / 2;
    const w = 0.26 - 0.06 * ((HS - u) / (HS - PY));
    out.push(sub(el('second', ...at(s, u, 0), r(seg * 0.62), r(s.W * w), s.rot), 0.5));
  }
  const tail = at(s, PY - 0.17, 0);
  out.unshift(sub(el('second', tail[0], tail[1], r(s.L * 0.17), r(s.W * 0.17), s.rot), 0.5));
  return out;
}

/** Pleural furrows on both side lobes, and the seam where the tail shield begins. */
function furrows(s: Shell): Prim[] {
  const out: Prim[] = [];
  for (const u of bounds(s).slice(1, -1))
    for (const sg of [1, -1]) {
      const a = at(s, u, sg * 0.3);
      const c = at(s, u - 0.03, sg * half(u) * 0.95);
      out.push(lw(`M${P(a)}L${P(c)}`, 0.6));
    }
  out.push(
    lw(`M${P(at(s, PY, -half(PY) * 0.9))}Q${P(at(s, PY - 0.05, 0))} ${P(at(s, PY, half(PY) * 0.9))}`, 0.7),
  );
  return out;
}

/** The crescent head shield with long genal spines sweeping back, and its umber glabella. */
function shield(s: Shell): Prim[] {
  // Each genal spine: a broad base at the shield's rear corner, tapering back to a blunt tip.
  const spine = (sg: 1 | -1): XY[] => [
    at(s, HS + 0.08, sg * 0.66),
    at(s, HS - s.genal + 0.05, sg * (1.04 + s.splay)),
    at(s, HS - s.genal, sg * (1.1 + s.splay)),
    at(s, HS - 0.04, sg * 1.1),
  ];
  const pts: XY[] = spine(1);
  for (let i = 1; i < 12; i++) {
    const t = Math.PI / 2 - (Math.PI * i) / 12;
    const u = HS + (1 - HS) * Math.cos(t);
    pts.push(at(s, u, Math.sin(t) * 1.1));
  }
  pts.push(...spine(-1).reverse());
  const back = at(s, HS + 0.12, 0);
  const g = at(s, 0.56, 0);
  return [
    pa('base', `M${pts.map(P).join('L')}Q${P(back)} ${P(pts[0] as XY)}Z`),
    sub(el('second', g[0], g[1], r(s.L * 0.3), r(s.W * 0.36), s.rot), 0.5),
    lw(`M${P(at(s, 0.36, 0.92))}Q${P(at(s, 1.06, 0))} ${P(at(s, 0.36, -0.92))}`, 0.6),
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

/** A jointed walking leg from under the shell, with a hooked dark tip. */
const leg = (pts: XY[], rad: number) => jointLeg('second', pts, rad, { hook: 'extra' });

/** Near legs: out from under the near edge and down to the ground. */
const nearLegs = (s: Shell, us: number[], rad: number, out = 16) =>
  us.flatMap((u) => {
    const rim = at(s, u - 0.04, half(u) * 1.05);
    const knee: XY = [rim[0] - 6 + u * 10, rim[1] + out * 0.5];
    return leg([at(s, u, 0.6), knee, [knee[0] - 4 + u * 12, -6]], rad);
  });
/** Far legs: their tips peek out beyond the far edge. */
const farLegs = (s: Shell, us: number[], rad: number) =>
  us.flatMap((u) => {
    const rim = at(s, u - 0.06, -half(u) * 1.12);
    return leg([at(s, u, -0.6), rim, [rim[0] - 6 + u * 10, rim[1] - 14]], rad);
  });

/** Eye stalks from behind the glabella: the far one leans back, the near one forward. */
const eyePair = (s: Shell, h: number): [XY, XY, XY, XY] => {
  const a = at(s, 0.28, -0.46);
  const b = at(s, 0.32, 0.46);
  return [a, [a[0] - 14, a[1] - h * 0.8], b, [b[0] + 16, b[1] - h * 1.45]];
};

/* Stage 1: a small trilobite crawling, seen from above: a crescent head shield with long genal spines, an umber axial ridge down seven thin segments, a tapering tail shield, eyes up on stalks, two small claws in front. */
const S1: Shell = { cx: -30, cy: -62, L: 88, W: 48, vx: -6, rot: -4, n: 7, genal: 0.5, splay: 0.16 };
const E1 = eyePair(S1, 52);
const fossipinch = form({
  id: 'fossipinch',
  family,
  plan: 'crustacean',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc('legsF', 'legBF', 1, ...farLegs(S1, [0.12, -0.18, -0.46], 6)),
    pc('clawF', 'armF', 2, ...chela(at(S1, 0.86, -0.4), [70, -92], -30, 22, 28)),
    px('body', 'body', 3, { surface: 'stone' }, trunk(S1), ...furrows(S1), ...axis(S1)),
    pc('legs', 'legBN', 4, ...nearLegs(S1, [0.16, -0.14, -0.44], 6.5)),
    px('head', 'head', 5, { surface: 'stone', role: 'feature' }, ...shield(S1)),
    pc(
      'eyes',
      'head',
      6,
      ...stalk(E1[0], E1[1], 6.5),
      ...stalk(E1[2], E1[3], 7),
      // Caps behind the eye tops, so the rig frame holds the eye outlines.
      ci('second', E1[1][0], E1[1][1] - 18, 6),
      ci('second', E1[3][0], E1[3][1] - 18, 6),
    ),
    px('claw', 'armN', 7, { role: 'hook' }, ...chela(at(S1, 0.86, 0.5), [76, -48], -18, 24, 30)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [r(E1[1][0]), r(E1[1][1] - 6)],
      [r(E1[3][0]), r(E1[3][1] - 6)],
    ],
    size: 26,
  },
  head: [r(at(S1, 0.6, 0)[0]), r(at(S1, 0.6, 0)[1])],
  mouth: [r(at(S1, 1, 0.3)[0]), r(at(S1, 1, 0.3)[1])],
  center: [S1.cx, S1.cy],
  dy: -3,
  motion: motion('breathe', 'strike', 0.45, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a pale limestone trilobite: a crescent head shield with long genal spines, an umber ridge down its segmented back, eyes up on stalks',
});

/* Stage 2: grown longer, it rears its front up on its hind legs, head shield tilted to the sky, the legs underneath showing, longer genal spines and big claws raised high. */
const S2: Shell = { cx: -38, cy: -96, L: 86, W: 50, vx: -6, rot: -36, n: 8, genal: 0.7, splay: 0.22 };
const E2 = eyePair(S2, 30);
const fossiclast = form({
  id: 'fossiclast',
  family,
  plan: 'crustacean',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc('legsF', 'legBF', 1, ...farLegs(S2, [0.1, -0.2], 7)),
    pc('clawF', 'armF', 2, ...chela(at(S2, 0.86, -0.4), [48, -170], -64, 28, 34)),
    px('body', 'body', 3, { surface: 'stone' }, trunk(S2), ...furrows(S2), ...axis(S2)),
    pc('legs', 'legBN', 4, ...nearLegs(S2, [0.2, -0.12, -0.42], 7.5, 22)),
    px('head', 'head', 5, { surface: 'stone', role: 'feature' }, ...shield(S2)),
    pc(
      'eyes',
      'head',
      6,
      ...stalk(E2[0], E2[1], 7),
      ...stalk(E2[2], E2[3], 7.5),
      ci('second', E2[1][0], E2[1][1] - 19, 6),
      ci('second', E2[3][0], E2[3][1] - 19, 6),
    ),
    px('claw', 'armN', 7, { role: 'hook' }, ...chela(at(S2, 0.86, 0.5), [70, -122], -46, 30, 38)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [r(E2[1][0]), r(E2[1][1] - 6)],
      [r(E2[3][0]), r(E2[3][1] - 6)],
    ],
    size: 28,
  },
  head: [r(at(S2, 0.6, 0)[0]), r(at(S2, 0.6, 0)[1])],
  mouth: [r(at(S2, 1, 0.3)[0]), r(at(S2, 1, 0.3)[1])],
  center: [S2.cx, S2.cy],
  motion: motion('breathe', 'strike', 0.4, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a big limestone trilobite rearing up on its hind legs, crescent head shield tilted to the sky, long genal spines and two claws raised high',
});

export default {
  provenance: provenance('content/families/fossipinch/brief.ts', 'T23d', 3),
  arts: growingStages([fossipinch, fossiclast], ['fossigrip', 16, 0.9707, 1, 1, 'm']),
} satisfies FormArtModule;
