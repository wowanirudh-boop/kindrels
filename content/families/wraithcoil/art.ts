import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ci, el, form, lf, lw, motion, pa, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'wraithcoil';
/** Pale spectral lilac shell, ghost-white body and wisps, dusky plum hood, aqua ghost-light. */
const palette = { base: '#B08CC0', second: '#EEE6F6', accent: '#4A2E64', extra: '#8FE3D6' };
type P = [number, number, number];
type XY = [number, number];
const r = (v: number) => Math.round(v * 10) / 10;

/** The straight cone shell: its axis runs from the aperture A back to the tip B, radius RA to RB. */
const A: XY = [44, -122];
const B: XY = [-112, -184];
const RA = 44;
const RB = 7;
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
      'armsF',
      'armF',
      1,
      { surface: 'gel' },
      ...tentacle(
        [
          [84, -110, 10],
          [104, -122, 8.5],
          [118, -136, 7],
          [126, -128, 6],
        ],
        false,
        'base',
      ),
      ...tentacle(
        [
          [84, -100, 10],
          [106, -98, 8.5],
          [122, -106, 7],
          [128, -118, 6],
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
      sub(lf('second', ...C(0.9, -0.2), -126, -214, 16, -8), 0.45),
      sub(lf('second', ...C(0.92, 0), -130, -184, 15, 6), 0.45),
      sub(lf('second', ...C(0.9, 0.3), -120, -156, 13, 8), 0.45),
    ),
    px(
      'shell',
      'body',
      2,
      { surface: 'glossy', role: 'hook' },
      cone(),
      ...[0.1, 0.21, 0.31, 0.4, 0.49, 0.57, 0.65, 0.72, 0.79].map(septum),
      sub(pa('accent', tube([[...C(0.03, 0.1), 5.5] as P, [...C(0.86, 0.12), 5] as P])), 0.4),
      sub(
        pa('second', `M${S(C(0.84, -1))}L${S(C(1, -1))}Q${S(C(1.06, 0))} ${S(C(1, 1))}L${S(C(0.84, 1))}Z`),
        0.4,
      ),
    ),
    px(
      'head',
      'head',
      3,
      { surface: 'gel' },
      el('second', 76, -112, 34, 30, -8),
      lw('M92 -92Q102 -88 110 -94', 0.7),
    ),
    px(
      'hood',
      'head',
      4,
      { surface: 'matte', role: 'feature' },
      pa(
        'accent',
        'M26 -150Q44 -170 80 -164Q106 -158 110 -130Q94 -140 74 -140Q52 -140 40 -118Q30 -132 26 -150Z',
      ),
      lw('M40 -156Q72 -166 100 -148', 0.6),
    ),
    px(
      'arms',
      'armN',
      5,
      { surface: 'gel', role: 'feature' },
      ...tentacle(
        [
          [88, -98, 10.5],
          [106, -86, 9],
          [120, -84, 7.5],
          [126, -96, 6],
        ],
        true,
      ),
      ...tentacle([
        [82, -94, 10.5],
        [94, -74, 9],
        [110, -62, 7.5],
        [122, -66, 6],
      ]),
      ...tentacle(
        [
          [74, -92, 10.5],
          [76, -70, 9],
          [86, -52, 7.5],
          [100, -46, 6],
        ],
        true,
      ),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [
      [76, -116],
      [98, -118],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [78, -114],
  mouth: [100, -92],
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
