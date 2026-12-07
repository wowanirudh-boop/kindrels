import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, carapace, fangs, type XY } from '../../art/plans/arachnid';
import { ca, ci, el, form, lw, mk, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'kavespin';
/** Slate sea-green chitin, pale sea-foam tide lines and joint bands, muted violet sheen, bone fangs. */
const palette = { base: '#2B4A48', second: '#CDE6DB', accent: '#9479B4', extra: '#E9DDC2' };
const r0 = (v: number) => Math.round(v);

const nLeg = (pts: XY[], r = 6.8) => aLeg('base', pts, r, { band: 'second' });
const fLeg = (pts: XY[], r = 5.6) => aLeg('base', pts, r);

/**
 * The glossy round abdomen with pale wavy tide lines across it, turned by `rot` degrees (0: lines
 * run along x; 90: they run along y, for the hanging form).
 */
function abdomen(cx: number, cy: number, rx: number, ry: number, rot: number, lines: number[]): Prim[] {
  const t = (rot * Math.PI) / 180;
  const P = (u: number, v: number) =>
    `${r0(cx + u * Math.cos(t) - v * Math.sin(t))} ${r0(cy + u * Math.sin(t) + v * Math.cos(t))}`;
  const wave = (v: number, h: number) => {
    // A band 12 units thick, clipped to the oval's width at that height.
    const half = rx * Math.sqrt(Math.max(0, 1 - ((v + 6) / ry) ** 2)) * 0.92;
    const s = (half * 2) / 4;
    let d = `M${P(-half, v)}`;
    for (let i = 0; i < 4; i++)
      d += `Q${P(-half + s * (i + 0.5), v + (i % 2 ? h : -h))} ${P(-half + s * (i + 1), v)}`;
    for (let i = 3; i >= 0; i--)
      d += `Q${P(-half + s * (i + 0.5), v + 12 + (i % 2 ? h : -h))} ${P(-half + s * i, v + 12)}`;
    return mk(pa('second', `${d}Z`));
  };
  return [el('base', cx, cy, rx, ry, rot), ...lines.map((v) => wave(v * ry, 5))];
}

const kavespin = form({
  id: 'kavespin',
  family,
  plan: 'arachnid',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...fLeg([
        [40, -48],
        [76, -96],
        [104, -82],
        [118, -58],
      ]),
      ...fLeg([
        [30, -48],
        [54, -100],
        [80, -54],
        [90, -16],
      ]),
      ...fLeg([
        [10, -50],
        [-12, -98],
        [-30, -54],
        [-36, -16],
      ]),
      ...fLeg([
        [2, -52],
        [-48, -104],
        [-82, -58],
        [-94, -16],
      ]),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { surface: 'glossy', role: 'hook' },
      ...abdomen(-30, -96, 48, 48, -18, [-0.45, 0.1]),
    ),
    pc(
      'body',
      'body',
      3,
      ...carapace('base', 30, -50, 28, 20, 4),
      ...fangs('base', 'extra', 50, -38, 0.85, 18),
      sub(ci('accent', 34, -68, 5.5), 0.4),
    ),
    pc(
      'legsN',
      'legBN',
      4,
      ...nLeg([
        [4, -42],
        [-36, -104],
        [-74, -52],
        [-90, -5],
      ]),
      ...nLeg([
        [14, -40],
        [-2, -96],
        [-22, -46],
        [-30, -5],
      ]),
      ...nLeg([
        [30, -40],
        [52, -98],
        [74, -46],
        [80, -5],
      ]),
      ...nLeg([
        [42, -46],
        [80, -112],
        [108, -72],
        [122, -40],
      ]),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [42, -58],
      [56, -54],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [40, -54],
  mouth: [56, -22],
  center: [-10, -70],
  dx: -10,
  motion: motion('breathe', 'pounce', 0.5, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a glossy round sea-green abdomen ringed by pale wavy tide lines, long forelegs reaching ahead',
});

/* Kavelurk hangs head-down from a dripping silk line, its legs folded down round it like a cage. */
const kavelurk = form({
  id: 'kavelurk',
  family,
  plan: 'arachnid',
  cls: 'l',
  palette,
  surface: 'chitin',
  pieces: [
    px(
      'silk',
      'crest',
      0,
      { surface: 'gel', role: 'feature' },
      ca('second', 2, -236, 2, -186, 5.2, 5.2),
      pa(
        'base',
        'M-34 -248Q2 -254 38 -248Q24 -240 14 -238Q6 -226 2 -222Q-4 -230 -10 -238Q-24 -240 -34 -248Z',
      ),
      sub(el('second', 2, -230, 6.5, 8.5), 0.4),
      sub(el('second', 2, -206, 7, 9), 0.4),
      sub(el('second', 2, -40, 6, 8), 0.4),
    ),
    pc(
      'legsF',
      'legBF',
      1,
      ...fLeg([
        [-6, -100],
        [-44, -152],
        [-70, -110],
        [-50, -60],
      ]),
      ...fLeg([
        [10, -100],
        [48, -152],
        [74, -110],
        [54, -60],
      ]),
      ...fLeg([
        [-4, -92],
        [-30, -122],
        [-42, -72],
        [-24, -30],
      ]),
      ...fLeg([
        [8, -92],
        [34, -122],
        [46, -72],
        [30, -30],
      ]),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { surface: 'glossy', role: 'hook' },
      ...abdomen(2, -146, 50, 44, 90, [-0.5, 0.08]),
    ),
    pc(
      'body',
      'body',
      3,
      ...carapace('base', 4, -92, 26, 22, 90),
      ...fangs('base', 'extra', 2, -68, 0.85, 16),
      lw('M-20 -108Q2 -116 24 -108', 0.55),
    ),
    pc(
      'legsN',
      'legBN',
      4,
      ...nLeg([
        [-14, -108],
        [-70, -168],
        [-96, -100],
        [-46, -34],
      ]),
      ...nLeg([
        [18, -108],
        [74, -168],
        [100, -100],
        [50, -34],
      ]),
      ...nLeg([
        [-12, -94],
        [-56, -130],
        [-66, -72],
        [-24, -24],
      ]),
      ...nLeg([
        [16, -94],
        [60, -130],
        [70, -72],
        [28, -24],
      ]),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [-8, -84],
      [12, -84],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [2, -88],
  mouth: [2, -50],
  center: [2, -120],
  motion: motion('hover', 'pounce', 0.4, 0.02),
  anatomy: ['legs', 'jaws'],
  hook: 'the tide-lined glossy abdomen hung head-down on a dripping silk line, legs folded round it like a cage',
});

export default {
  provenance: provenance('content/families/kavespin/brief.ts', 'T23c', 2),
  arts: [kavespin, kavelurk],
} satisfies FormArtModule;
