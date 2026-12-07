import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, type XY } from '../../art/plans/arachnid';
import { ca, claws, el, form, lw, motion, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'tenebrit';
/** Plum-black soot body, pale rose leg bands, magenta chevrons, soot-black far legs. */
const palette = { base: '#5A2850', second: '#E9C8DC', accent: '#E0407A', extra: '#1E1420' };

/**
 * A harvestman's body: one fused oval (no waist), an eye turret on top, short palps and fangs at
 * the front, magenta chevrons along the back.
 */
function pill(x: number, y: number, rx: number, ry: number, tilt: number): Prim[] {
  const t = (tilt * Math.PI) / 180;
  const P = (u: number, v: number): XY => [
    Math.round(x + u * Math.cos(t) - v * Math.sin(t)),
    Math.round(y + u * Math.sin(t) + v * Math.cos(t)),
  ];
  const [tx, ty] = P(rx * 0.35, -ry * 0.95);
  const [fx, fy] = P(rx * 0.92, ry * 0.3);
  return [
    el('base', x, y, rx, ry, tilt),
    sub(el('base', tx, ty, 11, 9, tilt), 0.5),
    lw(
      `M${P(-rx * 0.8, 0).join(' ')}Q${P(-rx * 0.2, ry * 0.5).join(' ')} ${P(rx * 0.6, ry * 0.2).join(' ')}`,
      0.5,
    ),
    sub(ca('base', fx, fy, fx + 14, fy + 14, 7, 6), 0.5),
    ...claws('second', [[fx + 14, fy + 18]], 11, 120, 0.4),
  ];
}

/** Chevrons: one marking on the back, magenta. */
const CHEV = { kind: 'stripes', fill: 'accent', n: 3, size: 0.24, angle: 70 } as const;

const tenebrit = form({
  id: 'tenebrit',
  family,
  plan: 'arachnid',
  cls: 's',
  surface: 'chitin',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...aLeg(
        'base',
        [
          [13, -96],
          [52, -174],
          [88, -120],
          [105, -55],
        ],
        5.4,
      ),
      ...aLeg(
        'base',
        [
          [7, -99],
          [26, -177],
          [45, -131],
          [53, -75],
        ],
        5.4,
      ),
      ...aLeg(
        'base',
        [
          [-7, -99],
          [-26, -177],
          [-45, -131],
          [-53, -75],
        ],
        5.4,
      ),
      ...aLeg(
        'base',
        [
          [-13, -96],
          [-52, -174],
          [-88, -120],
          [-105, -55],
        ],
        5.4,
      ),
    ),
    px('body', 'body', 3, { role: 'hook', marking: CHEV }, ...pill(0, -104, 30, 22, -4)),
    pc(
      'legsN',
      'legBN',
      4,
      ...aLeg(
        'base',
        [
          [-14, -93],
          [-54, -171],
          [-93, -109],
          [-110, -34],
        ],
        5.4,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [-9, -89],
          [-34, -167],
          [-58, -98],
          [-69, -13],
        ],
        5.4,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [9, -89],
          [34, -167],
          [58, -98],
          [69, -13],
        ],
        5.4,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [14, -93],
          [54, -171],
          [93, -109],
          [110, -34],
        ],
        5.4,
        { band: 'second' },
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [6, -120],
      [16, -119],
    ],
    size: 18,
  },
  head: [12, -112],
  mouth: [34, -86],
  center: [0, -98],
  dy: 7,
  motion: motion('breathe', 'pounce', 0.55, 0.035),
  anatomy: ['legs', 'jaws'],
  hook: 'a small plum pill body with magenta chevrons, slung high between eight very long bent legs',
});

/* Tenebrach: bigger, bobbing low between its knees, the long second legs raised as feelers. */
const tenebrach = form({
  id: 'tenebrach',
  family,
  plan: 'arachnid',
  cls: 'l',
  surface: 'chitin',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...aLeg(
        'base',
        [
          [15, -72],
          [56, -158],
          [95, -110],
          [112, -51],
        ],
        5.6,
      ),
      ...aLeg(
        'base',
        [
          [8, -84],
          [44, -168],
          [92, -194],
          [112, -170],
        ],
        5.6,
      ),
      ...aLeg(
        'base',
        [
          [-8, -75],
          [-28, -161],
          [-47, -121],
          [-55, -72],
        ],
        5.6,
      ),
      ...aLeg(
        'base',
        [
          [-15, -72],
          [-56, -158],
          [-95, -110],
          [-112, -51],
        ],
        5.6,
      ),
    ),
    px('body', 'body', 3, { role: 'hook', marking: CHEV }, ...pill(0, -76, 38, 27, -10)),
    pc(
      'legsN',
      'legBN',
      4,
      ...aLeg(
        'base',
        [
          [-16, -69],
          [-57, -155],
          [-96, -99],
          [-110, -31],
        ],
        5.6,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [-9, -65],
          [-34, -151],
          [-58, -88],
          [-69, -11],
        ],
        5.6,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [16, -72],
          [30, -150],
          [68, -194],
          [96, -204],
        ],
        5.8,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [16, -69],
          [57, -155],
          [96, -99],
          [110, -31],
        ],
        5.6,
        { band: 'second' },
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [12, -102],
      [24, -100],
    ],
    size: 19,
  },
  head: [18, -94],
  mouth: [44, -60],
  center: [0, -90],
  dy: 5,
  motion: motion('breathe', 'pounce', 0.45, 0.04),
  anatomy: ['legs', 'jaws'],
  hook: 'the chevroned pill body dipped low between high knees, the long second legs raised as feelers',
});

export default {
  provenance: provenance('content/families/tenebrit/brief.ts', 'T23c', 2),
  arts: [tenebrit, tenebrach],
} satisfies FormArtModule;
