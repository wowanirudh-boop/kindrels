import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, type XY } from '../../art/plans/arachnid';
import { ca, claws, el, form, lw, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'cowlspin';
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
    ca('base', coxa[0], coxa[1], elbow[0], elbow[1], 9.5 * s, 9 * s),
    sub(ca('base', elbow[0], elbow[1], hand[0], hand[1], 9 * s, 10 * s), 0.45),
    ...claws('accent', [hand], 16 * s, hookDeg, 0.5),
  ];
  if (near) {
    // Spines on the inside of the femur and tibia: the vinegaroon's raking palp teeth.
    const m1: XY = [r((coxa[0] + elbow[0]) / 2), r((coxa[1] + elbow[1]) / 2)];
    const m2: XY = [r((elbow[0] + hand[0]) / 2), r((elbow[1] + hand[1]) / 2)];
    out.push(...claws('accent', [m1, m2], 11 * s, hookDeg + 10, 0.2));
  }
  return out;
}

/** The flat whip-scorpion body in its own frame: abdomen, carapace and the ivory hood crescent. */
function body(T: (p: XY) => XY, tilt: number): { abdomen: Prim[]; head: Prim[] } {
  const A = T([-30, -42]);
  const C = T([30, -44]);
  const seg = (x: number) => {
    const a = T([x, -54]);
    const b = T([x - 4, -40]);
    const c = T([x, -24]);
    return lw(`M${a[0]} ${a[1]}Q${b[0]} ${b[1]} ${c[0]} ${c[1]}`, 0.5);
  };
  return {
    abdomen: [el('base', A[0], A[1], 44, 22, tilt + 3), seg(-12), seg(-28), seg(-44)],
    head: [
      el('base', C[0], C[1], 34, 22, tilt - 4),
      sub(el('base', ...T([56, -42]), 13, 12, tilt), 0.45),
      crescent(T([4, -44]), T([60, -46]), 15, 5),
    ],
  };
}

/** Cowlspin: low, flat and long, palps folded up before the face, whip tail curling up behind. */
const T1 = turn(0, [0, 0]);
const b1 = body(T1, 0);
const cowlspin = form({
  id: 'cowlspin',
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
          [46, -40],
          [74, -72],
          [102, -60],
          [124, -46],
        ],
        5.4,
      ),
      ...aLeg(
        'base',
        [
          [38, -40],
          [56, -70],
          [72, -18],
        ],
        5.6,
      ),
      ...aLeg(
        'base',
        [
          [26, -40],
          [24, -72],
          [16, -18],
        ],
        5.6,
      ),
      ...aLeg(
        'base',
        [
          [12, -40],
          [-14, -70],
          [-36, -18],
        ],
        5.6,
      ),
    ),
    pc('palpF', 'armF', 2, ...palp([56, -44], [66, -72], [86, -70], 0.9, false, 100)),
    px('tail', 'tail1', 3, {}, ...whip([
      [-70, -44],
      [-90, -52],
      [-104, -70],
      [-108, -96],
      [-102, -120],
      [-88, -138],
      [-70, -146],
    ])),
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
          [12, -32],
          [-18, -66],
          [-56, -5],
        ],
        6.6,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [26, -30],
          [16, -64],
          [-4, -5],
        ],
        6.6,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [38, -30],
          [52, -64],
          [70, -5],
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
          [48, -32],
          [68, -58],
          [100, -40],
          [124, -10],
        ],
        5.8,
        { band: 'second' },
      ),
    ),
    px('palp', 'armN', 8, { role: 'hook' }, ...palp([58, -36], [72, -66], [94, -60], 1, true, 105)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [32, -58],
      [44, -58],
    ],
    size: 18,
  },
  head: [40, -52],
  mouth: [62, -36],
  center: [0, -50],
  dx: -6,
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'claws', 'tail'],
  hook: 'big spiny palps raised before the face, tipped with magenta hooks, and a long thin whip tail',
});

/** Cowlfang: rears on its hind legs, palps flung wide and high, whip arched up over the back. */
const T2 = turn(-28, [-34, -40]);
const b2 = body(T2, -28);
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
          [...T2([46, -42])] as XY,
          [80, -128],
          [116, -130],
          [128, -112],
        ],
        5.4,
      ),
      ...aLeg('base', [T2([36, -38]), [52, -94], [62, -18]], 5.6),
      ...aLeg('base', [T2([22, -38]), [20, -86], [10, -18]], 5.6),
      ...aLeg('base', [T2([4, -36]), [-30, -76], [-50, -18]], 5.6),
    ),
    pc('palpF', 'armF', 2, ...palp(T2([56, -46]), [58, -140], [86, -158], 0.95, false, 60)),
    px('tail', 'tail1', 3, {}, ...whip([
      T2([-70, -44]),
      [-96, -60],
      [-110, -88],
      [-108, -118],
      [-92, -142],
      [-66, -156],
      [-38, -158],
      [-14, -150],
    ])),
    px(
      'abdomen',
      'tail2',
      4,
      { marking: { kind: 'bands', fill: 'extra', n: 4, size: 0.16, angle: 62 } },
      ...b2.abdomen,
    ),
    pc('head', 'body', 5, ...b2.head),
    pc(
      'legsN',
      'legBN',
      6,
      ...aLeg('base', [T2([4, -30]), [-30, -62], [-72, -5]], 7, { band: 'second' }),
      ...aLeg('base', [T2([22, -32]), [6, -78], [-20, -5]], 7, { band: 'second' }),
      ...aLeg('base', [T2([36, -34]), [46, -90], [40, -5]], 7, { band: 'second' }),
    ),
    pc(
      'feeler',
      'legFN',
      7,
      ...aLeg('base', [T2([50, -32]), [84, -104], [118, -86], [130, -56]], 6, { band: 'second' }),
    ),
    px(
      'palp',
      'armN',
      8,
      { role: 'hook' },
      ...palp(T2([58, -36]), [92, -132], [118, -150], 1.1, true, 70),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [T2([32, -58]), T2([44, -58])],
    size: 19,
  },
  head: T2([40, -52]),
  mouth: T2([62, -36]),
  center: [0, -80],
  dx: -6,
  motion: motion('breathe', 'lunge', 0.6, 0.03),
  anatomy: ['legs', 'claws', 'tail'],
  hook: 'big spiny palps raised before the face, tipped with magenta hooks, and a long thin whip tail',
});

export default {
  provenance: provenance('content/families/cowlspin/brief.ts', 'T23c', 2),
  arts: [cowlspin, cowlfang],
} satisfies FormArtModule;
