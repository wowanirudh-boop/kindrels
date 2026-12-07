import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  claws,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'poxpuff';
/** Ink-black fur, cream broken stripes and plume, violet musk tips, acid-green musk core. */
const palette = { base: '#352F40', second: '#F1ECE2', accent: '#9A55D6', extra: '#B7D234' };
type T = [number, number, number];
type XY = [number, number];
const r = (v: number) => Math.round(v * 10) / 10;

const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, ground?: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh,
    shin,
    fill: 'base',
    foot: 'paw',
    toes: 3,
    claws: 'second',
    ...(ground === undefined ? {} : { ground }),
  });

/** A broken cream stripe dash, clipped to the coat. */
const dash = (a: XY, b: XY, w: number, bend = 0) => mk(lf('second', a[0], a[1], b[0], b[1], w, bend));

/**
 * The plume tail: a black tube that swells into a bushy brush, a cream brush end (a lens from
 * `from` to `tip`) and violet musk tips fanning off its end.
 */
function plume(brush: T[], from: XY, tip: XY, W: number, bend = 0): Prim[] {
  const a = Math.atan2(tip[1] - from[1], tip[0] - from[0]);
  const len = Math.hypot(tip[0] - from[0], tip[1] - from[1]);
  const at = (f: number): XY => [r(from[0] + Math.cos(a) * len * f), r(from[1] + Math.sin(a) * len * f)];
  return [
    pa('base', tube(brush)),
    sub(lf('second', from[0], from[1], tip[0], tip[1], W, bend), 0.45),
    sub(tuft('accent', at(0.7), at(1.14), 3, r(W * 0.3)), 0.4),
  ];
}

/** Fur locks along the plume's edge, so the brush reads as hair. */
const locks = (specs: [XY, XY, number][]) => specs.map(([b, t, s]) => sub(tuft('base', b, t, 3, s), 0.45));

/** A small spotted-skunk head: rounded skull, short pointed snout, cream brow spot, small ears. */
function head(x: number, y: number, s: number, rot = 0): Prim[] {
  return [
    el('base', x, y, r(30 * s), r(25 * s), rot),
    ...muzzle('base', r(x + 26 * s), r(y + 8 * s), r(20 * s), r(12 * s), { rot: rot + 8 }),
    sub(el('base', r(x + 42 * s), r(y + 3 * s), r(8 * s), r(7 * s)), 0.4),
    mk(el('second', r(x + 4 * s), r(y - 13 * s), r(12 * s), r(9.5 * s), rot - 20)),
    mk(lf('second', r(x - 22 * s), r(y - 2 * s), r(x + 2 * s), r(y + 18 * s), r(14 * s), 2)),
  ];
}

const ear = (x: number, y: number, s: number) => [
  el('base', x, y, r(13 * s), r(15 * s), -15),
  sub(el('second', r(x + 2 * s), r(y + 2 * s), r(7.5 * s), r(9 * s), -15), 0.4),
];

/** A drifting musk cloud: a scalloped violet puff (n bumps round an ellipse) with an inner swirl. */
function musk(cx: number, cy: number, rx: number, ry: number, n: number, rot = 0): Prim[] {
  const t = (rot * Math.PI) / 180;
  const P = (a: number, k: number) => {
    const x = Math.cos(a) * rx * k;
    const y = Math.sin(a) * ry * k;
    return `${r(cx + x * Math.cos(t) - y * Math.sin(t))} ${r(cy + x * Math.sin(t) + y * Math.cos(t))}`;
  };
  let d = `M${P(0, 1)}`;
  for (let i = 0; i < n; i++) {
    const a0 = (2 * Math.PI * i) / n;
    const a1 = (2 * Math.PI * (i + 1)) / n;
    d += `Q${P((a0 + a1) / 2, 1.42)} ${P(a1, 1)}`;
  }
  return [
    pa('accent', `${d}Z`),
    lw(`M${P(Math.PI * 0.9, 0.5)}Q${P(Math.PI * 1.5, 0.75)} ${P(Math.PI * 0.1, 0.45)}`, 0.8),
  ];
}

const poxpuff = form({
  id: 'poxpuff',
  family,
  plan: 'quadruped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear(84, -112, 1)),
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([30, -46], [34, -26], [34, -10], 12, 11),
      ...leg([-42, -50], [-30, -28], [-44, -10], 15, 11),
    ),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook' },
      ...plume(
        [
          [-44, -66, 12],
          [-58, -96, 18],
          [-60, -134, 26],
          [-48, -170, 28],
          [-30, -190, 22],
        ],
        [-48, -168],
        [-8, -222],
        46,
      ),
      ...locks([
        [[-82, -128], [-104, -136], 26],
        [[-72, -174], [-94, -194], 24],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      {},
      el('base', -4, -56, 54, 32, -10),
      dash([-46, -70], [-14, -82], 14, -2),
      dash([2, -84], [32, -76], 13, -2),
      dash([-40, -50], [-8, -60], 13, 2),
      dash([-4, -48], [22, -52], 12, 2),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([38, -46], [42, -26], [42, -10], 13, 11),
      ...leg([-30, -50], [-16, -28], [-32, -10], 17, 11),
    ),
    px('head', 'head', 5, {}, ...head(68, -86, 1.2, -6)),
    pc('ear', 'earN', 6, ...ear(54, -112, 1.15)),
  ],
  eyes: {
    style: 'round',
    at: [
      [72, -96],
      [94, -98],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [68, -86],
  mouth: [102, -74],
  center: [-4, -56],
  k: 0.92,
  motion: motion('breathe', 'pounce', 0.5, 0.035),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a black plume tail held straight up, its cream brush tipped violet with musk',
  batch: 'P11',
});

const poxbellow = form({
  id: 'poxbellow',
  family,
  plan: 'quadruped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear(116, -90, 1)),
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([62, -58], [66, -34], [70, -10], 13, 12),
      ...leg([-58, -72], [-44, -40], [-60, -10], 17, 12),
    ),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook' },
      pa(
        'base',
        tube([
          [-64, -88, 15],
          [-90, -122, 24],
          [-100, -162, 36],
          [-86, -204, 46],
          [-56, -226, 44],
        ]),
      ),
      ...locks([
        [[-132, -156], [-160, -160], 34],
        [[-128, -206], [-156, -222], 36],
        [[-100, -246], [-108, -276], 34],
        [[-56, -164], [-34, -156], 28],
      ]),
      sub(lf('second', -76, -236, -6, -226, 62, -10), 0.45),
      sub(tuft('accent', [-34, -232], [4, -224], 3, 30), 0.4),
      sub(tuft('accent', [-62, -260], [-56, -292], 3, 30), 0.4),
    ),
    px(
      'body',
      'body',
      3,
      {},
      el('base', -6, -72, 72, 36, 8),
      el('base', 52, -62, 28, 26, 30),
      dash([-66, -94], [-24, -104], 16, -2),
      dash([-12, -102], [30, -90], 16, -2),
      dash([-58, -72], [-18, -78], 16, 2),
      dash([-6, -66], [30, -62], 16, 2),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...limb({
        hip: [70, -56],
        knee: [98, -64],
        ankle: [104, -42],
        thigh: 14,
        shin: 12,
        fill: 'base',
        foot: 'paw',
        toes: 3,
        claws: 'second',
        ground: -28,
      }),
      ...leg([-44, -74], [-26, -40], [-44, -10], 19, 13),
    ),
    px(
      'head',
      'head',
      5,
      {},
      ...head(106, -70, 1.15, 14),
      sub(tuft('base', [86, -54], [76, -38], 3, 20), 0.45),
    ),
    pc('ear', 'earN', 6, ...ear(90, -94, 1.1)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [108, -80],
      [128, -78],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [106, -70],
  mouth: [138, -54],
  center: [-6, -72],
  k: 0.7,
  motion: motion('sway', 'slam', 0.45, 0.04),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a huge plume fanned forward over the back in warning, cream end tipped violet with musk',
  batch: 'P11',
});

const poxspire = form({
  id: 'poxspire',
  family,
  plan: 'quadruped',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    px('musk', 'crest', 0, { role: 'feature' }, ...musk(176, -118, 26, 30, 7, 70)),
    pc(
      'legsBF',
      'legBF',
      1,
      ...limb({
        hip: [-56, -212],
        knee: [-94, -226],
        ankle: [-106, -258],
        thigh: 19,
        shin: 14,
        fill: 'base',
        foot: 'none',
      }),
      ...claws('second', [[-108, -268]], 16, 250, 0.2),
    ),
    pc('armsF', 'legFF', 1, ...leg([-54, -84], [-58, -46], [-56, -10], 16, 14)),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook' },
      ...plume(
        [
          [-40, -214, 15],
          [-50, -254, 21],
          [-34, -294, 27],
          [10, -316, 31],
          [66, -312, 34],
          [112, -284, 34],
          [136, -240, 28],
        ],
        [128, -258],
        [150, -174],
        58,
        -6,
      ),
      ...locks([
        [[-72, -270], [-96, -288], 30],
        [[-20, -330], [-28, -358], 32],
        [[50, -342], [56, -370], 30],
        [[122, -306], [146, -326], 28],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      {},
      el('base', -38, -150, 34, 72, 0),
      el('base', -30, -90, 32, 28, 0),
      dash([-58, -202], [-56, -150], 16, 2),
      dash([-54, -132], [-50, -100], 16, 2),
      dash([-28, -206], [-22, -156], 16, -2),
      dash([-20, -138], [-16, -104], 16, -2),
    ),
    pc(
      'legsB',
      'legBN',
      4,
      ...limb({
        hip: [-22, -214],
        knee: [10, -234],
        ankle: [22, -262],
        thigh: 20,
        shin: 15,
        fill: 'base',
        foot: 'none',
      }),
      ...claws('second', [[24, -272]], 16, 290, -0.2),
    ),
    pc('arms', 'legFN', 5, ...leg([-24, -84], [-20, -46], [-18, -10], 17, 15)),
    px(
      'head',
      'head',
      6,
      {},
      ...head(18, -62, 1.25, 8),
      sub(tuft('base', [-8, -46], [-16, -30], 3, 22), 0.45),
    ),
    pc('ear', 'earN', 7, ...ear(2, -92, 1.2)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [22, -74],
      [46, -72],
    ],
    size: 30,
    iris: 'extra',
  },
  head: [18, -62],
  mouth: [56, -44],
  center: [-38, -150],
  k: 0.64,
  dx: -30,
  motion: motion('sway', 'slam', 0.4, 0.04),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a handstand on the forepaws, hind legs splayed and a huge violet-tipped plume arched over towards the foe in a musk cloud',
  batch: 'P11',
});

export default {
  provenance: provenance('content/families/poxpuff/brief.ts', 'P11', 2),
  arts: [poxpuff, poxbellow, poxspire],
} satisfies FormArtModule;
