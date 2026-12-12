import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ci,
  claws,
  el,
  form,
  jointLeg,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'leycoil';
/** Bright copper plates, verdigris legs, glowing cyan coil windings and joint nodes, brass claws. */
const palette = { base: '#EC7A2C', second: '#2F8A7C', accent: '#72F0FF', extra: '#F6D58C' };
type XY = [number, number];
type P3 = [number, number, number];

/** Body spine from the tail to the neck, reared up in front: [x, y, half-width]. */
const spine: P3[] = [
  [-112, -46, 14],
  [-84, -54, 20],
  [-52, -58, 23],
  [-18, -60, 24],
  [16, -66, 24],
  [44, -84, 23],
  [60, -110, 21],
];

/** A copper back plate over a segment, as a sub-part, with a ridge seam. */
const plates = spine.map(([x, y, w], i) => {
  const next = spine[Math.min(spine.length - 1, i + 1)] as P3;
  const ang = Math.round((Math.atan2(next[1] - y, next[0] - x) * 180) / Math.PI);
  return sub(el('base', x, y - 2, Math.round(w * 1.05), Math.round(w * 1.08), ang), 0.5);
});

/** Walking legs: hip under the body, knee out to the side, a clawed foot on the ground. */
const legs = (pts: XY[][]) => pts.flatMap((p) => jointLeg('second', p, 6.5, { hook: 'second' }));

/** Glowing charge nodes at the joints between back plates. */
const nodes = spine.slice(1, -1).map(([x, y, w], i) => {
  const prev = spine[i] as P3;
  return sub(ci('accent', Math.round((x + prev[0]) / 2), Math.round((y + prev[1]) / 2 - w * 0.95), 7), 0.4);
});

/** A coil antenna: a verdigris stalk with brass windings across it. */
const antenna = (pts: P3[], coils: [number, number, number][]) => [
  pa('second', tube(pts)),
  ...coils.map(([x, y, a]) => sub(el('accent', x, y, 5, 10, a), 0.4)),
];

const leycoil = form({
  id: 'leycoil',
  family,
  plan: 'myriapod',
  batch: 'P08',
  cls: 'm',
  palette,
  surface: 'metal',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs([
        [
          [-68, -52],
          [-60, -40],
          [-56, -6],
        ],
        [
          [-2, -56],
          [6, -42],
          [10, -6],
        ],
      ]),
      ...antenna(
        [
          [72, -136, 6],
          [62, -164, 5.5],
          [34, -178, 5],
          [4, -176, 5],
        ],
        [
          [52, -172, 150],
          [26, -178, 175],
        ],
      ),
    ),
    pc(
      'tailLegs',
      'tail1',
      2,
      ...jointLeg(
        'second',
        [
          [-112, -46],
          [-126, -66],
          [-118, -90],
        ],
        6.5,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'metal' },
      pa('base', tube(spine)),
      ...plates,
      lw('M-70 -40Q-52 -32 -34 -38', 0.6),
      lw('M-2 -42Q16 -36 32 -46', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...legs([
        [
          [-84, -42],
          [-100, -34],
          [-106, -6],
        ],
        [
          [-50, -44],
          [-64, -34],
          [-70, -6],
        ],
        [
          [-16, -46],
          [-30, -36],
          [-32, -6],
        ],
        [
          [18, -52],
          [12, -36],
          [20, -6],
        ],
        [
          [44, -74],
          [68, -66],
          [78, -42],
        ],
      ]),
    ),
    px('nodes', 'legBN', 4, { surface: 'glossy', role: 'feature' }, ...nodes),
    px(
      'antennae',
      'crest',
      6,
      { role: 'hook' },
      ...antenna(
        [
          [84, -136, 6.5],
          [86, -170, 6],
          [64, -196, 5.5],
          [26, -206, 5],
          [-14, -198, 5],
        ],
        [
          [85, -152, 90],
          [84, -176, 115],
          [68, -194, 140],
          [46, -204, 160],
          [22, -206, 175],
          [0, -202, 190],
        ],
      ),
    ),
    px(
      'head',
      'head',
      7,
      { surface: 'metal' },
      el('base', 76, -128, 30, 24, -16),
      sub(el('base', 66, -142, 20, 11, -16), 0.45),
      ...claws(
        'extra',
        [
          [96, -114],
          [86, -108],
        ],
        20,
        70,
        0.5,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [78, -132],
      [96, -132],
    ],
    size: 21,
  },
  head: [76, -128],
  mouth: [96, -110],
  center: [-20, -50],
  motion: motion('slither', 'strike', 0.6, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'two long coil-wound antennae swept back from a reared copper head',
  k: 1,
  dx: 4,
});

export default {
  provenance: provenance('content/families/leycoil/brief.ts', 'P08', 1),
  arts: growingStages([leycoil], ['runehelix', 0, 0.9948, 8, 0, 'm'], ['leydot', 0, 0.9874, 7, -4, 'xs']),
} satisfies FormArtModule;
