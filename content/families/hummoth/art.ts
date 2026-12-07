import type { FormArtModule, Prim } from '../../../src/contracts/art';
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
const family = 'hummoth';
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

/** Plump furry thorax and banded abdomen ending in a fanned tail tuft. */
const body = (x: number, y: number, s: number): Prim[] => [
  el('base', x - 52 * s, y + 18 * s, 44 * s, 26 * s, 22),
  sub(el('second', x - 58 * s, y + 21 * s, 12 * s, 25 * s, 22), 0.45),
  sub(el('extra', x - 76 * s, y + 30 * s, 9 * s, 16 * s, 22), 0.45),
  el('base', x, y, 36 * s, 32 * s, -10),
  sub(tuft('base', [x + 20 * s, y - 24 * s], [x + 40 * s, y - 2 * s], 3, 34 * s), 0.45),
  sub(el('extra', x + 2 * s, y + 18 * s, 26 * s, 13 * s, -10), 0.45),
];

/** Head with clubbed, hooked antennae and a proboscis (a coil or a long sipping arc). */
const head = (x: number, y: number, r: number, pro: [number, number, number][]): Prim[] => [
  ca('second', x - 2, y - r * 0.8, x + 16, y - r * 2.1, 5, 6.5),
  ...claws('second', [[x + 16, y - r * 2.1]], 11, -10, 0.6),
  pa('second', tube(pro)),
  ci('base', x, y, r),
  sub(el('extra', x + r * 0.38, y + r * 0.5, r * 0.5, r * 0.36, -20), 0.45),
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
    5.2,
  ),
  ...jointLeg(
    'second',
    [
      [x - 14, y],
      [x - 6, y + 22],
      [x + 6, y + 28],
    ],
    5.2,
  ),
];

const hummoth = form({
  id: 'hummoth',
  family,
  plan: 'moth',
  cls: 'xs',
  palette,
  pieces: [
    pc('wingF', 'wingF', 1, ...forewing([-6, -140], [-70, -226], 40, 14, false)),
    px(
      'hind',
      'tail2',
      2,
      { role: 'feature' },
      el('accent', -42, -126, 32, 22, -24),
      lw('M-20 -120Q-44 -118 -66 -132', 0.6),
    ),
    px(
      'tail',
      'tail1',
      3,
      { role: 'feature', ...fur },
      ...feathers('extra', [-82, -84], 150, 215, 4, 36, 18, { shrink: 0.2 }),
    ),
    px('body', 'body', 4, fur, ...body(0, -112, 1)),
    pc('legs', 'legFN', 5, ...legs(10, -86)),
    px(
      'head',
      'head',
      6,
      fur,
      ...head(36, -126, 25, [
        [50, -110, 5.5],
        [70, -106, 5.5],
        [84, -92, 5.5],
        [80, -76, 5.5],
        [66, -76, 5.5],
        [64, -90, 5.5],
      ]),
    ),
    px('wing', 'wingN', 7, { role: 'hook' }, ...forewing([-4, -134], [-118, -196], 46, -18)),
  ],
  eyes: {
    style: 'round',
    at: [
      [44, -132],
      [58, -130],
    ],
    size: 24,
  },
  head: [36, -126],
  mouth: [56, -112],
  center: [-12, -112],
  dy: 40,
  motion: motion('hover', 'swoop', 0.8, 0.04),
  anatomy: ['wings', 'floating'],
  hook: 'swept crescent forewings over little orange hindwings; a coiled proboscis and a fanned tail tuft',
  batch: 'pilot-b',
});

const galemoth = form({
  id: 'galemoth',
  family,
  plan: 'moth',
  cls: 's',
  palette,
  pieces: [
    pc('wingF', 'wingF', 1, ...forewing([-4, -146], [-40, -250], 40, 18, false)),
    px(
      'hind',
      'tail2',
      2,
      { role: 'feature' },
      el('accent', -46, -124, 38, 24, -20),
      lw('M-20 -118Q-48 -114 -76 -130', 0.6),
    ),
    px(
      'tail',
      'tail1',
      3,
      { role: 'feature', ...fur },
      ...feathers('extra', [-96, -78], 140, 225, 5, 46, 20, { shrink: 0.2 }),
    ),
    px('body', 'body', 4, fur, ...body(0, -112, 1.16)),
    pc('legs', 'legFN', 5, ...legs(12, -82)),
    px(
      'head',
      'head',
      6,
      fur,
      ...head(42, -128, 26, [
        [56, -112, 5.5],
        [84, -110, 5.5],
        [112, -100, 5.5],
        [130, -82, 5.5],
      ]),
    ),
    px('wing', 'wingN', 7, { role: 'hook' }, ...forewing([-4, -138], [-140, -214], 52, -24)),
  ],
  eyes: {
    style: 'round',
    at: [
      [50, -134],
      [64, -132],
    ],
    size: 25,
  },
  head: [42, -128],
  mouth: [62, -112],
  center: [-14, -112],
  dy: 36,
  motion: motion('hover', 'swoop', 0.9, 0.04),
  anatomy: ['wings', 'floating'],
  hook: 'long swept crescent forewings over orange hindwings; the proboscis uncoiled into a long sipping arc',
  batch: 'pilot-b',
});

export default {
  provenance: provenance('content/families/hummoth/brief.ts', 'pilot-b', 1),
  arts: [hummoth, galemoth],
} satisfies FormArtModule;
