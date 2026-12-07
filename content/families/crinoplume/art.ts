import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ci, el, form, lf, lw, motion, pa, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'crinoplume';
/** Night-indigo stalk and arms, pale star-stone plates and face, pale gold star dots, dusk-blue fringe. */
const palette = { base: '#36317A', second: '#E4DDF4', accent: '#F3E2A0', extra: '#5C7FB8' };
const rd = (v: number) => Math.round(v * 10) / 10;
type XY = [number, number];

/** A five-pointed star-stone plate (outer radius R, inner r), turned by `rot` degrees. */
function star(c: XY, R: number, r: number, rot: number, fill: 'second' | 'accent' = 'second'): Prim {
  const d: number[] = [];
  for (let i = 0; i < 10; i++) {
    const a = ((rot - 90 + i * 36) * Math.PI) / 180;
    const rr = i % 2 ? r : R;
    d.push(rd(c[0] + Math.cos(a) * rr), rd(c[1] + Math.sin(a) * rr));
  }
  return po(fill, ...d);
}

/**
 * A feathery arm along the polyline `pts`: a core of half-width w (tapering to 0.6 w) fringed with
 * pale pinnule teeth `h` long every `step` units on both sides, and a star dot at the tip.
 */
function arm(pts: XY[], w: number, h: number, step = 15): Prim[] {
  const L: string[] = [];
  const R: string[] = [];
  const L2: string[] = [];
  const R2: string[] = [];
  let total = 0;
  const seg: number[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i] as XY;
    const b = pts[i + 1] as XY;
    seg.push(Math.hypot(b[0] - a[0], b[1] - a[1]));
    total += seg[i] as number;
  }
  const n = Math.max(3, Math.round(total / step));
  for (let k = 0; k <= n * 2; k++) {
    let d = (total * k) / (n * 2);
    let i = 0;
    while (i < seg.length - 1 && d > (seg[i] as number)) d -= seg[i++] as number;
    const a = pts[i] as XY;
    const b = pts[i + 1] as XY;
    const t = Math.min(1, d / (seg[i] as number));
    const x = a[0] + (b[0] - a[0]) * t;
    const y = a[1] + (b[1] - a[1]) * t;
    const len = seg[i] as number;
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    const f = k / (n * 2);
    const core = w * (1 - 0.3 * f);
    const ww = core + (k % 2 && k < n * 2 ? h * (1 - 0.35 * f) : 0);
    L2.push(`${rd(x + nx * core)} ${rd(y + ny * core)}`);
    R2.push(`${rd(x - nx * core)} ${rd(y - ny * core)}`);
    L.push(`${rd(x + nx * ww)} ${rd(y + ny * ww)}`);
    R.push(`${rd(x - nx * ww)} ${rd(y - ny * ww)}`);
  }
  const end = pts[pts.length - 1] as XY;
  return [
    pa('second', `M${L.join('L')}L${R.reverse().join('L')}Z`),
    sub(pa('base', `M${L2.join('L')}L${R2.reverse().join('L')}Z`), 0.4),
    sub(ci('accent', end[0], end[1], 7.5), 0.45),
  ];
}

/** Crown centre: arms fan out from the rim of the cup like the rays of a star chart. */
const O: XY = [9, -166];
const at = (deg: number, d: number): XY => {
  const t = (deg * Math.PI) / 180;
  return [rd(O[0] + Math.sin(t) * d), rd(O[1] - Math.cos(t) * d)];
};
/**
 * One feathery arm leaving the cup at `deg` from straight up: it rises, bending towards upright,
 * and its tip curls outward; the outer arms fork once.
 */
function fan(deg: number, fork = false): Prim[] {
  const o = Math.sign(deg);
  const main = arm([at(deg, 14), at(deg, 62), at(deg * 0.75, 104), at(deg * 0.75 + o * 26, 128)], 10, 10, 20);
  if (!fork) return main;
  return [...main, ...arm([at(deg, 58), at(deg * 1.25, 92), at(deg * 1.1 + o * 16, 116)], 9, 9, 18)];
}

const crinoplume = form({
  id: 'crinoplume',
  family,
  batch: 'p16',
  plan: 'plant',
  cls: 'm',
  palette,
  surface: 'matte',
  pieces: [
    px(
      'armF',
      'armF',
      1,
      { surface: 'chitin', marking: { kind: 'spots', fill: 'accent', n: 8, size: 0.05, seed: 2 } },
      ...fan(-64, true),
      ...fan(-21),
    ),
    px(
      'holdfast',
      'body',
      2,
      { surface: 'stone' },
      sub(lf('base', 0, -16, -50, 2, 16, 6), 0.5),
      sub(lf('base', 0, -16, 50, 2, 16, -6), 0.5),
      sub(lf('base', -2, -14, -14, 12, 15, 3), 0.5),
      el('base', 0, -17, 20, 13),
    ),
    px(
      'stalk',
      'body',
      3,
      { surface: 'stone', role: 'hook' },
      star([-1, -30], 20, 11, 0),
      sub(star([-3, -48], 20, 11, 18), 0.5),
      sub(star([-4, -66], 20, 11, 0), 0.5),
      sub(star([-3, -84], 20, 11, 18), 0.5),
      sub(star([0, -102], 20, 11, 0), 0.5),
    ),
    px(
      'calyx',
      'head',
      4,
      { surface: 'chitin', marking: { kind: 'spots', fill: 'accent', n: 5, size: 0.09, seed: 3 } },
      pa('base', 'M-12 -110C-44 -116 -58 -144 -52 -166L70 -166C76 -144 62 -116 30 -110Z'),
      sub(po('extra', -50, -160, -30, -162, -26, -140, -40, -130, -52, -142), 0.5),
      sub(po('extra', -38, -126, -24, -136, -8, -128, -10, -112, -26, -114), 0.5),
      sub(po('extra', -6, -112, -4, -122, 14, -122, 30, -116, 26, -110), 0.5),
      sub(po('extra', 72, -162, 66, -134, 58, -132, 54, -154), 0.5),
      sub(el('second', 26, -136, 34, 22, -4), 0.5),
      lw('M30 -116Q36 -118 40 -124', 0.7),
      sub(el('extra', 9, -166, 62, 10), 0.5),
    ),
    px(
      'arms',
      'armN',
      5,
      {
        surface: 'chitin',
        role: 'feature',
        marking: { kind: 'spots', fill: 'accent', n: 12, size: 0.05, seed: 7 },
      },
      ...fan(21),
      ...fan(64, true),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [16, -140],
      [42, -142],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [20, -140],
  mouth: [36, -120],
  center: [4, -110],
  motion: motion('hover', 'strike', 0.3, 0.03),
  anatomy: ['roots', 'tentacles', 'shell', 'floating'],
  hook: 'a stalk of stacked pale star-shaped stone plates under a crown of feathery, star-tipped arms',
  k: 0.8,
  dy: -14,
});

export default {
  provenance: provenance('content/families/crinoplume/brief.ts', 'p16', 2),
  arts: [crinoplume],
} satisfies FormArtModule;
