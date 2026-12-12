import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, carapace, fangs, type XY } from '../../art/plans/arachnid';
import { growingStages } from '../../art/plans/growth';
import { ca, el, form, lw, mk, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'kavespin';
/** Ink-indigo chitin, a pale limestone tide cap and joint bands, amber eyes, bone fangs. */
const palette = { base: '#36345A', second: '#D9D2BE', accent: '#E8B84A', extra: '#F2E9D2' };
const r1 = (v: number) => Math.round(v * 10) / 10;

const nLeg = (pts: XY[], r = 7.4) => aLeg('base', pts, r, { band: 'second' });
const fLeg = (pts: XY[], r = 6) => aLeg('base', pts, r);

/**
 * The glossy dripstone abdomen: a round belly at (cx, cy) of radius `rad` drawn out into a point
 * `len` from its centre along `ang` degrees, like a drip of cave limestone. Above the wavy tide
 * mark (`tide`, a fraction of rad from the centre towards the point) it is pale limestone, and one
 * more pale tide line runs below it.
 */
function abdomen(cx: number, cy: number, rad: number, len: number, ang: number, tide: number): Prim[] {
  const a = (ang * Math.PI) / 180;
  const u: XY = [Math.cos(a), Math.sin(a)];
  const v: XY = [-u[1], u[0]];
  const at = (s: number, t: number): string =>
    `${r1(cx + u[0] * s + v[0] * t)} ${r1(cy + u[1] * s + v[1] * t)}`;
  const k = 0.5523 * rad;
  const body =
    `M${at(len, 0)}` +
    `C${at(len * 0.8, rad * 0.32)} ${at(rad * 0.7, rad)} ${at(0, rad)}` +
    `C${at(-k, rad)} ${at(-rad, k)} ${at(-rad, 0)}` +
    `C${at(-rad, -k)} ${at(-k, -rad)} ${at(0, -rad)}` +
    `C${at(rad * 0.7, -rad)} ${at(len * 0.8, -rad * 0.32)} ${at(len, 0)}Z`;
  const w = rad * 1.3;
  const s0 = rad * tide;
  // The tide cap: everything beyond a wavy line across the abdomen, clipped to it.
  const cap =
    `M${at(s0, -w)}Q${at(s0 + 12, -w / 2)} ${at(s0, 0)}Q${at(s0 - 12, w / 2)} ${at(s0, w)}` +
    `L${at(len + 20, w)}L${at(len + 20, -w)}Z`;
  const s1 = s0 - rad * 0.55;
  const line =
    `M${at(s1, -w)}Q${at(s1 + 10, -w / 2)} ${at(s1, 0)}Q${at(s1 - 10, w / 2)} ${at(s1, w)}` +
    `L${at(s1 - 11, w)}Q${at(s1 - 21, w / 2)} ${at(s1 - 11, 0)}Q${at(s1 - 1, -w / 2)} ${at(s1 - 11, -w)}Z`;
  return [pa('base', body), mk(pa('second', cap)), mk(pa('second', line))];
}

/** Kavespin: crouched on the cave floor, a dripstone abdomen tilted up behind, long forelegs reaching ahead. */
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
        [44, -46],
        [70, -100],
        [100, -96],
        [116, -76],
      ]),
      ...fLeg([
        [32, -44],
        [52, -90],
        [78, -46],
        [86, -10],
      ]),
      ...fLeg([
        [10, -46],
        [-10, -92],
        [-28, -48],
        [-34, -10],
      ]),
      ...fLeg([
        [0, -48],
        [-44, -96],
        [-78, -52],
        [-90, -10],
      ]),
    ),
    px('abdomen', 'tail1', 2, { surface: 'glossy', role: 'hook' }, ...abdomen(-30, -70, 40, 80, -116, 1.05)),
    pc(
      'legsN',
      'legBN',
      4,
      ...nLeg([
        [2, -40],
        [-36, -98],
        [-72, -48],
        [-86, -6],
      ]),
      ...nLeg([
        [14, -38],
        [-2, -92],
        [-20, -42],
        [-26, -6],
      ]),
      ...nLeg([
        [30, -38],
        [52, -94],
        [72, -44],
        [78, -6],
      ]),
      ...nLeg([
        [42, -42],
        [72, -110],
        [102, -108],
        [118, -88],
      ]),
    ),
    pc(
      'body',
      'body',
      5,
      ...carapace('base', 30, -46, 30, 22, 2),
      ...fangs('base', 'extra', 54, -32, 0.85, 14),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [36, -62],
      [50, -58],
    ],
    size: 28,
    iris: 'accent',
  },
  head: [42, -52],
  mouth: [58, -18],
  center: [-10, -66],
  dx: -14,
  motion: motion('breathe', 'pounce', 0.5, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a glossy dripstone-pointed abdomen with a pale limestone tide cap, long forelegs reaching ahead',
});

/*
 * Kavelurk hangs head-down from a dripping silk line, face-on: the dripstone abdomen points up to
 * the line, the long legs spread wide and curl in below like a cage, and the front pair clutches a
 * silk-wrapped catch under its bone fangs.
 */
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
      ca('second', 0, -232, 0, -200, 5.2, 5.2),
      pa(
        'base',
        'M-36 -240Q0 -246 36 -240Q22 -232 12 -230Q4 -222 0 -216Q-4 -222 -12 -230Q-22 -232 -36 -240Z',
      ),
      sub(el('second', 0, -212, 6.5, 8.5), 0.4),
    ),
    pc(
      'legsF',
      'legBF',
      1,
      ...fLeg([
        [-8, -112],
        [-58, -166],
        [-92, -122],
        [-80, -72],
      ]),
      ...fLeg([
        [8, -112],
        [58, -166],
        [92, -122],
        [80, -72],
      ]),
      ...fLeg([
        [-6, -100],
        [-40, -132],
        [-56, -84],
        [-44, -44],
      ]),
      ...fLeg([
        [6, -100],
        [40, -132],
        [56, -84],
        [44, -44],
      ]),
    ),
    px('abdomen', 'tail1', 2, { surface: 'glossy', role: 'hook' }, ...abdomen(0, -142, 44, 80, -90, 1.05)),
    pc('body', 'body', 3, ...carapace('base', 0, -96, 30, 26, 90), lw('M-22 -114Q0 -122 22 -114', 0.55)),
    pc(
      'legsN',
      'legBN',
      4,
      ...nLeg(
        [
          [-16, -110],
          [-80, -170],
          [-112, -96],
          [-70, -24],
        ],
        8,
      ),
      ...nLeg(
        [
          [16, -110],
          [80, -170],
          [112, -96],
          [70, -24],
        ],
        8,
      ),
      ...nLeg(
        [
          [-14, -96],
          [-58, -130],
          [-74, -70],
          [-40, -26],
        ],
        8,
      ),
      ...nLeg(
        [
          [14, -96],
          [58, -130],
          [74, -70],
          [40, -26],
        ],
        8,
      ),
    ),
    px(
      'catch',
      'jaw',
      5,
      { role: 'feature' },
      el('second', 0, -34, 22, 30),
      lw('M-20 -48Q0 -40 20 -50', 0.7),
      lw('M-22 -30Q0 -22 22 -32', 0.7),
      lw('M-18 -14Q0 -8 18 -16', 0.7),
      ...fangs('extra', 'extra', 0, -76, 1, 14),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [-13, -92],
      [13, -92],
    ],
    size: 30,
    iris: 'accent',
    lid: 0.2,
  },
  head: [0, -92],
  mouth: [0, -60],
  center: [0, -120],
  motion: motion('hover', 'pounce', 0.4, 0.02),
  anatomy: ['legs', 'jaws'],
  hook: 'the dripstone abdomen hung head-down on a dripping silk line, legs curled round it like a cage',
});

export default {
  provenance: provenance('content/families/kavespin/brief.ts', 'T23c', 2),
  arts: growingStages([kavespin, kavelurk], ['kavetwist', 0, 1, 0, 0, 'm']),
} satisfies FormArtModule;
