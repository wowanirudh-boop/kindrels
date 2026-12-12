import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, carapace, type XY } from '../../art/plans/arachnid';
import { growingStages } from '../../art/plans/growth';
import { ca, claws, el, form, lw, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'jawdash';
/** Sand ochre, dark umber bands, pale joints, red-brown claw fingers and sting. */
const palette = { base: '#C9913F', second: '#5E3B1E', accent: '#F3E0B2', extra: '#9A3B22' };
const rd = (v: number) => Math.round(v);

/** A pincer: upper arm, forearm, a swollen hand and two curved fingers gaping forward. */
function pincer(sh: XY, el1: XY, wrist: XY, s: number, near: boolean): Prim[] {
  const [wx, wy] = wrist;
  return [
    ca('base', sh[0], sh[1], el1[0], el1[1], 8 * s, 7 * s),
    sub(ca('base', el1[0], el1[1], wx, wy, 7.5 * s, 9 * s), 0.45),
    el('base', wx + 14 * s, wy - 2 * s, 20 * s, 13 * s, -8),
    ...(near
      ? [
          lw(
            `M${rd(wx + 4 * s)} ${rd(wy + 6 * s)}Q${rd(wx + 16 * s)} ${rd(wy + 10 * s)} ${rd(wx + 28 * s)} ${rd(wy + 4 * s)}`,
            0.5,
          ),
        ]
      : []),
    pa(
      'extra',
      `M${rd(wx + 28 * s)} ${rd(wy - 12 * s)}Q${rd(wx + 42 * s)} ${rd(wy - 22 * s)} ${rd(wx + 52 * s)} ${rd(wy - 6 * s)}Q${rd(wx + 44 * s)} ${rd(wy - 10 * s)} ${rd(wx + 30 * s)} ${rd(wy - 1 * s)}Z`,
    ),
    pa(
      'extra',
      `M${rd(wx + 28 * s)} ${rd(wy + 2 * s)}Q${rd(wx + 40 * s)} ${rd(wy + 10 * s)} ${rd(wx + 47 * s)} ${rd(wy + 2 * s)}Q${rd(wx + 40 * s)} ${rd(wy - 1 * s)} ${rd(wx + 28 * s)} ${rd(wy - 6 * s)}Z`,
    ),
  ];
}

/** A small chelicera: a pale stub with two red-brown pincer fingers gaping forward. */
function chela(x: number, y: number, s: number): Prim[] {
  return [
    ca('accent', rd(x - 11 * s), rd(y + 2 * s), x, y, 6.5 * s, 6 * s),
    ...claws('extra', [[rd(x + 2 * s), rd(y - 3 * s)]], 11 * s, -15, 0.35),
    ...claws('extra', [[rd(x + 2 * s), rd(y + 3 * s)]], 10 * s, 15, -0.35),
  ];
}

/** The raised tail: five segments of growing size curling up and over, ending in a bulb and sting. */
const TAIL: [number, number, number][] = [
  [-30, -46, 12],
  [-54, -70, 12],
  [-64, -104, 12.5],
  [-54, -138, 13],
  [-30, -156, 13.5],
  [-2, -156, 14],
];

const jawdash = form({
  id: 'jawdash',
  family,
  plan: 'arachnid',
  cls: 'm',
  surface: 'chitin',
  batch: 'T23c',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...aLeg(
        'second',
        [
          [30, -42],
          [52, -70],
          [80, -44],
          [92, -14],
        ],
        6,
      ),
      ...aLeg(
        'second',
        [
          [18, -42],
          [32, -72],
          [56, -40],
          [64, -14],
        ],
        6,
      ),
      ...aLeg(
        'second',
        [
          [2, -42],
          [-8, -72],
          [-30, -40],
          [-40, -14],
        ],
        6,
      ),
      ...aLeg(
        'second',
        [
          [-12, -42],
          [-32, -72],
          [-56, -40],
          [-66, -14],
        ],
        6,
      ),
    ),
    pc('clawF', 'armF', 2, ...pincer([56, -54], [64, -88], [84, -92], 0.95, false)),
    px(
      'tail',
      'tail1',
      3,
      { role: 'hook' },
      ...TAIL.map(([x, y, r], i) => {
        const [nx, ny] = (TAIL[i + 1] ?? [x + 14, y + 8]) as [number, number, number];
        const seg = ca('base', x, y, (x + nx) / 2, (y + ny) / 2, r, r);
        return i ? sub(seg, 0.45) : seg;
      }),
      el('base', 16, -146, 17, 13, 30),
      pa('extra', 'M26 -138Q42 -128 36 -108Q32 -122 18 -132Z'),
    ),
    px(
      'body',
      'body',
      4,
      { marking: { kind: 'bands', fill: 'second', n: 4, size: 0.2, angle: 90 } },
      el('base', 0, -46, 46, 22, -4),
    ),
    pc('head', 'head', 5, ...carapace('base', 50, -46, 24, 16, -4, 'base'), el('base', 58, -60, 12, 10)),
    pc(
      'legsN',
      'legBN',
      6,
      ...aLeg(
        'base',
        [
          [-14, -34],
          [-38, -66],
          [-64, -32],
          [-76, -5],
        ],
        7,
        { band: 'accent' },
      ),
      ...aLeg(
        'base',
        [
          [0, -32],
          [-10, -66],
          [-34, -30],
          [-46, -5],
        ],
        7,
        { band: 'accent' },
      ),
      ...aLeg(
        'base',
        [
          [16, -32],
          [22, -60],
          [52, -30],
          [64, -5],
        ],
        7,
        { band: 'accent' },
      ),
      ...aLeg(
        'base',
        [
          [30, -34],
          [44, -56],
          [80, -32],
          [94, -5],
        ],
        7,
        { band: 'accent' },
      ),
    ),
    pc('clawN', 'armN', 7, ...pincer([62, -36], [80, -54], [96, -50], 1.1, true)),
    // Pincer-jaws: a pair of small chelicerae jutting from the head front, between the pincers.
    pc('fang', 'jaw', 8, ...chela(86, -58, 0.85), ...chela(82, -48, 1)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [54, -68],
      [65, -67],
    ],
    size: 19,
  },
  head: [56, -58],
  mouth: [74, -36],
  center: [0, -60],
  dx: -26,
  motion: motion('breathe', 'pounce', 0.7, 0.025),
  anatomy: ['legs', 'claws', 'tail', 'stinger', 'jaws'],
  hook: 'a segmented tail curled high over the back, ending in a red-brown sting',
});

export default {
  provenance: provenance('content/families/jawdash/brief.ts', 'T23c', 2),
  arts: growingStages([jawdash], ['snapsprint', 16, 0.9668, -4, -1, 'm'], ['jawpip', 0, 1, -10, -1, 'xs']),
} satisfies FormArtModule;
