import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  jointLeg,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'meltbead';
/** Molten gold body, pale clear shield glass, ember orange-red, dark brown claws and antenna clubs. */
const palette = { base: '#F2B230', second: '#FFF1CF', accent: '#E8552A', extra: '#6A3A22' };
const r = Math.round;
type XY = [number, number];

/** Legs on one side: each a femur and tibia from hip through knee to a hooked foot. */
const legs = (hips: XY[], knees: XY[], feet: XY[], rad: number): Prim[] =>
  hips.flatMap((h, i) =>
    jointLeg('base', [h, knees[i] as XY, feet[i] as XY], rad, { hook: 'extra', knees: true }),
  );

/** An elbowed, clubbed antenna: a short scape up to the elbow, a stalk on, three dark beads. */
const antenna = (x: number, y: number, ex: number, ey: number, tx: number, ty: number): Prim[] => [
  ca('base', x, y, ex, ey, 6, 5),
  sub(ca('base', ex, ey, tx, ty, 5, 5), 0.45),
  ...[0.6, 0.8, 1].map((t, i) =>
    sub(ci('extra', r(ex + (tx - ex) * t), r(ey + (ty - ey) * t), 5.5 + i * 0.8), 0.45),
  ),
];

/** The beetle head: a gold head, a clypeus plate and two dark mandibles. */
const head = (x: number, y: number, s: number): Prim[] => [
  el('base', x, y, s, s * 0.82, -8),
  sub(el('base', r(x + s * 0.62), r(y + s * 0.34), s * 0.4, s * 0.28, -20), 0.45),
  ...claws(
    'extra',
    [
      [r(x + s * 0.84), r(y + s * 0.52)],
      [r(x + s * 0.64), r(y + s * 0.72)],
    ],
    r(s * 0.4),
    40,
    0.6,
  ),
];

/** Dark spots near the edge of the clear rim, and fine radial ribs in the glass. */
const rimDetail = (cx: number, cy: number, rx: number, ry: number, spots: number[], ribs: number[] = []) => [
  ...spots.map((a) => {
    const t = (a * Math.PI) / 180;
    return mk(ci('extra', r(cx + Math.cos(t) * rx * 0.8), r(cy + Math.sin(t) * ry * 0.72), 5));
  }),
  ...ribs.map((a) => {
    const t = (a * Math.PI) / 180;
    const p = [cx + Math.cos(t) * rx * 0.62, cy + Math.sin(t) * ry * 0.55];
    const q = [cx + Math.cos(t) * rx * 0.94, cy + Math.sin(t) * ry * 0.9];
    return lw(`M${r(p[0] ?? 0)} ${r(p[1] ?? 0)}L${r(q[0] ?? 0)} ${r(q[1] ?? 0)}`, 0.5);
  }),
];

/* ---------------------------------------------------------------- Meltbead: a round little bead */

/** The elytra: a gold dome with a fine seam, ember spots and a red-hot underglow along the rim. */
const ely = { surface: 'glossy' } as const;
/** Ember patches glowing through the elytra on either side of the seam. */
const glow = (pts: [number, number, number, number][]) =>
  pts.map(([x, y, rx, ry]) => mk(el('accent', x, y, rx, ry, -20)));

const meltbead = form({
  id: 'meltbead',
  family,
  plan: 'shelled',
  cls: 'xs',
  palette,
  batch: 'ART2-C',
  pieces: [
    pc('antF', 'head', 1, ...antenna(82, -54, 94, -88, 118, -100)),
    pc(
      'legsF',
      'legFF',
      1,
      ...legs(
        [
          [34, -40],
          [2, -40],
          [-32, -40],
        ],
        [
          [60, -40],
          [12, -30],
          [-54, -38],
        ],
        [
          [72, -4],
          [20, -4],
          [-64, -4],
        ],
        5.5,
      ),
    ),
    pc('under', 'body', 2, el('base', 4, -44, 60, 16)),
    pc('head', 'head', 2, ...head(86, -44, 25)),
    px(
      'rim',
      'body',
      3,
      { surface: 'glossy', role: 'hook' },
      el('second', 0, -60, 96, 30),
      ...rimDetail(0, -60, 96, 30, [165, 20], [180, 145, 110, 30]),
      lw('M-80 -50Q-56 -34 -16 -32', 0.6),
    ),
    px(
      'elytra',
      'body',
      4,
      ely,
      pa('base', 'M-66 -62C-74 -190 56 -196 66 -66Q0 -46 -66 -62Z'),
      sub(pa('base', 'M34 -146C60 -128 70 -100 66 -66Q54 -60 40 -58C48 -84 46 -120 34 -146Z'), 0.5),
      mk(el('accent', -4, -54, 66, 22)),
      ...glow([
        [-30, -118, 12, 9],
        [2, -146, 10, 7],
        [-40, -86, 9, 7],
      ]),
      lw('M34 -140Q-10 -158 -56 -106', 0.8),
      lw('M-42 -128Q-30 -146 -10 -152', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...legs(
        [
          [44, -38],
          [8, -36],
          [-30, -38],
        ],
        [
          [70, -34],
          [20, -24],
          [-56, -32],
        ],
        [
          [86, -4],
          [30, -4],
          [-72, -4],
        ],
        6,
      ),
    ),
    pc('ant', 'head', 6, ...antenna(94, -56, 108, -88, 132, -92)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [88, -50],
      [104, -48],
    ],
    size: 19,
  },
  head: [90, -46],
  mouth: [110, -28],
  center: [0, -80],
  dx: -30,
  motion: motion('breathe', 'slam', 0.35, 0.025),
  anatomy: ['shell', 'legs'],
  hook: 'a round gold beetle dome inside a clear flat glass rim, glowing ember-red from within',
});

/* ------------------------------------------------- Meltdome: a broad glass skirt clamped to stone */

const meltdome = form({
  id: 'meltdome',
  family,
  plan: 'shelled',
  cls: 's',
  palette,
  batch: 'ART2-C',
  pieces: [
    pc('antF', 'head', 1, ...antenna(102, -44, 112, -92, 100, -144)),
    pc(
      'legsF',
      'legFF',
      1,
      ...claws(
        'extra',
        [
          [62, -12],
          [-10, -10],
          [-80, -14],
        ],
        14,
        20,
        0.3,
      ),
    ),
    pc('head', 'head', 5, ...head(102, -34, 26)),
    px(
      'rim',
      'body',
      3,
      { surface: 'glossy', role: 'hook' },
      el('second', 0, -74, 98, 66),
      ...rimDetail(0, -74, 98, 66, [150, 205], [180, 135, 225, 300, 330, 90]),
      lw('M-100 -46Q-60 -16 0 -12', 0.6),
    ),
    px(
      'elytra',
      'body',
      4,
      ely,
      pa('base', 'M-88 -84C-88 -156 62 -168 84 -92C86 -56 42 -36 -2 -36C-54 -36 -88 -54 -88 -84Z'),
      sub(pa('base', 'M54 -132C74 -122 86 -106 84 -88C76 -72 62 -64 48 -62C58 -86 60 -112 54 -132Z'), 0.5),
      mk(el('accent', -10, -44, 84, 22)),
      ...glow([
        [-40, -112, 14, 9],
        [0, -132, 12, 7],
        [-56, -76, 10, 8],
      ]),
      lw('M-50 -118Q-30 -134 0 -136', 0.6),
      // the seam has cracked open a finger's width: the red-hot hindwing shows through the slit
      sub(lf('accent', 54, -130, -84, -86, 12, -26), 0.6),
      sub(lf('extra', 30, -134, -40, -118, 10, -8), 0.4),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...claws(
        'extra',
        [
          [80, -10],
          [24, -10],
          [-50, -10],
          [-86, -18],
        ],
        14,
        20,
        0.3,
      ),
    ),
    pc('ant', 'head', 6, ...antenna(114, -42, 128, -88, 120, -140)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [104, -42],
      [121, -38],
    ],
    size: 21,
  },
  head: [106, -36],
  mouth: [126, -18],
  center: [0, -80],
  dx: -14,
  motion: motion('breathe', 'slam', 0.3, 0.02),
  anatomy: ['shell', 'legs'],
  hook: 'a broad flat glass skirt pressed to the stone, the gold back cracked along its seam over a red-hot wing',
});

/* ------------------------------ Meltlantern: the same gold dome, its wing cases lifted to fly */

/** The stage-1 dome outline (front-bottom corner at 66, -66). */
const DOME = 'M-66 -62C-74 -190 56 -196 66 -66Q0 -46 -66 -62Z';

/** Moves a path of absolute point pairs: scale `k` about the dome's front corner, rotate `deg`, place it at `at`. */
function lift(d: string, k: number, deg: number, at: XY): string {
  const t = (deg * Math.PI) / 180;
  const [c, n] = [Math.cos(t), Math.sin(t)];
  let i = 0;
  let x = 0;
  return d.replace(/-?\d+(\.\d+)?/g, (m) => {
    const v = Number(m);
    if (i++ % 2 === 0) {
      x = v;
      return '#';
    }
    const u = (x - 66) * k;
    const w = (v + 66) * k;
    return `${r(at[0] + u * c - w * n)} ${r(at[1] + u * n + w * c)}`;
  }).replace(/# /g, '');
}

/**
 * A lifted wing case: half of the gold dome, the same outline as the young beetle's back, hinged
 * at its front corner `at` and swung up by `deg`, inside its clear glass edge, with ember patches.
 */
const elytron = (k: number, deg: number, at: XY, rim: number): Prim[] => [
  pa('second', lift(DOME, k * rim, deg, at)),
  sub(pa('base', lift(DOME, k, deg, at)), 0.5),
  ...glow([[...lift('M-20 -120', k, deg, at).slice(1).split(' ').map(Number), 13, 9] as [number, number, number, number]]),
  lw(lift('M50 -130Q-6 -150 -54 -100', k, deg, at), 0.7),
];

/** A spread hindwing: a hot red membrane with dark veins, fanned from the hinge. */
const hindwing = (h: XY, t: XY, w: number, bend: number, veins: string[]): Prim[] => [
  lf('accent', h[0], h[1], t[0], t[1], w, bend),
  ...veins.map((v) => lw(v, 0.6)),
];

const meltlantern = form({
  id: 'meltlantern',
  family,
  plan: 'shelled',
  cls: 'm',
  palette,
  batch: 'ART2-C',
  pieces: [
    px(
      'wingF',
      'wingF',
      0,
      { surface: 'gel' },
      ...hindwing([-2, -104], [-96, -170], 34, -8, ['M-12 -112Q-54 -146 -88 -166']),
    ),
    px(
      'elytF',
      'wingF',
      1,
      { surface: 'glossy' },
      ...elytron(0.7, 70, [42, -108], 1.08),
    ),
    pc('antF', 'head', 1, ...antenna(90, -76, 98, -116, 114, -140)),
    pc(
      'legsF',
      'legFF',
      1,
      ...legs(
        [
          [40, -58],
          [6, -56],
          [-30, -58],
        ],
        [
          [68, -56],
          [16, -42],
          [-56, -54],
        ],
        [
          [80, -6],
          [24, -6],
          [-66, -6],
        ],
        6,
      ),
    ),
    px(
      'body',
      'body',
      2,
      { surface: 'glossy', marking: { kind: 'bands', fill: 'accent', n: 3, size: 0.16, angle: 75 } },
      el('base', -10, -84, 66, 40, -6),
    ),
    pc('head', 'head', 3, ...head(94, -64, 26)),
    px(
      'rim',
      'body',
      4,
      { surface: 'glossy', role: 'hook' },
      el('second', 50, -88, 50, 34, -10),
      sub(el('base', 42, -94, 30, 22, -10), 0.5),
      mk(el('accent', 40, -76, 30, 9, -10)),
      ...rimDetail(50, -88, 50, 34, [200, 330]),
    ),
    px(
      'wingN',
      'wingN',
      5,
      { surface: 'gel' },
      ...hindwing([-8, -96], [-100, -118], 32, 10, ['M-20 -98Q-60 -110 -92 -118']),
    ),
    px(
      'elytN',
      'wingN',
      6,
      { surface: 'glossy', role: 'feature' },
      ...elytron(0.8, 50, [34, -98], 1.1),
    ),
    pc(
      'legs',
      'legFN',
      7,
      ...legs(
        [
          [48, -56],
          [12, -52],
          [-26, -56],
        ],
        [
          [78, -50],
          [26, -36],
          [-52, -48],
        ],
        [
          [96, -6],
          [36, -6],
          [-70, -6],
        ],
        6.5,
      ),
    ),
    pc('ant', 'head', 8, ...antenna(104, -76, 116, -114, 132, -132)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [96, -70],
      [112, -67],
    ],
    size: 21,
  },
  head: [98, -66],
  mouth: [118, -48],
  center: [-10, -110],
  dx: -14,
  motion: motion('bob', 'pounce', 0.45, 0.03),
  anatomy: ['shell', 'legs', 'wings'],
  hook: 'the clear-rimmed gold dome split open: both wing cases lifted over spread ember-red hindwings, a beetle taking off',
});

export default {
  provenance: provenance('content/families/meltbead/brief.ts', 'ART2-C', 2),
  arts: [meltbead, meltdome, meltlantern],
} satisfies FormArtModule;
