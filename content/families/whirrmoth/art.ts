import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  feathers,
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
  tube,
  tuft,
} from '../../art/plans/kit';

type P = [number, number];
const family = 'whirrmoth';
const palette = { base: '#9DB7D6', second: '#4A5E80', accent: '#F0903A', extra: '#F2E8D6' };
const rd = (v: number) => Math.round(v);
const fur = { surface: 'fur' } as const;

/** A swept crescent forewing from the shoulder to the tip, with a dark band and two veins. */
const forewing = (s: P, t: P, w: number, bend: number, band = true): Prim[] => {
  const m = (f: number): P => [s[0] + (t[0] - s[0]) * f, s[1] + (t[1] - s[1]) * f];
  const out: Prim[] = [lf('base', s[0], s[1], t[0], t[1], w, bend)];
  if (band) out.push(mk(lf('second', ...m(0.42), ...m(0.74), w * 0.9, bend * 0.4)));
  out.push(
    lw(
      `M${s[0]} ${s[1]}Q${rd(m(0.5)[0] + bend * 0.5)} ${rd(m(0.5)[1] + w * 0.12)} ${rd(m(0.9)[0])} ${rd(m(0.9)[1])}`,
      0.6,
    ),
  );
  out.push(
    lw(
      `M${rd(m(0.1)[0])} ${rd(m(0.1)[1] + 8)}Q${rd(m(0.4)[0])} ${rd(m(0.4)[1] + w * 0.3)} ${rd(m(0.66)[0])} ${rd(m(0.66)[1] + w * 0.36)}`,
      0.5,
    ),
  );
  return out;
};

/** Furry thorax and a tapering banded abdomen (the tail fan is its own piece). */
const body = (x: number, y: number, s: number, l: number): Prim[] => [
  el('base', x - 58 * s * l, y + 6 * s, 50 * s * l, 24 * s, 6),
  sub(el('second', x - 62 * s * l, y + 6 * s, 11 * s, 24 * s, 6), 0.45),
  sub(el('second', x - 88 * s * l, y + 4 * s, 9 * s, 19 * s, 6), 0.45),
  sub(el('extra', x - 76 * s * l, y + 10 * s, 7 * s, 7 * s), 0.45),
  el('base', x, y, 34 * s, 28 * s, -6),
  sub(tuft('base', [x + 18 * s, y - 22 * s], [x + 36 * s, y - 2 * s], 3, 32 * s), 0.45),
  sub(el('extra', x + 4 * s, y + 16 * s, 22 * s, 10 * s, -6), 0.45),
];

/** Head with a clubbed, hooked antenna and a proboscis (a coil or a long sipping arc) from under the chin. */
const head = (x: number, y: number, r: number, pro: [number, number, number][]): Prim[] => [
  pa('second', tube(pro)),
  ci('base', x, y, r),
  ca('second', x + 4, y - r * 0.8, x + 34, y - r * 1.5, 6.2, 7),
  ...claws('second', [[x + 34, y - r * 1.5]], 11, 40, 0.6),
  sub(el('extra', x + r * 0.42, y + r * 0.52, r * 0.42, r * 0.3, -20), 0.45),
];

/** Tucked legs under the thorax. */
const legs = (x: number, y: number): Prim[] => [
  ...jointLeg(
    'second',
    [
      [x, y],
      [x + 14, y + 16],
      [x + 26, y + 18],
    ],
    7.4,
  ),
  ...jointLeg(
    'second',
    [
      [x - 14, y],
      [x - 6, y + 22],
      [x + 6, y + 28],
    ],
    7.4,
  ),
];

const coil: [number, number, number][] = [
  [48, -98, 5.4],
  [62, -90, 5.4],
  [66, -74, 5.4],
  [54, -62, 5.4],
  [40, -68, 5.4],
  [40, -82, 5.4],
  [50, -84, 5.4],
];

const whirrmoth = form({
  id: 'whirrmoth',
  family,
  plan: 'moth',
  cls: 'xs',
  palette,
  pieces: [
    pc('wingF', 'wingF', 1, ...forewing([-2, -134], [-58, -210], 42, 12, false)),
    px(
      'tail',
      'tail1',
      2,
      { role: 'feature', ...fur },
      ...feathers('second', [-90, -104], 150, 210, 4, 32, 18, { shrink: 0.2 }),
    ),
    px('body', 'body', 3, fur, ...body(0, -112, 1.08, 0.82)),
    px(
      'hind',
      'tail2',
      4,
      { role: 'feature' },
      el('accent', -46, -128, 32, 19, -16),
      lw('M-22 -124Q-46 -122 -70 -134', 0.6),
    ),
    pc('legs', 'legFN', 5, ...legs(12, -88)),
    px('head', 'head', 6, fur, ...head(36, -116, 23, coil)),
    px('wing', 'wingN', 7, { role: 'hook' }, ...forewing([-6, -130], [-96, -194], 44, -14)),
  ],
  eyes: {
    style: 'round',
    at: [
      [44, -122],
      [58, -120],
    ],
    size: 24,
  },
  head: [36, -116],
  mouth: [52, -96],
  center: [-14, -110],
  k: 1.06,
  dx: 26,
  dy: 46,
  motion: motion('hover', 'swoop', 0.8, 0.04),
  anatomy: ['wings', 'floating'],
  hook: 'swept crescent forewings over little orange hindwings; a coiled proboscis and a fanned tail tuft',
  batch: 'pilot-b',
});

const tempestmoth = form({
  id: 'tempestmoth',
  family,
  plan: 'moth',
  cls: 's',
  palette,
  pieces: [
    pc('wingF', 'wingF', 1, ...forewing([-2, -138], [-90, -238], 44, 22, false)),
    px(
      'tail',
      'tail1',
      2,
      { role: 'feature', ...fur },
      ...feathers('second', [-124, -104], 145, 215, 5, 38, 20, { shrink: 0.2 }),
    ),
    px('body', 'body', 3, fur, ...body(0, -112, 1.14, 1.12)),
    px(
      'hind',
      'tail2',
      4,
      { role: 'feature' },
      el('accent', -52, -134, 38, 22, -18),
      lw('M-24 -128Q-52 -126 -82 -142', 0.6),
    ),
    pc('legs', 'legFN', 5, ...legs(14, -88)),
    px(
      'head',
      'head',
      6,
      fur,
      ...head(42, -120, 25, [
        [54, -100, 6.2],
        [80, -98, 6.2],
        [102, -90, 6.2],
        [118, -76, 6.2],
      ]),
    ),
    px('wing', 'wingN', 7, { role: 'hook' }, ...forewing([-6, -132], [-140, -204], 50, -28)),
  ],
  eyes: {
    style: 'round',
    at: [
      [50, -126],
      [64, -124],
    ],
    size: 25,
  },
  head: [42, -120],
  mouth: [58, -100],
  center: [-14, -112],
  k: 0.84,
  dx: 10,
  dy: 18,
  motion: motion('hover', 'swoop', 0.9, 0.04),
  anatomy: ['wings', 'floating'],
  hook: 'long swept crescent forewings over orange hindwings; the proboscis uncoiled into a long sipping arc',
  batch: 'pilot-b',
});

export default {
  provenance: provenance('content/families/whirrmoth/brief.ts', 'pilot-b', 1),
  arts: growingStages([whirrmoth, tempestmoth], ['whirrsilk', 2, 1, -3, 11, 's']),
} satisfies FormArtModule;
