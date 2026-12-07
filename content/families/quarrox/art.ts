import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { el, form, limb, lw, motion, pa, pc, po, provenance, px, sub, tube, tuft } from '../../art/plans/kit';

const family = 'quarrox';
/** Umber fur, frost white, ice cyan crystals (ice cue), pale horn, hooves and boulders. */
const palette = { base: '#5E4634', second: '#E9F0F4', accent: '#8FCBE0', extra: '#B9B3A6' };
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A fur mass: a back line from (x0, y) to (x1, y), then a hem of `n` pointed tufts back along y. */
function shag(back: string, x0: number, x1: number, y: number, n: number, drop: number): string {
  const s = (x1 - x0) / n;
  let d = `M${x0} ${y}${back}`;
  for (let i = n - 1; i >= 0; i--) {
    const x = x0 + i * s;
    d += `Q${r1(x + s * 0.85)} ${r1(y + drop * 0.6)} ${r1(x + s * 0.45)} ${r1(y + drop)}Q${r1(x + s * 0.3)} ${r1(y + drop * 0.35)} ${r1(x)} ${y}`;
  }
  return `${d}Z`;
}

/** A hexagonal ice crystal standing on the frost, with a facet seam. */
function hex(x: number, y: number, r: number, rot = 0): Prim[] {
  const pts: number[] = [];
  for (let i = 0; i < 6; i++) {
    const a = ((i * 60 + rot) * Math.PI) / 180;
    pts.push(r1(x + Math.cos(a) * r), r1(y + Math.sin(a) * r * 1.35));
  }
  return [
    sub(po('accent', ...pts), 0.5),
    lw(`M${r1(x - r * 0.5)} ${r1(y)}L${r1(x + r * 0.5)} ${r1(y)}`, 0.6),
  ];
}

/** Frost cap over the hump: a white crust whose lower edge drips into short icicle points. */
function frost(x0: number, x1: number, top: string, y: number, n: number): Prim {
  return sub(pa('second', shag(top, x0, x1, y, n, 12)), 0.5);
}

const hoofLeg = (
  hip: [number, number],
  knee: [number, number],
  ankle: [number, number],
  t: number,
  sh: number,
) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: sh,
    fill: 'base',
    foot: 'hoof',
    footFill: 'extra',
    haunch: false,
  });

/** The head: a low furred head, a frosted muzzle, a beard, and the horn boss sweeping down and up. */
function head(x: number, y: number, s: number): Prim[] {
  const P = (dx: number, dy: number, r: number): [number, number, number] => [
    r1(x + dx * s),
    r1(y + dy * s),
    r1(r * s),
  ];
  return [
    sub(tuft('base', [x + 4 * s, y + 24 * s], [x + 6 * s, y + 52 * s], 4, 34 * s), 0.45),
    el('base', r1(x + 6 * s), r1(y + 4 * s), r1(34 * s), r1(26 * s), 32),
    sub(el('second', r1(x + 26 * s), r1(y + 22 * s), r1(17 * s), r1(13 * s), 20), 0.5),
    sub(el('base', r1(x + 35 * s), r1(y + 19 * s), r1(7 * s), r1(5.5 * s), 20), 0.4),
    lw(
      `M${r1(x + 34 * s)} ${r1(y + 30 * s)}Q${r1(x + 26 * s)} ${r1(y + 34 * s)} ${r1(x + 16 * s)} ${r1(y + 30 * s)}`,
      0.7,
    ),
    sub(el('extra', r1(x - 2 * s), r1(y - 26 * s), r1(26 * s), r1(11 * s), -6), 0.5),
    sub(
      pa(
        'extra',
        tube([
          P(8, -26, 9.5),
          P(-12, -22, 10),
          P(-22, -4, 9),
          P(-20, 16, 7.5),
          P(-8, 26, 6),
          P(4, 20, 5.2),
          P(6, 8, 5),
        ]),
      ),
      0.5,
    ),
    lw(`M${r1(x - 14 * s)} ${r1(y - 32 * s)}L${r1(x - 10 * s)} ${r1(y - 20 * s)}`, 0.6),
  ];
}

const quarrox = form({
  id: 'quarrox',
  family,
  batch: 'P07',
  plan: 'heavy',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...hoofLeg([40, -44], [42, -26], [42, -14], 16, 13),
      ...hoofLeg([-62, -44], [-64, -26], [-62, -14], 17, 13),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...hoofLeg([56, -46], [58, -26], [58, -14], 17, 14),
      ...hoofLeg([-44, -46], [-46, -26], [-44, -14], 18, 14),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'fur' },
      pa('base', shag('C-112 -80 -96 -118 -54 -124C-20 -150 34 -150 62 -118L76 -34', -102, 76, -34, 8, 16)),
      sub(pa('base', shag('C-86 -78 -60 -86 -30 -84L60 -84L66 -54', -86, 66, -54, 7, 24)), 0.45),
      lw('M-70 -104Q-62 -88 -66 -74', 0.6),
      lw('M-28 -112Q-20 -98 -24 -86', 0.6),
      lw('M28 -120Q36 -104 32 -90', 0.6),
    ),
    px(
      'frost',
      'crest',
      4,
      { surface: 'glossy', role: 'hook' },
      frost(-40, 52, 'C-30 -150 30 -156 52 -128', -128, 5),
      ...hex(-8, -158, 13, 0),
      ...hex(20, -152, 10, 10),
    ),
    px('head', 'head', 5, { surface: 'fur' }, ...head(88, -74, 1)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [98, -82],
      [112, -82],
    ],
    size: 18,
    iris: 'accent',
  },
  head: [88, -74],
  mouth: [118, -44],
  center: [-14, -84],
  dx: -4,
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'jaws', 'horns'],
  hook: 'a frost-capped shoulder hump crowned with hexagonal ice crystals',
});

/** A glacier boulder frozen into the fur: an angular grey stone with a frost rim along its top. */
const boulder = (x: number, y: number, r: number, rot: number): Prim[] => {
  const pts: number[] = [];
  const k = [1, 0.82, 0.95, 0.78, 1.05, 0.86, 0.92];
  for (let i = 0; i < 7; i++) {
    const a = ((i * 360) / 7 + rot) * (Math.PI / 180);
    pts.push(r1(x + Math.cos(a) * r * (k[i] ?? 1)), r1(y + Math.sin(a) * r * 0.8 * (k[i] ?? 1)));
  }
  return [
    sub(po('extra', ...pts), 0.55),
    sub(el('second', r1(x - r * 0.1), r1(y - r * 0.62), r1(r * 0.7), r1(r * 0.26), rot / 3), 0.4),
    lw(
      `M${r1(x - r * 0.5)} ${r1(y + r * 0.1)}L${r1(x + r * 0.1)} ${r1(y - r * 0.1)}L${r1(x + r * 0.4)} ${r1(y + r * 0.4)}`,
      0.6,
    ),
  ];
};

const quarrolith = form({
  id: 'quarrolith',
  family,
  batch: 'P07',
  plan: 'heavy',
  cls: 'xl',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...hoofLeg([44, -44], [46, -26], [46, -16], 20, 16),
      ...hoofLeg([-66, -44], [-68, -26], [-66, -16], 21, 16),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...hoofLeg([62, -46], [64, -26], [64, -16], 21, 17),
      ...hoofLeg([-46, -46], [-48, -26], [-46, -16], 22, 17),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'fur' },
      pa('base', shag('C-114 -96 -96 -140 -60 -146C-30 -196 40 -200 70 -144L84 -34', -104, 84, -34, 9, 18)),
      sub(pa('base', shag('C-92 -90 -66 -102 -34 -100L66 -100L74 -60', -92, 74, -60, 8, 28)), 0.45),
      lw('M-78 -120Q-70 -100 -74 -84', 0.6),
      lw('M-34 -132Q-26 -114 -30 -100', 0.6),
      lw('M34 -146Q42 -126 38 -108', 0.6),
    ),
    px(
      'boulders',
      'body',
      4,
      { surface: 'stone', role: 'feature' },
      ...boulder(-70, -134, 26, 10),
      ...boulder(52, -146, 22, 30),
      ...boulder(-36, -166, 22, 0),
    ),
    px(
      'frost',
      'crest',
      5,
      { surface: 'glossy', role: 'hook' },
      frost(-16, 46, 'C-10 -196 36 -200 46 -168', -168, 4),
      ...hex(2, -206, 15, 0),
      ...hex(30, -196, 12, 10),
      ...hex(-22, -196, 11, 20),
    ),
    px('head', 'head', 6, { surface: 'fur' }, ...head(84, -78, 1.12)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [98, -86],
      [113, -86],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [84, -78],
  mouth: [116, -60],
  center: [-14, -100],
  dx: -4,
  motion: motion('breathe', 'slam', 0.25, 0.02),
  anatomy: ['legs', 'jaws', 'horns'],
  hook: 'a towering frost-capped hump of hexagonal crystals, with glacier boulders frozen into the fur',
});

export default {
  provenance: provenance('content/families/quarrox/brief.ts', 'P07', 1),
  arts: [quarrox, quarrolith],
} satisfies FormArtModule;
