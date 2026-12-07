import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, el, form, jointLeg, lf, lw, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'jinxnip';
/** Bone-pale lilac shell and legs, dusk-violet joints and tips, pale ghost-green algae, bone-white knobs. */
const palette = { base: '#D9D2E8', second: '#62587E', accent: '#BFE6DE', extra: '#F6F3FA' };
type XY = [number, number];
const R = Math.round;

const P2 = (p: XY) => `${R(p[0])} ${R(p[1])}`;

/**
 * The ghost cue: a pale veil of algae trailing from the rear of the shell that frays into `n`
 * curling wisp tips. Attached along a to b (hidden under the shell), pointing along `angle`.
 */
function wispTrail(a: XY, b: XY, len: number, angle: number, n = 3, curl = 0.4): Prim {
  const ang = (angle * Math.PI) / 180;
  const u: XY = [Math.cos(ang), Math.sin(ang)];
  const m: XY = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const w = Math.hypot(a[0] - b[0], a[1] - b[1]);
  const vs = (a[0] - m[0]) * -u[1] + (a[1] - m[1]) * u[0] >= 0 ? 1 : -1;
  const v: XY = [-u[1] * vs, u[0] * vs];
  const at = (off: number, l: number, side = 0): XY => [
    m[0] + v[0] * (off + side) + u[0] * l,
    m[1] + v[1] * (off + side) + u[1] * l,
  ];
  let d = `M${P2(a)}`;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const off = w * 0.36 - w * 0.72 * t;
    const l = len * (1 - 0.32 * t);
    d += `Q${P2(at(off + w * 0.1, l * 0.62, curl * len * 0.05))} ${P2(at(off, l, curl * len * 0.22))}`;
    if (i < n - 1) {
      const off2 = w * 0.36 - w * 0.72 * ((i + 0.5) / (n - 1));
      d += `Q${P2(at(off2 - w * 0.04, l * 0.9, curl * len * 0.12))} ${P2(at(off2, l * 0.55))}`;
    }
  }
  return pa('accent', `${d}Q${P2(at(-w * 0.55, len * 0.4))} ${P2(b)}Z`);
}

/**
 * A segmented spider-crab leg: a thick femur up to a knee high above the shell, a tibia down and
 * out to the ankle, a slim dark tarsus to the pointed tip; violet rings mark each joint.
 */
function leg(h: XY, k: XY, f: XY, r: number): Prim[] {
  const d = Math.sign(f[0] - h[0]) || 1;
  const a: XY = [R(k[0] + (f[0] - k[0]) * 0.62 + d * 8), R(k[1] + (f[1] - k[1]) * 0.6)];
  const tip: XY = [f[0], -1];
  return [
    ca('base', ...h, ...k, r * 1.15, r * 0.9),
    sub(ca('base', ...k, ...a, r * 0.85, Math.max(6, r * 0.66)), 0.45),
    sub(lf('second', ...a, ...tip, Math.max(12, r * 1.25), d * 4), 0.45),
    sub(ci('second', ...k, Math.max(6, r * 0.62)), 0.4),
    sub(ci('second', ...a, Math.max(6, r * 0.55)), 0.4),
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

/** Dusk-violet eye stalks just behind the rostrum, dark against the pale shell. */
const stalks = (a: XY, b: XY, h: number): Prim[] => [
  ca('second', ...a, a[0] + 2, a[1] - h, 7, 6.5),
  ca('second', ...b, b[0] + 4, b[1] - h + 2, 7, 6.5),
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
      'veil',
      'tail1',
      4.5,
      { role: 'feature', surface: 'gel' },
      wispTrail([-74, -66], [-34, -44], 56, 112, 3, 0.7),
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
    pc('eyes', 'head', 6, ...stalks([40, -82], [52, -82], 22)),
    pc('claw', 'armN', 5, ...cheliped([42, -56], [60, -80], [72, -84], 0.9, -20)),
  ],
  eyes: {
    style: 'glow',
    at: [
      [42, -106],
      [58, -102],
    ],
    size: 21,
    iris: 'accent',
    lid: 0.12,
  },
  head: [44, -84],
  mouth: [62, -56],
  center: [-4, -60],
  motion: motion('breathe', 'strike', 0.55, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a pale pear-shaped spider-crab shell on thick arching legs, knees high above it, trailing a pale wisp veil from the shell rear',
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
      'veil',
      'tail1',
      4.5,
      { role: 'feature', surface: 'gel' },
      wispTrail([-98, -74], [-46, -50], 70, 108, 3, 0.7),
    ),
    pc(
      'legsF',
      'legBF',
      1,
      ...leg([-20, -82], [-60, -156], [-84, -2], 10),
      ...leg([12, -86], [58, -152], [84, -2], 10),
    ),
    pc('clawF', 'armF', 2, ...cheliped([20, -108], [14, -164], [26, -206], 1, -100)),
    px('body', 'body', 3, { surface: 'chitin', role: 'hook' }, ...shell(-14, -90, 1.55, -18)),
    pc(
      'legs',
      'legBN',
      4,
      ...leg([-44, -70], [-90, -142], [-100, -2], 11),
      ...leg([-2, -66], [42, -134], [94, -2], 11),
    ),
    pc('eyes', 'head', 6, ...stalks([30, -112], [42, -114], 22)),
    pc('claw', 'armN', 5, ...cheliped([44, -98], [90, -138], [104, -190], 1.15, -66)),
  ],
  eyes: {
    style: 'glow',
    at: [
      [32, -138],
      [48, -138],
    ],
    size: 22,
    iris: 'accent',
    lid: 0.12,
  },
  head: [40, -122],
  mouth: [56, -92],
  center: [-12, -90],
  motion: motion('breathe', 'slam', 0.55, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a pale spider crab rearing on wide-spread arching legs, both long claws raised high, a pale wisp veil trailing from the shell',
  batch: 'T23d',
  k: 0.9,
  dx: 0,
});

export default {
  provenance: provenance('content/families/jinxnip/brief.ts', 'T23d', 4),
  arts: [jinxnip, jinxstilt],
} satisfies FormArtModule;
