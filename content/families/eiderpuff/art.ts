import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  el,
  feathers,
  form,
  lf,
  ln,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'eiderpuff';
/** Pale blue-grey eiderdown, slate cap and wings, icicle cyan, golden bill and feet. */
const palette = { base: '#C9D7E3', second: '#44576D', accent: '#8FE6F2', extra: '#D8B45C' };
const down = { surface: 'fur' } as const;
const R = Math.round;
type XY = [number, number];

/** A faceted icicle from `root` pointing `deg` (0 right, 90 down), with a facet seam. */
function icicle([x, y]: XY, len: number, w: number, deg: number): Prim[] {
  const a = (deg * Math.PI) / 180;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const P = (u: number, v: number) => [R(x + c * u - s * v), R(y + s * u + c * v)];
  return [
    sub(
      po(
        'accent',
        ...P(0, -w / 2),
        ...P(len * 0.35, -w * 0.62),
        ...P(len, 0),
        ...P(len * 0.35, w * 0.62),
        ...P(0, w / 2),
      ),
      0.45,
    ),
    lw(`M${P(len * 0.1, 0).join(' ')}L${P(len * 0.8, w * 0.08).join(' ')}`, 0.6),
  ];
}

/** A webbed golden foot: a fan of three toes with two toe seams. */
const foot = (x: number, y: number, w: number) => [
  sub(po('extra', x - 4, y - 9, x + w, y - 4, x + w - 3, y + 5, x - w * 0.35, y + 5), 0.5),
  lw(`M${x + 2} ${y - 5}L${R(x + w * 0.62)} ${y + 3}`, 0.7),
];

/** The eider wedge bill: a long slope from the forehead to the tip, with a nostril and gape line. */
const bill = (x: number, y: number, len: number, h: number, lobe: number) => [
  pa(
    'extra',
    `M${x} ${y - lobe}C${x + len * 0.4} ${y - h * 0.9} ${x + len * 0.8} ${y - h * 0.4} ${x + len} ${y + h * 0.2}Q${x + len * 0.6} ${y + h * 0.6} ${x} ${y + h * 0.4}Z`,
  ),
  ln(`M${x + 4} ${y + h * 0.12}Q${R(x + len * 0.55)} ${y + h * 0.2} ${x + len - 4} ${y + h * 0.18}`),
  sub(el('second', R(x + len * 0.42), R(y - h * 0.32), 7, 6, 20), 0.4),
];

const eiderpuff = form({
  id: 'eiderpuff',
  family,
  batch: 'p16',
  plan: 'avian',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    pc('feet', 'legFN', 1, ...foot(-34, -6, 38), ...foot(6, -6, 38)),
    pc('tail', 'tail1', 1, sub(tuft('base', [-80, -82], [-118, -96], 3, 28), 0.45)),
    pc('wingF', 'wingF', 1, lf('second', 10, -118, 60, -84, 26, -4), ...icicle([56, -88], 30, 14, 40)),
    px(
      'body',
      'body',
      2,
      down,
      el('base', -14, -72, 76, 62),
      lw('M-40 -40Q-30 -34 -20 -40Q-10 -34 0 -40', 0.7),
      lw('M10 -62Q20 -56 30 -62Q40 -56 48 -64', 0.7),
      lw('M-60 -60Q-50 -54 -40 -60', 0.7),
    ),
    px(
      'head',
      'head',
      3,
      down,
      el('base', 20, -146, 52, 50),
      mk(pa('second', 'M-34 -150C-30 -196 30 -214 66 -168L52 -160C30 -184 0 -180 -20 -140Z')),
      sub(lf('base', -6, -186, -26, -214, 14, -6), 0.5),
      sub(lf('base', 6, -190, 8, -220, 14, 5), 0.5),
      sub(tuft('base', [-28, -130], [-58, -120], 3, 28), 0.45),
    ),
    px('bill', 'jaw', 4, { surface: 'glossy' }, ...bill(58, -150, 58, 30, 22)),
    px(
      'wing',
      'wingN',
      5,
      { role: 'hook', ...down },
      lf('second', -4, -116, -86, -88, 38, -8),
      ...feathers('second', [-50, -100], 170, 195, 3, 52, 18, { line: 0.45 }),
      ...icicle([-96, -108], 34, 15, 195),
      ...icicle([-92, -90], 40, 16, 160),
      ...icicle([-76, -82], 34, 15, 125),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [34, -156],
      [56, -160],
    ],
    size: 30,
  },
  head: [20, -146],
  mouth: [110, -146],
  center: [-14, -80],
  motion: motion('bob', 'swoop', 0.6, 0.04),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'stub wings tipped with three icicle facets',
  k: 0.96,
  dx: 2,
});

const eiderglide = form({
  id: 'eiderglide',
  family,
  batch: 'p16',
  plan: 'avian',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      ...feathers('second', [8, -138], 235, 258, 3, 92, 20, { line: 0.45, shrink: 0.2 }),
      ...icicle([-14, -222], 26, 13, 200),
    ),
    pc(
      'feet',
      'legFN',
      1,
      ca('extra', -14, -44, -16, -12, 9, 8),
      ca('extra', 16, -44, 20, -12, 9, 8),
      ...foot(-28, -6, 42),
      ...foot(8, -6, 42),
    ),
    pc('tail', 'tail1', 1, ...feathers('second', [-76, -92], 165, 200, 3, 44, 18, { line: 0.45 })),
    px(
      'body',
      'body',
      2,
      down,
      el('base', -10, -94, 80, 54, -10),
      mk(el('second', -36, -130, 60, 22, -14)),
      el('base', 44, -112, 46, 50, 0),
      lw('M30 -84Q42 -76 54 -84Q66 -76 78 -86', 0.7),
      lw('M40 -118Q52 -110 64 -118Q74 -110 84 -120', 0.7),
      lw('M-60 -66Q-48 -58 -36 -66', 0.7),
    ),
    px(
      'head',
      'head',
      3,
      down,
      el('base', 76, -160, 40, 34, -8),
      mk(pa('second', 'M38 -160C40 -200 84 -208 112 -184L100 -174C86 -188 62 -186 50 -150Z')),
      mk(el('accent', 48, -154, 16, 12, -40)),
      lw('M44 -132Q56 -126 70 -130', 0.7),
    ),
    px('bill', 'jaw', 4, { surface: 'glossy' }, ...bill(100, -166, 34, 24, 22)),
    px(
      'wing',
      'wingN',
      5,
      { role: 'hook', ...down },
      lf('base', 28, -118, -64, -168, 34, -10),
      ...feathers('second', [-60, -170], 192, 218, 4, 76, 18, { line: 0.45, shrink: 0.25 }),
      ...feathers('base', [-14, -146], 140, 165, 3, 44, 17, { line: 0.45 }),
      sub(lf('second', 22, -124, -36, -158, 14, -6), 0.45),
      ...icicle([-122, -184], 24, 13, 150),
      ...icicle([-106, -164], 30, 14, 130),
      ...icicle([-52, -132], 30, 14, 130),
      ...icicle([-32, -124], 28, 13, 110),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [80, -170],
      [98, -173],
    ],
    size: 22,
  },
  head: [76, -160],
  mouth: [130, -160],
  center: [-6, -96],
  motion: motion('bob', 'swoop', 0.4, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'swept crescent wings of layered primaries with icicle facets along the trailing edge',
  k: 0.85,
  dx: 6,
});

export default {
  provenance: provenance('content/families/eiderpuff/brief.ts', 'p16', 1),
  arts: growingStages([eiderpuff, eiderglide], ['eiderdown', 18, 0.9916, 7, 0, 'm']),
} satisfies FormArtModule;
