import type { FormArtModule, Prim } from '../../../src/contracts/art';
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
  sub(el('second', R(x + len * 0.42), R(y - h * 0.32), 6.5, 5.5, 20), 0.4),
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
      pa('second', 'M0 -120C-6 -170 -20 -210 -30 -236C-6 -214 18 -180 30 -126Z'),
      ...icicle([-14, -196], 26, 13, 150),
    ),
    pc(
      'feet',
      'legFN',
      1,
      ca('extra', -10, -52, -12, -12, 8, 7),
      ca('extra', 18, -52, 22, -12, 8, 7),
      ...foot(-24, -6, 40),
      ...foot(10, -6, 40),
    ),
    pc('tail', 'tail1', 1, ...feathers('second', [-74, -84], 165, 200, 3, 46, 18, { line: 0.45 })),
    px(
      'body',
      'body',
      2,
      down,
      el('base', -8, -92, 84, 44, -8),
      mk(el('second', -30, -126, 70, 24, -10)),
      pa('base', 'M46 -110C58 -134 62 -150 70 -164L92 -156C82 -138 78 -116 74 -90Z'),
      lw('M-50 -70Q-38 -62 -26 -70Q-14 -62 -2 -70', 0.7),
      lw('M10 -66Q22 -58 34 -66Q46 -58 56 -68', 0.7),
      lw('M50 -120Q60 -112 70 -120', 0.7),
    ),
    px(
      'head',
      'head',
      3,
      down,
      el('base', 78, -168, 32, 28, -6),
      mk(pa('second', 'M46 -172C50 -204 92 -210 110 -180L98 -176C88 -192 68 -190 58 -160Z')),
    ),
    px('bill', 'jaw', 4, { surface: 'glossy' }, ...bill(100, -172, 32, 22, 16)),
    px(
      'wing',
      'wingN',
      5,
      { role: 'hook', ...down },
      pa(
        'second',
        'M24 -112C4 -150 -40 -196 -118 -226C-100 -204 -72 -178 -60 -150C-40 -130 -10 -110 24 -96Z',
      ),
      ...feathers('second', [-60, -180], 195, 215, 3, 66, 18, { line: 0.45, shrink: 0.15 }),
      sub(lf('base', 14, -112, -52, -158, 18, 6), 0.45),
      ...icicle([-58, -150], 32, 14, 120),
      ...icicle([-34, -132], 36, 15, 105),
      ...icicle([-10, -116], 30, 14, 95),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [80, -176],
      [98, -179],
    ],
    size: 22,
  },
  head: [78, -168],
  mouth: [128, -164],
  center: [-4, -90],
  motion: motion('bob', 'swoop', 0.4, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'swept crescent wings with icicle facets along the trailing edge',
  k: 0.92,
  dx: 2,
});

export default {
  provenance: provenance('content/families/eiderpuff/brief.ts', 'p16', 1),
  arts: [eiderpuff, eiderglide],
} satisfies FormArtModule;
