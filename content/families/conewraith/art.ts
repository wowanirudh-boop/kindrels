import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ci, el, form, lw, mk, motion, pa, provenance, px, sub, tube, wispTrail } from '../../art/plans/kit';

const family = 'conewraith';
/** Ghost-white body, veil and wisps, pale spectral lilac shell, dusky plum hood, aqua ghost-light. */
const palette = { base: '#ECE4F6', second: '#AE8AC2', accent: '#4A2E64', extra: '#8FE3D6' };
type P = [number, number, number];
type XY = [number, number];
const r = (v: number) => Math.round(v * 10) / 10;

/** The straight cone shell: its axis runs from the aperture A back to the tip B, radius RA to RB. */
const A: XY = [14, -118];
const B: XY = [-156, -208];
const RA = 48;
const RB = 11;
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
    `M${S(C(0, -1))}L${S(C(1, -1))}Q${S(C(1.05, 0))} ${S(C(1, 1))}L${S(C(0, 1))}Q${S(C(0, 0, 20))} ${S(C(0, -1))}Z`,
  );

/** A chamber wall across the cone at `t`, bowed towards the aperture as the septa are. */
const septum = (t: number): Prim =>
  lw(`M${S(C(t, -0.95))}Q${S(C(t, 0, 12 * (1 - t) + 4))} ${S(C(t, 0.95))}`, 1.1);

/** A short arm: a tapering tube whose tip curls, with an optional aqua glow at the tip. */
function tentacle(pts: P[], glow = false, fill: 'second' | 'base' = 'base'): Prim[] {
  const e = pts[pts.length - 1] as P;
  const out: Prim[] = [pa(fill, tube(pts))];
  if (glow) out.push(sub(ci('extra', e[0], e[1], 8), 0.45));
  return out;
}

/**
 * The single legendary form, read as one animal: a ghostly straight-shelled cephalopod. A long,
 * smooth, tapering cone shell with four bold chamber walls and the dusky siphuncle tube; its rear
 * fades ghost-white and streams off the tip in two broad wisps, and three more broad, smooth
 * wisps hang from its underside (no jagged frill). At the open end, the head sits in the aperture
 * under a dark fleshy hood, with big glowing eyes and a short fan of arms curling under.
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
      wispTrail('base', C(0.84, -0.95), C(0.84, 0.95), 72, { angle: 204, lobes: 2, curl: -0.5 }),
      wispTrail('base', C(0.12, -0.8), C(0.78, -0.85), 84, { angle: 118, lobes: 3, curl: -0.4 }),
    ),
    px(
      'armsF',
      'armF',
      1,
      { surface: 'gel' },
      ...tentacle(
        [
          [62, -104, 13],
          [92, -112, 11],
          [114, -108, 9],
          [124, -94, 8],
        ],
        false,
        'second',
      ),
    ),
    px(
      'shell',
      'body',
      2,
      { surface: 'glossy', role: 'hook' },
      cone(),
      ...[0.16, 0.34, 0.52, 0.7].map(septum),
      sub(pa('accent', tube([[...C(0.02, 0.05), 9] as P, [...C(0.82, 0.05), 7.5] as P])), 0.4),
      mk(pa('base', `M${S(C(0.8, -1.2))}L${S(C(1.1, -1.2))}L${S(C(1.1, 1.2))}L${S(C(0.8, 1.2))}Z`)),
    ),
    px(
      'head',
      'head',
      3,
      { surface: 'gel' },
      el('base', 46, -108, 38, 34, -10),
      lw('M66 -84Q76 -80 84 -86', 0.8),
    ),
    px(
      'hood',
      'head',
      4,
      { surface: 'matte', role: 'feature' },
      pa(
        'accent',
        'M-2 -150Q24 -164 52 -152Q76 -142 82 -118Q62 -130 42 -128Q20 -126 10 -108Q-6 -124 -2 -150Z',
      ),
    ),
    px(
      'arms',
      'armN',
      5,
      { surface: 'gel', role: 'feature' },
      ...tentacle([
        [38, -88, 12],
        [42, -64, 10.5],
        [36, -46, 9],
        [24, -40, 8],
      ]),
      ...tentacle(
        [
          [72, -100, 13],
          [102, -98, 11],
          [120, -86, 9.5],
          [122, -70, 8.5],
        ],
        true,
      ),
      ...tentacle([
        [66, -90, 13],
        [90, -72, 11],
        [102, -54, 9.5],
        [96, -40, 8.5],
      ]),
      ...tentacle(
        [
          [54, -86, 13],
          [64, -62, 11],
          [68, -44, 9.5],
          [60, -30, 8.5],
        ],
        true,
      ),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [
      [48, -110],
      [72, -114],
    ],
    size: 32,
    iris: 'extra',
  },
  head: [48, -108],
  mouth: [74, -86],
  center: [-60, -140],
  motion: motion('hover', 'strike', 0.25, 0.03),
  anatomy: ['tentacles', 'noLegs', 'shell', 'floating'],
  k: 0.72,
  dx: 26,
  hook: 'a very long, straight, tapering cone shell ringed with chamber walls, fading into a wisp at its far tip',
});

export default {
  provenance: provenance('content/families/conewraith/brief.ts', 'p15', 2),
  arts: [conewraith],
} satisfies FormArtModule;
