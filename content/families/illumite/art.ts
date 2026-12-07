import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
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

/** The body: a tube through the spine, then one plate per segment, tail first, each with a seam. */
function body(sp: P[]): Prim[] {
  const [tx, ty, tr] = sp[0] as P;
  const out: Prim[] = [pa('base', tube(sp)), ci('base', tx, ty, tr)];
  sp.forEach(([x, y, r], i) => {
    if (i === 0) return;
    const next = sp[Math.min(sp.length - 1, i + 1)] as P;
    const prev = sp[Math.max(0, i - 1)] as P;
    const len = Math.hypot(next[0] - prev[0], next[1] - prev[1]) / 2;
    out.push(sub(el('base', x, y, r1(len * 0.62), r1(r * 1.08), r1((dirAt(sp, i) * 180) / Math.PI)), 0.5));
  });
  return out;
}

/** Lantern pores: a dorsal dome on each segment (it breaks the back line) and a side spot below it. */
const pores = (sp: P[], from: number, to: number): Prim[] => {
  const out: Prim[] = [];
  for (let i = from; i <= to; i++) {
    const r = (sp[i] as P)[2];
    out.push(sub(ci('accent', ...at(sp, i, 0, r * 0.88), r1(Math.max(6.5, r * 0.4))), 0.5));
    out.push({ ...sub(ci('accent', ...at(sp, i, 1, r * 0.12), r1(Math.max(6, r * 0.3)))), noOutline: true });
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

/** A raised head: domed plate, collar seam, lilac mandibles and a mouth seam. */
const head = (x: number, y: number, r: number) => [
  el('base', x, y, r * 1.1, r * 0.92, -24),
  sub(el('base', x - r * 0.62, y + r * 0.2, r * 0.42, r * 0.8, -24), 0.5),
  ...claws('second', [[x + r * 0.62, y + r * 0.62]], r * 0.5, 50, 0.5),
  lw(`M${x + r * 0.95} ${y + r * 0.2}Q${x + r * 0.6} ${y + r * 0.55} ${x + r * 0.2} ${y + r * 0.6}`, 0.7),
];

/** A jointed feeler from (x, y) through a knee to a glowing tip. */
const feeler = (x: number, y: number, kx: number, ky: number, tx: number, ty: number, glow: number) => [
  ca('second', x, y, kx, ky, 6.5, 6),
  sub(ca('second', kx, ky, tx, ty, 6, 6), 0.45),
  sub(ci('accent', tx, ty, glow), 0.45),
];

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
    px('body', 'body', 3, { ...shell, belly: { fill: 'second', depth: 0.32 } }, ...body(sp1)),
    px('pores', 'body', 4, { surface: 'gel', role: 'hook' }, ...pores(sp1, 2, 8)),
    pc('legs', 'legFN', 5, ...legs(sp1, 2, 6, true)),
    px(
      'feelers',
      'earN',
      5,
      { role: 'feature' },
      ...feeler(68, -128, 72, -154, 94, -168, 9),
      ...feeler(84, -126, 100, -146, 124, -150, 9),
    ),
    px('head', 'head', 6, shell, ...head(76, -110, 25)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [80, -118],
      [96, -116],
    ],
    size: 20,
  },
  head: [76, -110],
  mouth: [98, -94],
  center: [-10, -44],
  motion: motion('slither', 'strike', 0.6, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a double row of glowing lantern pores along indigo segments',
  batch: 'p04',
  k: 0.92,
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

/** The halo: a fan of glowing feelers and palps radiating round the head. */
const halo = (x: number, y: number, n: number, len: number) => {
  const out: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const a = ((-196 + (212 * i) / (n - 1)) * Math.PI) / 180;
    const tx = r1(x + Math.cos(a) * len);
    const ty = r1(y + Math.sin(a) * len);
    out.push(lf('extra', r1(x + Math.cos(a) * 16), r1(y + Math.sin(a) * 16), tx, ty, 16, i % 2 ? 4 : -4));
    out.push(sub(ci('accent', tx, ty, 8.5), 0.45));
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
    pc('legsF', 'legBF', 1, ...legs(sp2, 4, 7, false)),
    px('halo', 'crest', 2, { surface: 'gel', role: 'feature' }, ...halo(66, -164, 5, 66)),
    px('body', 'body', 3, { ...shell, belly: { fill: 'second', depth: 0.32 } }, ...body(sp2)),
    px('pores', 'body', 4, { surface: 'gel', role: 'hook' }, ...pores(sp2, 2, 11)),
    pc(
      'legs',
      'legFN',
      5,
      ...legs(sp2, 3, 7, true),
      sub(ca('second', 54, -70, 76, -60, 7, 6.5), 0.45),
      sub(ca('second', 64, -98, 86, -90, 7, 6.5), 0.45),
    ),
    px('head', 'head', 6, shell, ...head(66, -164, 27)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [70, -172],
      [88, -170],
    ],
    size: 22,
  },
  head: [66, -164],
  mouth: [90, -146],
  center: [-10, -50],
  motion: motion('slither', 'strike', 0.5, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a double row of glowing lantern pores; the front third rears up under a halo of feelers',
  batch: 'p04',
  k: 0.85,
  dx: 2,
});

export default {
  provenance: provenance('content/families/illumite/brief.ts', 'p04', 1),
  arts: [illumite, illumipede],
} satisfies FormArtModule;
