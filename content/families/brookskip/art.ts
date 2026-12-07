import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, carapace, fangs, type XY } from '../../art/plans/arachnid';
import { el, form, lf, lw, mk, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'brookskip';
/** Peat-brown velvet, a cream side stripe, water-cyan ripples, near-black fangs and eyelets. */
const palette = { base: '#4E3D27', second: '#F1E5C4', accent: '#78D0DC', extra: '#21180E' };
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A closed ellipse path; `rev` reverses the winding (cuts a hole in a ring). */
function ellPath(cx: number, cy: number, rx: number, ry: number, rev = false): string {
  const k = 0.5523;
  const P = (x: number, y: number) => `${r1(x)} ${r1(y)}`;
  const s = rev ? -1 : 1;
  const q: number[][] = [
    [cx + rx, cy + s * k * ry, cx + k * rx, cy + s * ry, cx, cy + s * ry],
    [cx - k * rx, cy + s * ry, cx - rx, cy + s * k * ry, cx - rx, cy],
    [cx - rx, cy - s * k * ry, cx - k * rx, cy - s * ry, cx, cy - s * ry],
    [cx + k * rx, cy - s * ry, cx + rx, cy - s * k * ry, cx + rx, cy],
  ];
  let d = `M${P(cx + rx, cy)}`;
  for (const [a = 0, b = 0, c = 0, e = 0, f = 0, g = 0] of q) d += `C${P(a, b)} ${P(c, e)} ${P(f, g)}`;
  return `${d}Z`;
}

/** A flat ripple ring on the water film around a foot: an outer ellipse with a hole cut in it. */
const ring = (x: number, y: number, rx: number, ry: number, t = 5.2) =>
  pa('accent', `${ellPath(x, y, rx, ry)}${ellPath(x, y, rx - t * 3.6, ry - t * 2.2, true)}`);

/** A small solid dimple under a foot. */
const dimple = (x: number, y: number, rx: number) => sub(el('accent', x, y, rx, 5.2), 0.45);

/** A near leg: bent, pale band below the knee, a dark tarsal pad. */
const nLeg = (pts: XY[], r = 6.4) => aLeg('base', pts, r, { band: 'second', claw: 'extra' });
const fLeg = (pts: XY[], r = 5.4) => aLeg('base', pts, r);

/** The cream side stripe along head and abdomen: the raft spider's mark. */
const stripe = (x0: number, y0: number, x1: number, y1: number, w: number, bend: number) =>
  sub(lf('second', x0, y0, x1, y1, w, bend), 0.45);

/**
 * Raft-spider legs spread like a star on the water: each leg leaves the body at angle `deg`
 * (0 = forward, 90 = towards the viewer) and lands on the foot ellipse (cx, cy, rx, ry), so near
 * feet sit low and far feet high. The knee rises only `lift` above the hip or foot (whichever is
 * higher) and the shin runs diagonally out to the foot. Near legs (band set) get a cream band and
 * a dark pad; a dimple marks each near foot on the water film.
 */
function star(
  body: XY,
  foot: [number, number, number, number],
  degs: number[],
  lift: number,
  near: boolean,
  dimples = near,
): Prim[] {
  const [cx, cy, rx, ry] = foot;
  return degs.flatMap((deg) => {
    const a = (deg * Math.PI) / 180;
    const f: XY = [Math.round(cx + rx * Math.cos(a)), Math.round(cy + ry * Math.sin(a))];
    const h: XY = [Math.round(body[0] + 22 * Math.cos(a)), Math.round(body[1] + 10 + 6 * Math.sin(a))];
    const k: XY = [Math.round(h[0] + (f[0] - h[0]) * 0.36), Math.round(Math.min(h[1], f[1]) - lift)];
    const n: XY = [Math.round(h[0] + (f[0] - h[0]) * 0.74), Math.round(k[1] + (f[1] - k[1]) * 0.5)];
    const leg = near
      ? aLeg('base', [h, k, n, f], 6.2, { band: 'second', claw: 'extra' })
      : aLeg('base', [h, k, n, f], 5.4);
    return dimples ? [dimple(f[0], f[1], 11), ...leg] : leg;
  });
}

const B1: XY = [0, -62];
const F1: [number, number, number, number] = [0, -48, 108, 46];

const brookskip = form({
  id: 'brookskip',
  family,
  plan: 'arachnid',
  cls: 'xs',
  palette,
  surface: 'chitin',
  pieces: [
    pc('legsF', 'legBF', 1, ...star(B1, F1, [-24, -66, -114, -156], 48, false)),
    px(
      'abdomen',
      'tail1',
      2,
      { surface: 'fur' },
      el('base', -38, -78, 44, 34, -14),
      lw('M-22 -104Q-38 -98 -54 -102', 0.55),
    ),
    pc('body', 'body', 3, ...carapace('base', 30, -66, 32, 25, -4), ...fangs('extra', 'second', 54, -48, 0.85, 16)),
    px('legsN', 'legBN', 4, { role: 'hook' }, ...star(B1, F1, [156, 116, 64, 24], 52, true)),
    px(
      'stripe',
      'body',
      5,
      {},
      stripe(-80, -62, -2, -68, 15, 6),
      stripe(4, -56, 60, -54, 12, 4),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [42, -74],
      [59, -72],
    ],
    size: 24,
  },
  head: [40, -68],
  mouth: [56, -28],
  center: [0, -62],
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a big-headed brown spiderling with a cream stripe down each side, legs spread like a star on water dimples',
});

const B2: XY = [-4, -56];
const F2: [number, number, number, number] = [-6, -32, 104, 28];

const brookweaver = form({
  id: 'brookweaver',
  family,
  plan: 'arachnid',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    px('ripples', 'root', 0, { surface: 'gel', role: 'feature' }, ring(-4, -28, 106, 24, 5.2)),
    pc(
      'legsF',
      'legBF',
      1,
      ...star(B2, F2, [-60, -118, -158], 40, false),
      ...aLeg(
        'base',
        [
          [40, -60],
          [58, -126],
          [82, -146],
          [96, -128],
        ],
        5.4,
      ),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { surface: 'fur' },
      el('base', -48, -66, 56, 28, -6),
      lw('M-30 -88Q-46 -82 -62 -86', 0.55),
      lw('M-60 -88Q-74 -82 -90 -84', 0.55),
    ),
    pc('body', 'body', 3, ...carapace('base', 26, -58, 30, 22, -4), ...fangs('extra', 'second', 48, -44, 0.8, 16)),
    px('legsN', 'legBN', 4, { role: 'hook' }, ...star(B2, F2, [160, 120, 64], 42, true, false)),
    px(
      'stripe',
      'body',
      5,
      {},
      stripe(-100, -58, 0, -56, 14, 5),
      stripe(2, -50, 52, -48, 11, 3),
    ),
    pc(
      'drum',
      'legFN',
      6,
      ...aLeg(
        'base',
        [
          [44, -52],
          [70, -124],
          [98, -140],
          [110, -116],
        ],
        6.2,
        { band: 'second', claw: 'extra' },
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [34, -68],
      [50, -66],
    ],
    size: 20,
  },
  head: [32, -62],
  mouth: [50, -26],
  center: [-6, -58],
  motion: motion('breathe', 'pounce', 0.45, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a long cream-striped raft spider spread flat on a ring of ripples, front legs raised to drum the water',
});

export default {
  provenance: provenance('content/families/brookskip/brief.ts', 'T23c', 2),
  arts: [brookskip, brookweaver],
} satisfies FormArtModule;
