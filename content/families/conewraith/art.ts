import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { el, form, lw, mk, motion, pa, provenance, px, sub, tube, wispTrail } from '../../art/plans/kit';

const family = 'conewraith';
/** Ghost-white body, veil and wisps, pale spectral lilac shell, dusky plum hood, aqua ghost-light. */
const palette = { base: '#ECE4F6', second: '#AE8AC2', accent: '#4A2E64', extra: '#8FE3D6' };
type P = [number, number, number];
type XY = [number, number];
const r = (v: number) => Math.round(v * 10) / 10;

/**
 * The straight cone shell, laid nearly level and kept short and thick so it fills the frame: its
 * axis runs from the aperture A back to the tip B, radius RA to RB.
 */
const A: XY = [30, -128];
const B: XY = [-112, -146];
const RA = 70;
const RB = 26;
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

/** The cone outline, with a rounded aperture lip at the front and a blunt rounded tip. */
const cone = (): Prim =>
  pa(
    'second',
    `M${S(C(0, -1))}L${S(C(1, -1))}Q${S(C(1.12, 0))} ${S(C(1, 1))}L${S(C(0, 1))}Q${S(C(0, 0, 24))} ${S(C(0, -1))}Z`,
  );

/**
 * A broad chamber band from `t0` to `t1`, clipped to the shell, with its front edge bowed towards
 * the aperture as the chamber walls are. Two dark bands and a ghost-white rear make three bold
 * value steps that hold at 48 px.
 */
const band = (fill: 'accent' | 'base', t0: number, t1: number): Prim => {
  const bow = (t: number) => S(C(t, 0, 16 * (1 - t) + 6));
  return mk(
    pa(fill, `M${S(C(t0, -1.2))}Q${bow(t0)} ${S(C(t0, 1.2))}L${S(C(t1, 1.2))}Q${bow(t1)} ${S(C(t1, -1.2))}Z`),
  );
};

/** A thick arm: a tapering tube whose tip curls, tipped with an aqua glow. */
const arm = (pts: P[]): Prim[] => {
  const e = pts[pts.length - 1] as P;
  return [pa('base', tube(pts)), sub(el('extra', e[0], e[1], 9, 9), 0.45)];
};

/**
 * The single legendary form, read as one bold shape, "shell + ghost face": a short, thick, nearly
 * level cone shell in three value steps (lilac, two broad dark chamber bands, a ghost-white rear)
 * that streams off its tip in one smooth wisp; at the open end a big ghost-white head under a
 * large dark hood, with very large glowing eyes, and three thick arms curling under.
 */
const conewraith = form({
  id: 'conewraith',
  family,
  plan: 'tentacled',
  cls: 'xl',
  palette,
  pieces: [
    px(
      'tailWisp',
      'tail1',
      0,
      { surface: 'gel' },
      wispTrail('base', C(0.78, -0.95), C(0.78, 0.95), 72, { angle: 196, lobes: 1, curl: -1 }),
    ),
    px(
      'armsF',
      'armF',
      1,
      { surface: 'gel' },
      pa(
        'second',
        tube([
          [44, -92, 17],
          [40, -60, 14],
          [30, -36, 12],
          [16, -28, 11],
        ]),
      ),
      sub(el('second', 16, -28, 11, 11), 0.45),
    ),
    px(
      'shell',
      'body',
      2,
      { surface: 'matte', role: 'hook' },
      cone(),
      band('accent', 0.3, 0.46),
      band('accent', 0.62, 0.74),
      band('base', 0.82, 1.2),
    ),
    px(
      'head',
      'head',
      3,
      { surface: 'gel' },
      el('base', 70, -122, 54, 50, -6),
      lw('M96 -88Q108 -84 118 -92', 0.9),
    ),
    px(
      'hood',
      'head',
      4,
      { surface: 'matte', role: 'feature' },
      pa(
        'accent',
        'M8 -186Q40 -206 82 -194Q118 -182 126 -140Q104 -160 76 -158Q46 -156 30 -132Q10 -150 8 -186Z',
      ),
    ),
    px(
      'arms',
      'armN',
      5,
      { surface: 'gel', role: 'feature' },
      ...arm([
        [96, -102, 19],
        [124, -98, 16],
        [142, -82, 13],
        [140, -62, 11],
      ]),
      ...arm([
        [80, -88, 19],
        [96, -62, 16],
        [102, -38, 13],
        [92, -18, 11],
      ]),
      ...arm([
        [60, -88, 19],
        [64, -60, 16],
        [60, -36, 13],
        [48, -20, 11],
      ]),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [
      [66, -130],
      [100, -134],
    ],
    size: 48,
    iris: 'extra',
  },
  head: [70, -122],
  mouth: [104, -92],
  center: [-30, -136],
  motion: motion('hover', 'strike', 0.25, 0.03),
  anatomy: ['tentacles', 'noLegs', 'shell', 'floating'],
  k: 0.76,
  dx: 4,
  hook: 'a very long, straight, tapering cone shell ringed with chamber walls, fading into a wisp at its far tip',
});

export default {
  provenance: provenance('content/families/conewraith/brief.ts', 'p15', 2),
  arts: growingStages([conewraith], ['pinegeist', 0, 1, -12, 6, 'm'], ['coneling', 2, 0.9962, -2, 6, 'xs']),
} satisfies FormArtModule;
