import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  el,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'silkchime';
/** Violet wings and fur, cream fur and dial faces, gold dial rims, deep plum dial hands. */
const palette = { base: '#8A6BC8', second: '#F3E6C8', accent: '#E8B53A', extra: '#4A3570' };
const fur = { surface: 'fur' } as const;
const r = (v: number) => Math.round(v);

/** A clock-dial eyespot: a gold rim, a cream face, a plum hub and two hands. */
const dial = (x: number, y: number, rad: number, a = -60, b = 200) => {
  const h = (deg: number, l: number) =>
    `M${r(x)} ${r(y)}L${r(x + Math.cos((deg * Math.PI) / 180) * rad * l)} ${r(y + Math.sin((deg * Math.PI) / 180) * rad * l)}`;
  return [
    sub(ci('accent', x, y, rad), 0.45),
    sub(ci('second', x, y, rad * 0.74), 0.4),
    sub(ci('extra', x, y, Math.max(7, rad * 0.24)), 0.35),
    lw(h(a, 0.62), 0.9),
    lw(h(b, 0.46), 0.9),
  ];
};

/** A feathery antenna: a slim cream plume with a shaft and comb barbs across it. */
const antenna = (bx: number, by: number, tx: number, ty: number, w: number, bend = 4) => {
  const L = Math.hypot(tx - bx, ty - by);
  const nx = (-(ty - by) / L) * w * 0.42;
  const ny = ((tx - bx) / L) * w * 0.42;
  const barb = (t: number) => {
    const x = bx + (tx - bx) * t;
    const y = by + (ty - by) * t;
    return lw(`M${r(x - nx)} ${r(y - ny)}L${r(x + nx)} ${r(y + ny)}`, 0.55);
  };
  return [
    lf('second', bx, by, tx, ty, w, bend),
    lw(
      `M${bx} ${by}Q${r((bx + tx) / 2 + bend)} ${r((by + ty) / 2)} ${r(bx + (tx - bx) * 0.82)} ${r(by + (ty - by) * 0.82)}`,
      0.6,
    ),
    barb(0.45),
    barb(0.68),
  ];
};

const silkchime = form({
  id: 'silkchime',
  family,
  plan: 'moth',
  cls: 'xs',
  palette,
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      fur,
      pa('base', 'M26 -118Q34 -200 96 -214Q116 -158 40 -104Z'),
      lw('M32 -122Q52 -170 90 -200', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...jointLeg(
        'extra',
        [
          [20, -46],
          [36, -26],
          [40, -6],
        ],
        6,
      ),
      ...jointLeg(
        'extra',
        [
          [4, -40],
          [10, -20],
          [6, -4],
        ],
        6,
      ),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', 10, -78, 38, 50),
      sub(tuft('second', [20, -106], [30, -56], 4, 34), 0.45),
      lw('M-20 -70Q-4 -62 12 -66', 0.6),
      lw('M-20 -50Q-6 -42 8 -46', 0.6),
    ),
    px(
      'wing',
      'wingN',
      4,
      { surface: 'fur', role: 'hook' },
      pa('base', 'M-2 -92Q-70 -104 -100 -58Q-90 -14 -40 -22Q-10 -40 -2 -80Z'),
      pa('base', 'M0 -112Q-34 -222 -114 -216Q-152 -160 -96 -108Q-50 -90 0 -100Z'),
      ...dial(-68, -158, 34),
      lw('M-70 -196Q-110 -198 -116 -160Q-114 -132 -94 -120', 0.6),
      lw('M-6 -96L-70 -62', 0.6),
    ),
    px(
      'head',
      'head',
      5,
      fur,
      ...antenna(54, -150, 100, -210, 19, 8),
      ...antenna(36, -154, 30, -218, 18, -6),
      ci('base', 42, -126, 32),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [42, -130],
      [60, -130],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [42, -126],
  mouth: [64, -112],
  center: [0, -100],
  motion: motion('hover', 'swoop', 0.7, 0.04),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'clock-dial eyespots on the forewings: a gold rim, a cream face and two plum hands',
  batch: 'P13',
  dx: 6,
});

/** A pendulum tail: a slim streamer from the hindwing ending in a gold lens bob with a cream face. */
const pendulum = (pts: [number, number, number][], bob: number) => {
  const [x, y] = pts[pts.length - 1] as [number, number, number];
  return [
    pa('base', tube(pts)),
    sub(el('accent', x, y + bob * 0.9, bob * 0.72, bob), 0.45),
    sub(ci('second', x, y + bob * 0.9, Math.max(7, bob * 0.42)), 0.4),
  ];
};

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
      pa('base', 'M30 -160Q38 -246 104 -258Q124 -196 44 -144Z'),
      lw('M36 -160Q60 -214 98 -244', 0.6),
    ),
    px(
      'tails',
      'tail1',
      1,
      { surface: 'fur', role: 'feature' },
      ...pendulum(
        [
          [-62, -100, 10],
          [-86, -80, 8],
          [-100, -56, 7],
        ],
        14,
      ),
      ...pendulum(
        [
          [-96, -106, 11],
          [-122, -88, 8],
          [-136, -62, 7],
          [-134, -42, 7],
        ],
        17,
      ),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...jointLeg(
        'extra',
        [
          [28, -104],
          [42, -94],
          [52, -88],
        ],
        8,
      ),
      ...jointLeg(
        'extra',
        [
          [10, -96],
          [18, -84],
          [14, -74],
        ],
        8,
      ),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', 14, -134, 30, 52, 10),
      sub(tuft('second', [28, -172], [36, -124], 4, 30), 0.45),
      lw('M-12 -124Q2 -116 18 -120', 0.6),
      lw('M-8 -104Q4 -96 14 -100', 0.6),
    ),
    px(
      'wing',
      'wingN',
      4,
      { surface: 'fur', role: 'hook' },
      pa('base', 'M2 -136Q-60 -146 -100 -118Q-112 -86 -88 -86Q-40 -92 0 -118Z'),
      pa('base', 'M4 -158Q-26 -258 -104 -256Q-142 -200 -88 -148Q-46 -128 2 -138Z'),
      ...dial(-62, -200, 34, -80, 150),
      lw('M-62 -234Q-102 -236 -108 -200Q-108 -170 -88 -158', 0.6),
      lw('M-4 -132L-86 -104', 0.6),
      lw('M-4 -150L-92 -160', 0.6),
    ),
    px(
      'head',
      'head',
      5,
      fur,
      ...antenna(60, -206, 104, -262, 19, 8),
      ...antenna(40, -210, 32, -268, 18, -6),
      ci('base', 46, -184, 30),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [46, -188],
      [64, -188],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [46, -184],
  mouth: [70, -170],
  center: [8, -140],
  motion: motion('hover', 'swoop', 0.5, 0.04),
  anatomy: ['wings', 'floating', 'legs', 'tail'],
  hook: 'clock-dial eyespots on raised forewings, over two long swinging pendulum tails',
  batch: 'P13',
  k: 0.88,
  dx: 8,
  dy: 8,
});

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
      pa('base', 'M40 -156Q64 -240 136 -230Q150 -160 56 -134Z'),
      lw('M48 -152Q84 -200 126 -222', 0.6),
    ),
    px(
      'tails',
      'tail1',
      1,
      { surface: 'fur', role: 'feature' },
      ...pendulum(
        [
          [-66, -56, 11],
          [-86, -38, 8],
          [-94, -18, 7],
        ],
        14,
      ),
      ...pendulum(
        [
          [-116, -70, 12],
          [-136, -50, 9],
          [-142, -26, 7],
          [-138, -10, 7],
        ],
        17,
      ),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...jointLeg(
        'extra',
        [
          [38, -80],
          [54, -70],
          [64, -62],
        ],
        8,
      ),
      ...jointLeg(
        'extra',
        [
          [20, -72],
          [28, -60],
          [24, -50],
        ],
        8,
      ),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', 22, -116, 42, 58, 8),
      lw('M-14 -106Q2 -96 22 -100', 0.6),
      lw('M-10 -82Q4 -72 20 -76', 0.6),
    ),
    px(
      'wing',
      'wingN',
      4,
      { surface: 'fur', role: 'hook' },
      pa('base', 'M4 -124Q-84 -138 -128 -96Q-132 -50 -80 -46Q-24 -58 2 -108Z'),
      pa('base', 'M8 -152Q-34 -246 -136 -232Q-162 -170 -104 -138Q-54 -122 6 -132Z'),
      ...dial(-74, -184, 38, -80, 150),
      lw('M-80 -218Q-124 -220 -130 -180Q-130 -156 -106 -148', 0.6),
      ...dial(-76, -92, 28, -40, 230),
    ),
    px(
      'ruff',
      'body',
      5,
      { surface: 'fur', role: 'feature' },
      tuft('second', [30, -162], [4, -114], 5, 62),
      tuft('second', [46, -152], [66, -110], 4, 50),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      ...antenna(70, -198, 114, -248, 20, 8),
      ...antenna(48, -204, 38, -254, 18, -6),
      ci('base', 56, -176, 32),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [56, -180],
      [76, -180],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [56, -176],
  mouth: [82, -162],
  center: [12, -126],
  motion: motion('hover', 'swoop', 0.4, 0.03),
  anatomy: ['wings', 'floating', 'legs', 'tail'],
  hook: 'broad wings with three big clock-dial eyespots, pendulum tails and a cream ruff',
  batch: 'P13',
  k: 0.83,
  dx: -2,
  dy: -20,
});

export default {
  provenance: provenance('content/families/silkchime/brief.ts', 'P13', 1),
  arts: [silkchime, swaychime, solemnchime],
} satisfies FormArtModule;
