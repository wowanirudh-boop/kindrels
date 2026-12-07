import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ci, el, form, lf, lw, motion, pa, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'wraithcoil';
/** Ghost-white body, veil and wisps, pale spectral lilac shell, dusky plum hood, aqua ghost-light. */
const palette = { base: '#ECE4F6', second: '#AE8AC2', accent: '#4A2E64', extra: '#8FE3D6' };
type P = [number, number, number];
type XY = [number, number];
const r = (v: number) => Math.round(v * 10) / 10;

/** The straight cone shell: its axis runs from the aperture A back to the tip B, radius RA to RB. */
const A: XY = [12, -98];
const B: XY = [-164, -190];
const RA = 44;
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
    'second',
    `M${S(C(0, -1))}L${S(C(1, -1))}Q${S(C(1.06, 0))} ${S(C(1, 1))}L${S(C(0, 1))}Q${S(C(0, 0, 22))} ${S(C(0, -1))}Z`,
  );

/** A septum ring across the cone at `t`, bowed towards the aperture as the chamber walls are. */
const septum = (t: number): Prim =>
  lw(`M${S(C(t, -0.94))}Q${S(C(t, 0, 10 * (1 - t) + 4))} ${S(C(t, 0.94))}`, 0.75);

/** A short arm: a tapering tube whose tip curls, with an optional aqua glow at the tip. */
function tentacle(pts: P[], glow = false, fill: 'second' | 'base' = 'base'): Prim[] {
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
      'veil',
      'tail2',
      0,
      { surface: 'gel' },
      pa(
        'base',
        'M-6 -90Q-10 -48 -40 -26Q-35 -47 -46 -76Q-50 -51 -94 -46Q-82 -71 -86 -104Q-90 -84 -134 -84Q-119 -105 -120 -134Q-124 -121 -160 -128Q-141 -142 -138 -164L-60 -150Z',
      ),
      lw('M-24 -80Q-44 -66 -58 -52', 0.6),
      lw('M-76 -110Q-96 -98 -110 -88', 0.6),
    ),
    px(
      'armsF',
      'armF',
      1,
      { surface: 'gel' },
      ...tentacle([[66, -96, 10], [92, -106, 8.5], [112, -108, 7], [122, -98, 6]], false, 'second'),
      ...tentacle([[64, -84, 10], [90, -80, 8.5], [108, -70, 7], [112, -56, 6]], false, 'second'),
    ),
      ...tentacle(
        [
          [58, -84, 11],
          [76, -60, 9.5],
          [84, -36, 8],
          [98, -26, 7],
        ],
        false,
        'second',
      ),
    ),
    px(
      'tailWisp',
      'tail1',
      1,
      { surface: 'gel' },
      sub(lf('base', ...C(0.9, -0.3), -172, -224, 18, -10), 0.45),
      sub(lf('base', ...C(0.92, 0), -184, -206, 16, 6), 0.45),
      sub(lf('base', ...C(0.88, 0.4), -178, -168, 14, 8), 0.45),
    ),
    px(
      'shell',
      'body',
      2,
      { surface: 'glossy', role: 'hook' },
      cone(),
      ...[0.1, 0.2, 0.3, 0.39, 0.48, 0.56, 0.64, 0.71, 0.78].map(septum),
      sub(pa('accent', tube([[...C(0.04, 0.05), 8] as P, [...C(0.8, 0.05), 7.5] as P])), 0.4),
      sub(
        pa('base', `M${S(C(0.84, -1))}L${S(C(1, -1))}Q${S(C(1.06, 0))} ${S(C(1, 1))}L${S(C(0.84, 1))}Z`),
        0.4,
      ),
    ),
    px(
      'head',
      'head',
      3,
      { surface: 'gel' },
      el('base', 42, -92, 36, 30, -14),
      lw('M60 -72Q70 -68 78 -74', 0.7),
    ),
    px(
      'hood',
      'head',
      4,
      { surface: 'matte', role: 'feature' },
      pa('accent', 'M0 -126Q22 -142 48 -132Q70 -124 76 -104Q58 -114 40 -112Q20 -110 10 -94Q-2 -108 0 -126Z'),
    ),
    px(
      'arms',
      'armN',
      5,
      { surface: 'gel', role: 'feature' },
      ...tentacle([[70, -88, 11], [98, -92, 9.5], [118, -88, 8], [126, -76, 6.5]], true),
      ...tentacle([[64, -78, 11], [84, -60, 9.5], [100, -46, 8], [112, -46, 6.5]]),
      ...tentacle([[54, -72, 11], [58, -48, 9.5], [66, -30, 8], [80, -24, 6.5]], true),
    ),
      ...tentacle([
        [64, -80, 12],
        [92, -70, 10],
        [112, -56, 8.5],
        [116, -42, 7],
      ]),
      ...tentacle(
        [
          [54, -74, 12],
          [64, -50, 10],
          [66, -24, 8.5],
          [78, -10, 7],
        ],
        true,
      ),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [
      [46, -98],
      [68, -104],
    ],
    size: 30,
    iris: 'extra',
  },
  head: [44, -94],
  mouth: [70, -74],
  center: [-60, -140],
  motion: motion('hover', 'strike', 0.25, 0.03),
  anatomy: ['tentacles', 'noLegs', 'shell', 'floating'],
  k: 0.74,
  dx: 22,
  hook: 'a very long, straight, tapering cone shell ringed with chamber walls, fading into a wisp at its far tip',
});

export default {
  provenance: provenance('content/families/wraithcoil/brief.ts', 'p15', 2),
  arts: [wraithcoil],
} satisfies FormArtModule;
