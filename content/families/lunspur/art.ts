import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  el,
  feathers,
  form,
  lf,
  ln,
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

const family = 'lunspur';
/** Slate-plum plumage, cream neck band and underwing, coral bill and wrist spurs, gold feet. */
const palette = { base: '#4A4560', second: '#ECE4D2', accent: '#E2483A', extra: '#F2B33D' };
/** Lunswell: bill and spurs turn sea blue. */
const swellPal = { ...palette, accent: '#2F86C8' };
const down = { surface: 'fur' } as const;
type XY = [number, number];
type T = [number, number, number];
const R = Math.round;

/** A gold shank and a webbed foot with toe seams. */
const leg = (x: number, top: number, w: number, r = 6): Prim[] => [
  pa(
    'extra',
    tube([
      [x, top, r],
      [x + 2, -10, r * 0.8],
    ]),
  ),
  sub(pa('extra', `M${x - 6} 0Q${x - 4} -11 ${x + 6} -12L${x + w} -8Q${x + w - 6} -4 ${x + w + 3} 0Z`), 0.5),
  lw(`M${x + 4} -8L${x + w - 2} -6`, 0.6),
];

/** The S neck: a plum tube with a cream band at the throat. */
const neck = (pts: T[]): Prim[] => {
  const band = pts.map(([x, y, r]) => [x + r * 0.35, y, r * 0.5] as T);
  return [pa('base', tube(pts)), sub(pa('second', tube(band.slice(0, 3))), 0.4)];
};

/** Head facing right: a long skull, a coral wedge bill with a black knob at its base. */
const head = (x: number, y: number, s: number, fill: 'accent' = 'accent'): Prim[] => {
  const P = (dx: number, dy: number) => `${R(x + dx * s)} ${R(y + dy * s)}`;
  return [
    el('base', x, y, 30 * s, 22 * s, -8),
    pa(fill, `M${P(18, -14)}C${P(38, -12)} ${P(56, -4)} ${P(62, 6)}C${P(58, 12)} ${P(40, 12)} ${P(16, 10)}Z`),
    sub(el('base', x + 20 * s, y - 14 * s, 9 * s, 8 * s), 0.5),
    ln(`M${P(60, 6)}Q${P(40, 4)} ${P(20, 2)}`),
  ];
};

/** A bony wrist spur: a coral horn jutting from the bend of the wing. */
const spur = (at: XY, ang: number, len: number, w: number, fill: 'accent' = 'accent'): Prim[] => {
  const a = (ang * Math.PI) / 180;
  const tip: XY = [R(at[0] + Math.cos(a) * len), R(at[1] + Math.sin(a) * len)];
  const nx = -Math.sin(a) * w;
  const ny = Math.cos(a) * w;
  return [
    pa(
      fill,
      `M${R(at[0] + nx)} ${R(at[1] + ny)}Q${R(at[0] + Math.cos(a) * len * 0.6)} ${R(at[1] + Math.sin(a) * len * 0.6 + w * 0.3)} ${tip[0]} ${tip[1]}L${R(at[0] - nx)} ${R(at[1] - ny)}Z`,
    ),
    sub(el(fill, at[0], at[1], w * 1.1, w * 1.1), 0.5),
  ];
};

/** A bent wing: arm blade from shoulder to wrist, primaries trailing back from the wrist. */
const wing = (
  sh: XY,
  wr: XY,
  w: number,
  a0: number,
  a1: number,
  len: number,
  f: 'base' | 'second' = 'second',
): Prim[] => [
  ...feathers(f, wr, a0, a1, 4, len, 16, { shrink: 0.3, bend: 3 }),
  lf('base', sh[0], sh[1], wr[0], wr[1], w, -10),
  lw(
    `M${sh[0] + (wr[0] - sh[0]) * 0.2} ${sh[1] + (wr[1] - sh[1]) * 0.2 + 6}L${sh[0] + (wr[0] - sh[0]) * 0.8} ${sh[1] + (wr[1] - sh[1]) * 0.8 + 6}`,
    0.6,
  ),
];

const lunspur = form({
  id: 'lunspur',
  family,
  plan: 'avian',
  cls: 's',
  palette,
  pieces: [
    pc('feet', 'legFN', 1, ...leg(-34, -50, 32, 7), ...leg(6, -50, 32, 7)),
    px('tail', 'tail1', 2, down, tuft('base', [-76, -84], [-122, -100], 4, 30)),
    px(
      'body',
      'body',
      3,
      { ...down, belly: { fill: 'second', depth: 0.42 } },
      el('base', -14, -84, 80, 52, -6),
    ),
    px(
      'neck',
      'head',
      4,
      down,
      ...neck([
        [40, -104, 24],
        [54, -140, 17],
        [40, -168, 15],
        [50, -192, 15],
      ]),
    ),
    px(
      'wing',
      'wingN',
      5,
      down,
      lf('base', 30, -104, -90, -80, 40, -6),
      ...feathers('second', [-50, -86], 170, 188, 3, 50, 16),
    ),
    px('spur', 'wingN', 6, { surface: 'glossy', role: 'hook' }, ...spur([44, -104], 34, 76, 14)),
    px('head', 'head', 7, down, ...head(58, -202, 1.1)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [56, -208],
      [70, -210],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [58, -202],
  mouth: [126, -196],
  center: [-10, -82],
  k: 0.94,
  motion: motion('bob', 'swoop', 0.6, 0.04),
  anatomy: ['beak', 'wings', 'legs', 'tail'],
  hook: 'a coral bony spur jutting forward from the bend of each folded wing',
});

const lunbrute = form({
  id: 'lunbrute',
  family,
  plan: 'avian',
  cls: 'm',
  palette,
  pieces: [
    px('wingF', 'wingN', 1, down, ...wing([22, -170], [92, -206], 34, 150, 196, 80, 'base')),
    px('spurF', 'wingN', 1, { surface: 'glossy', role: 'hook' }, ...spur([92, -206], -20, 30, 9)),
    pc('feet', 'legFN', 2, ...leg(-62, -60, 34, 8), ...leg(26, -60, 34, 8)),
    px('tail', 'tail1', 3, down, tuft('base', [-60, -80], [-110, -56], 4, 28)),
    px(
      'body',
      'body',
      4,
      { ...down, belly: { fill: 'second', depth: 0.44 } },
      pa(
        'base',
        'M-74 -70C-90 -120 -40 -196 14 -200C58 -202 70 -160 62 -116C54 -74 30 -50 -14 -50C-46 -50 -66 -56 -74 -70Z',
      ),
    ),
    px(
      'neck',
      'head',
      5,
      down,
      ...neck([
        [20, -184, 24],
        [-2, -222, 17],
        [8, -258, 15],
        [30, -272, 15],
      ]),
    ),
    px('head', 'head', 6, down, ...head(40, -280, 1.05)),
    px('wingN', 'wingN', 7, down, ...wing([-12, -160], [64, -150], 40, 160, 210, 92)),
    px('spurN', 'wingN', 8, { surface: 'glossy', role: 'hook' }, ...spur([64, -150], -8, 36, 11)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [38, -286],
      [52, -288],
    ],
    size: 25,
    iris: 'extra',
  },
  head: [40, -280],
  mouth: [104, -274],
  center: [-6, -124],
  motion: motion('bob', 'swoop', 0.4, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'tail'],
  hook: 'stands up tall in a boxer guard, both wings bent forward with big coral wrist spurs as knuckles',
  k: 0.76,
  dx: 6,
});

/** A wave crest under the swimming bird: blue water with a curling white lip. */
const wake: Prim[] = [
  pa('accent', 'M-130 0C-110 -24 -80 -10 -40 -20C10 -30 60 -12 100 -22C116 -26 126 -16 130 0Z'),
  sub(pa('second', 'M-130 0C-118 -20 -96 -22 -84 -10C-94 -14 -108 -10 -114 0Z'), 0.5),
  lw('M-60 -12Q0 -22 70 -12', 0.6),
];

const lunswell = form({
  id: 'lunswell',
  family,
  plan: 'avian',
  cls: 'm',
  palette: swellPal,
  pieces: [
    px(
      'wingF',
      'wingN',
      1,
      down,
      lf('base', -30, -76, -120, -168, 60, -24),
      ...feathers('second', [-70, -130], 190, 240, 3, 56, 16),
    ),
    px('tail', 'tail1', 2, down, tuft('base', [-110, -46], [-150, -78], 3, 22)),
    px(
      'body',
      'body',
      3,
      { ...down, belly: { fill: 'second', depth: 0.36 } },
      pa(
        'base',
        'M-130 -46C-120 -88 -40 -98 20 -92C66 -88 92 -66 90 -40C88 -20 60 -12 0 -12C-60 -12 -126 -20 -130 -46Z',
      ),
    ),
    px(
      'wingN',
      'wingN',
      4,
      down,
      lf('base', 14, -80, -96, -196, 72, -30),
      ...feathers('second', [-40, -170], 180, 236, 4, 76, 18, { shrink: 0.3, bend: 3 }),
      lw('M0 -100Q-40 -170 -80 -186', 0.6),
    ),
    px('spurN', 'wingN', 5, { surface: 'glossy', role: 'hook' }, ...spur([-90, -190], -58, 80, 17)),
    px(
      'neck',
      'head',
      6,
      down,
      ...neck([
        [60, -70, 22],
        [108, -84, 16],
        [112, -132, 14],
        [96, -168, 13],
        [110, -192, 13],
      ]),
    ),
    px('head', 'head', 7, down, ...head(118, -196, 1)),
    pc('wake', 'root', 8, ...wake),
  ],
  eyes: {
    style: 'oval',
    at: [
      [116, -202],
      [130, -204],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [118, -196],
  mouth: [180, -190],
  center: [-10, -60],
  motion: motion('bob', 'swoop', 0.45, 0.03),
  anatomy: ['beak', 'wings', 'tail'],
  hook: 'swims low with both wings arched high over its back like sails, sea-blue spurs raised',
  k: 0.72,
  dx: -16,
});

export default {
  provenance: provenance('content/families/lunspur/brief.ts', 'P08', 1),
  arts: growingStages([lunspur, lunbrute, lunswell], ['lunclaw', 4, 0.9813, -1, 0, 'm']),
} satisfies FormArtModule;
