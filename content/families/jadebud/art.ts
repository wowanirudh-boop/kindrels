import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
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
/** Pink-morph katydid: rose leaf wings and body, pale jade legs, moon-gold veins, deep rose antennae. */
const palette = { base: '#E3899F', second: '#A6D9B4', accent: '#F4CF62', extra: '#9A4762' };
/** The ghost branch: a bleached rose skeleton leaf over bleached jade legs, lilac glow, mint wisps. */
const ghost = { base: '#E8A9B6', second: '#BFDCC8', accent: '#D8CCF4', extra: '#8EF2C4' };
type XY = [number, number];
type S = 'base' | 'second' | 'accent' | 'extra';
const R = (v: number) => Math.round(v);
const rad = (a: number) => (a * Math.PI) / 180;

/** A long antenna: a thin tube from the head through `pts`. */
const antenna = (pts: XY[], r = 5.5, fill: S = 'base'): Prim =>
  pa(fill, tube(pts.map(([x, y], i) => [x, y, Math.max(r, r + 1 - i * 0.5)])));

/** The big jumping hind leg, smooth: a broad femur, a slim tibia to the ground and a foot. */
function hind(hip: XY, knee: XY, foot: XY, w: number, t: number, fill: S): Prim[] {
  const d = foot[0] < knee[0] ? -1 : 1;
  return [
    lf(fill, ...hip, ...knee, w, -5),
    lw(`M${hip[0]} ${hip[1]}L${R(hip[0] * 0.3 + knee[0] * 0.7)} ${R(hip[1] * 0.3 + knee[1] * 0.7)}`, 0.6),
    ca(fill, ...knee, ...foot, t, R(t * 0.86)),
    sub(ca(fill, foot[0], foot[1], foot[0] + d * 18, foot[1], R(t * 0.86), R(t * 0.8)), 0.45),
  ];
}

/** A walking leg with a knee and a hooked foot. */
const walk = (pts: XY[], r: number, fill: S): Prim[] => jointLeg(fill, pts, r, { knees: true, hook: fill });

/**
 * A leaf wing from base `a` to tip `b`: a leaf blade with a gold midrib and gold side veins
 * (`skel`: a bleached lace leaf whose veins are fine lines only).
 */
function wing(a: XY, b: XY, w: number, bend: number, veins: number, skel = false): Prim[] {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const at = (t: number, o: number): XY => [
    R(a[0] + Math.cos(ang) * len * t - Math.sin(ang) * o),
    R(a[1] + Math.sin(ang) * len * t + Math.cos(ang) * o),
  ];
  const out: Prim[] = [lf('base', ...a, ...b, w, bend)];
  if (skel) {
    out.push(lw(`M${at(0.04, 0).join(' ')}L${at(0.9, bend * 0.2).join(' ')}`, 0.9));
    for (const t of [0.2, 0.38, 0.56, 0.74]) {
      const s = w * 0.34 * Math.sin(Math.PI * (t + 0.08));
      out.push(lw(`M${at(t, 0).join(' ')}L${at(t + 0.12, s).join(' ')}`, 0.6));
      out.push(lw(`M${at(t, 0).join(' ')}L${at(t + 0.12, -s).join(' ')}`, 0.6));
    }
    return out;
  }
  out.push(sub(ca('accent', ...at(0.06, 0), ...at(0.88, bend * 0.15), 6, 6), 0.4));
  for (let i = 0; i < veins; i++) {
    const t = 0.2 + (0.6 * i) / Math.max(1, veins - 1);
    const s = w * 0.3 * Math.sin(Math.PI * (t + 0.08));
    const side = i % 2 ? -1 : 1;
    out.push(sub(lf('accent', ...at(t, 0), ...at(t + 0.14, side * s), 12, 0), 0.4));
  }
  return out;
}

/** The tall katydid face: an upright oval head with a jaw plate and mouth seam. */
const head = (x: number, y: number, r: number, fill: S, jaw: S): Prim[] => [
  el(fill, x, y, r * 0.86, r * 1.1, -10),
  sub(el(jaw, R(x + r * 0.3), R(y + r * 0.84), R(r * 0.34), R(r * 0.28), -12), 0.45),
  ln(
    `M${R(x + r * 0.1)} ${R(y + r * 0.55)}Q${R(x + r * 0.45)} ${R(y + r * 0.7)} ${R(x + r * 0.62)} ${R(y + r * 0.5)}`,
  ),
];

/** A level body: thorax shield and segmented abdomen. */
const body = (x: number, y: number, rx: number, ry: number, fill: S): Prim[] => [
  el(fill, x, y, rx, ry, 0),
  ...[-0.55, -0.3, -0.05].map((t) =>
    lw(
      `M${R(x + rx * t)} ${R(y - ry * 0.85)}Q${R(x + rx * (t - 0.08))} ${R(y)} ${R(x + rx * t)} ${R(y + ry * 0.85)}`,
      0.5,
    ),
  ),
  sub(el(fill, R(x + rx * 0.6), R(y - ry * 0.2), R(rx * 0.36), R(ry * 0.82), -6), 0.5),
];

/** The sabre ovipositor: a curved blade from the abdomen tip sweeping up and back. */
const sabre = (x: number, y: number, len: number, fill: S): Prim =>
  sub(
    pa(
      fill,
      `M${x} ${y - 9}Q${R(x - len * 0.6)} ${R(y - 2)} ${R(x - len)} ${R(y - len * 0.42)}Q${R(x - len * 0.5)} ${R(y + 20)} ${x} ${y + 10}Z`,
    ),
    0.45,
  );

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

/* Stage 1: a rose-pink nymph crouched level and low, wing buds on its back, antennae swept back. */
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
        [58, -100],
        [30, -128],
        [-30, -138],
        [-96, -118],
      ]),
      antenna([
        [64, -98],
        [52, -138],
        [10, -160],
        [-44, -164],
      ]),
    ),
    px(
      'legsF',
      'legFF',
      1,
      shell,
      ...walk(
        [
          [22, -44],
          [36, -26],
          [32, -6],
        ],
        6,
        'second',
      ),
      ...hind([-28, -50], [-70, -82], [-98, -6], 24, 7, 'second'),
    ),
    px(
      'body',
      'body',
      3,
      { ...shell, belly: { fill: 'second', depth: 0.2 } },
      ...body(-8, -56, 52, 28, 'base'),
      sub(lf('base', 6, -78, -34, -86, 22, 3), 0.5),
      sub(ca('accent', 2, -80, -26, -85, 5, 5), 0.4),
    ),
    px(
      'legs',
      'legFN',
      4,
      { ...shell, role: 'hook' },
      ...hind([-14, -48], [-56, -84], [-72, -6], 28, 7.5, 'second'),
      ...walk(
        [
          [36, -42],
          [56, -26],
          [54, -6],
        ],
        6.5,
        'second',
      ),
    ),
    px('head', 'head', 5, shell, ...head(60, -74, 30, 'base', 'extra')),
  ],
  eyes: {
    style: 'round',
    at: [
      [58, -86],
      [76, -84],
    ],
    size: 21,
    iris: 'extra',
  },
  head: [60, -74],
  mouth: [76, -48],
  center: [-10, -56],
  motion: motion('breathe', 'pounce', 0.55, 0.035),
  anatomy: ['legs', 'jaws'],
  hook: 'a rose-pink katydid nymph crouched level on long pale jade jumping legs, antennae swept back',
  dx: 10,
});

/* Stage 2: the adult stands tall, body lifted high on long legs, hind knees cocked above its back, rose leaf wings folded long past the tail. */
const jadethorn = form({
  id: 'jadethorn',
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
          [80, -150],
          [92, -196],
          [60, -226],
          [0, -230],
        ],
        5.5,
      ),
      antenna(
        [
          [88, -148],
          [120, -184],
          [116, -222],
          [90, -240],
        ],
        5.5,
      ),
    ),
    px(
      'legsF',
      'legFF',
      1,
      shell,
      ...walk(
        [
          [40, -104],
          [64, -66],
          [60, -6],
        ],
        7,
        'second',
      ),
      ...hind([-30, -110], [-58, -184], [-96, -6], 26, 8, 'second'),
    ),
    px('body', 'body', 2, shell, ...body(4, -114, 64, 27, 'base'), sabre(-54, -96, 64, 'extra')),
    px('wings', 'wingN', 3, { ...leafy, role: 'hook' }, ...wing([54, -138], [-132, -128], 50, 6, 4)),
    px(
      'legs',
      'legFN',
      4,
      shell,
      ...hind([-12, -106], [-36, -188], [-66, -6], 30, 8, 'second'),
      ...walk(
        [
          [58, -102],
          [88, -64],
          [92, -6],
        ],
        7,
        'second',
      ),
    ),
    px('head', 'head', 5, shell, ...head(84, -128, 30, 'base', 'extra')),
  ],
  eyes: {
    style: 'keen',
    at: [
      [82, -140],
      [100, -138],
    ],
    size: 21,
    iris: 'extra',
    lidFill: 'base',
  },
  head: [84, -128],
  mouth: [100, -100],
  center: [-10, -114],
  motion: motion('breathe', 'strike', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'a tall pale jade-legged katydid with hind knees cocked above its back and long rose leaf wings with gold veins',
  k: 0.92,
  dx: 8,
});

/* Stage 3: the wings tented high like one closed rose leaf with a stalk; antennae raised forward. */
const jadefrond = form({
  id: 'jadefrond',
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
          [70, -128],
          [92, -190],
          [116, -222],
          [134, -222],
        ],
        5.5,
      ),
      antenna(
        [
          [80, -124],
          [110, -166],
          [128, -184],
          [138, -174],
        ],
        5.5,
      ),
    ),
    px(
      'legsF',
      'legFF',
      1,
      shell,
      ...walk(
        [
          [36, -72],
          [60, -46],
          [58, -6],
        ],
        7.5,
        'second',
      ),
      ...hind([-30, -78], [-74, -118], [-104, -6], 28, 8.5, 'second'),
    ),
    px('body', 'body', 2, shell, ...body(0, -82, 64, 30, 'base'), sabre(-56, -64, 56, 'extra')),
    px(
      'wings',
      'wingN',
      3,
      { ...leafy, role: 'hook' },
      ...wing([56, -112], [-112, -150], 104, 10, 5),
      sub(ca('extra', -108, -150, -122, -164, 6, 6), 0.45),
    ),
    px(
      'legs',
      'legFN',
      4,
      shell,
      ...hind([-14, -74], [-56, -122], [-80, -6], 32, 8.5, 'second'),
      ...walk(
        [
          [52, -72],
          [80, -46],
          [82, -6],
        ],
        7.5,
        'second',
      ),
    ),
    px('head', 'head', 5, shell, ...head(76, -98, 32, 'base', 'extra')),
  ],
  eyes: {
    style: 'stern',
    at: [
      [74, -110],
      [94, -108],
    ],
    size: 23,
    iris: 'extra',
    lidFill: 'base',
  },
  head: [76, -98],
  mouth: [94, -68],
  center: [-20, -110],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'rose wings tented high like one closed leaf with a gold midrib and stalk, long antennae raised forward',
  k: 0.88,
  dx: -8,
});

/* Branch: a bleached rose skeleton-leaf katydid hovering level, lace wings spread in a V, hind knees cocked. */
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
      antenna([
        [80, -156],
        [92, -204],
        [70, -236],
        [36, -244],
      ]),
      antenna([
        [88, -152],
        [114, -190],
        [110, -228],
        [92, -244],
      ]),
    ),
    px(
      'wingsF',
      'wingF',
      1,
      leafy,
      ...wing([24, -140], [20, -256], 76, -10, 0, true),
      wisp(20, -256, 230, 64, 50, 14),
    ),
    px(
      'legsF',
      'legFF',
      2,
      shell,
      ...hind([-30, -112], [-72, -150], [-96, -52], 24, 8, 'second'),
      ...walk(
        [
          [34, -104],
          [52, -76],
          [46, -44],
        ],
        8,
        'second',
      ),
    ),
    px(
      'wings',
      'wingN',
      3,
      { ...leafy, role: 'hook' },
      ...wing([14, -132], [-116, -228], 86, 10, 0, true),
      wisp(-116, -228, 195, 74, 50, 16),
      wisp(-104, -150, 160, 66, -50, 14),
    ),
    px(
      'body',
      'body',
      4,
      { ...shell, belly: { fill: 'second', depth: 0.2 } },
      ...body(10, -118, 62, 28, 'base'),
      sabre(-48, -102, 56, 'extra'),
    ),
    px(
      'legs',
      'legFN',
      5,
      shell,
      ...hind([-14, -108], [-56, -152], [-74, -50], 28, 8.5, 'second'),
      ...walk(
        [
          [50, -104],
          [74, -78],
          [72, -42],
        ],
        8,
        'second',
      ),
    ),
    px('head', 'head', 6, shell, ...head(84, -132, 30, 'base', 'extra')),
  ],
  eyes: {
    style: 'glow',
    at: [
      [82, -144],
      [100, -142],
    ],
    size: 22,
    iris: 'extra',
    lid: 0.12,
  },
  head: [84, -132],
  mouth: [100, -104],
  center: [0, -130],
  motion: motion('hover', 'strike', 0.3, 0.04),
  anatomy: ['legs', 'jaws', 'wings', 'floating'],
  hook: 'hovers on bleached rose lace skeleton-leaf wings spread in a V, their tips fraying into mint wisps',
  k: 0.82,
  dx: 14,
});

export default {
  provenance: provenance('content/families/jadebud/brief.ts', 'P06', 3),
  arts: [jadebud, jadethorn, jadefrond, jadewraith],
} satisfies FormArtModule;
