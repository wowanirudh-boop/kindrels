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
      pa(
        'base',
        'M42 -98Q-20 -126 -132 -44Q-118 -30 -104 -36Q-94 -24 -80 -32Q-68 -20 -54 -30Q-40 -20 -28 -32Q-10 -28 12 -50Q34 -64 42 -98Z',
      ),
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

/**
 * A moon-moth tail: a slim streamer through `pts` (x, y, radius) from inside the hindwing lobe,
 * ending in a gold lens-shaped pendulum bob with a cream face, hung along the last segment.
 */
const moonTail = (pts: [number, number, number][], rad: number): Prim[] => {
  const [x0, y0] = pts[pts.length - 2] as [number, number, number];
  const [x1, y1] = pts[pts.length - 1] as [number, number, number];
  const len = Math.hypot(x1 - x0, y1 - y0) || 1;
  const ux = (x1 - x0) / len;
  const uy = (y1 - y0) / len;
  const cx = x1 + ux * rad * 0.8;
  const cy = y1 + uy * rad * 0.8;
  const ang = (Math.atan2(uy, ux) * 180) / Math.PI - 90;
  return [
    pa('base', tube(pts)),
    sub(el('accent', r(cx), r(cy), r(rad * 0.66), r(rad * 1.05), r(ang)), 0.45),
    sub(ci('second', r(cx), r(cy), Math.max(7, r(rad * 0.4))), 0.4),
  ];
};

/* Swaychime: hovering upright, forewings raised high over the back, the hindwings drawn out into
 * two long moon-moth tails that hang and swing below like pendulums. */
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
      fur,
      pa('base', 'M-2 -126Q-40 -132 -54 -106Q-54 -88 -36 -88Q-20 -98 -2 -110Z'),
      ...moonTail(
        [
          [-44, -96, 7],
          [-56, -74, 6],
          [-58, -56, 6],
          [-50, -44, 6],
        ],
        13,
      ),
    ),
    px(
      'hindwing',
      'wingN',
      2,
      { surface: 'fur', role: 'feature' },
      ...moonTail(
        [
          [-78, -100, 8],
          [-96, -78, 7],
          [-102, -56, 6],
          [-94, -40, 6],
        ],
        15,
      ),
      pa('base', 'M6 -134Q-62 -148 -90 -112Q-94 -92 -72 -92Q-30 -96 4 -116Z'),
      lw('M0 -124Q-40 -126 -74 -104', 0.6),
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
  hook: 'clock-dial eyespots on forewings raised high over the back, over two long moon-moth pendulum tails',
  batch: 'P13',
  k: 0.9,
  dx: 16,
  dy: 2,
});

/* Solemnchime: gliding level with all four wings spread wide and flat, a dial eyespot on fore and
 * hind wing, a thick cream ruff, and the pendulum tails swung back behind it in an arc. */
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
      pa('base', 'M52 -136Q64 -214 118 -236Q140 -176 66 -116Z'),
      lw('M58 -138Q76 -192 112 -222', 0.6),
    ),
    px(
      'tails',
      'tail1',
      1,
      fur,
      pa('base', 'M-4 -102Q-40 -104 -56 -84Q-56 -64 -36 -66Q-20 -72 -4 -86Z'),
      ...moonTail(
        [
          [-44, -72, 8],
          [-70, -58, 7],
          [-94, -58, 7],
          [-108, -70, 7],
        ],
        14,
      ),
    ),
    px(
      'hindwing',
      'wingN',
      2,
      { surface: 'fur', role: 'feature' },
      ...moonTail(
        [
          [-90, -70, 8],
          [-118, -60, 7],
          [-142, -66, 7],
          [-154, -84, 7],
        ],
        16,
      ),
      pa('base', 'M14 -104Q-60 -116 -100 -90Q-112 -66 -90 -60Q-40 -54 10 -86Z'),
      ...dial(-60, -82, 22, -40, 230),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.3 } },
      el('base', -4, -100, 54, 26, -8),
      el('base', 40, -114, 30, 30),
      lw('M-12 -122Q-4 -100 -12 -78', 0.6),
      lw('M-34 -116Q-26 -98 -34 -82', 0.6),
    ),
    px(
      'legs',
      'legFN',
      4,
      {},
      ...jointLeg(
        'extra',
        [
          [48, -94],
          [62, -80],
          [74, -74],
        ],
        8,
      ),
      ...jointLeg(
        'extra',
        [
          [32, -90],
          [38, -74],
          [32, -62],
        ],
        8,
      ),
    ),
    px(
      'wing',
      'wingN',
      5,
      { surface: 'fur', role: 'hook' },
      pa('base', 'M30 -138Q4 -232 -112 -250Q-150 -196 -120 -128Q-60 -106 24 -118Z'),
      ...dial(-66, -168, 36, -80, 150),
      lw('M-92 -230Q-124 -200 -122 -150Q-118 -136 -108 -130', 0.6),
      lw('M20 -128L-30 -136', 0.6),
    ),
    px(
      'ruff',
      'body',
      6,
      { surface: 'fur', role: 'feature' },
      tuft('second', [56, -140], [38, -84], 5, 58),
      tuft('second', [70, -136], [92, -98], 4, 42),
    ),
    px(
      'head',
      'head',
      7,
      fur,
      ...antenna([72, -140], [28, -200], 38, 5),
      ...antenna([86, -140], [108, -206], 36, 5),
      ...headParts(80, -120, 26),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [82, -122],
      [100, -122],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [80, -120],
  mouth: [102, -104],
  center: [0, -110],
  motion: motion('hover', 'swoop', 0.4, 0.03),
  anatomy: ['wings', 'floating', 'legs', 'tail'],
  hook: 'four wings spread flat with big clock-dial eyespots, pendulum tails swung back and a cream ruff',
  batch: 'P13',
  k: 0.78,
  dx: 12,
  dy: -14,
});

export default {
  provenance: provenance('content/families/silkchime/brief.ts', 'P13', 2),
  arts: [silkchime, swaychime, solemnchime],
} satisfies FormArtModule;
