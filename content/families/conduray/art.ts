import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ci, form, lf, lw, mk, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'conduray';
/** Electric gold hide, a pale underside, cyan organ glow and edge spots, bronze tail fins. */
const palette = {
  base: '#E2B23A',
  second: '#FFF2CF',
  accent: '#3FD3EC',
  extra: '#8A5A1E',
};
type XY = [number, number];
const r = Math.round;

/*
 * Gliding, seen from 3/4 above and a little from the front-side. Body frame: u runs to the nose,
 * v across the wings (near wing +), z up. The pectoral disc is broader than long (half-length
 * LU, half-span 1), thin, and its outer edges lift in a glide wave.
 */
const S = 106;
const C: XY = [0, -100];
const F: XY = [0.52, 0.42];
const L: XY = [0.9, -0.24];
const LU = 0.6;
const lift = (v: number) => 0.1 * Math.abs(v) ** 3;
const pr = (u: number, v: number, z = lift(v), dy = 0): XY => [
  r(C[0] + S * (u * F[0] + v * L[0])),
  r(C[1] + S * (u * F[1] + v * L[1] - z) + dy),
];
const P = (u: number, v: number, z?: number) => pr(u, v, z).join(' ');

/** A point on the wing margin at angle a (0 = nose, 90 = near wing tip), scaled by k. */
const edge = (a: number, k = 1): [number, number] => {
  const t = (a * Math.PI) / 180;
  const back = Math.cos(t) < 0 ? 0.82 : 1;
  return [Math.cos(t) * LU * back * k, Math.sin(t) * k];
};
const outline = (dy = 0) => {
  const pts: string[] = [];
  for (let a = 0; a < 360; a += 6) {
    const [u, v] = edge(a);
    pts.push(pr(u, v, undefined, dy).join(' '));
  }
  return `M${pts.join('L')}Z`;
};

/** A row of small glowing electric spots inside the wing margin, between angles a0 and a1. */
const spots = (a0: number, a1: number, n: number) =>
  Array.from({ length: n }, (_, i) => {
    const [u, v] = edge(a0 + ((a1 - a0) * i) / (n - 1), 0.82);
    return sub(ci('accent', ...pr(u, v), 5.5), 0.4);
  });

/** A subtle kidney organ beside the head (s = -1 far, 1 near): a pale glow with zigzag cell lines. */
function organ(s: number): Prim[] {
  const K = (du: number, dv: number) => P(0.12 + du, s * (0.24 + dv));
  return [
    mk(
      pa(
        'second',
        `M${K(-0.26, 0)}C${K(-0.26, 0.16)} ${K(0.26, 0.16)} ${K(0.26, 0)}C${K(0.26, -0.1)} ${K(0.1, -0.12)} ${K(0, -0.05)}C${K(-0.1, -0.12)} ${K(-0.26, -0.1)} ${K(-0.26, 0)}Z`,
      ),
    ),
    lw(`M${K(-0.18, 0.02)}L${K(-0.09, 0.09)}L${K(0, 0.01)}L${K(0.09, 0.09)}L${K(0.18, 0.02)}`, 0.45),
  ];
}

/** The tail: tapering straight back and up the frame from the disc, finned. */
const T = (u: number, z = 0) => pr(u, 0, z);
const pelvic = (s: number) =>
  `M${P(-0.42, s * 0.12)}C${P(-0.62, s * 0.3)} ${P(-0.78, s * 0.3)} ${P(-0.76, s * 0.14)}C${P(-0.74, s * 0.06)} ${P(-0.6, s * 0.04)} ${P(-0.5, s * 0.04)}Z`;

const conduray = form({
  id: 'conduray',
  family,
  plan: 'ray',
  cls: 'm',
  palette,
  surface: 'glossy',
  batch: 'P02',
  pieces: [
    pc(
      'tail',
      'tail1',
      1,
      pa(
        'base',
        tube([
          [...T(-0.45), 15],
          [...T(-0.85), 11],
          [...T(-1.2), 8],
          [...T(-1.45), 6.5],
        ]),
      ),
      sub(lf('base', ...T(-0.92, 0.02), ...T(-1.04, 0.18), 12, 3), 0.45),
      sub(lf('base', ...T(-1.16, 0.02), ...T(-1.26, 0.15), 10, 2), 0.45),
      sub(lf('base', ...T(-1.4, 0), ...T(-1.64, 0.1), 15, 3), 0.45),
      sub(lf('base', ...T(-1.4, 0), ...T(-1.62, -0.08), 12, -3), 0.45),
    ),
    pc('pelvicF', 'wingF', 2, pa('base', pelvic(-1))),
    pc('rim', 'body', 3, pa('second', outline(9))),
    px(
      'wings',
      'body',
      4,
      { surface: 'matte', role: 'hook' },
      pa('base', outline()),
      ...organ(-1),
      ...organ(1),
      ...spots(-150, -40, 5),
      ...spots(40, 150, 5),
      lw(`M${P(-0.5, 0, 0)}Q${P(0, 0, 0.03)} ${P(0.36, 0, 0)}`, 0.45),
      lw(`M${P(0.1, -0.5)}Q${P(-0.1, -0.6)} ${P(-0.3, -0.55)}`, 0.45),
      lw(`M${P(0.1, 0.5)}Q${P(-0.1, 0.6)} ${P(-0.3, 0.55)}`, 0.45),
    ),
    pc('pelvicN', 'wingN', 5, pa('base', pelvic(1))),
  ],
  eyes: {
    style: 'round',
    at: [pr(0.34, -0.08), pr(0.34, 0.08)],
    size: 18,
    iris: 'extra',
  },
  head: pr(0.34, 0),
  mouth: pr(0.6, 0),
  center: C,
  k: 1.06,
  motion: motion('swim', 'swoop', 0.45, 0.04),
  anatomy: ['fins', 'tail', 'floating'],
  hook: 'wide flat golden wings in a glide, a row of glowing electric spots along each wing edge, two kidney organs glowing faintly beside the head',
});

export default {
  provenance: provenance('content/families/conduray/brief.ts', 'T23d', 4),
  arts: growingStages([conduray], ['thermaray', 0, 1, -1, 59, 'm'], ['condlet', 0, 1, -1, 52, 'xs']),
} satisfies FormArtModule;
