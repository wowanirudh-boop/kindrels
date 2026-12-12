import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, fangs, type XY } from '../../art/plans/arachnid';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, claws, el, form, lw, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'cowlwhip';
/** Mid mahogany red-brown body, ivory hood crescent and leg bands, teal spines, dark umber far side. */
const palette = { base: '#9A4E34', second: '#F0E4C8', accent: '#2FA89C', extra: '#4E2418' };
const r = Math.round;

/** A crescent from tip a to tip b: the outer edge bows `out` to the left of travel, the inner `inn`. */
function crescent(a: XY, b: XY, out: number, inn: number): Prim {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const nx = (b[1] - a[1]) / l;
  const ny = -(b[0] - a[0]) / l;
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  return pa(
    'second',
    `M${a[0]} ${a[1]}Q${r(mx + nx * out * 2)} ${r(my + ny * out * 2)} ${b[0]} ${b[1]}Q${r(mx + nx * inn * 2)} ${r(my + ny * inn * 2)} ${a[0]} ${a[1]}Z`,
  );
}

/**
 * The whip tail: one smooth tapering line along `pts` (no seams), radius `r0` at the base down to
 * 5.2 at the tip, so it reads as a single clean whip.
 */
function whip(pts: XY[], r0: number): Prim[] {
  const n = pts.length - 1;
  const rad = (i: number) => Math.max(5.2, r0 - ((r0 - 5.2) * i) / n);
  return pts.slice(0, -1).map((a, i) => {
    const b = pts[i + 1] as XY;
    return ca('base', a[0], a[1], b[0], b[1], rad(i), rad(i + 1));
  });
}

/**
 * A big spiny pedipalp: a thick femur from the coxa to the elbow, a thick tibia from the elbow to
 * the hand, teal spines raking off both segments and a teal hooked finger. `spine` scales the spines.
 */
function palp(
  fill: 'base' | 'extra',
  coxa: XY,
  elbow: XY,
  hand: XY,
  s: number,
  spine: number,
  hookDeg: number,
): Prim[] {
  const deg = (a: XY, b: XY) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  const at = (a: XY, b: XY, u: number): XY => [r(a[0] + (b[0] - a[0]) * u), r(a[1] + (b[1] - a[1]) * u)];
  const out: Prim[] = [
    ca(fill, coxa[0], coxa[1], elbow[0], elbow[1], 10 * s, 9 * s),
    sub(ca(fill, elbow[0], elbow[1], hand[0], hand[1], 9 * s, 10.5 * s), 0.45),
    ...claws('accent', [hand], 20 * s, hookDeg, 0.6),
  ];
  if (spine > 0)
    out.push(
      ...claws('accent', [at(coxa, elbow, 0.6)], 16 * spine, deg(coxa, elbow) - 90, 0.2),
      ...claws('accent', [at(elbow, hand, 0.45)], 16 * spine, deg(elbow, hand) - 90, 0.2),
    );
  return out;
}

/** A thin forward feeler leg (the first leg pair, used as antennae). */
const feeler = (fill: 'base' | 'extra', pts: XY[]) => aLeg(fill, pts, 5.4);

/** Cowlwhip: low and level, palps folded before the face, feelers probing ahead, whip trailing. */
const cowlwhip = form({
  id: 'cowlwhip',
  family,
  plan: 'arachnid',
  cls: 's',
  surface: 'chitin',
  batch: 'T23c',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...feeler('base', [
        [58, -62],
        [78, -102],
        [104, -116],
      ]),
      ...aLeg(
        'base',
        [
          [36, -44],
          [62, -70],
          [84, -18],
        ],
        5.6,
      ),
      ...aLeg(
        'base',
        [
          [14, -44],
          [8, -72],
          [6, -18],
        ],
        5.6,
      ),
      ...aLeg(
        'base',
        [
          [-8, -42],
          [-34, -66],
          [-56, -18],
        ],
        5.6,
      ),
    ),
    pc('palpF', 'armF', 2, ...palp('base', [62, -54], [92, -82], [96, -48], 0.9, 0, 200)),
    px(
      'tail',
      'tail1',
      3,
      {},
      ...whip(
        [
          [-56, -42],
          [-80, -46],
          [-98, -58],
          [-108, -80],
          [-112, -106],
          [-110, -132],
          [-102, -150],
        ],
        8,
      ),
    ),
    px(
      'abdomen',
      'tail2',
      4,
      { marking: { kind: 'bands', fill: 'extra', n: 4, size: 0.17, angle: 90 } },
      el('base', -22, -40, 40, 20, 2),
      lw('M-6 -56Q-12 -40 -6 -24', 0.5),
      lw('M-22 -58Q-28 -40 -22 -22', 0.5),
      lw('M-38 -56Q-44 -40 -38 -25', 0.5),
    ),
    pc('head', 'body', 5, el('base', 34, -50, 38, 28, -6), crescent([4, -58], [62, -74], 20, 6)),
    pc(
      'legsN',
      'legBN',
      6,
      ...aLeg(
        'base',
        [
          [-2, -32],
          [-40, -60],
          [-76, -5],
        ],
        6.8,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [18, -30],
          [-6, -60],
          [-20, -5],
        ],
        6.8,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [40, -30],
          [64, -60],
          [86, -5],
        ],
        6.8,
        { band: 'second' },
      ),
    ),
    pc(
      'feeler',
      'legFN',
      7,
      ...feeler('base', [
        [64, -56],
        [92, -92],
        [110, -80],
      ]),
    ),
    pc('jaws', 'body', 8, ...fangs('extra', 'accent', 74, -36, 0.85, 14)),
    px('palp', 'armN', 9, { role: 'hook' }, ...palp('base', [66, -42], [102, -66], [100, -26], 1.05, 1, 200)),
  ],
  eyes: {
    style: 'round',
    at: [
      [46, -62],
      [64, -58],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [54, -58],
  mouth: [76, -34],
  center: [0, -50],
  dx: 0,
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'claws', 'tail', 'jaws'],
  hook: 'a big hooded head with large eyes, big spiny palps tipped with teal hooks, and one long thin whip tail',
});

/** The reared body (rotated −30° about the waist), shared by the stage 2 pieces. */
const turn = (deg: number, o: XY) => {
  const t = (deg * Math.PI) / 180;
  return ([x, y]: XY): XY => {
    const u = x - o[0];
    const v = y - o[1];
    return [r(o[0] + u * Math.cos(t) - v * Math.sin(t)), r(o[1] + u * Math.sin(t) + v * Math.cos(t))];
  };
};
const T = turn(-32, [-30, -40]);
const H = T([34, -50]);
const C1 = T([4, -58]);
const C2 = T([62, -74]);

/** Cowlfang: reared up on its hind legs, palps flung open, whip arched high, spraying sour mist. */
const cowlfang = form({
  id: 'cowlfang',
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
      ...feeler('base', [
        [46, -110],
        [62, -160],
        [96, -180],
      ]),
      ...aLeg(
        'base',
        [
          [28, -80],
          [58, -96],
          [76, -16],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [8, -68],
          [6, -96],
          [0, -16],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [-14, -54],
          [-42, -74],
          [-60, -16],
        ],
        6,
      ),
    ),
    pc('palpF', 'armF', 2, ...palp('base', [40, -104], [20, -150], [-6, -176], 1, 0.9, -60)),
    px(
      'tail',
      'tail1',
      3,
      {},
      ...whip(
        [
          [-62, -36],
          [-84, -56],
          [-96, -88],
          [-96, -124],
          [-82, -158],
          [-58, -182],
          [-30, -194],
        ],
        8.5,
      ),
    ),
    px(
      'abdomen',
      'tail2',
      4,
      { marking: { kind: 'bands', fill: 'extra', n: 4, size: 0.17, angle: 60 } },
      el('base', ...T([-22, -40]), 40, 20, -30),
    ),
    pc('head', 'body', 5, el('base', H[0], H[1], 40, 30, -38), crescent(C1, C2, 21, 6)),
    // The vinegar spray: an ivory mist bursting back from the whip base.
    px(
      'spray',
      'tail1',
      6,
      { role: 'feature' },
      ci('second', -94, -34, 13),
      sub(ci('second', -108, -50, 10), 0.4),
      sub(ci('second', -106, -20, 9), 0.4),
    ),
    pc(
      'legsN',
      'legBN',
      7,
      ...aLeg(
        'base',
        [
          [-20, -46],
          [-58, -60],
          [-90, -5],
        ],
        7.2,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [-2, -56],
          [-22, -84],
          [-34, -5],
        ],
        7.2,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [20, -70],
          [52, -88],
          [70, -5],
        ],
        7.2,
        { band: 'second' },
      ),
    ),
    pc(
      'feeler',
      'legFN',
      8,
      ...feeler('base', [
        [58, -100],
        [90, -126],
        [108, -104],
      ]),
    ),
    pc('jaws', 'body', 9, ...fangs('extra', 'accent', ...T([74, -36]), 0.9, 15)),
    px(
      'palp',
      'armN',
      10,
      { role: 'hook' },
      ...palp('base', T([66, -42]) as XY, [92, -140], [104, -182], 1.15, 1.4, -150),
    ),
  ],
  eyes: {
    style: 'round',
    at: [T([46, -62]), T([64, -58])],
    size: 23,
    iris: 'accent',
  },
  head: T([54, -58]),
  mouth: T([76, -34]),
  center: [0, -90],
  dx: 0,
  motion: motion('breathe', 'lunge', 0.6, 0.03),
  anatomy: ['legs', 'claws', 'tail', 'jaws'],
  hook: 'a big hooded head with large eyes, big spiny palps tipped with teal hooks, and one long thin whip tail',
});

export default {
  provenance: provenance('content/families/cowlwhip/brief.ts', 'T23c', 3),
  arts: growingStages([cowlwhip, cowlfang], ['cowlash', 0, 1, 1, -1, 'm']),
} satisfies FormArtModule;
