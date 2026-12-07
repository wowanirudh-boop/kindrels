import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ci,
  claws,
  el,
  form,
  glowRim,
  jointLeg,
  lf,
  lw,
  mk,
  motion,
  pc,
  po,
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

/** A radial star of light: `n` points between radius r and r * 0.55. */
function star(x: number, y: number, r: number, n = 8): Prim {
  const pts: number[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i * Math.PI) / n - Math.PI / 2;
    const rr = i % 2 ? r * 0.55 : r;
    pts.push(r1(x + Math.cos(a) * rr), r1(y + Math.sin(a) * rr));
  }
  return po('extra', ...pts);
}

/** The lantern tail: gold abdomen segments, overlapping back to a pale glowing tip. */
const lantern = (x: number, y: number, rx: number, ry: number, rot: number): Prim[] => {
  const t = (rot * Math.PI) / 180;
  const at = (u: number) => [r1(x + Math.cos(t) * rx * u), r1(y + Math.sin(t) * rx * u)] as const;
  const [x1, y1] = at(0.3);
  const [x2, y2] = at(-0.25);
  const [x3, y3] = at(-0.7);
  return [
    el('accent', x1, y1, r1(rx * 0.6), ry, rot),
    sub(el('accent', x2, y2, r1(rx * 0.5), r1(ry * 0.92), rot), 0.45),
    sub(el('extra', x3, y3, r1(rx * 0.42), r1(ry * 0.78), rot), 0.45),
    lw(
      `M${r1(x3 + 2)} ${r1(y3 - ry * 0.4)}Q${r1(x3 - rx * 0.12)} ${y3} ${r1(x3 + 2)} ${r1(y3 + ry * 0.4)}`,
      0.6,
    ),
  ];
};

/** Light: a gold ray frill of skin fanned out behind the pronotum shield, as a candle's glow. */
const frill = (x: number, y: number, r0: number, r1x: number, a0: number, a1: number) =>
  rayFrill('accent', [x, y], r0, r1x, a0, a1, 5);

/** The pronotum: a rose shield over the head with a dark centre spot. */
const shield = (x: number, y: number, rx: number, ry: number, rot: number): Prim[] => [
  el('second', x, y, rx, ry, rot),
  // Light: the shield's upper edge catches the light.
  glowRim('extra', x, y, rx, ry, 6.5, 205 + rot, 330 + rot),
  mk(el('accent', r1(x + rx * 0.1), r1(y + ry * 0.75), r1(rx * 0.95), r1(ry * 0.32), rot)),
  lw(
    `M${r1(x - rx * 0.7)} ${r1(y - ry * 0.2)}Q${x} ${r1(y - ry * 0.75)} ${r1(x + rx * 0.7)} ${r1(y - ry * 0.5)}`,
    0.6,
  ),
];

/** Ribbed elytra: a long wing case with two rib seams. */
const elytron = (x: number, y: number, rx: number, ry: number, rot: number): Prim[] => [
  el('base', x, y, rx, ry, rot),
  mk(el('extra', r1(x - rx * 0.05), r1(y + ry * 0.95), r1(rx * 0.98), r1(ry * 0.3), rot)),
  lw(
    `M${r1(x + rx * 0.85)} ${r1(y - ry * 0.55)}Q${x} ${r1(y - ry * 0.75)} ${r1(x - rx * 0.9)} ${r1(y - ry * 0.05)}`,
    0.7,
  ),
  lw(
    `M${r1(x + rx * 0.8)} ${r1(y - ry * 0.05)}Q${x} ${r1(y - ry * 0.2)} ${r1(x - rx * 0.8)} ${r1(y + ry * 0.45)}`,
    0.7,
  ),
];

const legs = (sets: XY[][], r: number, hook: boolean) =>
  sets.flatMap((p) => jointLeg('second', p, r, hook ? { hook: 'base' } : {}));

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
            [30, -56],
            [50, -46],
            [54, -4],
          ],
          [
            [-2, -54],
            [10, -40],
            [4, -4],
          ],
          [
            [-32, -56],
            [-50, -42],
            [-56, -4],
          ],
        ],
        5,
        false,
      ),
    ),
    pc(
      'antF',
      'earF',
      2,
      ...jointLeg(
        'base',
        [
          [68, -92],
          [80, -128],
          [100, -148],
        ],
        5,
      ),
    ),
    px('elytra', 'body', 3, { surface: 'chitin' }, ...elytron(-12, -76, 58, 27, -6)),
    px(
      'lamp',
      'tail1',
      4,
      { surface: 'gel', role: 'hook' },
      star(-86, -62, 28),
      ...lantern(-66, -58, 30, 21, 18),
    ),
    pc(
      'head',
      'head',
      5,
      ci('base', 74, -62, 27),
      ...claws(
        'second',
        [
          [94, -48],
          [90, -42],
        ],
        12,
        80,
        0.5,
      ),
    ),
    px('frill', 'crest', 5, { surface: 'gel' }, frill(50, -88, 22, 50, 175, 285)),
    px('shield', 'crest', 6, { surface: 'glossy' }, ...shield(52, -90, 32, 24, -16)),
    pc(
      'legs',
      'legFN',
      7,
      ...legs(
        [
          [
            [44, -54],
            [64, -42],
            [68, -4],
          ],
          [
            [10, -52],
            [26, -38],
            [20, -4],
          ],
          [
            [-22, -54],
            [-40, -40],
            [-46, -4],
          ],
        ],
        5.5,
        true,
      ),
    ),
    pc(
      'ant',
      'earN',
      8,
      ...jointLeg(
        'base',
        [
          [80, -86],
          [96, -120],
          [118, -134],
        ],
        5,
      ),
    ),
  ],
  eyes: {
    style: 'wide',
    iris: 'accent',
    at: [
      [74, -62],
      [92, -62],
    ],
    size: 25,
  },
  head: [74, -62],
  mouth: [94, -44],
  center: [-14, -70],
  motion: motion('bob', 'pounce', 0.6, 0.03),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'a gold ringed lantern tail haloed by a pale star of light',
});

/** A flight wing: a pale membrane with two veins. */
const wing = (x: number, y: number, tx: number, ty: number, w: number): Prim[] => [
  sub(lf('extra', x, y, tx, ty, w, 6), 0.45),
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
    pc('wingsF', 'wingF', 0, ...wing(-6, -100, -100, -198, 50), ...wing(-10, -96, -116, -136, 44)),
    px('elytronF', 'wingF', 1, { surface: 'chitin' }, ...elytron(-34, -136, 48, 19, 52)),
    pc(
      'legsF',
      'legFF',
      1,
      ...legs(
        [
          [
            [34, -60],
            [56, -64],
            [60, -4],
          ],
          [
            [0, -60],
            [16, -66],
            [12, -4],
          ],
          [
            [-32, -60],
            [-52, -64],
            [-58, -4],
          ],
        ],
        5.5,
        false,
      ),
    ),
    px(
      'lamp',
      'tail1',
      4,
      { surface: 'gel', role: 'hook' },
      star(-88, -70, 31, 10),
      ...lantern(-64, -62, 40, 28, 18),
    ),
    pc(
      'antF',
      'earF',
      2,
      ...jointLeg(
        'base',
        [
          [72, -104],
          [88, -140],
          [108, -156],
        ],
        5.5,
      ),
    ),
    px(
      'abdomen',
      'body',
      3,
      { surface: 'chitin', belly: { fill: 'second', depth: 0.25 } },
      el('base', -2, -76, 54, 26, -6),
      lw('M-20 -100Q-26 -76 -20 -52', 0.7),
      lw('M10 -102Q4 -78 10 -54', 0.7),
    ),
    pc('wings', 'wingN', 4, ...wing(4, -98, -62, -208, 52)),
    px('elytron', 'wingN', 5, { surface: 'chitin', role: 'feature' }, ...elytron(-14, -140, 50, 20, 60)),
    pc(
      'head',
      'head',
      6,
      ci('base', 78, -66, 28),
      ...claws(
        'second',
        [
          [98, -54],
          [94, -48],
        ],
        13,
        80,
        0.5,
      ),
    ),
    px('frill', 'crest', 6, { surface: 'gel' }, frill(54, -92, 24, 58, 180, 290)),
    px('shield', 'crest', 7, { surface: 'glossy' }, ...shield(56, -94, 34, 27, -18)),
    pc(
      'legs',
      'legFN',
      8,
      ...legs(
        [
          [
            [48, -58],
            [70, -62],
            [76, -4],
          ],
          [
            [12, -58],
            [32, -64],
            [28, -4],
          ],
          [
            [-20, -60],
            [-40, -66],
            [-46, -4],
          ],
        ],
        6,
        true,
      ),
    ),
    pc(
      'ant',
      'earN',
      9,
      ...jointLeg(
        'base',
        [
          [86, -94],
          [100, -130],
          [116, -146],
        ],
        5.5,
      ),
    ),
  ],
  eyes: {
    style: 'wide',
    iris: 'accent',
    at: [
      [78, -66],
      [96, -66],
    ],
    size: 25,
  },
  head: [78, -66],
  mouth: [98, -50],
  center: [-10, -80],
  dx: 3,
  motion: motion('bob', 'swoop', 0.5, 0.03),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'a larger gold lantern with a ten-point star, under lifted wing cases and fanned flight wings',
});

export default {
  provenance: provenance('content/families/kandlit/brief.ts', 'P07', 1),
  arts: [kandlit, kandlewing],
} satisfies FormArtModule;
