import type { ArtPiece, FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, lw, mk, motion, pa, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'cogwhorl';
/** Brass lorica and wheels, glassy pale teal body, violet thinking-jaw glow, dark bronze hubs. */
const palette = { base: '#C9A04C', second: '#BFE4DC', accent: '#9A5FD8', extra: '#6B4A2C' };

const r1 = (v: number) => Math.round(v * 10) / 10;
type XY = [number, number];
type T = [number, number, number];

/**
 * A body frame: local (u, v) with v up negative, origin at the bottom of the lorica, scaled by s
 * and leaned by `a` degrees (positive leans forward, to the right), placed at world point o.
 */
function frame(o: XY, a: number, s: number) {
  const t = (a * Math.PI) / 180;
  const c = Math.cos(t);
  const n = Math.sin(t);
  const W = (u: number, v: number): XY => [r1(o[0] + (u * c - v * n) * s), r1(o[1] + (u * n + v * c) * s)];
  const S = (u: number, v: number) => W(u, v).join(' ');
  return { W, S, a, s };
}
type Frame = ReturnType<typeof frame>;

/** A brass corona wheel seen face-on: a gear of `n` straight-edged cilia teeth, a bronze ring and hub. */
function wheel(c: XY, r: number, n: number, h: number, spin = 0): Prim[] {
  const d: number[] = [];
  for (let i = 0; i < n; i++) {
    const a0 = ((i / n) * 360 + spin) * (Math.PI / 180);
    const st = (2 * Math.PI) / n;
    for (const [f, rr] of [
      [0.12, r],
      [0.26, r + h],
      [0.62, r + h],
      [0.76, r],
    ] as const)
      d.push(r1(c[0] + Math.cos(a0 + st * f) * rr), r1(c[1] + Math.sin(a0 + st * f) * rr));
  }
  const spokes = [0, 120, 240].map((g) => {
    const t = ((g + spin) * Math.PI) / 180;
    return lw(
      `M${r1(c[0] + Math.cos(t) * r * 0.3)} ${r1(c[1] + Math.sin(t) * r * 0.3)}L${r1(c[0] + Math.cos(t) * r * 0.66)} ${r1(c[1] + Math.sin(t) * r * 0.66)}`,
      0.7,
    );
  });
  return [
    po('base', ...d),
    sub(ci('extra', c[0], c[1], r1(r * 0.72)), 0.55),
    sub(ci('base', c[0], c[1], r1(r * 0.6)), 0.5),
    sub(ci('extra', c[0], c[1], r1(Math.max(6, r * 0.24))), 0.45),
    ...spokes,
  ];
}

/** The telescoping foot: glassy segments through `pts` (ground end first), brass collars, two toes. */
function foot(pts: T[], toe: number): Prim[] {
  const out: Prim[] = [];
  const [x0, y0] = pts[0] as T;
  out.push(sub(lf('base', x0 - 2, y0, r1(x0 - toe), -8, 15, 4), 0.5));
  out.push(sub(lf('base', x0 + 2, y0, r1(x0 + toe), -8, 15, -4), 0.5));
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay, ar] = pts[i] as T;
    const [bx, by, br] = pts[i + 1] as T;
    const seg = ca('second', ax, ay, bx, by, ar, br);
    out.push(i === 0 ? seg : sub(seg, 0.5));
    const ang = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI + 90;
    out.push(sub(el('base', bx, by, r1(br + 3), 8, r1(ang)), 0.45));
  }
  return out;
}

/** The vase-shaped brass lorica, optional rim spines and engraved plate seams. */
function lorica(F0: Frame, spines: boolean, plates: number, cup = 1): Prim[] {
  const F = {
    ...F0,
    W: (u: number, v: number) => F0.W(u, v * cup),
    S: (u: number, v: number) => F0.S(u, v * cup),
  };
  const S = F.S;
  const out: Prim[] = [
    pa(
      'base',
      `M${S(-26, 2)}C${S(-62, -8)} ${S(-66, -66)} ${S(-52, -94)}L${S(52, -94)}C${S(66, -66)} ${S(62, -8)} ${S(26, 2)}Z`,
    ),
  ];
  if (spines)
    out.push(
      sub(po('base', ...F.W(-52, -86), ...F.W(-70, -124), ...F.W(-38, -92)), 0.5),
      sub(po('base', ...F.W(52, -86), ...F.W(70, -124), ...F.W(38, -92)), 0.5),
    );
  for (let i = 1; i <= plates; i++) {
    const u = -54 + (108 * i) / (plates + 1);
    out.push(lw(`M${S(u * 0.5, -2)}Q${S(u * 1.1, -48)} ${S(u, -92)}`, 0.7));
  }
  if (plates >= 3) out.push(lw(`M${S(-58, -60)}Q${S(0, -50)} ${S(58, -60)}`, 0.6));
  out.push(sub(el('extra', ...F.W(0, -94), r1(52 * F.s), r1(8 * F.s), F.a), 0.5));
  return out;
}

/** The glassy head with the violet mastax (the jaw organ) glowing through it. */
function head(F: Frame, rx: number, ry: number): Prim[] {
  const [hx, hy] = F.W(4, -124);
  const [mx, my] = F.W(-30, -120);
  const s = F.s;
  return [
    el('second', hx, hy, r1(rx * s), r1(ry * s), F.a),
    mk(el('accent', mx, my, r1(20 * s), r1(17 * s), F.a)),
    mk(el('second', r1(mx - 3 * s), r1(my - 7 * s), r1(11 * s), r1(8.5 * s), F.a)),
    lw(`M${F.S(-42, -114)}Q${F.S(-30, -105)} ${F.S(-18, -114)}`, 0.8),
    lw(`M${F.S(-40, -122)}L${F.S(-30, -112)}L${F.S(-20, -122)}`, 0.6),
    lw(`M${F.S(28, -102)}Q${F.S(38, -96)} ${F.S(48, -104)}`, 0.7),
  ];
}

/** Short glassy feeding tentacles curling out of the lorica aperture, a cluster on each side. */
function tentacles(F: Frame, reach: number): Prim[] {
  const out: Prim[] = [];
  for (const d of [-1, 1]) {
    const T = (u: number, v: number, r: number): T => [...F.W(d * u, v), r1(Math.max(5, r * F.s))];
    out.push(
      pa(
        'second',
        tube([T(40, -96, 9), T(40 + reach * 0.6, -100, 8), T(40 + reach, -116, 7), T(34 + reach, -134, 6)]),
      ),
      sub(
        pa(
          'second',
          tube([
            T(36, -90, 8),
            T(36 + reach * 0.55, -82, 7),
            T(38 + reach * 0.85, -70, 6),
            T(28 + reach * 0.8, -60, 6),
          ]),
        ),
        0.5,
      ),
      sub(ci('base', ...F.W(d * (34 + reach), -136), r1(Math.max(6, 8 * F.s))), 0.5),
    );
  }
  return out;
}

interface Spec {
  o: XY;
  lean: number;
  s: number;
  feet: T[];
  toe: number;
  wheels: { at: XY; r: number; n: number; h: number; spin?: number }[];
  head: [number, number];
  spines?: boolean;
  plates: number;
  /** How far the aperture tentacles reach out past the rim. */
  reach: number;
  /** Lorica height as a share of the full cup (the head and wheels sit lower to match). */
  cup?: number;
}

function rotifer(p: Spec): { pieces: ArtPiece[]; F: Frame } {
  const L = frame(p.o, p.lean, p.s);
  const cup = p.cup ?? 1;
  const F = frame(L.W(0, 94 * (1 - cup)), p.lean, p.s);
  const wheels = p.wheels.map((w, i) =>
    px(
      i === 0 && p.wheels.length > 1 ? 'wheelF' : i === 0 ? 'wheel' : 'wheelN',
      'crest',
      1,
      { surface: 'metal', role: i === p.wheels.length - 1 ? 'hook' : undefined },
      ...wheel(F.W(w.at[0], w.at[1]), r1(w.r * p.s), w.n, r1(w.h * p.s), w.spin ?? 0),
    ),
  );
  const pieces: ArtPiece[] = [
    px('tentacles', 'body', 1, { surface: 'gel' }, ...tentacles(F, p.reach)),
    px('foot', 'body', 2, { surface: 'gel' }, ...foot(p.feet, p.toe)),
    px('head', 'head', 3, { surface: 'gel', role: 'feature' }, ...head(F, p.head[0], p.head[1])),
    px('lorica', 'body', 4, { surface: 'metal' }, ...lorica(L, p.spines === true, p.plates, cup)),
    ...wheels,
  ];
  return { pieces, F };
}

const eyesAt = (
  F: Frame,
  size: number,
  at: [XY, XY] = [
    [14, -128],
    [42, -130],
  ],
) => ({
  style: 'gentle' as const,
  at: [F.W(...at[0]), F.W(...at[1])] as XY[],
  size,
  iris: 'accent' as const,
});

/** Stage 1: small and upright, one wheel. */
const b1 = rotifer({
  o: [0, -66],
  lean: 0,
  s: 1.05,
  feet: [
    [0, -12, 13],
    [0, -38, 16],
    [0, -62, 20],
  ],
  toe: 34,
  wheels: [{ at: [-6, -186], r: 38, n: 10, h: 12 }],
  head: [72, 58],
  plates: 1,
  reach: 32,
  cup: 0.62,
});
const cogwhorl = form({
  id: 'cogwhorl',
  family,
  k: 0.84,
  plan: 'plant',
  cls: 'xs',
  palette,
  pieces: b1.pieces,
  eyes: eyesAt(b1.F, 50, [
    [8, -146],
    [48, -148],
  ]),
  head: b1.F.W(4, -124),
  mouth: b1.F.W(40, -94),
  center: b1.F.W(0, -50),
  motion: motion('sway', 'strike', 0.5, 0.04),
  anatomy: ['jaws', 'shell', 'noLegs', 'tentacles'],
  hook: 'one spinning brass cog-wheel of cilia on top of a glassy head',
});

/** Stage 2: twin wheels, the body leaning forward on a longer, bent foot. */
const b2 = rotifer({
  o: [-14, -96],
  lean: 26,
  s: 0.98,
  feet: [
    [-62, -12, 12],
    [-62, -36, 13],
    [-52, -60, 15],
    [-36, -80, 17],
    [-16, -96, 20],
  ],
  toe: 30,
  wheels: [
    { at: [-34, -172], r: 32, n: 9, h: 10, spin: 12 },
    { at: [32, -170], r: 34, n: 9, h: 10 },
  ],
  head: [56, 42],
  plates: 2,
  reach: 34,
});
const cogchamber = form({
  id: 'cogchamber',
  family,
  k: 0.78,
  plan: 'plant',
  cls: 's',
  palette,
  pieces: b2.pieces,
  eyes: eyesAt(b2.F, 32),
  head: b2.F.W(4, -124),
  mouth: b2.F.W(40, -94),
  center: b2.F.W(0, -50),
  motion: motion('sway', 'strike', 0.45, 0.035),
  anatomy: ['jaws', 'shell', 'noLegs', 'tentacles'],
  hook: 'twin brass cog-wheels of cilia turning on a leaning glassy head',
});

/** Stage 3: tall and stately on a long telescoped foot; large toothed wheels, spined, engraved lorica. */
const b3 = rotifer({
  o: [0, -112],
  lean: 0,
  s: 0.86,
  feet: [
    [0, -14, 13],
    [0, -34, 14],
    [0, -56, 16],
    [0, -80, 18],
    [0, -106, 21],
  ],
  toe: 50,
  wheels: [
    { at: [-68, -172], r: 46, n: 12, h: 13, spin: 8 },
    { at: [68, -172], r: 46, n: 12, h: 13 },
  ],
  head: [54, 40],
  spines: true,
  plates: 3,
  reach: 36,
});
const cogsage = form({
  id: 'cogsage',
  family,
  k: 0.76,
  plan: 'plant',
  cls: 'm',
  palette,
  pieces: b3.pieces,
  eyes: eyesAt(b3.F, 28),
  head: b3.F.W(4, -124),
  mouth: b3.F.W(40, -94),
  center: b3.F.W(0, -50),
  motion: motion('sway', 'strike', 0.3, 0.025),
  anatomy: ['jaws', 'shell', 'noLegs', 'tentacles'],
  hook: 'two large brass cog-wheels of cilia spread like a crown over a spined, engraved lorica',
});

export default {
  provenance: provenance('content/families/cogwhorl/brief.ts', 'P02', 2),
  arts: [cogwhorl, cogchamber, cogsage],
} satisfies FormArtModule;
