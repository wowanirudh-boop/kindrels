import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  ln,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'dirgewind';
/** Rust breast and neck, slate wings and tail, pale cream head and streamers, red eyes. */
const palette = { base: '#D9783F', second: '#3E4552', accent: '#EFE7D4', extra: '#D8352E' };
const plume = { surface: 'fur' } as const;
type XY = [number, number];
const r = Math.round;
const P = (p: XY) => `${r(p[0])} ${r(p[1])}`;
const add = (a: XY, b: XY, k = 1): XY => [a[0] + b[0] * k, a[1] + b[1] * k];
const rot = (v: XY, deg: number): XY => {
  const a = (deg * Math.PI) / 180;
  return [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
};

/**
 * A spread soaring wing from the shoulder S, `len` long along `dir` (degrees), `chord` deep: a
 * bowed leading edge, five splayed finger primaries at the hand, a scalloped trailing edge of
 * secondaries back to the root B; coverts as two layered sub-parts; pale wind-torn streamers
 * flowing back from the trailing edge.
 */
function wing(S: XY, dir: number, len: number, chord: number, B: XY, side: 1 | -1, streams: XY[]) {
  const u = rot([1, 0], dir);
  const w = rot(u, 90 * side);
  const H0 = add(S, u, len * 0.74);
  const H1 = add(H0, w, chord * 0.7);
  let d = `M${P(S)}Q${P(add(add(S, u, len * 0.4), w, -10))} ${P(H0)}`;
  const shafts = [];
  for (let i = 0; i < 5; i++) {
    const base = add(H0, [H1[0] - H0[0], H1[1] - H0[1]], i / 5);
    const next = add(H0, [H1[0] - H0[0], H1[1] - H0[1]], (i + 1) / 5);
    const tip = add(base, rot(u, side * i * 11), len * (0.34 - i * 0.03));
    d += `L${P(tip)}L${P(next)}`;
    if (i < 3) shafts.push(lw(`M${P(add(base, u, -6))}L${P(add(base, rot(u, side * i * 11), len * 0.2))}`, 0.55));
  }
  for (let i = 1; i <= 4; i++) {
    const a = add(H1, [B[0] - H1[0], B[1] - H1[1]], (i - 0.5) / 4);
    const b = add(H1, [B[0] - H1[0], B[1] - H1[1]], i / 4);
    d += `Q${P(add(a, w, 12))} ${P(b)}`;
  }
  const c1 = add(add(S, u, len * 0.5), w, chord * 0.34);
  const c2 = add(add(S, u, len * 0.36), w, chord * 0.62);
  return [
    pa('second', `${d}Z`),
    sub(pa('second', `M${P(S)}L${P(add(S, u, len * 0.72))}Q${P(add(c1, u, 10))} ${P(c1)}Q${P(add(c1, w, -4))} ${P(add(S, w, chord * 0.4))}Z`), 0.5),
    sub(pa('second', `M${P(add(c1, u, 8))}Q${P(add(c2, u, 30))} ${P(c2)}L${P(add(S, w, chord * 0.8))}L${P(add(S, w, chord * 0.4))}Z`), 0.45),
    ...shafts,
    ...streams.map(([t, l], i) => {
      const o = add(H1, [B[0] - H1[0], B[1] - H1[1]], t);
      const back: XY = [-1, 0.35 + i * 0.12];
      return pa(
        'accent',
        tube([
          [o[0], o[1], 7],
          [o[0] + back[0] * l * 0.35, o[1] + back[1] * l * 0.35 - 8, 6.5],
          [o[0] + back[0] * l * 0.7, o[1] + back[1] * l * 0.7 + 6, 6.5],
          [o[0] + back[0] * l, o[1] + back[1] * l - 4, 6],
        ]),
      );
    }),
  ];
}

const dirgewind = form({
  id: 'dirgewind',
  family,
  plan: 'avian',
  cls: 'xl',
  palette,
  pieces: [
    px('wingF', 'wingN', 1, plume, ...wing([8, -140], -118, 134, 56, [-22, -132], -1, [[0.3, 46]])),
    px(
      'tail',
      'tail1',
      2,
      plume,
      pa('second', 'M-26 -136L-84 -158L-112 -140L-128 -126L-114 -120L-126 -108L-86 -94L-26 -116Z'),
      lw('M-36 -126L-104 -132', 0.6),
      lw('M-40 -120L-100 -108', 0.6),
      lw('M-40 -132L-92 -150', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      3,
      sub(el('base', 2, -112, 18, 11, -10), 0.5),
      ...claws(
        'second',
        [
          [-8, -104],
          [2, -102],
        ],
        16,
        150,
        -0.3,
      ),
    ),
    px(
      'body',
      'body',
      4,
      plume,
      el('base', 16, -128, 58, 26, -10),
      lw('M30 -120Q40 -112 50 -118', 0.6),
      lw('M10 -114Q20 -106 30 -112', 0.6),
      sub(tuft('base', [52, -136], [64, -116], 3, 22), 0.45),
    ),
    px('wing', 'wingN', 5, { ...plume, role: 'hook' }, ...wing([26, -126], 150, 166, 62, [-26, -118], 1, [[0.25, 60], [0.55, 54], [0.85, 44]])),
    px(
      'head',
      'head',
      6,
      plume,
      ca('base', 52, -136, 74, -144, 16, 14),
      ci('accent', 84, -146, 20),
      mk(pa('second', 'M70 -152L104 -150L104 -140L70 -142Z')),
      sub(tuft('second', [100, -136], [102, -112], 3, 14), 0.45),
      sub(pa('second', 'M96 -156C112 -160 124 -150 122 -134C118 -138 112 -140 106 -138L96 -138Z'), 0.45),
      ln('M100 -142L118 -140'),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [80, -149],
      [94, -150],
    ],
    size: 20,
    iris: 'extra',
  },
  head: [84, -146],
  mouth: [118, -138],
  center: [6, -128],
  motion: motion('hover', 'swoop', 0.3, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
  hook: 'vast slate wings spread in a glide, their trailing edges torn into long flowing pale streamers',
  batch: 'p03',
  k: 0.94,
  dx: 2,
  dy: 18,
});

export default {
  provenance: provenance('content/families/dirgewind/brief.ts', 'p03', 1),
  arts: [dirgewind],
} satisfies FormArtModule;
