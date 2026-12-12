import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ci,
  claws,
  el,
  form,
  glowRim,
  jointLeg,
  lf,
  lw,
  motion,
  pc,
  provenance,
  px,
  rayFrill,
  sub,
} from '../../art/plans/kit';

const family = 'kandlit';
/** Charcoal-blue wing cases, rose-pink shield, gold lantern (light cue), pale lamp-light. */
const palette = { base: '#2F3A4A', second: '#E07A93', accent: '#F6C744', extra: '#FFF1B8' };
const r1 = (v: number) => Math.round(v * 10) / 10;
type XY = [number, number];

/**
 * The lantern tail, the hook: gold abdomen rings overlapping back to a big pale glowing bulb,
 * fanned behind by a sunburst of broad, blunt gold rays (Light).
 */
const lantern = (x: number, y: number, rx: number, ry: number, rot: number, glow: number): Prim[] => {
  const t = (rot * Math.PI) / 180;
  const at = (u: number) => [r1(x + Math.cos(t) * rx * u), r1(y + Math.sin(t) * rx * u)] as const;
  const [x1, y1] = at(0.35);
  const [x2, y2] = at(-0.15);
  const [x3, y3] = at(-0.62);
  return [
    rayFrill('accent', [x3, y3], ry * 1.05, glow, 95, 265, 5),
    el('accent', x1, y1, r1(rx * 0.55), ry, rot),
    sub(el('accent', x2, y2, r1(rx * 0.5), r1(ry * 0.96), rot), 0.45),
    sub(el('extra', x3, y3, r1(rx * 0.5), r1(ry * 0.9), rot), 0.45),
    lw(
      `M${r1(x3 - rx * 0.1)} ${r1(y3 - ry * 0.5)}Q${r1(x3 - rx * 0.32)} ${r1(y3)} ${r1(x3 - rx * 0.1)} ${r1(y3 + ry * 0.5)}`,
      0.6,
    ),
  ];
};

/** The pronotum: a rose shield behind the head, its upper edge lit. */
const shield = (x: number, y: number, rx: number, ry: number, rot: number): Prim[] => [
  el('second', x, y, rx, ry, rot),
  // Light: the shield's upper edge catches the light.
  glowRim('extra', x, y, rx, ry, 7, 200 + rot, 335 + rot),
];

/** Ribbed elytra: a long wing case with a lit upper edge and two rib seams. */
const elytron = (x: number, y: number, rx: number, ry: number, rot: number): Prim[] => [
  el('base', x, y, rx, ry, rot),
  glowRim('second', x, y, rx, ry, 8, 205 + rot, 320 + rot),
  lw(
    `M${r1(x + rx * 0.85)} ${r1(y - ry * 0.3)}Q${x} ${r1(y - ry * 0.5)} ${r1(x - rx * 0.9)} ${r1(y + ry * 0.1)}`,
    0.7,
  ),
  lw(
    `M${r1(x + rx * 0.8)} ${r1(y + ry * 0.2)}Q${x} ${r1(y + ry * 0.05)} ${r1(x - rx * 0.8)} ${r1(y + ry * 0.55)}`,
    0.7,
  ),
];

/** The big round head under the shield: a charcoal dome with short pink jaws. */
const headPrims = (x: number, y: number, r: number): Prim[] => [
  ci('base', x, y, r),
  ...claws(
    'second',
    [
      [x + r * 0.7, y + r * 0.62],
      [x + r * 0.55, y + r * 0.78],
    ],
    14,
    70,
    0.5,
  ),
];

/** Dark jointed legs; the near set ends in small pink hooks. */
const legs = (sets: XY[][], r: number, hook: boolean): Prim[] =>
  sets.flatMap((p) => [...jointLeg('base', p, r, hook ? { hook: 'second' } : {})]);

/** A long jointed antenna ending in a small lit tip. */
const antenna = (p: XY[], r: number): Prim[] => [
  ...jointLeg('base', p, r),
  sub(ci('accent', ...(p[p.length - 1] as XY), 6), 0.4),
];

const kandlit = form({
  id: 'kandlit',
  family,
  batch: 'P07',
  plan: 'insect',
  cls: 'xs',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...legs(
        [
          [
            [24, -44],
            [44, -34],
            [50, -6],
          ],
          [
            [-34, -44],
            [-52, -32],
            [-58, -6],
          ],
        ],
        7,
        false,
      ),
    ),
    pc(
      'antF',
      'earF',
      2,
      ...antenna(
        [
          [62, -96],
          [72, -132],
          [92, -162],
        ],
        6.8,
      ),
    ),
    px('elytra', 'body', 3, { surface: 'chitin' }, ...elytron(-10, -62, 60, 30, -4)),
    px('lamp', 'tail1', 4, { surface: 'gel', role: 'hook' }, ...lantern(-66, -56, 40, 24, 14, 46)),
    px('head', 'head', 5, { surface: 'chitin' }, ...headPrims(84, -58, 38)),
    px('shield', 'crest', 6, { surface: 'glossy' }, ...shield(42, -86, 34, 23, -14)),
    pc(
      'legs',
      'legFN',
      7,
      ...legs(
        [
          [
            [40, -42],
            [62, -30],
            [66, -6],
          ],
          [
            [4, -40],
            [22, -26],
            [16, -6],
          ],
          [
            [-26, -42],
            [-44, -28],
            [-50, -6],
          ],
        ],
        7,
        true,
      ),
    ),
    pc(
      'ant',
      'earN',
      8,
      ...antenna(
        [
          [74, -92],
          [90, -130],
          [116, -156],
        ],
        6.8,
      ),
    ),
  ],
  eyes: {
    style: 'wide',
    iris: 'accent',
    at: [
      [86, -62],
      [108, -60],
    ],
    size: 34,
  },
  head: [86, -58],
  mouth: [110, -32],
  center: [-10, -62],
  motion: motion('bob', 'pounce', 0.6, 0.03),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'a big pale-gold lantern tail glowing in a rayed halo of lamp-light',
  k: 0.9,
  dx: 2,
});

/** A flight wing: a gold-lit membrane with two veins. */
const wing = (x: number, y: number, tx: number, ty: number, w: number): Prim[] => [
  sub(lf('accent', x, y, tx, ty, w, 6), 0.45),
  lw(
    `M${x} ${y}Q${r1((x + tx) / 2 + 8)} ${r1((y + ty) / 2 + 6)} ${r1(x + (tx - x) * 0.9)} ${r1(y + (ty - y) * 0.9)}`,
    0.6,
  ),
];

const kandlewing = form({
  id: 'kandlewing',
  family,
  batch: 'P07',
  plan: 'insect',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    px('wingsF', 'wingF', 0, { surface: 'gel' }, ...wing(-8, -104, -92, -192, 34)),
    px(
      'elytronF',
      'wingF',
      1,
      { surface: 'chitin' },
      ...elytron(-30, -134, 46, 19, 50).filter((p) => !p.mark),
    ),
    pc(
      'legsF',
      'legFF',
      1,
      ...legs(
        [
          [
            [30, -58],
            [52, -64],
            [58, -6],
          ],
          [
            [-30, -56],
            [-50, -62],
            [-56, -6],
          ],
        ],
        8,
        false,
      ),
    ),
    px('lamp', 'tail1', 4, { surface: 'gel', role: 'hook' }, ...lantern(-64, -64, 48, 29, 16, 52)),
    pc(
      'antF',
      'earF',
      2,
      ...antenna(
        [
          [66, -108],
          [76, -144],
          [96, -164],
        ],
        7.4,
      ),
    ),
    px(
      'abdomen',
      'body',
      3,
      { surface: 'chitin' },
      el('base', -4, -74, 56, 28, -6),
      glowRim('second', -4, -74, 56, 28, 9, 200, 320),
      lw('M-20 -98Q-26 -74 -20 -50', 0.7),
      lw('M10 -100Q4 -76 10 -52', 0.7),
    ),
    px('wings', 'wingN', 4, { surface: 'gel' }, ...wing(2, -100, -54, -202, 38)),
    px(
      'elytron',
      'wingN',
      5,
      { surface: 'chitin', role: 'feature' },
      ...elytron(-12, -138, 50, 21, 60).filter((p) => !p.mark),
    ),
    px('head', 'head', 6, { surface: 'chitin' }, ...headPrims(86, -66, 40)),
    px('shield', 'crest', 7, { surface: 'glossy' }, ...shield(44, -96, 36, 25, -16)),
    pc(
      'legs',
      'legFN',
      8,
      ...legs(
        [
          [
            [44, -56],
            [68, -62],
            [74, -6],
          ],
          [
            [8, -54],
            [30, -62],
            [26, -6],
          ],
          [
            [-22, -56],
            [-44, -62],
            [-50, -6],
          ],
        ],
        8.5,
        true,
      ),
    ),
    pc(
      'ant',
      'earN',
      9,
      ...antenna(
        [
          [80, -102],
          [96, -138],
          [118, -152],
        ],
        7.4,
      ),
    ),
  ],
  eyes: {
    style: 'wide',
    iris: 'accent',
    at: [
      [88, -70],
      [110, -68],
    ],
    size: 35,
  },
  head: [88, -66],
  mouth: [112, -38],
  center: [-10, -80],
  k: 0.84,
  dx: 4,
  motion: motion('bob', 'swoop', 0.5, 0.03),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'a larger pale-gold lantern in a wide rayed halo, under lifted wing cases and fanned gold-lit flight wings',
});

export default {
  provenance: provenance('content/families/kandlit/brief.ts', 'P07', 1),
  arts: growingStages([kandlit, kandlewing], ['kandflare', 0, 1, 2, 0, 'm']),
} satisfies FormArtModule;
