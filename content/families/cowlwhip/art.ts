import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, fangs, type XY } from '../../art/plans/arachnid';
import { ca, claws, el, form, lw, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'cowlwhip';
/** Near-black wine body, ivory hood crescent and leg bands, magenta palp spines, dusky lilac segments. */
const palette = { base: '#3B2443', second: '#EFE4CC', accent: '#D24C9C', extra: '#7D5E8C' };
const r = Math.round;

/** A rotation by `deg` about `o` (negative lifts the front), applied to body-frame points. */
const turn =
  (deg: number, o: XY) =>
  ([x, y]: XY): XY => {
    const t = (deg * Math.PI) / 180;
    const u = x - o[0];
    const v = y - o[1];
    return [r(o[0] + u * Math.cos(t) - v * Math.sin(t)), r(o[1] + u * Math.sin(t) + v * Math.cos(t))];
  };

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

/** The whip tail: a chain of thin capsules tapering from 6.5 to 5.2 along `pts`. */
function whip(pts: XY[]): Prim[] {
  const out: Prim[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i] as XY;
    const b = pts[i + 1] as XY;
    const ra = Math.max(5.2, 6.8 - i * 0.35);
    const seg = ca('base', a[0], a[1], b[0], b[1], ra, Math.max(5.2, ra - 0.35));
    out.push(i ? sub(seg, 0.4) : seg);
  }
  return out;
}

/**
 * A spiny raised pedipalp: a thick femur from the coxa to the elbow, a thick hooked tibia from the
 * elbow to the hand, magenta spines along the inner edge and a magenta hooked finger.
 */
function palp(coxa: XY, elbow: XY, hand: XY, s: number, near: boolean, hookDeg: number): Prim[] {
  const out: Prim[] = [
    ca('base', coxa[0], coxa[1], elbow[0], elbow[1], 9 * s, 8 * s),
    sub(ca('base', elbow[0], elbow[1], hand[0], hand[1], 8 * s, 9.5 * s), 0.45),
    ...claws('accent', [hand], 20 * s, hookDeg, 0.6),
  ];
  if (near) {
    // Spines: forward off the femur and up off the tibia, the vinegaroon's raking palp teeth.
    const deg = (a: XY, b: XY) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
    const at = (a: XY, b: XY, u: number): XY => [r(a[0] + (b[0] - a[0]) * u), r(a[1] + (b[1] - a[1]) * u)];
    out.push(
      ...claws('accent', [at(coxa, elbow, 0.6)], 15 * s, deg(coxa, elbow) + 90, -0.2),
      ...claws('accent', [at(elbow, hand, 0.5)], 15 * s, deg(elbow, hand) - 90, 0.2),
    );
  }
  return out;
}

/** The flat whip-scorpion body in its own frame: abdomen, carapace and the ivory hood crescent. */
function body(T: (p: XY) => XY, tilt: number): { abdomen: Prim[]; head: Prim[] } {
  const A = T([-20, -38]);
  const C = T([26, -42]);
  const seg = (x: number) => {
    const a = T([x, -54]);
    const b = T([x - 5, -38]);
    const c = T([x, -22]);
    return lw(`M${a[0]} ${a[1]}Q${b[0]} ${b[1]} ${c[0]} ${c[1]}`, 0.5);
  };
  return {
    abdomen: [el('base', A[0], A[1], 36, 19, tilt + 3), seg(-4), seg(-18), seg(-32)],
    head: [
      el('base', C[0], C[1], 34, 24, tilt - 4),
      sub(el('base', ...T([54, -42]), 13, 12, tilt), 0.45),
      crescent(T([-8, -42]), T([48, -54]), 22, 6),
    ],
  };
}

/** Cowlwhip: low, flat and long, palps folded up before the face, whip tail trailing behind. */
const T1 = turn(0, [0, 0]);
const b1 = body(T1, 0);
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
      ...aLeg(
        'base',
        [
          [56, -44],
          [80, -70],
          [100, -68],
          [114, -56],
        ],
        5.4,
      ),
      ...aLeg(
        'base',
        [
          [38, -38],
          [62, -64],
          [82, -16],
        ],
        5.6,
      ),
      ...aLeg(
        'base',
        [
          [22, -38],
          [22, -66],
          [24, -16],
        ],
        5.6,
      ),
      ...aLeg(
        'base',
        [
          [4, -36],
          [-22, -62],
          [-40, -16],
        ],
        5.6,
      ),
    ),
    pc('palpF', 'armF', 2, ...palp([54, -46], [56, -112], [88, -124], 1, false, 110)),
    px(
      'tail',
      'tail1',
      3,
      {},
      ...whip([
        [-50, -40],
        [-68, -44],
        [-84, -56],
        [-96, -74],
        [-104, -98],
        [-108, -124],
        [-108, -148],
      ]),
    ),
    px(
      'abdomen',
      'tail2',
      4,
      { marking: { kind: 'bands', fill: 'extra', n: 4, size: 0.16, angle: 90 } },
      ...b1.abdomen,
    ),
    pc('head', 'body', 5, ...b1.head),
    pc(
      'legsN',
      'legBN',
      6,
      ...aLeg(
        'base',
        [
          [2, -30],
          [-36, -58],
          [-74, -5],
        ],
        6.6,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [20, -28],
          [-6, -56],
          [-24, -5],
        ],
        6.6,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [38, -28],
          [66, -54],
          [88, -5],
        ],
        6.6,
        { band: 'second' },
      ),
    ),
    pc(
      'feeler',
      'legFN',
      7,
      ...aLeg(
        'base',
        [
          [62, -34],
          [86, -56],
          [104, -46],
          [114, -26],
        ],
        5.8,
        { band: 'second' },
      ),
    ),
    px('palp', 'armN', 8, { role: 'hook' }, ...palp([64, -36], [78, -92], [110, -96], 1.1, true, 110)),
    // Chelicerae with magenta fangs jutting below the face, in front of the palp bases.
    pc('jaws', 'body', 9, ...fangs('extra', 'accent', ...T1([76, -38]), 0.9, 16)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [48, -54],
      [59, -51],
    ],
    size: 18,
  },
  head: [50, -50],
  mouth: [68, -34],
  center: [0, -45],
  dx: 0,
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'claws', 'tail', 'jaws'],
  hook: 'big spiny palps raised before the face, tipped with magenta hooks, and a long thin whip tail',
});

/** Cowlfang: rears on its hind legs, palps flung wide and high, whip arched up behind. */
const T2 = turn(-30, [-40, -36]);
const b2 = body(T2, -30);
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
      ...aLeg(
        'base',
        [
          [40, -94],
          [70, -126],
          [96, -134],
          [112, -124],
        ],
        5.6,
      ),
      ...aLeg(
        'base',
        [
          [27, -77],
          [56, -100],
          [72, -16],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [13, -69],
          [14, -98],
          [8, -16],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [-2, -58],
          [-30, -84],
          [-48, -16],
        ],
        6,
      ),
    ),
    pc('palpF', 'armF', 2, ...palp([36, -92], [22, -160], [52, -186], 1.1, false, 90)),
    px(
      'tail',
      'tail1',
      3,
      {},
      ...whip([
        [-50, -35],
        [-64, -60],
        [-74, -90],
        [-84, -118],
        [-94, -140],
        [-106, -152],
      ]),
    ),
    px(
      'abdomen',
      'tail2',
      4,
      { marking: { kind: 'bands', fill: 'extra', n: 4, size: 0.16, angle: 60 } },
      ...b2.abdomen,
    ),
    pc('head', 'body', 5, ...b2.head),
    pc(
      'legsN',
      'legBN',
      6,
      ...aLeg(
        'base',
        [
          [-1, -52],
          [-50, -66],
          [-84, -5],
        ],
        7.2,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [16, -59],
          [-16, -74],
          [-34, -5],
        ],
        7.2,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [32, -68],
          [64, -92],
          [82, -5],
        ],
        7.2,
        { band: 'second' },
      ),
    ),
    pc(
      'feeler',
      'legFN',
      7,
      ...aLeg(
        'base',
        [
          [49, -85],
          [80, -104],
          [102, -90],
          [114, -64],
        ],
        6,
        { band: 'second' },
      ),
    ),
    px('palp', 'armN', 8, { role: 'hook' }, ...palp([51, -86], [84, -140], [114, -146], 1.25, true, 105)),
    pc('jaws', 'body', 9, ...fangs('extra', 'accent', ...T2([76, -38]), 0.95, 16)),
  ],
  eyes: {
    style: 'bead',
    at: [T2([48, -54]), T2([59, -51])],
    size: 19,
  },
  head: T2([50, -50]),
  mouth: T2([68, -34]),
  center: [0, -80],
  dx: 0,
  motion: motion('breathe', 'lunge', 0.6, 0.03),
  anatomy: ['legs', 'claws', 'tail', 'jaws'],
  hook: 'big spiny palps raised before the face, tipped with magenta hooks, and a long thin whip tail',
});

export default {
  provenance: provenance('content/families/cowlwhip/brief.ts', 'T23c', 2),
  arts: [cowlwhip, cowlfang],
} satisfies FormArtModule;
