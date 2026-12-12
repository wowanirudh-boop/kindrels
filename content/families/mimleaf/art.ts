import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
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
} from '../../art/plans/kit';

const family = 'mimleaf';
/** Frost-cyan skin, rime white (belly, fringes, icicles), coral mouth, deep slate-blue mottling. */
const palette = { base: '#7FD3E8', second: '#EEF8FB', accent: '#E8607A', extra: '#2E5E9E' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;
const P = (p: XY) => `${r1(p[0])} ${r1(p[1])}`;

/**
 * A rimed skin fringe along a polyline: a thin flap along the line with a row of icicle-like
 * points hanging off it towards `side` (1 = to the right of the line's direction, -1 = left).
 * Teeth alternate long and short; one closed path, drawn as a sub-part.
 */
function fringe(pts: XY[], len: number, side: 1 | -1, per = 2, fill: 'second' | 'base' = 'second'): Prim {
  const nrm = (a: XY, b: XY): XY => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(-(b[1] - a[1]) / l) * side, ((b[0] - a[0]) / l) * side];
  };
  let d = `M${P(pts[0] as XY)}`;
  let k = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i] as XY;
    const b = pts[i + 1] as XY;
    const [nx, ny] = nrm(a, b);
    for (let j = 0; j < per; j++) {
      const t0 = j / per;
      const t1 = (j + 1) / per;
      const tm = (t0 + t1) / 2;
      const l = len * (k++ % 2 ? 0.6 : 1);
      const tip: XY = [a[0] + (b[0] - a[0]) * tm + nx * l, a[1] + (b[1] - a[1]) * tm + ny * l];
      const e: XY = [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1];
      d += `L${P(tip)}L${P(e)}`;
    }
  }
  // Back along the line, a little inside, so the flap has a thin root.
  for (let i = pts.length - 1; i >= 0; i--) {
    const a = pts[Math.max(0, i - 1)] as XY;
    const b = pts[Math.min(pts.length - 1, i + 1)] as XY;
    const [nx, ny] = nrm(a, b);
    const p = pts[i] as XY;
    d += `L${P([p[0] - nx * 10, p[1] - ny * 10])}`;
  }
  return sub(pa(fill, `${d}Z`), 0.45);
}

/** A splayed gecko foot: `n` toes fanning from `at` between angles a0..a1, each with a round pad. */
function toes(at: XY, a0: number, a1: number, len: number, tr: number, n = 3): Prim[] {
  const out: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI) / 180;
    const tip: XY = [at[0] + Math.cos(a) * len, at[1] + Math.sin(a) * len];
    out.push(sub(ca('base', at[0], at[1], r1(tip[0]), r1(tip[1]), tr, tr), 0.45));
    out.push(sub(ci('second', r1(tip[0]), r1(tip[1]), r1(tr * 1.15)), 0.4));
  }
  return out;
}

/** A sprawled leg: upper limb out to the elbow or knee, lower limb down to the splayed foot. */
const leg = (s: XY, e: XY, f: XY, t: number, a0: number, a1: number, tl: number, tr: number): Prim[] => [
  ca('base', s[0], s[1], e[0], e[1], t, t * 0.85),
  sub(ca('base', e[0], e[1], f[0], f[1], t * 0.85, t * 0.7), 0.5),
  ...toes(f, a0, a1, tl, tr),
];

/** A flat leaf-shaped tail from `a` to `b` (width w), with a midrib, vein seams and a rimed edge. */
function leafTail(a: XY, b: XY, w: number, bend: number): Prim[] {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy);
  const [ux, uy] = [dx / l, dy / l];
  const [nx, ny] = [-uy, ux];
  const at = (t: number, o: number): XY => [a[0] + dx * t + nx * o, a[1] + dy * t + ny * o];
  const veins: Prim[] = [];
  for (const t of [0.3, 0.5, 0.7]) {
    const m = at(t, 0);
    veins.push(lw(`M${P(m)}L${P(at(t + 0.12, w * 0.32))}`, 0.6));
    veins.push(lw(`M${P(m)}L${P(at(t + 0.12, -w * 0.32))}`, 0.6));
  }
  return [
    lf('base', a[0], a[1], b[0], b[1], w, bend),
    lw(`M${P(at(0.08, 0))}L${P(at(0.88, 0))}`, 0.7),
    ...veins,
  ];
}

/* ---------------------------------------------------------------- stage 1: Mimleaf (xs) */

const mimleaf = form({
  id: 'mimleaf',
  family,
  batch: 'P09',
  plan: 'saurian',
  cls: 'xs',
  palette,
  surface: 'matte',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([26, -46], [44, -56], [58, -24], 10, -70, -10, 13, 5.5),
      ...leg([-38, -46], [-58, -58], [-72, -26], 10, -170, -110, 13, 5.5),
    ),
    px(
      'tail',
      'tail1',
      2,
      { surface: 'matte', role: 'feature' },
      pa(
        'base',
        tube([
          [-46, -40, 16],
          [-74, -36, 11],
          [-92, -46, 9],
        ]),
      ),
      ...leafTail([-88, -46], [-104, -122], 50, 10),
      fringe(
        [
          [-112, -50],
          [-124, -80],
          [-118, -106],
          [-104, -122],
        ],
        9,
        -1,
        2,
      ),
    ),
    px(
      'flank',
      'body',
      3,
      { role: 'hook', surface: 'glossy' },
      fringe(
        [
          [-50, -26],
          [-22, -19],
          [8, -19],
          [34, -25],
        ],
        15,
        -1,
        2,
      ),
    ),
    px(
      'body',
      'body',
      4,
      {
        belly: { fill: 'second', depth: 0.3 },
        marking: { kind: 'dapples', fill: 'extra', n: 4, size: 0.14, seed: 7, area: [0.1, 0, 0.9, 0.5] },
      },
      el('base', -6, -40, 54, 22, -3),
      lw('M-42 -54Q-8 -64 28 -56', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([22, -34], [42, -30], [50, -10], 11, -40, 8, 14, 5.5),
      ...leg([-38, -32], [-58, -32], [-62, -10], 11, 172, 222, 14, 5.5),
    ),
    px(
      'jawFringe',
      'jaw',
      5,
      { surface: 'glossy', role: 'hook' },
      fringe(
        [
          [28, -38],
          [58, -36],
          [86, -41],
          [106, -48],
        ],
        18,
        -1,
        2,
      ),
    ),
    px(
      'head',
      'head',
      6,
      { marking: { kind: 'dapples', fill: 'extra', n: 2, size: 0.12, seed: 2, area: [0, 0.1, 0.5, 0.5] } },
      pa(
        'base',
        'M22 -44C20 -66 40 -80 62 -80C80 -80 98 -72 112 -60C116 -54 112 -48 102 -47C80 -45 50 -40 32 -38Z',
      ),
      ln('M110 -54Q86 -50 62 -50'),
      po('second', 48, -80, 52, -94, 58, -82),
      po('second', 62, -82, 70, -96, 74, -80),
      po('second', 76, -78, 86, -90, 86, -74),
      lw('M108 -63L111 -62', 0.7),
    ),
  ],
  eyes: {
    style: 'slit',
    at: [
      [52, -68],
      [76, -64],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [66, -62],
  mouth: [104, -52],
  center: [-6, -40],
  k: 0.97,
  dx: 9,
  motion: motion('breathe', 'lunge', 0.4, 0.025),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a frost-cyan gecko with a flat leaf-shaped tail and a skin fringe along jaw and flanks rimed into icicles',
});

/* ---------------------------------------------------------------- stage 2: Mimfrost (m) */

/** Stage 2 is authored large and scaled by K; thin parts are drawn thick enough to survive it. */
const K = 0.75;
const T = 1 / K;

/** Maps local head coordinates (neck at the origin, facing right) to the form, tilted by `deg`. */
const tilt =
  (ox: number, oy: number, deg: number) =>
  (x: number, y: number): XY => {
    const a = (deg * Math.PI) / 180;
    return [r1(ox + x * Math.cos(a) - y * Math.sin(a)), r1(oy + x * Math.sin(a) + y * Math.cos(a))];
  };
/** The skull tips up 26° from the neck; the lower jaw stays level, so the mouth gapes. */
const SK = tilt(40, -150, -26);
const JW = tilt(40, -150, 4);
const Q = (f: (x: number, y: number) => XY, x: number, y: number) => P(f(x, y));
const E1 = SK(20, -28);
const E2 = SK(50, -26);
const HEAD = SK(40, -20);
const MOUTH = SK(70, 12);

function gapingHead() {
  const S = (x: number, y: number) => Q(SK, x, y);
  const J = (x: number, y: number) => Q(JW, x, y);
  const spike = (x: number) => po('second', ...SK(x - 8, -40), ...SK(x - 2, -64), ...SK(x + 6, -40));
  const t0 = JW(24, 12);
  const t1 = JW(82, 14);
  return [
    px(
      'jaw',
      'jaw',
      5,
      { surface: 'glossy', role: 'hook' },
      pa(
        'base',
        `M${J(2, 18)}C${J(26, 36)} ${J(58, 44)} ${J(90, 32)}C${J(92, 26)} ${J(88, 22)} ${J(80, 22)}C${J(56, 24)} ${J(30, 16)} ${J(12, 2)}Z`,
      ),
      fringe([JW(-4, 26), JW(28, 40), JW(60, 44), JW(92, 32)], 28, 1, 2),
    ),
    px(
      'mouth',
      'jaw',
      6,
      {},
      pa('accent', `M${S(12, 0)}L${S(86, -2)}L${J(84, 22)}L${J(14, 8)}Z`),
      sub(lf('accent', t0[0], t0[1], t1[0], t1[1], 16, 3), 0.5),
    ),
    px(
      'head',
      'head',
      7,
      { marking: { kind: 'dapples', fill: 'extra', n: 2, size: 0.12, seed: 9, area: [0, 0.1, 0.5, 0.5] } },
      pa(
        'base',
        `M${S(-10, 6)}C${S(-14, -24)} ${S(8, -46)} ${S(36, -48)}C${S(62, -50)} ${S(84, -36)} ${S(96, -18)}C${S(100, -8)} ${S(94, 0)} ${S(84, -2)}C${S(60, -2)} ${S(36, 0)} ${S(12, 2)}Z`,
      ),
      lw(`M${S(90, -14)}L${S(93, -13)}`, 0.7),
      spike(10),
      spike(30),
      spike(52),
    ),
  ];
}

const mimfrost = form({
  id: 'mimfrost',
  family,
  batch: 'P09',
  plan: 'saurian',
  cls: 'm',
  palette,
  surface: 'matte',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([40, -112], [76, -108], [90, -24], 9 * T, -70, -10, 16, 5.5 * T),
      ...leg([-46, -54], [-72, -74], [-96, -24], 9 * T, -170, -110, 16, 5.5 * T),
    ),
    px(
      'tail',
      'tail1',
      2,
      { surface: 'matte', role: 'feature' },
      pa(
        'base',
        tube([
          [-40, -54, 20],
          [-92, -42, 15],
          [-138, -66, 12],
          [-150, -114, 10],
        ]),
      ),
      ...leafTail([-148, -110], [-96, -214], 88, -16),
      fringe(
        [
          [-172, -110],
          [-164, -150],
          [-140, -188],
          [-100, -214],
        ],
        13,
        -1,
        2,
      ),
    ),
    px(
      'flank',
      'body',
      3,
      { role: 'hook', surface: 'glossy' },
      fringe(
        [
          [-58, -34],
          [-18, -38],
          [22, -64],
          [54, -100],
        ],
        30,
        1,
        2,
      ),
    ),
    px(
      'body',
      'body',
      4,
      {
        belly: { fill: 'second', depth: 0.32 },
        marking: { kind: 'dapples', fill: 'extra', n: 5, size: 0.12, seed: 4, area: [0.1, 0, 0.9, 0.5] },
      },
      el('base', -4, -78, 78, 34, -32),
      fringe(
        [
          [-66, -76],
          [-38, -98],
          [-6, -120],
          [26, -142],
        ],
        18,
        -1,
        2,
      ),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([30, -96], [62, -82], [70, -14], 10 * T, -40, 8, 18, 5.5 * T),
      ...leg([-40, -44], [-62, -50], [-68, -14], 10 * T, 172, 222, 18, 5.5 * T),
    ),
    ...gapingHead(),
  ],
  eyes: {
    style: 'slit',
    at: [
      [E1[0], E1[1]],
      [E2[0], E2[1]],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [HEAD[0], HEAD[1]],
  mouth: [MOUTH[0], MOUTH[1]],
  center: [-4, -78],
  k: K,
  dx: 18,
  dy: 3,
  motion: motion('breathe', 'lunge', 0.35, 0.025),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'reared in threat display: coral mouth gaping, the rimed fringes spread wide and the leaf tail curled up behind',
});

export default {
  provenance: provenance('content/families/mimleaf/brief.ts', 'P09', 2),
  arts: growingStages([mimleaf, mimfrost], ['mimfrond', 0, 1, 0, 1, 'm']),
} satisfies FormArtModule;
