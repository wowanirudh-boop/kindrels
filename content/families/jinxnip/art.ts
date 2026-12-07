import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, el, form, jointLeg, lf, lw, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'jinxnip';
/** Bone-pale lilac shell and legs, dusk-violet joints and tips, pale ghost-green algae, bone-white knobs. */
const palette = { base: '#D9D2E8', second: '#62587E', accent: '#A6D9CF', extra: '#F6F3FA' };
type XY = [number, number];
const R = Math.round;

/** A pale strand of trailing algae from (x, y) along angle `a` (degrees), curling by `turn`. */
function wisp(x: number, y: number, a: number, len: number, turn: number, w: number): Prim {
  const A = (a * Math.PI) / 180;
  const T = (turn * Math.PI) / 180;
  const at = (d: number, ang: number, o: XY): XY => [o[0] + Math.cos(ang) * d, o[1] + Math.sin(ang) * d];
  const n = A + Math.PI / 2;
  const c1 = at(len * 0.45, A, [x, y]);
  const c2 = at(len * 0.4, A + T, c1);
  const tip = at(len * 0.34, A - T * 0.9, c2);
  const off = (p: XY, k: number) => `${R(p[0] + Math.cos(n) * k)} ${R(p[1] + Math.sin(n) * k)}`;
  return sub(
    pa(
      'accent',
      `M${off([x, y], w)}C${off(c1, w * 0.85)} ${off(c2, w * 0.5)} ${off(tip, 0)}C${off(c2, -w * 0.4)} ${off(c1, -w * 1.1)} ${off([x, y], -w)}Z`,
    ),
    0.45,
  );
}

/** A thick spider-crab leg: hip, a knee high above the shell, a long shin and a dark pointed tip. */
function leg(h: XY, k: XY, f: XY, r: number): Prim[] {
  const a: XY = [R(k[0] + (f[0] - k[0]) * 0.72), R(k[1] + (f[1] - k[1]) * 0.72)];
  return [
    ca('base', ...h, ...k, r * 1.2, r * 0.8),
    sub(ca('base', ...k, ...a, r * 0.85, Math.max(6, r * 0.6)), 0.45),
    sub(lf('second', ...a, ...f, Math.max(12, r * 1.5), f[0] > k[0] ? -3 : 3), 0.45),
  ];
}

/** A long slender cheliped through shoulder, elbow and wrist, a narrow palm and two violet fingers. */
function cheliped(sh: XY, el0: XY, wr: XY, s: number, a: number): Prim[] {
  const t = (a * Math.PI) / 180;
  const u: XY = [Math.cos(t), Math.sin(t)];
  const at = (f: number, g: number): XY => [
    R(wr[0] + (u[0] * f - u[1] * g) * s),
    R(wr[1] + (u[1] * f + u[0] * g) * s),
  ];
  return [
    ...jointLeg('base', [sh, el0, wr], 8 * s, { knees: true }),
    el('base', ...at(16, 0), 20 * s, 11 * s, a),
    sub(lf('second', ...at(26, 5), ...at(54, 4), Math.max(12, 11 * s), -3), 0.45),
    sub(lf('second', ...at(26, -6), ...at(50, -12), Math.max(12, 10 * s), 3), 0.45),
  ];
}

/**
 * The pear-shaped spider-crab shell, tilted by `rot` about (cx, cy): broad and round behind,
 * narrowing to a forked rostrum in front, with bone-white tubercles and a violet underside.
 */
function shell(cx: number, cy: number, s: number, rot: number): Prim[] {
  const t = (rot * Math.PI) / 180;
  const P = (x: number, y: number) => {
    const X = x * s;
    const Y = y * s;
    return `${R(cx + X * Math.cos(t) - Y * Math.sin(t))} ${R(cy + X * Math.sin(t) + Y * Math.cos(t))}`;
  };
  const Q = (x: number, y: number): XY => P(x, y).split(' ').map(Number) as XY;
  return [
    pa(
      'base',
      `M${P(-62, 4)}C${P(-66, -38)} ${P(-22, -46)} ${P(10, -32)}L${P(46, -18)}L${P(70, -24)}L${P(56, -10)}L${P(72, -4)}L${P(44, 2)}C${P(28, 22)} ${P(-40, 30)} ${P(-62, 4)}Z`,
    ),
    sub(el('second', ...Q(-8, 14), 40 * s, 12 * s, rot), 0.4),
    ...(
      [
        [-36, -22, 7],
        [-14, -28, 6.5],
        [-44, -4, 6],
        [8, -18, 6],
      ] as const
    ).map(([x, y, r]) => sub(ci('extra', ...Q(x, y), Math.max(5.5, r * s)), 0.4)),
    lw(`M${P(-30, -34)}Q${P(-16, -8)} ${P(-34, 14)}`, 0.5),
  ];
}

/** Short eye stalks just behind the rostrum. */
const stalks = (a: XY, b: XY, h: number): Prim[] => [
  ca('base', ...a, a[0] + 2, a[1] - h, 6.5, 6),
  ca('base', ...b, b[0] + 4, b[1] - h + 2, 6.5, 6),
];

const jinxnip = form({
  id: 'jinxnip',
  family,
  plan: 'crustacean',
  cls: 'xs',
  palette,
  surface: 'chitin',
  pieces: [
    px(
      'algae',
      'tail1',
      5.5,
      { role: 'feature', surface: 'gel' },
      wisp(-70, -124, 98, 76, -55, 8),
      wisp(-66, -64, 124, 50, 50, 8.5),
    ),
    pc(
      'legsF',
      'legBF',
      1,
      ...leg([-16, -64], [-42, -136], [-60, -2], 9.5),
      ...leg([16, -64], [44, -134], [66, -2], 9.5),
    ),
    pc('clawF', 'armF', 2, ...cheliped([40, -62], [52, -96], [62, -104], 0.85, -36)),
    px('body', 'body', 3, { surface: 'chitin', role: 'hook' }, ...shell(-6, -62, 1.2, -4)),
    pc(
      'legs',
      'legBN',
      4,
      ...leg([-34, -52], [-70, -124], [-92, -2], 10.5),
      ...leg([6, -50], [50, -120], [80, -2], 10.5),
    ),
    pc('eyes', 'head', 6, ...stalks([40, -82], [52, -82], 18)),
    pc('claw', 'armN', 5, ...cheliped([42, -56], [60, -80], [72, -84], 0.9, -20)),
  ],
  eyes: {
    style: 'round',
    at: [
      [42, -104],
      [57, -100],
    ],
    size: 19,
    iris: 'accent',
  },
  head: [44, -84],
  mouth: [62, -56],
  center: [-4, -60],
  motion: motion('breathe', 'strike', 0.55, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a pale pear-shaped spider-crab shell on thick arching legs, knees high above it, trailing pale algae',
  batch: 'T23d',
  dx: 0,
});

const jinxstilt = form({
  id: 'jinxstilt',
  family,
  plan: 'crustacean',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    px(
      'algae',
      'tail1',
      5.5,
      { role: 'feature', surface: 'gel' },
      wisp(-96, -142, 98, 90, -55, 9),
      wisp(90, -138, 84, 70, 55, 8.5),
      wisp(-74, -74, 118, 54, 50, 9),
    ),
    pc(
      'legsF',
      'legBF',
      1,
      ...leg([-20, -82], [-60, -156], [-84, -2], 10),
      ...leg([12, -86], [58, -152], [84, -2], 10),
    ),
    pc('clawF', 'armF', 2, ...cheliped([20, -108], [14, -164], [26, -206], 1, -100)),
    px('body', 'body', 3, { surface: 'chitin', role: 'hook' }, ...shell(-14, -88, 1.4, -18)),
    pc(
      'legs',
      'legBN',
      4,
      ...leg([-44, -70], [-96, -142], [-112, -2], 11),
      ...leg([-2, -66], [42, -134], [104, -2], 11),
    ),
    pc('eyes', 'head', 6, ...stalks([30, -112], [42, -114], 18)),
    pc('claw', 'armN', 5, ...cheliped([44, -98], [90, -138], [104, -190], 1.15, -66)),
  ],
  eyes: {
    style: 'round',
    at: [
      [32, -134],
      [47, -134],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [40, -122],
  mouth: [56, -92],
  center: [-12, -90],
  motion: motion('breathe', 'slam', 0.55, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a pale spider crab rearing on wide-spread arching legs, both long claws raised high, trailing pale algae',
  batch: 'T23d',
  k: 0.9,
  dx: 0,
});

export default {
  provenance: provenance('content/families/jinxnip/brief.ts', 'T23d', 3),
  arts: [jinxnip, jinxstilt],
} satisfies FormArtModule;
