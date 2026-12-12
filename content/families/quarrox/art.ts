import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  el,
  form,
  hemBand,
  limb,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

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
function head(x: number, y: number, s: number, horn: 'extra' | 'accent' = 'extra'): Prim[] {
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
    sub(el(horn, r1(x - 2 * s), r1(y - 26 * s), r1(26 * s), r1(11 * s), -6), 0.5),
    sub(
      pa(
        horn,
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
  batch: 'ART2-C',
  plan: 'heavy',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...hoofLeg([36, -60], [40, -34], [40, -14], 14, 11),
      ...hoofLeg([-60, -60], [-66, -34], [-62, -14], 15, 11),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...hoofLeg([54, -62], [58, -34], [58, -14], 15, 12),
      ...hoofLeg([-42, -62], [-46, -34], [-42, -14], 16, 12),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'fur' },
      pa('base', shag('C-108 -90 -94 -118 -56 -122C-22 -136 30 -136 58 -116L72 -56', -98, 72, -56, 7, 14)),
      sub(pa('base', shag('C-82 -92 -58 -98 -30 -96L56 -96L62 -70', -82, 62, -70, 6, 16)), 0.45),
      lw('M-66 -106Q-58 -94 -62 -82', 0.6),
      lw('M-24 -114Q-16 -102 -20 -90', 0.6),
      lw('M24 -122Q32 -108 28 -96', 0.6),
    ),
    px(
      'frost',
      'crest',
      4,
      { surface: 'glossy', role: 'hook' },
      frost(-36, 48, 'C-26 -150 28 -152 48 -124', -122, 5),
      ...hex(-6, -150, 12, 0),
      ...hex(20, -144, 9, 10),
    ),
    px('head', 'head', 5, { surface: 'fur' }, ...head(90, -112, 0.92)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [99, -120],
      [112, -120],
    ],
    size: 18,
    iris: 'accent',
  },
  head: [90, -112],
  mouth: [118, -86],
  center: [-14, -92],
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

/**
 * New at stage 2, on the head: glacier horns (the boss crusted in ice, see `head`, with ice
 * crystals standing on it) and an icicle beard hanging under the chin.
 */
function glacier(x: number, y: number, s: number): Prim[] {
  const P = (dx: number, dy: number): [number, number] => [r1(x + dx * s), r1(y + dy * s)];
  const icicle = (a: number, b: number, len: number, w: number) =>
    sub(po('accent', ...P(a - w, b), ...P(a + w, b), ...P(a + w * 0.1, b + len)), 0.45);
  return [
    ...hex(...P(-20, -40), r1(9 * s), 0),
    ...hex(...P(0, -42), r1(7.5 * s), 20),
    sub(tuft('second', P(20, 26), P(20, 40), 4, r1(30 * s)), 0.45),
    icicle(10, 34, 18, 4),
    icicle(19, 36, 24, 4.5),
    icicle(28, 33, 16, 4),
  ];
}

const quarrolith = form({
  id: 'quarrolith',
  family,
  batch: 'ART2-C',
  plan: 'heavy',
  cls: 'xl',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...hoofLeg([62, -62], [80, -36], [92, -14], 21, 17),
      ...hoofLeg([-78, -60], [-84, -34], [-82, -14], 21, 16),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...hoofLeg([44, -62], [60, -36], [70, -14], 22, 17),
      ...hoofLeg([-62, -60], [-66, -34], [-62, -14], 22, 16),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'fur' },
      pa(
        'base',
        shag(
          'C-122 -70 -116 -108 -90 -118C-58 -128 -34 -192 6 -204C48 -214 84 -170 88 -118L92 -24',
          -112,
          92,
          -24,
          9,
          16,
        ),
      ),
      sub(pa('base', shag('C-96 -84 -76 -100 -46 -110L30 -132L74 -100L78 -62', -96, 78, -62, 8, 26)), 0.45),
      lw('M-84 -104Q-76 -88 -80 -72', 0.6),
      lw('M-44 -130Q-34 -112 -38 -96', 0.6),
      lw('M40 -170Q50 -146 44 -126', 0.6),
      // The skirt hem frozen white, a jagged frost fringe sweeping the ground.
      hemBand('second', -116, 96, -40, 30, { n: 7, h: 10, jag: true }),
    ),
    px(
      'boulders',
      'body',
      4,
      { surface: 'stone', role: 'feature' },
      ...boulder(-82, -122, 24, 10),
      ...boulder(-42, -160, 23, 0),
    ),
    px(
      'frost',
      'crest',
      5,
      { surface: 'glossy', role: 'hook' },
      frost(-22, 70, 'C-10 -214 52 -222 70 -170', -168, 5),
      ...hex(4, -224, 16, 0),
      ...hex(34, -214, 13, 10),
      ...hex(-20, -212, 11, 20),
      ...hex(58, -192, 9, 30),
    ),
    px('head', 'head', 6, { surface: 'fur' }, ...head(108, -76, 1.18, 'accent'), ...glacier(108, -76, 1.18)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [120, -86],
      [137, -86],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [108, -76],
  mouth: [144, -52],
  center: [-10, -100],
  k: 0.86,
  dx: -11,
  motion: motion('breathe', 'slam', 0.25, 0.02),
  anatomy: ['legs', 'jaws', 'horns'],
  hook: 'a towering frost-capped shoulder hump of hexagonal crystals over a lowered head with ice-bladed glacier horns and an icicle beard',
});

export default {
  provenance: provenance('content/families/quarrox/brief.ts', 'ART2-C', 1),
  arts: growingStages([quarrox, quarrolith], ['quarridge', 16, 1, -7, 0, 'm']),
} satisfies FormArtModule;
