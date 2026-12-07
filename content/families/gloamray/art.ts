import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  lf,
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
} from '../../art/plans/kit';

const family = 'gloamray';
const palette = { base: '#9FD8CC', second: '#2F5A5C', accent: '#A68AF0', extra: '#EFE6D2' };
const gel = { surface: 'gel' } as const;
type P = [number, number];
const r = Math.round;
const J = (p: P) => `${r(p[0])} ${r(p[1])}`;

/** A trailing edge from `a` to `b`: a gentle curve, or torn into `rag` drifting tatters. */
const edge = (a: P, b: P, bow: number, rag: number) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  if (!rag) return `Q${J([(a[0] + b[0]) / 2 + nx * bow, (a[1] + b[1]) / 2 + ny * bow])} ${J(b)}`;
  let d = '';
  for (let i = 1; i <= rag * 2; i++) {
    const t = i / (rag * 2);
    const bulge = Math.sin(Math.PI * t) * bow + (i % 2 ? 14 : 0);
    d += `L${J([a[0] + dx * t + nx * bulge, a[1] + dy * t + ny * bulge])}`;
  }
  return d;
};

/** Dorsal thorns: separate bone knobs along the midline, tapering towards the tail. */
const thorns = (a: P, b: P, n: number, h: number) =>
  Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    const x = a[0] + (b[0] - a[0]) * t;
    const y = a[1] + (b[1] - a[1]) * t;
    const s = 1 - 0.45 * t;
    return sub(lf('extra', r(x), r(y + 3), r(x - 4), r(y - h * s), r(11 * s + 1)), 0.4);
  });

/** Raised cartilage ridges fanning into a wing, as sub-parts in the body colour. */
const ribs = (root: P, tips: P[]) => tips.map(([x, y]) => sub(ca('base', root[0], root[1], x, y, 6.5, 6), 0.4));

/** A slate whip tail with fossil vertebrae, thorns on top and a violet wisp at the tip. */
const tail = (pts: [number, number, number][], beads: number) => {
  const out = [pa('second', tube(pts))];
  for (let i = 1; i <= beads; i++) {
    const [x, y, w] = pts[i] as [number, number, number];
    out.push(sub(ci('extra', x, y, Math.max(5.5, w * 0.7)), 0.4));
  }
  const [x, y] = pts[pts.length - 1] as [number, number, number];
  out.push(lf('accent', x + 2, y, x - 24, y + 14, 14, -6));
  return out;
};

interface Skate {
  S: P; // snout tip
  F: P; // far wing tip
  N: P; // near wing tip
  R: P; // rear of the disc, where the tail starts
  rag: number;
}

/** A skate disc in three-quarter view: the far and near wings, the raised trunk and the head. */
const disc = ({ S, F, N, R, rag }: Skate, ridges: P[][]) => {
  const M: P = [(S[0] + R[0]) / 2, (S[1] + R[1]) / 2 - 6];
  return {
    far: pa('base', `M${J(S)}Q${J([M[0] + 10, F[1] + 30])} ${J(F)}${edge(F, R, -10, rag)}Q${J(M)} ${J(S)}Z`),
    near: [
      pa('base', `M${J(S)}C${J([S[0] - 40, S[1] + 8])} ${J([N[0] + 50, N[1] - 30])} ${J(N)}${edge(N, R, 10, rag)}Q${J(M)} ${J(S)}Z`),
      ...ribs([M[0] - 20, M[1] + 12], ridges[1] as P[]),
    ],
    trunk: [
      pa(
        'base',
        `M${J(S)}Q${J([M[0] + 30, M[1] - 22])} ${J([M[0] - 40, M[1] - 12])}Q${J([R[0], R[1] - 6])} ${J([R[0] - 4, R[1]])}Q${J([R[0] + 10, R[1] + 10])} ${J([M[0] - 40, M[1] + 16])}Q${J([M[0] + 40, M[1] + 22])} ${J(S)}Z`,
      ),
      ...ribs([M[0] - 10, M[1] - 8], ridges[0] as P[]),
    ],
  };
};

/** The head on the trunk: a spiracle behind each eye and a mouth line under the rostrum. */
const face = (e: P, s: P) => [
  sub(el('second', e[0] - 22, e[1] - 2, 7, 6, -10), 0.4),
  sub(el('second', e[0] - 8, e[1] + 10, 7, 6, -10), 0.4),
  ln(`M${J([s[0] - 12, s[1] + 6])}Q${J([s[0] - 30, s[1] + 16])} ${J([s[0] - 48, s[1] + 14])}`),
];

const d1 = disc(
  { S: [124, -116], F: [-2, -196], N: [-26, -36], R: [-62, -110], rag: 0 },
  [
    [[10, -150]],
    [
      [-14, -60],
      [14, -76],
    ],
  ],
);

const gloamray = form({
  id: 'gloamray',
  family,
  plan: 'ray',
  cls: 's',
  palette,
  surface: 'gel',
  pieces: [
    pc('wingF', 'wingF', 1, d1.far),
    pc(
      'tail',
      'tail1',
      2,
      ...tail(
        [
          [-56, -110, 9],
          [-84, -104, 7],
          [-106, -90, 6.5],
          [-118, -64, 6],
        ],
        3,
      ),
    ),
    px('wing', 'wingN', 3, { ...gel, belly: { fill: 'second', depth: 0.25 } }, ...d1.near, lf('accent', -24, -40, -48, -14, 13, 6)),
    px(
      'body',
      'body',
      4,
      { ...gel, role: 'hook' },
      ...d1.trunk,
      ...thorns([54, -126], [-50, -114], 6, 18),
    ),
    px('head', 'head', 5, gel, ...face([82, -122], [124, -116])),
  ],
  eyes: {
    style: 'glow',
    at: [
      [76, -128],
      [92, -120],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [84, -120],
  mouth: [100, -104],
  center: [10, -112],
  k: 0.92,
  motion: motion('hover', 'swoop', 0.4, 0.04),
  anatomy: ['fins', 'tail', 'floating'],
  hook: 'a pale see-through skate with a row of bone thorns down its back and a vertebrae-chain tail',
  batch: 'P05',
});

const d2 = disc(
  { S: [128, -132], F: [10, -232], N: [-44, -30], R: [-68, -128], rag: 3 },
  [
    [
      [0, -184],
      [36, -178],
    ],
    [
      [-34, -54],
      [-4, -70],
      [26, -90],
    ],
  ],
);

const gloamtide = form({
  id: 'gloamtide',
  family,
  plan: 'ray',
  cls: 'l',
  palette,
  surface: 'gel',
  pieces: [
    pc('wingF', 'wingF', 1, d2.far, lf('accent', 10, -228, -14, -240, 13, -6)),
    pc(
      'tail',
      'tail1',
      2,
      ...tail(
        [
          [-62, -128, 11],
          [-94, -124, 9],
          [-118, -108, 7.5],
          [-128, -80, 6.5],
          [-122, -54, 6],
        ],
        4,
      ),
    ),
    px('wing', 'wingN', 3, { ...gel, belly: { fill: 'second', depth: 0.25 } }, ...d2.near, lf('accent', -44, -34, -66, -6, 13, 6)),
    px(
      'body',
      'body',
      4,
      { ...gel, role: 'hook' },
      ...d2.trunk,
      mk(pa('accent', 'M70 -146Q0 -150 -64 -134Q0 -124 70 -132Z')),
      ...thorns([62, -142], [-56, -130], 7, 22),
    ),
    px('head', 'head', 5, gel, ...face([88, -138], [128, -132])),
  ],
  eyes: {
    style: 'glow',
    at: [
      [82, -144],
      [98, -136],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [90, -136],
  mouth: [104, -120],
  center: [10, -130],
  k: 0.88,
  motion: motion('hover', 'swoop', 0.3, 0.035),
  anatomy: ['fins', 'tail', 'floating'],
  hook: 'a vast ghost skate with a glowing thorny fossil spine and drifting, tattered fin edges',
  batch: 'P05',
});

export default {
  provenance: provenance('content/families/gloamray/brief.ts', 'P05', 1),
  arts: [gloamray, gloamtide],
} satisfies FormArtModule;
