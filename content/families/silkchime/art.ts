import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ci, el, form, jointLeg, lw, motion, pa, provenance, px, sub, tube, tuft } from '../../art/plans/kit';

const family = 'silkchime';
/** Violet wings and fur, cream fur and dial faces, gold dial rims, deep plum dial hands. */
const palette = { base: '#8A6BC8', second: '#F3E6C8', accent: '#E8B53A', extra: '#4A3570' };
const fur = { surface: 'fur' } as const;
const r = (v: number) => Math.round(v);
type XY = [number, number];
const P = (x: number, y: number) => `${r(x)} ${r(y)}`;

/** A clock-dial eyespot: a gold rim, a cream face, a plum hub and two hands. */
const dial = (x: number, y: number, rad: number, a = -60, b = 200): Prim[] => {
  const h = (deg: number, l: number) =>
    `M${r(x)} ${r(y)}L${r(x + Math.cos((deg * Math.PI) / 180) * rad * l)} ${r(y + Math.sin((deg * Math.PI) / 180) * rad * l)}`;
  return [
    sub(ci('accent', x, y, rad), 0.45),
    sub(ci('second', x, y, rad * 0.72), 0.4),
    sub(ci('extra', x, y, Math.max(7, rad * 0.22)), 0.35),
    lw(h(a, 0.6), 0.9),
    lw(h(b, 0.44), 0.9),
  ];
};

/**
 * A feathery (bipectinate) moth antenna: a cream comb from base b to tip t with `n` barbs on each
 * side, widest a third of the way up, and a shaft line down its middle.
 */
function antenna(b: XY, t: XY, w: number, n = 5): Prim[] {
  const L = Math.hypot(t[0] - b[0], t[1] - b[1]);
  const ux = (t[0] - b[0]) / L;
  const uy = (t[1] - b[1]) / L;
  const nx = -uy;
  const ny = ux;
  const at = (s: number, o: number): XY => [b[0] + ux * L * s + nx * o, b[1] + uy * L * s + ny * o];
  const half = (s: number) => w * 0.5 * Math.sin(Math.PI * Math.min(1, 0.15 + s * 0.95)) + 2;
  let d = `M${P(...at(0, 3))}`;
  for (let i = 0; i < n; i++) {
    const s0 = (i + 0.55) / (n + 0.4);
    const s1 = (i + 1) / (n + 0.4);
    d += `L${P(...at(s0 + 0.05, half(s0)))}L${P(...at(s1, 2.5))}`;
  }
  d += `L${P(...at(1, 0))}`;
  for (let i = n - 1; i >= 0; i--) {
    const s0 = (i + 0.55) / (n + 0.4);
    const s1 = i / (n + 0.4);
    d += `L${P(...at(s0 + 0.05, -half(s0)))}L${P(...at(s1 + 0.04, -2.5))}`;
  }
  d += `L${P(...at(0, -3))}Z`;
  return [pa('second', d), lw(`M${P(...at(0.02, 0))}L${P(...at(0.9, 0))}`, 0.6)];
}

/** A pendulum tail: a slim streamer from the hindwing ending in a gold lens bob with a cream face. */
const pendulum = (pts: [number, number, number][], bob: number): Prim[] => {
  const [x, y] = pts[pts.length - 1] as [number, number, number];
  return [
    pa('base', tube(pts)),
    sub(el('accent', x, y + bob * 0.8, bob * 0.78, bob), 0.45),
    sub(ci('second', x, y + bob * 0.8, Math.max(7, bob * 0.44)), 0.4),
  ];
};

/** The furred head: a round violet head with a cream fluff over the brow and a short coiled proboscis. */
const headParts = (x: number, y: number, rad: number): Prim[] => [
  ci('base', x, y, rad),
  sub(tuft('second', [x - rad * 0.3, y - rad * 0.72], [x + rad * 0.5, y - rad * 1.05], 3, rad * 0.9), 0.4),
  lw(
    `M${P(x + rad * 0.55, y + rad * 0.7)}Q${P(x + rad * 0.95, y + rad * 1.05)} ${P(x + rad * 0.62, y + rad * 1.2)}Q${P(x + rad * 0.4, y + rad * 1.1)} ${P(x + rad * 0.6, y + rad * 0.98)}`,
    0.9,
  ),
];

/* Silkchime: at rest on six short legs, the wings folded back over the body like a roof. */
const silkchime = form({
  id: 'silkchime',
  family,
  plan: 'moth',
  cls: 'xs',
  palette,
  pieces: [
    // The far forewing's edge shows above the near one.
    px('wingF', 'wingF', 1, fur, pa('base', 'M30 -106Q-40 -134 -136 -62Q-128 -50 -112 -56Q-40 -98 24 -88Z')),
    px(
      'legsF',
      'legFF',
      2,
      {},
      ...jointLeg(
        'extra',
        [
          [44, -54],
          [62, -34],
          [70, -4],
        ],
        7,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.25 } },
      el('base', -26, -42, 52, 30, -6),
      el('base', 30, -66, 34, 34),
      lw('M-34 -70Q-26 -42 -34 -16', 0.6),
      lw('M-58 -62Q-50 -40 -58 -20', 0.6),
    ),
    px(
      'legs',
      'legFN',
      4,
      {},
      ...jointLeg(
        'extra',
        [
          [30, -44],
          [44, -24],
          [42, -4],
        ],
        7,
      ),
      ...jointLeg(
        'extra',
        [
          [10, -40],
          [4, -22],
          [12, -4],
        ],
        7,
      ),
    ),
    px(
      'wing',
      'wingN',
      5,
      { surface: 'fur', role: 'hook' },
      pa('base', 'M42 -98Q-20 -126 -132 -44Q-118 -30 -104 -36Q-94 -24 -80 -32Q-68 -20 -54 -30Q-40 -20 -28 -32Q-10 -28 12 -50Q34 -64 42 -98Z'),
      ...dial(-48, -64, 26, -70, 160),
      lw('M30 -84Q-30 -96 -100 -52', 0.6),
      
    ),
    px('ruff', 'body', 6, { surface: 'fur', role: 'feature' }, tuft('second', [52, -88], [56, -42], 4, 40)),
    px(
      'head',
      'head',
      7,
      fur,
      ...antenna([72, -104], [12, -168], 30, 5),
      ...antenna([86, -104], [56, -178], 28, 5),
      ...headParts(80, -82, 27),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [82, -84],
      [100, -84],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [80, -82],
  mouth: [100, -66],
  center: [0, -60],
  motion: motion('hover', 'swoop', 0.7, 0.04),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'a clock-dial eyespot on the folded forewing: a gold rim, a cream face and two plum hands',
  batch: 'P13',
  k: 0.92,
  dx: 12,
  dy: -2,
});

/* Swaychime: hovering upright, wings raised high over the back, two pendulum tails hanging straight down. */
const swaychime = form({
  id: 'swaychime',
  family,
  plan: 'moth',
  cls: 's',
  palette,
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      fur,
      pa('base', 'M30 -150Q40 -236 96 -252Q118 -196 40 -136Z'),
      lw('M34 -152Q56 -206 90 -238', 0.6),
    ),
    px(
      'tails',
      'tail1',
      1,
      { surface: 'fur', role: 'feature' },
      ...pendulum(
        [
          [-50, -104, 9],
          [-70, -84, 7],
          [-84, -64, 6],
        ],
        13,
      ),
      ...pendulum(
        [
          [-72, -102, 10],
          [-98, -84, 8],
          [-116, -60, 7],
          [-122, -40, 6],
        ],
        15,
      ),
    ),
    px(
      'hindwing',
      'wingN',
      2,
      fur,
      pa('base', 'M6 -132Q-60 -146 -90 -110Q-78 -92 -56 -100Q-20 -106 4 -116Z'),
      lw('M0 -122L-66 -108', 0.6),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.25 } },
      el('base', 4, -112, 20, 44, 18),
      el('base', 22, -150, 26, 26),
      lw('M-12 -110Q2 -102 18 -108', 0.6),
      lw('M-16 -88Q-4 -80 10 -86', 0.6),
    ),
    px(
      'legs',
      'legFN',
      4,
      {},
      ...jointLeg(
        'extra',
        [
          [36, -138],
          [50, -126],
          [58, -118],
        ],
        7,
      ),
      ...jointLeg(
        'extra',
        [
          [24, -128],
          [28, -110],
          [24, -98],
        ],
        7,
      ),
    ),
    px(
      'wing',
      'wingN',
      5,
      { surface: 'fur', role: 'hook' },
      pa('base', 'M10 -168Q-10 -252 -76 -262Q-108 -216 -70 -168Q-36 -146 6 -150Z'),
      ...dial(-48, -212, 30, -80, 150),
      lw('M-52 -246Q-86 -246 -88 -212Q-86 -186 -70 -176', 0.6),
      lw('M2 -160L-60 -170', 0.6),
    ),
    px(
      'head',
      'head',
      7,
      fur,
      ...antenna([52, -188], [24, -258], 30, 5),
      ...antenna([66, -186], [96, -250], 28, 5),
      ...headParts(60, -168, 24),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [62, -170],
      [79, -170],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [60, -168],
  mouth: [80, -152],
  center: [0, -130],
  motion: motion('hover', 'swoop', 0.5, 0.04),
  anatomy: ['wings', 'floating', 'legs', 'tail'],
  hook: 'clock-dial eyespots on forewings raised high over the back, over two long pendulum tails hanging straight down',
  batch: 'P13',
  k: 0.9,
  dx: 16,
  dy: 2,
});

/* Solemnchime: wings spread wide and flat, two dial eyespots per side, a thick ruff, tails swung back in an arc. */
const solemnchime = form({
  id: 'solemnchime',
  family,
  plan: 'moth',
  cls: 'm',
  palette,
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      fur,
      pa('base', 'M50 -140Q78 -214 140 -222Q150 -170 62 -118Z'),
      lw('M56 -140Q90 -190 134 -210', 0.6),
    ),
    px(
      'tails',
      'tail1',
      1,
      { surface: 'fur', role: 'feature' },
      ...pendulum(
        [
          [-100, -78, 11],
          [-130, -84, 9],
          [-154, -76, 7],
          [-166, -58, 6],
        ],
        15,
      ),
      ...pendulum(
        [
          [-84, -60, 10],
          [-104, -48, 8],
          [-114, -30, 6],
        ],
        13,
      ),
    ),
    px(
      'hindwing',
      'wingN',
      2,
      fur,
      pa('base', 'M8 -104Q-70 -128 -116 -92Q-128 -56 -92 -48Q-40 -50 4 -84Z'),
      ...dial(-70, -80, 22, -40, 230),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.25 } },
      el('base', 6, -98, 26, 50, 30),
      el('base', 30, -132, 34, 34),
      lw('M-20 -94Q-6 -84 10 -90', 0.6),
      lw('M-22 -70Q-10 -62 4 -68', 0.6),
    ),
    px(
      'legs',
      'legFN',
      4,
      {},
      ...jointLeg(
        'extra',
        [
          [46, -112],
          [62, -98],
          [72, -88],
        ],
        8,
      ),
      ...jointLeg(
        'extra',
        [
          [30, -104],
          [36, -86],
          [32, -74],
        ],
        8,
      ),
    ),
    px(
      'wing',
      'wingN',
      5,
      { surface: 'fur', role: 'hook' },
      pa('base', 'M20 -150Q-20 -236 -126 -226Q-160 -170 -110 -132Q-50 -112 14 -128Z'),
      ...dial(-72, -180, 36, -80, 150),
      lw('M-80 -214Q-122 -214 -130 -178Q-128 -152 -108 -142', 0.6),
    ),
    px(
      'ruff',
      'body',
      6,
      { surface: 'fur', role: 'feature' },
      tuft('second', [44, -158], [20, -100], 5, 60),
      tuft('second', [58, -150], [80, -108], 4, 44),
    ),
    px(
      'head',
      'head',
      7,
      fur,
      ...antenna([60, -188], [14, -246], 38, 5),
      ...antenna([76, -186], [92, -252], 36, 5),
      ...headParts(70, -166, 28),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [72, -168],
      [92, -168],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [70, -166],
  mouth: [94, -148],
  center: [0, -120],
  motion: motion('hover', 'swoop', 0.4, 0.03),
  anatomy: ['wings', 'floating', 'legs', 'tail'],
  hook: 'broad wings spread flat with big clock-dial eyespots, pendulum tails swung back and a cream ruff',
  batch: 'P13',
  k: 0.75,
  dx: 12,
  dy: -14,
});

export default {
  provenance: provenance('content/families/silkchime/brief.ts', 'P13', 2),
  arts: [silkchime, swaychime, solemnchime],
} satisfies FormArtModule;
