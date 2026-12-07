import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ci, el, form, lf, lw, motion, pa, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'wraithcoil';
/** Pale spectral lilac shell, ghost-white body and wisps, dusky plum hood, aqua ghost-light. */
const palette = { base: '#B08CC0', second: '#EEE6F6', accent: '#4A2E64', extra: '#8FE3D6' };
type P = [number, number, number];
type XY = [number, number];
const r = (v: number) => Math.round(v * 10) / 10;

/** The straight cone shell: its axis runs from the aperture A back to the tip B, radius RA to RB. */
const A: XY = [40, -128];
const B: XY = [-108, -196];
const RA = 50;
const RB = 8;
const LEN = Math.hypot(B[0] - A[0], B[1] - A[1]);
const U: XY = [(B[0] - A[0]) / LEN, (B[1] - A[1]) / LEN];
const N: XY = [-U[1], U[0]];
/** A point on the cone: `t` along the axis (0 aperture, 1 tip), `s` across it (-1 to 1). */
const C = (t: number, s: number, fwd = 0): XY => {
  const rad = RA + (RB - RA) * t;
  return [
    r(A[0] + (B[0] - A[0]) * t + N[0] * rad * s - U[0] * fwd),
    r(A[1] + (B[1] - A[1]) * t + N[1] * rad * s - U[1] * fwd),
  ];
};
const S = (p: XY) => `${p[0]} ${p[1]}`;

/** The cone outline, with a rounded aperture lip at the front and a blunt tip. */
const cone = (): Prim =>
  pa(
    'base',
    `M${S(C(0, -1))}L${S(C(1, -1))}Q${S(C(1.06, 0))} ${S(C(1, 1))}L${S(C(0, 1))}Q${S(C(0, 0, 22))} ${S(C(0, -1))}Z`,
  );

/** A septum ring across the cone at `t`, bowed towards the aperture as the chamber walls are. */
const septum = (t: number): Prim =>
  lw(`M${S(C(t, -0.94))}Q${S(C(t, 0, 10 * (1 - t) + 4))} ${S(C(t, 0.94))}`, 0.75);

/** A short arm: a tapering tube whose tip curls, with an optional aqua glow at the tip. */
function tentacle(pts: P[], glow = false, fill: 'base' | 'second' = 'second'): Prim[] {
  const e = pts[pts.length - 1] as P;
  const out: Prim[] = [pa(fill, tube(pts))];
  if (glow) out.push(sub(ci('extra', e[0], e[1], 7), 0.45));
  return out;
}

const wraithcoil = form({
  id: 'wraithcoil',
  family,
  plan: 'tentacled',
  cls: 'xl',
  palette,
  pieces: [
    px(
      'wisps',
      'tail2',
      0,
      { surface: 'gel' },
      sub(lf('base', -40, -150, -96, -112, 22, 10), 0.45),
      sub(lf('base', 0, -126, -40, -80, 20, 8), 0.45),
    ),
    px(
      'armsF',
      'armF',
      1,
      { surface: 'gel' },
      ...tentacle(
        [
          [66, -96, 11],
          [92, -86, 9],
          [112, -92, 7],
          [120, -106, 6],
        ],
        false,
        'base',
      ),
      ...tentacle(
        [
          [56, -92, 11],
          [70, -66, 9],
          [92, -56, 7],
          [104, -64, 6],
        ],
        false,
        'base',
      ),
    ),
    px(
      'tailWisp',
      'tail1',
      1,
      { surface: 'gel' },
      sub(lf('second', B[0] + 6, B[1] + 2, -126, -232, 18, -10), 0.45),
      sub(lf('second', B[0] + 4, B[1] + 4, -128, -186, 14, 8), 0.45),
    ),
    px(
      'shell',
      'body',
      2,
      { surface: 'glossy', role: 'hook' },
      cone(),
      ...[0.1, 0.22, 0.34, 0.45, 0.55, 0.64, 0.72, 0.8, 0.87].map(septum),
      sub(
        pa(
          'extra',
          tube([[...C(0.04, 0.12), 6] as P, [...C(0.5, 0.14), 5.5] as P, [...C(0.9, 0.16), 5] as P]),
        ),
        0.4,
      ),
      sub(el('accent', ...C(0, 0, 6), 12, r(RA * 0.9), r((Math.atan2(U[1], U[0]) * 180) / Math.PI)), 0.5),
    ),
    px(
      'head',
      'head',
      3,
      { surface: 'gel' },
      el('second', 74, -118, 40, 36, -10),
      lw('M84 -94Q98 -88 110 -96', 0.7),
    ),
    px(
      'hood',
      'head',
      4,
      { surface: 'matte', role: 'feature' },
      pa('accent', 'M30 -150Q50 -172 84 -166Q112 -160 116 -134Q98 -146 76 -146Q52 -146 36 -128Z'),
      lw('M44 -158Q74 -170 104 -152', 0.6),
    ),
    px(
      'arms',
      'armN',
      5,
      { surface: 'gel', role: 'feature' },
      ...tentacle(
        [
          [72, -90, 12],
          [96, -74, 10],
          [118, -74, 8],
          [126, -88, 6.5],
        ],
        true,
      ),
      ...tentacle([
        [62, -88, 12],
        [72, -60, 10],
        [90, -40, 8],
        [108, -40, 6.5],
      ]),
      ...tentacle(
        [
          [48, -92, 11],
          [44, -64, 9],
          [56, -38, 7.5],
          [72, -30, 6.5],
        ],
        true,
      ),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [
      [74, -122],
      [98, -124],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [76, -120],
  mouth: [98, -94],
  center: [-30, -160],
  motion: motion('hover', 'strike', 0.25, 0.03),
  anatomy: ['tentacles', 'noLegs', 'shell', 'floating'],
  k: 0.9,
  dx: -2,
  hook: 'a very long, straight, tapering cone shell ringed with chamber walls, fading into a wisp at its far tip',
});

export default {
  provenance: provenance('content/families/wraithcoil/brief.ts', 'p15', 2),
  arts: [wraithcoil],
} satisfies FormArtModule;
