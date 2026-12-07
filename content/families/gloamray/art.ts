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

/** Dorsal thorns: separate bone knobs on the midline ridge, tapering towards the tail. */
const thorns = (a: P, b: P, n: number, h: number) =>
  Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    const x = a[0] + (b[0] - a[0]) * t;
    const y = a[1] + (b[1] - a[1]) * t;
    const s = 1 - 0.35 * t;
    return sub(lf('extra', r(x + 2), r(y + 5), r(x - 9), r(y - h * s), 13, -3), 0.4);
  });

/** Raised cartilage ridges fanning into a wing, as sub-parts in the body colour. */
const ribs = (root: P, tips: P[]) => tips.map(([x, y]) => sub(ca('base', root[0], root[1], x, y, 6.5, 6), 0.4));

/** A slate whip tail with fossil vertebrae, thorns on top and a violet wisp at the tip. */
const tail = (pts: [number, number, number][], beads: number) => {
  const out = [pa('second', tube(pts))];
  for (let i = 1; i <= beads; i++) {
    const [x, y, w] = pts[i] as [number, number, number];
    out.push(sub(ci('extra', x, y, Math.max(6.5, w * 0.7)), 0.4));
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

/** A skate disc in three-quarter view: far and near wings, and the raised midline ridge. */
const disc = ({ S, F, N, R, rag }: Skate, ridges: P[][]) => {
  const M: P = [(S[0] + R[0]) / 2, (S[1] + R[1]) / 2 - 4];
  return {
    far: pa(
      'base',
      `M${J(S)}C${J([S[0] - 46, S[1] - 6])} ${J([F[0] + 56, F[1] + 40])} ${J(F)}${edge(F, R, 16, rag)}Q${J(M)} ${J(S)}Z`,
    ),
    near: [
      pa(
        'base',
        `M${J(S)}C${J([S[0] - 46, S[1] + 6])} ${J([N[0] + 76, N[1] - 20])} ${J(N)}${edge(N, R, -16, rag)}Q${J(M)} ${J(S)}Z`,
      ),
      ...ribs([M[0] - 20, M[1] + 12], ridges[1] as P[]),
    ],
    ridge: [
      lw(`M${J([S[0] - 46, S[1] - 6])}Q${J(M)} ${J([R[0] + 6, R[1]])}`, 0.8),
    ],
  };
};

/** Spiracles behind the two eyes (`e` far, `n` near) and a mouth line under the rostrum `s`. */
const face = (e: P, n: P, s: P) => [
  lw(`M${J([e[0] - 14, e[1] - 6])}Q${J([e[0] - 22, e[1]])} ${J([e[0] - 14, e[1] + 6])}`, 0.8),
  lw(`M${J([n[0] - 14, n[1] - 6])}Q${J([n[0] - 22, n[1]])} ${J([n[0] - 14, n[1] + 6])}`, 0.8),
  ln(`M${J([s[0] - 8, s[1] + 4])}Q${J([s[0] - 22, s[1] + 14])} ${J([s[0] - 40, s[1] + 14])}`),
];

const d1 = disc(
  { S: [120, -96], F: [16, -206], N: [-48, -38], R: [-60, -134], rag: 0 },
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
    px(
      'tail',
      'tail1',
      2,
      { ...gel, role: 'hook' },
      ...tail(
        [
          [-54, -134, 9],
          [-86, -136, 7.5],
          [-108, -116, 7],
          [-112, -86, 6.5],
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
      ...d1.ridge,
      ...thorns([40, -114], [-44, -132], 5, 18),
    ),
    px('head', 'head', 5, gel, ...face([70, -116], [84, -96], [120, -96])),
  ],
  eyes: {
    style: 'glow',
    at: [
      [70, -116],
      [84, -96],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [88, -106],
  mouth: [104, -88],
  center: [10, -112],
  k: 0.9,
  motion: motion('hover', 'swoop', 0.4, 0.04),
  anatomy: ['fins', 'tail', 'floating'],
  hook: 'a pale see-through skate with a row of bone thorns down its back and a vertebrae-chain tail',
  batch: 'P05',
});

const d2 = disc(
  { S: [126, -108], F: [20, -236], N: [-56, -30], R: [-66, -152], rag: 3 },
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
    px(
      'tail',
      'tail1',
      2,
      { ...gel, role: 'hook' },
      ...tail(
        [
          [-60, -152, 11],
          [-92, -156, 9],
          [-116, -138, 8],
          [-122, -108, 7],
          [-112, -80, 6.5],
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
      ...d2.ridge,
      mk(pa('accent', 'M72 -138Q0 -160 -66 -168Q0 -130 72 -112Z')),
      ...thorns([44, -130], [-50, -150], 6, 22),
    ),
    px('head', 'head', 5, gel, ...face([74, -132], [90, -110], [126, -108])),
  ],
  eyes: {
    style: 'glow',
    at: [
      [74, -132],
      [90, -110],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [94, -122],
  mouth: [110, -98],
  center: [10, -130],
  k: 0.86,
  motion: motion('hover', 'swoop', 0.3, 0.035),
  anatomy: ['fins', 'tail', 'floating'],
  hook: 'a vast ghost skate with a glowing thorny fossil spine and drifting, tattered fin edges',
  batch: 'P05',
});

export default {
  provenance: provenance('content/families/gloamray/brief.ts', 'P05', 1),
  arts: [gloamray, gloamtide],
} satisfies FormArtModule;
