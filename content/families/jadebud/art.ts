import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  jointLeg,
  lf,
  ln,
  lw,
  motion,
  pa,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'jadebud';
/** Jade leaf green, deep green legs and veins, moon-gold glow on the veins, amber eyespot centre. */
const palette = { base: '#6CB86F', second: '#2F5E45', accent: '#FFF0B0', extra: '#F2B23A' };
/** The ghost branch: a bleached skeleton leaf, slate veins, lilac glow, mint wisps. */
const ghost = { base: '#D9DDC8', second: '#55604E', accent: '#D8CCF4', extra: '#8EF2C4' };
type XY = [number, number];
type S = 'base' | 'second' | 'accent' | 'extra';
const R = (v: number) => Math.round(v);
const rad = (a: number) => (a * Math.PI) / 180;

/** A long sweeping antenna: a thin tube from the head curving back over the body. */
const antenna = (pts: XY[], r = 5): Prim =>
  pa('second', tube(pts.map(([x, y], i) => [x, y, Math.max(r, r + 2 - i)])));

/** The big jumping hind leg: a broad spined femur, a slim tibia down to the ground and a foot. */
function hind(hip: XY, knee: XY, foot: XY, w: number, t = 7, fill: S = 'base'): Prim[] {
  const d = foot[0] < knee[0] ? -1 : 1;
  const spines = [0.3, 0.55, 0.8].map((u) => {
    const x = knee[0] + (foot[0] - knee[0]) * u;
    const y = knee[1] + (foot[1] - knee[1]) * u;
    return sub(lf(fill, R(x), R(y), R(x - d * 12), R(y - 6), R(t * 1.45), 0), 0.4);
  });
  return [
    lf('base', ...hip, ...knee, w, -6),
    lw(`M${hip[0]} ${hip[1]}L${R(hip[0] * 0.3 + knee[0] * 0.7)} ${R(hip[1] * 0.3 + knee[1] * 0.7)}`, 0.6),
    ca(fill, ...knee, ...foot, t, R(t * 0.86)),
    ...spines,
    sub(ca(fill, foot[0], foot[1], foot[0] + d * 18, -6, R(t * 0.86), R(t * 0.72)), 0.45),
    ...claws(fill, [[foot[0] + d * 20, -6]], 10, d === 1 ? 10 : 170, 0.2),
  ];
}

/** A small walking leg with a knee and a hooked foot. */
const walk = (pts: XY[], r = 6, fill: S = 'base'): Prim[] =>
  jointLeg(fill, pts, r, { knees: true, hook: fill });

/** A leaf wing: a leaf blade with a midrib, side veins and glowing gold vein-dots (`skel` leaves only veins). */
function wing(a: XY, b: XY, w: number, bend: number, dots: number, skel = false): Prim[] {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const at = (t: number, o: number): XY => [
    R(a[0] + Math.cos(ang) * len * t - Math.sin(ang) * o),
    R(a[1] + Math.sin(ang) * len * t + Math.cos(ang) * o),
  ];
  const out: Prim[] = [skel ? sub(lf('base', ...a, ...b, w, bend), 0.5) : lf('base', ...a, ...b, w, bend)];
  out.push(lw(`M${at(0.04, 0).join(' ')}L${at(0.86, bend * 0.2).join(' ')}`, 0.8));
  for (const t of [0.25, 0.45, 0.65, 0.82]) {
    const s = w * 0.3 * Math.sin(Math.PI * (t + 0.1));
    out.push(lw(`M${at(t, 0).join(' ')}L${at(t + 0.1, s).join(' ')}`, 0.55));
    out.push(lw(`M${at(t, 0).join(' ')}L${at(t + 0.1, -s).join(' ')}`, 0.55));
  }
  for (let i = 0; i < dots; i++) {
    const t = 0.3 + (0.55 * i) / Math.max(1, dots - 1);
    out.push(sub(ci('accent', ...at(t + 0.06, (i % 2 ? -1 : 1) * w * 0.2), 9), 0.4));
  }
  return out;
}

/** The tall katydid face: a vertical oval head with a jaw plate. */
const head = (x: number, y: number, r: number): Prim[] => [
  el('base', x, y, r * 0.86, r * 1.1, -12),
  sub(el('second', R(x + r * 0.32), R(y + r * 0.82), R(r * 0.34), R(r * 0.3), -12), 0.45),
  ln(
    `M${R(x + r * 0.1)} ${R(y + r * 0.55)}Q${R(x + r * 0.45)} ${R(y + r * 0.7)} ${R(x + r * 0.62)} ${R(y + r * 0.5)}`,
  ),
];

/** Thorax and abdomen: a segmented body with a saddle shield (pronotum). */
const body = (x: number, y: number, rx: number, ry: number, rot: number): Prim[] => [
  el('base', x, y, rx, ry, rot),
  ...[-0.5, -0.2, 0.1].map((t) =>
    lw(
      `M${R(x + rx * t)} ${R(y - ry * 0.85)}Q${R(x + rx * (t - 0.08))} ${R(y)} ${R(x + rx * t)} ${R(y + ry * 0.85)}`,
      0.5,
    ),
  ),
  sub(el('base', R(x + rx * 0.62), R(y - ry * 0.25), R(rx * 0.36), R(ry * 0.8), rot - 8), 0.5),
];

/** A ghost wisp trailing from a skeleton-leaf wing tip. */
function wisp(x: number, y: number, a: number, len: number, turn: number, w: number): Prim {
  const A = rad(a);
  const T = rad(turn);
  const step = (d: number, g: number, o: XY): XY => [o[0] + Math.cos(g) * d, o[1] + Math.sin(g) * d];
  const c1 = step(len * 0.45, A, [x, y]);
  const c2 = step(len * 0.4, A + T, c1);
  const tip = step(len * 0.3, A - T, c2);
  const n = A + Math.PI / 2;
  const off = (p: XY, k: number) => `${R(p[0] + Math.cos(n) * k)} ${R(p[1] + Math.sin(n) * k)}`;
  return sub(
    pa(
      'extra',
      `M${off([x, y], w)}C${off(c1, w * 0.8)} ${off(c2, w * 0.5)} ${off(tip, 0)}C${off(c2, -w * 0.4)} ${off(c1, -w)} ${off([x, y], -w)}Z`,
    ),
    0.45,
  );
}

const leafy = { surface: 'matte' } as const;
const shell = { surface: 'chitin' } as const;

/* Stage 1: a wingless nymph crouched low on huge jumping legs, antennae swept back. */
const jadebud = form({
  id: 'jadebud',
  family,
  plan: 'insect',
  cls: 'xs',
  palette,
  surface: 'chitin',
  pieces: [
    px(
      'antennae',
      'earN',
      0,
      shell,
      antenna([
        [60, -116],
        [30, -150],
        [-30, -168],
        [-90, -150],
      ]),
      antenna([
        [66, -112],
        [56, -156],
        [10, -186],
        [-40, -196],
      ]),
    ),
    px(
      'legsF',
      'legFF',
      1,
      shell,
      ...walk([
        [20, -54],
        [36, -30],
        [30, -6],
      ]),
      ...hind([-30, -62], [-62, -112], [-96, -6], 26),
    ),
    px(
      'body',
      'body',
      3,
      { ...shell, belly: { fill: 'second', depth: 0.22 } },
      ...body(-10, -64, 52, 32, -8),
      ...wing([-2, -84], [-50, -104], 30, 4, 3),
      sub(ci('accent', 30, -66, 7), 0.4),
      sub(ci('accent', -40, -52, 7), 0.4),
    ),
    px(
      'legs',
      'legFN',
      4,
      { ...shell, role: 'hook' },
      ...hind([-16, -56], [-48, -104], [-70, -6], 30),
      ...walk([
        [34, -52],
        [56, -32],
        [52, -6],
      ]),
    ),
    px('head', 'head', 5, shell, ...head(62, -86, 32)),
  ],
  eyes: {
    style: 'round',
    at: [
      [60, -98],
      [80, -96],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [62, -86],
  mouth: [80, -56],
  center: [-10, -64],
  motion: motion('breathe', 'pounce', 0.55, 0.035),
  anatomy: ['legs', 'jaws'],
  hook: 'huge spined jumping legs and long swept-back antennae on a jade nymph with two glowing wing buds',
  dx: 10,
});

/* Stage 2: the adult stands tall with leaf wings folded into a roof over its back. */
const jadespine = form({
  id: 'jadespine',
  family,
  plan: 'insect',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    px(
      'antennae',
      'earN',
      0,
      shell,
      antenna(
        [
          [78, -170],
          [70, -220],
          [20, -246],
          [-50, -240],
        ],
        7,
      ),
      antenna(
        [
          [84, -166],
          [110, -214],
          [96, -250],
          [60, -264],
        ],
        7,
      ),
    ),
    px(
      'legsF',
      'legFF',
      1,
      shell,
      ...walk(
        [
          [40, -96],
          [62, -60],
          [58, -6],
        ],
        8,
      ),
      ...hind([-30, -100], [-70, -168], [-110, -6], 30, 8.5),
    ),
    px(
      'body',
      'body',
      2,
      { ...shell, belly: { fill: 'second', depth: 0.25 } },
      ...body(4, -104, 62, 30, -14),
    ),
    px('wings', 'wingN', 3, { ...leafy, role: 'hook' }, ...wing([48, -128], [-130, -94], 70, 14, 4)),
    px(
      'legs',
      'legFN',
      4,
      shell,
      ...hind([-10, -96], [-50, -176], [-80, -6], 34, 8.5),
      ...walk(
        [
          [56, -98],
          [86, -64],
          [84, -6],
        ],
        8,
      ),
    ),
    px('head', 'head', 5, shell, ...head(82, -138, 34)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [80, -150],
      [101, -148],
    ],
    size: 23,
    iris: 'extra',
    lidFill: 'base',
  },
  head: [82, -138],
  mouth: [100, -106],
  center: [-10, -110],
  motion: motion('breathe', 'strike', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'a leaf wing folded like a roof over its back, veins dotted with glowing gold',
  k: 0.86,
  dx: 14,
});

/* Stage 3: it rears up and throws its leaf wings open in a fan, showing gold-ringed eyespots. */
const jadebloom = form({
  id: 'jadebloom',
  family,
  plan: 'insect',
  cls: 'l',
  palette,
  surface: 'chitin',
  pieces: [
    px(
      'antennae',
      'earN',
      0,
      shell,
      antenna(
        [
          [44, -196],
          [70, -240],
          [110, -262],
          [140, -250],
        ],
        8,
      ),
      antenna(
        [
          [50, -194],
          [96, -226],
          [140, -222],
          [160, -200],
        ],
        8,
      ),
    ),
    px('wingsF', 'wingF', 1, leafy, ...wing([-20, -130], [-70, -280], 74, -12, 3)),
    px('legsF', 'legFF', 2, shell, ...hind([-40, -70], [-96, -120], [-120, -6], 32, 9.5)),
    px(
      'wings',
      'wingN',
      3,
      { ...leafy, role: 'hook' },
      ...wing([-14, -120], [-150, -226], 76, 16, 3),
      sub(ci('extra', -88, -184, 24), 0.45),
      sub(ci('accent', -88, -184, 14), 0.4),
      sub(ci('extra', -46, -234, 18), 0.45),
      sub(ci('accent', -46, -234, 10), 0.4),
    ),
    px(
      'body',
      'body',
      4,
      { ...shell, belly: { fill: 'second', depth: 0.25 } },
      ...body(-10, -110, 66, 34, -40),
    ),
    px(
      'legs',
      'legFN',
      5,
      shell,
      ...hind([-30, -76], [-80, -130], [-80, -6], 38, 9.5),
      ...walk(
        [
          [10, -128],
          [34, -84],
          [40, -6],
        ],
        9.5,
      ),
      ...walk(
        [
          [28, -150],
          [64, -150],
          [84, -176],
        ],
        9.5,
      ),
    ),
    px('head', 'head', 6, shell, ...head(40, -170, 36)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [38, -182],
      [60, -180],
    ],
    size: 25,
    iris: 'extra',
    lidFill: 'base',
  },
  head: [40, -170],
  mouth: [58, -136],
  center: [-20, -130],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'rears up with both leaf wings fanned open like a bloom, gold-ringed glowing eyespots on them',
  k: 0.74,
  dx: 2,
  dy: -3,
});

/* Branch: the bleached skeleton-leaf ghost hovers with lace wings spread and legs dangling. */
const jadewraith = form({
  id: 'jadewraith',
  family,
  plan: 'insect',
  cls: 'l',
  palette: ghost,
  surface: 'chitin',
  pieces: [
    px(
      'antennae',
      'earN',
      0,
      shell,
      antenna(
        [
          [70, -206],
          [90, -250],
          [60, -276],
          [20, -280],
        ],
        8,
      ),
      antenna(
        [
          [76, -202],
          [110, -232],
          [134, -230],
          [146, -214],
        ],
        8,
      ),
    ),
    px('wingsF', 'wingF', 1, leafy, ...wing([0, -150], [-20, -290], 96, -10, 0, true)),
    px(
      'legsF',
      'legFF',
      2,
      shell,
      ...walk(
        [
          [-20, -110],
          [-40, -70],
          [-36, -30],
        ],
        9.5,
      ),
      ...walk(
        [
          [30, -120],
          [40, -80],
          [34, -40],
        ],
        9.5,
      ),
    ),
    px(
      'wings',
      'wingN',
      3,
      { ...leafy, role: 'hook' },
      ...wing([6, -140], [-110, -262], 98, 14, 0, true),
      wisp(-106, -256, 200, 60, 40, 13),
      wisp(-110, -214, 170, 56, -40, 12),
      wisp(-22, -286, 240, 50, 40, 11),
      wisp(-20, -110, 150, 56, -40, 12),
    ),
    px(
      'body',
      'body',
      4,
      { ...shell, belly: { fill: 'second', depth: 0.25 } },
      ...body(10, -140, 64, 36, -24),
    ),
    px(
      'legs',
      'legFN',
      5,
      shell,
      ...walk(
        [
          [-6, -126],
          [-50, -90],
          [-60, -40],
        ],
        9.5,
      ),
      ...walk(
        [
          [40, -126],
          [56, -84],
          [52, -44],
        ],
        9.5,
      ),
    ),
    px('head', 'head', 6, shell, ...head(68, -182, 32)),
  ],
  eyes: {
    style: 'round',
    at: [
      [66, -194],
      [86, -192],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [68, -182],
  mouth: [84, -150],
  center: [0, -150],
  motion: motion('hover', 'strike', 0.3, 0.04),
  anatomy: ['legs', 'jaws', 'wings', 'floating'],
  hook: 'hovers on bleached lace skeleton-leaf wings whose tips fray into mint wisps',
  k: 0.74,
  dx: 14,
});

export default {
  provenance: provenance('content/families/jadebud/brief.ts', 'P06', 2),
  arts: [jadebud, jadespine, jadebloom, jadewraith],
} satisfies FormArtModule;
