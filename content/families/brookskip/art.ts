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
  pa('accent', `${ellPath(x, y, rx, ry)}${ellPath(x, y, rx - t * 5, ry - t * 2.4, true)}`);

/** A small solid dimple under a foot. */
const dimple = (x: number, y: number, rx: number) => sub(el('accent', x, y, rx, 5.2), 0.45);

/** A near leg: bent, pale band below the knee, a dark tarsal pad. */
const nLeg = (pts: XY[], r = 6.4) => aLeg('base', pts, r, { band: 'second', claw: 'extra' });
const fLeg = (pts: XY[], r = 5.4) => aLeg('base', pts, r);

/** The cream side stripe along head and abdomen: the raft spider's mark. */
const stripe = (x0: number, y0: number, x1: number, y1: number, w: number, bend: number) =>
  mk(lf('second', x0, y0, x1, y1, w, bend));

const brookskip = form({
  id: 'brookskip',
  family,
  plan: 'arachnid',
  cls: 'xs',
  palette,
  surface: 'chitin',
  pieces: [
    px(
      'dimples',
      'root',
      0,
      { surface: 'gel', role: 'feature' },
      dimple(-86, -16, 11),
      dimple(-34, -18, 12),
      dimple(48, -18, 12),
      dimple(94, -16, 11),
    ),
    pc(
      'legsF',
      'legBF',
      1,
      ...fLeg([
        [44, -50],
        [70, -116],
        [88, -64],
        [94, -18],
      ]),
      ...fLeg([
        [32, -48],
        [46, -104],
        [52, -60],
        [48, -18],
      ]),
      ...fLeg([
        [10, -48],
        [-16, -100],
        [-30, -58],
        [-34, -20],
      ]),
      ...fLeg([
        [0, -48],
        [-44, -116],
        [-74, -64],
        [-86, -18],
      ]),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { surface: 'fur' },
      el('base', -34, -54, 40, 30, 6),
      stripe(-72, -48, 4, -36, 16, 5),
      lw('M-20 -80Q-34 -72 -50 -78', 0.55),
    ),
    pc(
      'body',
      'body',
      3,
      ...carapace('base', 32, -54, 34, 27, -4),
      stripe(4, -42, 62, -40, 14, 4),
      ...fangs('extra', 'second', 56, -38, 0.85, 18),
    ),
    px(
      'legsN',
      'legBN',
      4,
      { role: 'hook' },
      ...nLeg([
        [-4, -42],
        [-44, -132],
        [-72, -66],
        [-92, -5],
      ]),
      ...nLeg([
        [8, -38],
        [-12, -112],
        [-30, -56],
        [-42, -5],
      ]),
      ...nLeg([
        [36, -36],
        [54, -112],
        [66, -56],
        [74, -5],
      ]),
      ...nLeg([
        [50, -42],
        [78, -132],
        [92, -66],
        [104, -5],
      ]),
      dimple(-92, -5, 11),
      dimple(104, -5, 11),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [42, -66],
      [60, -64],
    ],
    size: 24,
  },
  head: [40, -60],
  mouth: [60, -24],
  center: [0, -54],
  dx: -4,
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a big-headed brown spiderling with a cream stripe down each side, legs splayed wide on water dimples',
});

const brookweaver = form({
  id: 'brookweaver',
  family,
  plan: 'arachnid',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    px(
      'ripples',
      'root',
      0,
      { surface: 'gel', role: 'feature' },
      ring(0, -20, 104, 20, 5),
      lw('M-60 -24Q0 -32 60 -24', 0.55),
    ),
    pc(
      'legsF',
      'legBF',
      1,
      ...fLeg([
        [44, -52],
        [64, -114],
        [88, -130],
        [100, -112],
      ]),
      ...fLeg([
        [30, -46],
        [44, -96],
        [58, -46],
        [60, -22],
      ]),
      ...fLeg([
        [6, -46],
        [-22, -94],
        [-44, -46],
        [-52, -22],
      ]),
      ...fLeg([
        [-6, -48],
        [-60, -100],
        [-96, -50],
        [-104, -22],
      ]),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { surface: 'fur' },
      el('base', -44, -50, 56, 28, 4),
      stripe(-96, -42, 4, -34, 13, 4),
      lw('M-28 -74Q-44 -66 -60 -72', 0.55),
      lw('M-56 -74Q-70 -66 -86 -70', 0.55),
    ),
    pc(
      'body',
      'body',
      3,
      ...carapace('base', 30, -48, 30, 22, -4),
      stripe(6, -36, 58, -36, 11, 3),
      ...fangs('extra', 'second', 52, -34, 0.8, 16),
    ),
    px(
      'legsN',
      'legBN',
      4,
      { role: 'hook' },
      ...nLeg([
        [-6, -38],
        [-56, -100],
        [-90, -46],
        [-102, -5],
      ]),
      ...nLeg([
        [6, -34],
        [-26, -94],
        [-60, -40],
        [-66, -5],
      ]),
      ...nLeg([
        [34, -32],
        [60, -92],
        [80, -40],
        [84, -5],
      ]),
      ...nLeg([
        [48, -42],
        [74, -112],
        [100, -124],
        [112, -100],
      ]),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [38, -58],
      [54, -56],
    ],
    size: 20,
  },
  head: [36, -54],
  mouth: [54, -20],
  center: [-6, -52],
  dx: -2,
  motion: motion('breathe', 'pounce', 0.45, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a long cream-striped raft spider spread flat on a ring of ripples, front legs raised to drum the water',
});

export default {
  provenance: provenance('content/families/brookskip/brief.ts', 'T23c', 2),
  arts: [brookskip, brookweaver],
} satisfies FormArtModule;
