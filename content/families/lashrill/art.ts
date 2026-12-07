import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  feathers,
  form,
  jointLeg,
  lf,
  ln,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  tubeBelly,
} from '../../art/plans/kit';

const family = 'lashrill';
/** Vivid teal body, cream belly, coral club segments, gold fan. */
const palette = { base: '#1FA88C', second: '#F2E4BE', accent: '#E8553E', extra: '#F4C443' };
/** Lashtide: the raptorial segments turn sea blue. */
const tidePal = { ...palette, accent: '#2F78D4' };
type XY = [number, number];
type T = [number, number, number];
const shell = { surface: 'chitin' } as const;
const r1 = (v: number) => Math.round(v);

/** The segmented tail: a teal tube with a cream belly band and a seam across every segment. */
function abdomen(pts: T[]): Prim[] {
  const { band, scutes } = tubeBelly([...pts].reverse(), 0.38, 1);
  const out: Prim[] = [pa('base', tube(pts)), sub(pa('second', tube(band)), 0.4)];
  for (let i = 1; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i - 1] as T;
    const [bx, by] = pts[i + 1] as T;
    const [x, y, r] = pts[i] as T;
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const nx = (-(by - ay) / l) * r;
    const ny = ((bx - ax) / l) * r;
    out.push(
      lw(
        `M${r1(x - nx)} ${r1(y - ny)}Q${r1(x + (bx - ax) / 8)} ${r1(y)} ${r1(x + nx * 0.4)} ${r1(y + ny * 0.4)}`,
        0.7,
      ),
    );
  }
  return out.concat(scutes.slice(0, 2).map((s) => lw(s, 0.6)));
}

/** A banded tail fan: gold blades with coral tips and a cream telson. */
function fan(root: XY, a0: number, a1: number, len: number, w: number, n = 4): Prim[] {
  const rad = (a: number) => (a * Math.PI) / 180;
  const tips: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / (n - 1));
    tips.push(
      sub(
        el(
          'accent',
          root[0] + Math.cos(a) * len * 0.82,
          root[1] + Math.sin(a) * len * 0.82,
          w * 0.34,
          w * 0.3,
        ),
        0.4,
      ),
    );
  }
  const m = rad((a0 + a1) / 2);
  const tel = lf(
    'second',
    root[0],
    root[1],
    root[0] + Math.cos(m) * len * 0.7,
    root[1] + Math.sin(m) * len * 0.7,
    w * 0.8,
  );
  return [...feathers('extra', root, a0, a1, n, len, w, { line: 0.45 }), ...tips, sub(tel, 0.45)];
}

/** Head: carapace, two eye stalks, one antenna behind, and one rostrum plate between the stalks. */
function head(x: number, y: number, s: number, e: number[], ant: XY): Prim[] {
  const [ax = 0, ay = 0, bx = 0, by = 0] = e;
  return [
    ca('base', x + 2 * s, y - 8 * s, ant[0], ant[1], 6, 5.5),
    ca('base', x - 8 * s, y - 10 * s, ax, ay + 6, 8, 7),
    ca('base', x + 8 * s, y - 10 * s, bx, by + 6, 8, 7),
    el('base', x, y, 26 * s, 19 * s, -8),
    sub(
      po('base', x - 7 * s, y - 14 * s, x + 2 * s, y - 30 * s, x + 12 * s, y - 15 * s, x + 4 * s, y - 8 * s),
      0.5,
    ),
    lw(`M${x + 2 * s} ${y - 26 * s}L${x + 3 * s} ${y - 11 * s}`, 0.6),
    ln(`M${x + 6 * s} ${y + 11 * s}Q${x + 14 * s} ${y + 8 * s} ${x + 22 * s} ${y + 9 * s}`),
  ];
}

/**
 * A folded raptorial limb: the teal merus from shoulder S to the fold F, then the coral propodus
 * folded back along it, ending at F in a heavy heel-shaped dactyl club with ridge seams.
 * `side` picks which flank of the merus the propodus lies on.
 */
function raptor(S: XY, F: XY, r: number, c: number, side: 1 | -1 = 1): Prim[] {
  const L = Math.hypot(S[0] - F[0], S[1] - F[1]);
  const u: XY = [(S[0] - F[0]) / L, (S[1] - F[1]) / L];
  const p: XY = [-u[1] * side, u[0] * side];
  const at = (a: number, b: number) => `${r1(F[0] + u[0] * a + p[0] * b)} ${r1(F[1] + u[1] * a + p[1] * b)}`;
  const P = (a: number, b: number): XY => [r1(F[0] + u[0] * a + p[0] * b), r1(F[1] + u[1] * a + p[1] * b)];
  const [q0, q1] = [P(c * 0.6, c * 0.45), P(L * 0.85, r * 1.2)];
  return [
    ca('base', S[0], S[1], F[0], F[1], r, r * 0.9),
    sub(ca('accent', q0[0], q0[1], q1[0], q1[1], r * 0.8, r * 0.6), 0.45),
    sub(
      pa(
        'accent',
        `M${at(c * 1.2, c * 0.95)}L${at(c * 0.1, c * 1.05)}Q${at(-c * 0.85, c * 0.9)} ${at(-c * 0.8, 0)}Q${at(-c * 0.6, -c * 0.62)} ${at(0, -c * 0.55)}L${at(c * 1.1, -c * 0.1)}Z`,
      ),
      0.5,
    ),
    lw(`M${at(-c * 0.35, c * 0.85)}Q${at(-c * 0.55, c * 0.2)} ${at(-c * 0.3, -c * 0.45)}`, 0.7),
    lw(`M${at(c * 0.15, c * 0.95)}Q${at(-c * 0.05, c * 0.3)} ${at(c * 0.2, -c * 0.4)}`, 0.7),
  ];
}

/** Walking legs, each given as a flat list of hip, knee and foot coordinates. */
const legs = (list: number[][], r: number, hook = false) =>
  list.flatMap((q) =>
    jointLeg(
      'second',
      [0, 2, 4].map((i) => [q[i], q[i + 1]] as XY),
      r,
      hook ? { hook: 'second' } : {},
    ),
  );

const lashrill = form({
  id: 'lashrill',
  family,
  batch: 'P08',
  plan: 'mantid',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    px('fan', 'tail2', 1, shell, ...fan([-82, -28], 160, 228, 44, 22)),
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        [
          [4, -56, 18, -34, 12, -7],
          [-22, -44, -12, -26, -20, -7],
        ],
        6,
      ),
    ),
    pc('armF', 'armF', 2, ...raptor([30, -114], [62, -112], 10, 15)),
    px(
      'body',
      'body',
      3,
      shell,
      ...abdomen([
        [14, -72, 26],
        [-20, -52, 24],
        [-50, -38, 20],
        [-74, -30, 15],
        [-86, -28, 11],
      ]),
      ca('base', 12, -74, 24, -116, 27, 22),
      sub(el('base', 26, -108, 20, 22, -20), 0.45),
      lw('M2 -92Q16 -98 30 -92', 0.6),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...legs(
        [
          [18, -60, 36, -34, 34, -7],
          [-6, -50, 8, -28, 2, -7],
        ],
        6.5,
        true,
      ),
    ),
    px('head', 'head', 5, shell, ...head(40, -130, 1.2, [30, -164, 58, -162], [4, -176])),
    px('club', 'armN', 6, { ...shell, role: 'hook' }, ...raptor([34, -106], [70, -84], 11, 20)),
  ],
  eyes: {
    style: 'round',
    at: [
      [30, -166],
      [58, -164],
    ],
    size: 28,
    iris: 'extra',
  },
  head: [40, -134],
  mouth: [62, -122],
  center: [-14, -70],
  motion: motion('sway', 'strike', 0.5, 0.025),
  anatomy: ['legs', 'claws', 'tail'],
  hook: 'coral raptorial arms folded under the chin, each ending in a heavy heel-shaped club',
});

/** A broad carapace with a trapezoid shield plate and its rim seams. */
const carapace = (x: number, y: number) => [
  el('base', x, y, 46, 36, -8),
  sub(po('base', x - 40, y + 6, x - 30, y - 30, x + 26, y - 38, x + 42, y - 4), 0.5),
  lw(`M${x - 28} ${y - 14}L${x + 30} ${y - 22}`, 0.7),
  lw(`M${x - 2} ${y - 34}L${x + 2} ${y - 2}`, 0.6),
];

const lashbrawl = form({
  id: 'lashbrawl',
  family,
  batch: 'P08',
  plan: 'mantid',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    px('fan', 'tail2', 1, shell, ...fan([-96, -28], 168, 232, 42, 24, 5)),
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        [
          [34, -74, 66, -46, 82, -7],
          [-18, -62, -46, -38, -60, -7],
        ],
        7.5,
      ),
    ),
    pc('armF', 'armF', 2, ...raptor([28, -128], [-34, -172], 13, 21, -1)),
    px(
      'body',
      'body',
      3,
      shell,
      ...abdomen([
        [4, -82, 32],
        [-32, -66, 30],
        [-62, -48, 25],
        [-86, -34, 18],
        [-98, -28, 13],
      ]),
      ...carapace(18, -100),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...legs(
        [
          [40, -70, 74, -40, 94, -7],
          [-8, -58, -32, -32, -40, -7],
        ],
        8,
        true,
      ),
    ),
    px('head', 'head', 5, shell, ...head(62, -142, 1.25, [52, -178, 78, -176], [30, -192])),
    px('club', 'armN', 6, { ...shell, role: 'hook' }, ...raptor([38, -114], [-4, -180], 14, 26, -1)),
  ],
  eyes: {
    style: 'round',
    at: [
      [52, -180],
      [78, -178],
    ],
    size: 30,
    iris: 'extra',
  },
  head: [62, -144],
  mouth: [86, -130],
  center: [-8, -90],
  motion: motion('breathe', 'slam', 0.4, 0.025),
  anatomy: ['legs', 'claws', 'tail'],
  hook: 'both coral heel-clubs cocked back high over a broad shielded carapace',
  k: 0.94,
  dx: 6,
});

/** A slim barbed spear arm: merus forward, the blue dactyl lance pointing ahead with barbs. */
function spearArm(sh: XY, elbow: XY, tip: XY, r: number): Prim[] {
  const [dx, dy] = [tip[0] - elbow[0], tip[1] - elbow[1]];
  const barbs: XY[] = [0.35, 0.6, 0.85].map((t) => [elbow[0] + dx * t, elbow[1] + dy * t - 4]);
  return [
    ca('base', sh[0], sh[1], elbow[0], elbow[1], r, r * 0.9),
    ...claws('accent', barbs, 11, -150, -0.3),
    sub(lf('accent', elbow[0] - 4, elbow[1] + 2, tip[0], tip[1], 16, -3), 0.5),
    sub(el('accent', elbow[0], elbow[1], r * 1.1, r), 0.45),
  ];
}

const lashtide = form({
  id: 'lashtide',
  family,
  batch: 'P08',
  plan: 'mantid',
  cls: 'm',
  palette: tidePal,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        [
          [32, -66, 46, -38, 40, -7],
          [4, -62, 14, -36, 6, -7],
        ],
        7,
      ),
    ),
    px(
      'fan',
      'tail2',
      1,
      { ...shell, role: 'feature' },
      ...fan([-70, -128], 200, 310, 54, 22, 5),
      lw('M-76 -138L-104 -152', 0.6),
      lw('M-68 -142L-62 -172', 0.6),
    ),
    pc('armF', 'armF', 2, ...spearArm([66, -104], [92, -92], [130, -92], 9)),
    px(
      'body',
      'body',
      3,
      shell,
      ...feathers('second', [-20, -52], 100, 140, 3, 26, 13, { line: 0.45 }),
      ...feathers('second', [-50, -60], 110, 150, 2, 22, 12, { line: 0.45 }),
      ...abdomen([
        [30, -78, 25],
        [-6, -68, 23],
        [-40, -68, 20],
        [-62, -88, 16],
        [-70, -124, 12],
      ]),
      ca('base', 28, -80, 60, -100, 25, 21),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...legs(
        [
          [46, -72, 62, -40, 60, -7],
          [18, -64, 30, -36, 24, -7],
        ],
        7,
        true,
      ),
    ),
    px('head', 'head', 5, shell, ...head(74, -116, 1.1, [64, -148, 90, -144], [40, -160])),
    px('spear', 'armN', 6, { ...shell, role: 'hook' }, ...spearArm([70, -98], [94, -76], [132, -58], 10)),
  ],
  eyes: {
    style: 'round',
    at: [
      [64, -150],
      [90, -146],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [74, -118],
  mouth: [94, -106],
  center: [-6, -80],
  motion: motion('swim', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'claws', 'tail', 'fins'],
  hook: 'slim blue barbed spears held forward and a broad fin-rayed fan tail arched high',
  k: 0.94,
  dx: -2,
});

export default {
  provenance: provenance('content/families/lashrill/brief.ts', 'P08', 1),
  arts: [lashrill, lashbrawl, lashtide],
} satisfies FormArtModule;
