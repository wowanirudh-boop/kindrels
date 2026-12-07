import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ci, el, form, lf, lw, motion, pa, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'ammorbit';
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
 * pinnule teeth `h` long every `step` units on both sides, a midrib, and a star dot at the tip.
 */
function arm(pts: XY[], w: number, h: number, step = 15): Prim[] {
  const L: string[] = [];
  const R: string[] = [];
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
    const ww = w * (1 - 0.4 * f) + (k % 2 && k < n * 2 ? h * (1 - 0.35 * f) : 0);
    L.push(`${rd(x + nx * ww)} ${rd(y + ny * ww)}`);
    R.push(`${rd(x - nx * ww)} ${rd(y - ny * ww)}`);
  }
  const end = pts[pts.length - 1] as XY;
  const mid = pts.map((p) => `${p[0]} ${p[1]}`);
  return [
    pa('base', `M${L.join('L')}L${R.reverse().join('L')}Z`),
    lw(`M${mid.join('L')}`, 0.6),
    sub(ci('accent', end[0], end[1], 7.5), 0.45),
  ];
}

const ammorbit = form({
  id: 'ammorbit',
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
      { surface: 'chitin' },
      ...arm(
        [
          [-24, -180],
          [-58, -198],
          [-100, -204],
          [-118, -186],
        ],
        8,
        8,
      ),
      ...arm(
        [
          [-58, -198],
          [-76, -232],
          [-66, -254],
        ],
        7,
        8,
      ),
      ...arm(
        [
          [4, -184],
          [-2, -218],
          [-28, -246],
        ],
        8,
        8,
      ),
    ),
    px(
      'holdfast',
      'body',
      2,
      { surface: 'stone' },
      sub(lf('base', 0, -14, -48, -6, 16, 4), 0.5),
      sub(lf('base', 0, -14, 48, -6, 16, -4), 0.5),
      sub(lf('base', -2, -12, -22, -6, 14, 2), 0.5),
      el('base', 0, -18, 20, 14),
      pa('base', 'M-9 -20C-14 -60 -6 -96 2 -130L18 -130C10 -96 6 -60 9 -20Z'),
    ),
    px(
      'stalk',
      'body',
      3,
      { surface: 'stone', role: 'hook' },
      star([-1, -34], 17, 9, 0),
      sub(star([-3, -54], 17, 9, 18), 0.5),
      sub(star([-3, -74], 17, 9, 0), 0.5),
      sub(star([0, -94], 17, 9, 18), 0.5),
      sub(star([4, -114], 17, 9, 0), 0.5),
    ),
    px(
      'calyx',
      'head',
      4,
      { surface: 'chitin', marking: { kind: 'spots', fill: 'accent', n: 5, size: 0.06, seed: 3 } },
      pa('base', 'M-12 -128C-44 -134 -56 -162 -50 -182L68 -182C74 -162 62 -134 30 -128Z'),
      sub(el('second', 26, -152, 32, 20, -4), 0.5),
      lw('M-6 -132L-24 -178', 0.6),
      lw('M28 -130Q34 -132 38 -138', 0.7),
      sub(el('extra', 9, -182, 60, 10), 0.5),
    ),
    px(
      'arms',
      'armN',
      5,
      { surface: 'chitin', role: 'feature' },
      ...arm(
        [
          [44, -180],
          [74, -200],
          [96, -232],
          [86, -252],
        ],
        8,
        9,
      ),
      ...arm(
        [
          [74, -200],
          [112, -200],
          [122, -178],
        ],
        7,
        8,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [16, -156],
      [40, -158],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [16, -156],
  mouth: [34, -136],
  center: [4, -120],
  motion: motion('sway', 'strike', 0.3, 0.03),
  anatomy: ['roots', 'tentacles'],
  hook: 'a stalk of stacked pale star-shaped stone plates under a crown of feathery, star-tipped arms',
  k: 0.92,
});

export default {
  provenance: provenance('content/families/ammorbit/brief.ts', 'p16', 2),
  arts: [ammorbit],
} satisfies FormArtModule;
