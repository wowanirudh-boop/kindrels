import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  glowRim,
  jointLeg,
  lf,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  rayFrill,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'illumite';
/** Deep indigo plates, lilac legs and underside, gold lantern pores, a warm amber halo. */
const palette = { base: '#3B3570', second: '#8A86C2', accent: '#FFE27A', extra: '#FFB347' };
const shell = { surface: 'chitin' } as const;
type P = [number, number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Direction (radians) of the spine at point i. */
const dirAt = (sp: P[], i: number) => {
  const a = sp[Math.max(0, i - 1)] as P;
  const b = sp[Math.min(sp.length - 1, i + 1)] as P;
  return Math.atan2(b[1] - a[1], b[0] - a[0]);
};
/** A point offset from spine point i by `u` along the spine and `v` towards the back (up). */
const at = (sp: P[], i: number, u: number, v: number): [number, number] => {
  const [x, y] = sp[i] as P;
  const a = dirAt(sp, i);
  return [r1(x + Math.cos(a) * u + Math.sin(a) * v), r1(y + Math.sin(a) * u - Math.cos(a) * v)];
};

const pt = (q: [number, number]) => `${q[0]} ${q[1]}`;
const half = (sp: P[], i: number) => {
  const next = sp[Math.min(sp.length - 1, i + 1)] as P;
  const prev = sp[Math.max(0, i - 1)] as P;
  return Math.hypot(next[0] - prev[0], next[1] - prev[1]) / 4;
};

/**
 * The body: a tube through the spine, then a tergite plate per segment drawn tail first, so each
 * plate's bulging rear edge overlaps the plate behind it with a seam; the lilac underside shows below.
 */
function body(sp: P[]): Prim[] {
  const out: Prim[] = [pa('base', tube(sp))];
  sp.forEach(([, , r], i) => {
    if (i === 0) return;
    const L = half(sp, i);
    const d = `M${pt(at(sp, i, -L * 1.1, -r * 0.32))}Q${pt(at(sp, i, -L * 1.7, r * 0.4))} ${pt(at(sp, i, -L * 1.1, r * 1.06))}L${pt(at(sp, i, L * 1.05, r * 1.08))}L${pt(at(sp, i, L * 1.05, -r * 0.32))}Z`;
    out.push(sub(pa('base', d), 0.55));
  });
  return out;
}

/** Lantern pores: one glowing slit on the near side of each plate, the far side's pore peeking over the back. */
const pores = (sp: P[], from: number, to: number): Prim[] => {
  const out: Prim[] = [];
  for (let i = from; i <= to; i++) {
    const r = (sp[i] as P)[2];
    const L = half(sp, i);
    out.push(sub(ci('accent', ...at(sp, i, L * 0.1, r * 1.06), 7.5), 0.45));
    out.push({
      ...sub(lf('accent', ...at(sp, i, -L * 0.75, r * 0.38), ...at(sp, i, L * 0.75, r * 0.38), 12.5, 0)),
      noOutline: true,
    });
  }
  return out;
};

/** Short jointed walking legs under segments from..to (near legs jointed, far legs plain). */
const legs = (sp: P[], from: number, to: number, near: boolean): Prim[] => {
  const out: Prim[] = [];
  for (let i = from; i <= to; i++) {
    const [x, y, r] = sp[i] as P;
    const d = near ? 0 : 9;
    if (near)
      out.push(
        ...jointLeg(
          'second',
          [
            [x + d, y + r * 0.78],
            [x + d + 9, Math.min(-12, y + r + 2)],
            [x + d + 4, -7],
          ],
          7.5,
        ),
      );
    else out.push(ca('second', x + d, y + r * 0.7, x + d + 6, -7, 7, 6));
  }
  return out;
};

/** A raised head: a domed head plate, a collar, lilac mandibles and a short mouth palp. */
const head = (x: number, y: number, r: number) => [
  el('base', x, y, r * 1.1, r * 0.92, -24),
  // Light: a gold lit crown along the head plate.
  glowRim('accent', x, y, r * 1.1, r * 0.92, Math.max(8, r * 0.26), 200, 315),
  sub(el('base', x - r * 0.7, y + r * 0.22, r * 0.42, r * 0.86, -24), 0.5),
  ...claws(
    'second',
    [
      [x + r * 0.78, y + r * 0.5],
      [x + r * 0.52, y + r * 0.72],
    ],
    r * 0.5,
    60,
    0.5,
  ),
  sub(ca('second', x + r * 0.3, y + r * 0.72, x + r * 0.42, y + r * 1.18, 6.5, 6), 0.45),
  lw(
    `M${r1(x + r * 1.0)} ${r1(y + r * 0.2)}Q${r1(x + r * 0.62)} ${r1(y + r * 0.5)} ${r1(x + r * 0.2)} ${r1(y + r * 0.56)}`,
    0.7,
  ),
];

/**
 * Light: a warm amber ray frill of skin fanned behind the head (`r` the head radius; the final
 * stage's halo of palps takes its place), and a glowing lantern bulb on the tail tip.
 */
const frill = (x: number, y: number, r: number, len: number) =>
  rayFrill('extra', [x - r * 0.2, y + r * 0.1], r * 0.8, r + len, 95, 250, 5);
const lantern = (x: number, y: number, rx: number, ry: number, tilt: number): Prim[] => [
  el('extra', x, y, rx, ry, tilt),
  sub(el('accent', r1(x - rx * 0.08), r1(y - ry * 0.12), r1(rx * 0.66), r1(ry * 0.66), tilt), 0.4),
];

/** A segmented antenna through `pts`, each joint a seam, ending in a small glowing tip. */
const antenna = (pts: [number, number][]) => {
  const out: Prim[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i] as [number, number];
    const [bx, by] = pts[i + 1] as [number, number];
    const c = ca('second', ax, ay, bx, by, 6, 5.5);
    out.push(i ? sub(c, 0.45) : c);
  }
  const [tx, ty] = pts[pts.length - 1] as [number, number];
  out.push(sub(ci('accent', tx, ty, 6.5), 0.45));
  return out;
};

const sp1: P[] = [
  [-112, -62, 12],
  [-110, -42, 17],
  [-88, -40, 22],
  [-60, -42, 24],
  [-30, -42, 25],
  [0, -42, 25],
  [28, -48, 24],
  [50, -64, 23],
  [62, -88, 21],
];

const illumite = form({
  id: 'illumite',
  family,
  plan: 'myriapod',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc('legsF', 'legBF', 1, ...legs(sp1, 2, 6, false)),
    px('frill', 'head', 2, { surface: 'gel' }, frill(74, -106, 30, 40)),
    px('lantern', 'body', 2, { surface: 'gel' }, ...lantern(-118, -76, 17, 21, -20)),
    px('body', 'body', 3, { ...shell, belly: { fill: 'second', depth: 0.32 } }, ...body(sp1)),
    px('pores', 'body', 4, { surface: 'gel', role: 'hook' }, ...pores(sp1, 2, 8)),
    pc('legs', 'legFN', 5, ...legs(sp1, 2, 6, true)),
    px(
      'feelers',
      'earN',
      5,
      { role: 'feature' },
      ...antenna([
        [66, -134],
        [64, -152],
        [72, -168],
        [88, -176],
      ]),
      ...antenna([
        [86, -132],
        [98, -146],
        [112, -152],
        [124, -146],
      ]),
    ),
    px('head', 'head', 6, shell, ...head(78, -108, 30)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [82, -118],
      [102, -116],
    ],
    size: 22,
  },
  head: [78, -108],
  mouth: [104, -90],
  center: [-10, -44],
  motion: motion('slither', 'strike', 0.6, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'glowing lantern pores on every indigo tergite plate',
  batch: 'p04',
  k: 0.9,
  dx: 2,
});

const sp2: P[] = [
  [-110, -88, 12],
  [-124, -68, 17],
  [-118, -46, 22],
  [-96, -42, 26],
  [-68, -44, 29],
  [-40, -44, 30],
  [-12, -44, 30],
  [16, -48, 30],
  [38, -64, 29],
  [50, -90, 27],
  [54, -114, 25],
  [56, -136, 23],
];

/** The halo: a fan of curved, tapering glowing palps round the head, each with a small bright tip. */
const halo = (x: number, y: number, n: number, len: number) => {
  const out: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const deg = -200 + (220 * i) / (n - 1);
    const a = (deg * Math.PI) / 180;
    const b = ((deg + 14) * Math.PI) / 180;
    const tx = r1(x + Math.cos(b) * len);
    const ty = r1(y + Math.sin(b) * len);
    out.push(lf('extra', r1(x + Math.cos(a) * 18), r1(y + Math.sin(a) * 18), tx, ty, 14, 9));
    out.push(sub(ci('accent', tx, ty, 6), 0.45));
  }
  return out;
};

const illumipede = form({
  id: 'illumipede',
  family,
  plan: 'myriapod',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc('legsF', 'legBF', 1, ...legs(sp2, 4, 6, false)),
    px('halo', 'crest', 2, { surface: 'gel', role: 'feature' }, ...halo(66, -162, 5, 70)),
    px('lantern', 'body', 2, { surface: 'gel' }, ...lantern(-108, -110, 22, 27, 15)),
    px('body', 'body', 3, { ...shell, belly: { fill: 'second', depth: 0.32 } }, ...body(sp2)),
    px('pores', 'body', 4, { surface: 'gel', role: 'hook' }, ...pores(sp2, 3, 10)),
    pc(
      'legs',
      'legFN',
      5,
      ...legs(sp2, 3, 7, true),
      sub(ca('second', 54, -70, 76, -60, 7, 6.5), 0.45),
      sub(ca('second', 64, -98, 86, -90, 7, 6.5), 0.45),
    ),
    px('head', 'head', 6, shell, ...head(66, -162, 32)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [72, -172],
      [94, -170],
    ],
    size: 24,
  },
  head: [66, -162],
  mouth: [94, -142],
  center: [-10, -50],
  motion: motion('slither', 'strike', 0.5, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'glowing lantern pores on every plate; the front third rears up under a halo of glowing palps',
  batch: 'p04',
  k: 0.85,
  dx: 2,
});

export default {
  provenance: provenance('content/families/illumite/brief.ts', 'p04', 1),
  arts: [illumite, illumipede],
} satisfies FormArtModule;
