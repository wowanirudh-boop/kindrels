import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, carapace, fangs, type XY } from '../../art/plans/arachnid';
import { ca, ci, el, form, lw, mk, motion, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'riftspin';
/** Slate blue-grey stone, white-blue quartz and silk, electric cyan bolas glow. */
const palette = { base: '#66788F', second: '#E4EDF7', accent: '#3FE6F2' };
const rd = (v: number) => Math.round(v * 10) / 10;

/** A hexagonal quartz point from (x, y), `len` long and `w` wide, pointing at `ang` degrees. */
function crystal(x: number, y: number, len: number, w: number, ang: number): Prim[] {
  const a = (ang * Math.PI) / 180;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const F = (u: number, v: number): number[] => [rd(x + u * c - v * s), rd(y + u * s + v * c)];
  const h = w / 2;
  return [
    sub(po('second', ...F(0, -h), ...F(len * 0.7, -h), ...F(len, 0), ...F(len * 0.7, h), ...F(0, h)), 0.5),
    lw(`M${F(len * 0.7, -h).join(' ')}L${F(len * 0.82, 0).join(' ')}L${F(len * 0.1, 0).join(' ')}`, 0.55),
  ];
}

/** The bolas: a white-blue silk line from the leg tip down to a glowing cyan sticky ball. */
function bolas(from: XY, to: XY, r: number): Prim[] {
  return [
    sub(ca('second', from[0], from[1], to[0], to[1], 5.2, 5.2), 0.4),
    el('accent', to[0], to[1], r, r * 1.05, 0),
    mk(ci('second', rd(to[0] - r * 0.3), rd(to[1] - r * 0.35), rd(Math.max(5.5, r * 0.32)))),
  ];
}

/** Knobby bumps along the abdomen rim (the bolas spider's warty back). */
const knobs = (pts: [number, number, number][]): Prim[] =>
  pts.map(([x, y, r]) => sub(ci('base', x, y, r), 0.5));

const leg = (pts: XY[], r: number, near = false) =>
  aLeg('base', pts, r, near ? { band: 'second', claw: 'base' } : {});

/* Riftspin: a small hunched, knobby spider crouched low, three quartz points on its abdomen. */
const riftspin = form({
  id: 'riftspin',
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
      ...leg(
        [
          [42, -52],
          [70, -98],
          [98, -58],
          [106, -12],
        ],
        6,
      ),
      ...leg(
        [
          [32, -50],
          [48, -96],
          [74, -54],
          [82, -12],
        ],
        6,
      ),
      ...leg(
        [
          [10, -52],
          [-24, -94],
          [-60, -56],
          [-72, -12],
        ],
        6,
      ),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { role: 'hook', surface: 'stone' },
      ...crystal(-22, -126, 44, 18, -66),
      ...crystal(-44, -132, 54, 20, -96),
      ...crystal(-70, -118, 40, 16, -132),
      el('base', -38, -86, 56, 48, -12),
      ...knobs([
        [-90, -78, 12],
        [-84, -50, 10],
        [-62, -126, 11],
      ]),
      lw('M-80 -70Q-40 -48 6 -70', 0.6),
    ),
    pc(
      'body',
      'body',
      3,
      ...carapace('base', 26, -56, 27, 20),
      ...fangs('base', 'accent', 48, -44, 0.85, 20),
    ),
    pc(
      'legsN',
      'legBN',
      4,
      ...leg(
        [
          [8, -46],
          [-30, -100],
          [-72, -52],
          [-88, -5],
        ],
        7.4,
        true,
      ),
      ...leg(
        [
          [16, -42],
          [-4, -92],
          [-34, -46],
          [-44, -5],
        ],
        7.4,
        true,
      ),
      ...leg(
        [
          [30, -42],
          [40, -94],
          [64, -46],
          [70, -5],
        ],
        7.4,
        true,
      ),
      ...leg(
        [
          [40, -46],
          [72, -104],
          [104, -52],
          [112, -5],
        ],
        7.4,
        true,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [40, -64],
      [53, -61],
    ],
    size: 19,
    iris: 'accent',
  },
  head: [42, -60],
  mouth: [54, -28],
  center: [-20, -80],
  dx: -6,
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a hunched knobby abdomen crowned by three pale quartz points',
});

/* Riftweave: rears up on its back legs, one front leg raised high, swinging a glowing bolas. */
const riftweave = form({
  id: 'riftweave',
  family,
  plan: 'arachnid',
  cls: 'm',
  surface: 'chitin',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg(
        [
          [30, -96],
          [56, -138],
          [80, -110],
          [86, -70],
        ],
        6,
      ),
      ...leg(
        [
          [18, -88],
          [36, -132],
          [62, -84],
          [70, -12],
        ],
        6,
      ),
      ...leg(
        [
          [-4, -86],
          [-36, -128],
          [-62, -80],
          [-74, -12],
        ],
        6,
      ),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { role: 'hook', surface: 'stone' },
      ...crystal(-34, -164, 50, 20, -72),
      ...crystal(-58, -168, 62, 22, -100),
      ...crystal(-84, -152, 50, 18, -132),
      ...crystal(-6, -150, 34, 16, -48),
      el('base', -54, -118, 58, 52, -24),
      ...knobs([
        [-98, -90, 12],
        [-80, -70, 10],
      ]),
      lw('M-96 -104Q-56 -78 -8 -104', 0.6),
    ),
    pc(
      'body',
      'body',
      3,
      ...carapace('base', 14, -94, 28, 21, -22),
      ...fangs('base', 'accent', 36, -86, 0.85, 20),
    ),
    pc(
      'legsN',
      'legBN',
      4,
      ...leg(
        [
          [-6, -80],
          [-46, -122],
          [-82, -64],
          [-94, -5],
        ],
        7.4,
        true,
      ),
      ...leg(
        [
          [2, -78],
          [-12, -126],
          [-34, -64],
          [-38, -5],
        ],
        7.4,
        true,
      ),
      ...leg(
        [
          [18, -80],
          [44, -126],
          [58, -64],
          [54, -5],
        ],
        7.4,
        true,
      ),
    ),
    px(
      'bolas',
      'legFN',
      5,
      { role: 'feature' },
      ...leg(
        [
          [30, -100],
          [58, -168],
          [90, -196],
          [104, -178],
        ],
        7.4,
        true,
      ),
      ...bolas([104, -178], [100, -54], 19),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [26, -104],
      [39, -99],
    ],
    size: 19,
    iris: 'accent',
  },
  head: [28, -100],
  mouth: [42, -66],
  center: [-30, -110],
  dx: -4,
  motion: motion('breathe', 'pounce', 0.5, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'rears on its back legs with a four-crystal cluster, one front leg raised to swing a glowing cyan bolas',
});

/* Riftloom: hangs under a silk bridge strung between two crystal anchors, swinging two bolas. */
const LINE = -214;
const riftloom = form({
  id: 'riftloom',
  family,
  plan: 'arachnid',
  cls: 'l',
  surface: 'chitin',
  palette,
  pieces: [
    px(
      'bridge',
      'crest',
      0,
      { role: 'feature', surface: 'stone' },
      sub(ca('second', -96, LINE, 96, LINE, 5.4, 5.4), 0.4),
      ...crystal(-100, LINE - 4, 22, 16, -100),
      ...crystal(-98, LINE + 6, 26, 14, 70),
      ...crystal(100, LINE - 4, 22, 16, -80),
      ...crystal(98, LINE + 6, 26, 14, 110),
      el('base', -100, LINE, 14, 12, 0),
      el('base', 100, LINE, 14, 12, 0),
    ),
    pc(
      'legsF',
      'legBF',
      1,
      ...leg(
        [
          [-10, -150],
          [-34, -186],
          [-54, LINE + 2],
        ],
        6,
      ),
      ...leg(
        [
          [10, -150],
          [34, -186],
          [48, LINE + 2],
        ],
        6,
      ),
      ...leg(
        [
          [30, -136],
          [60, -150],
          [74, -124],
        ],
        6,
      ),
      ...bolas([74, -124], [100, -74], 18),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { role: 'hook', surface: 'stone' },
      ...crystal(-46, -152, 66, 22, -118),
      ...crystal(-50, -150, 70, 24, -150),
      ...crystal(-50, -146, 62, 22, 176),
      ...crystal(-48, -142, 48, 18, 136),
      el('base', -40, -148, 56, 50, -8),
      sub(el('second', -58, -154, 26, 28, -20), 0.5),
      ...knobs([
        [-4, -186, 11],
        [-34, -194, 11],
        [-8, -108, 10],
      ]),
    ),
    pc(
      'body',
      'body',
      3,
      ...carapace('base', 26, -142, 30, 22, 8),
      ...fangs('base', 'accent', 50, -130, 0.9, 20),
    ),
    pc(
      'legsN',
      'legBN',
      4,
      ...leg(
        [
          [-4, -156],
          [-20, -192],
          [-28, LINE + 2],
        ],
        7.4,
        true,
      ),
      ...leg(
        [
          [16, -156],
          [54, -186],
          [76, LINE + 2],
        ],
        7.4,
        true,
      ),
      ...leg(
        [
          [10, -128],
          [-14, -100],
          [-36, -104],
        ],
        7.4,
        true,
      ),
      ...bolas([-36, -104], [-92, -76], 20),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [40, -150],
      [53, -146],
    ],
    size: 19,
    iris: 'accent',
  },
  head: [42, -146],
  mouth: [56, -114],
  center: [0, -150],
  motion: motion('hover', 'slam', 0.4, 0.02),
  anatomy: ['legs', 'jaws'],
  hook: 'a split geode abdomen bristling with large quartz crystals, hung under a silk bridge and swinging two glowing bolas',
});

export default {
  provenance: provenance('content/families/riftspin/brief.ts', 'T23c', 2),
  arts: [riftspin, riftweave, riftloom],
} satisfies FormArtModule;
