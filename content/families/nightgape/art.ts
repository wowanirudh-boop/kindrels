import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  claws,
  el,
  feathers,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'nightgape';
/** Dove-mauve plumage, cream face and mottling, yellow eyes and gape, dark bark and bill. */
const palette = { base: '#B9A9C6', second: '#EFE6DA', accent: '#F4C430', extra: '#5E4636' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];

/** A perching foot: three pale toes curled over the branch top, each with a dark hooked claw. */
const foot = (x: number, y: number): ReturnType<typeof ca>[] => {
  const tips: XY[] = [
    [x - 14, y + 8],
    [x + 2, y + 12],
    [x + 18, y + 9],
  ];
  return [
    ...tips.map(([tx, ty]) => sub(ca('second', x, y - 6, tx, ty, 6, 5), 0.45)),
    ...claws('extra', tips, 11, 90, 0.4),
  ];
};

const nightgape = form({
  id: 'nightgape',
  family,
  batch: 'P10',
  plan: 'round',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'stump',
      'legBN',
      0,
      po('extra', -36, 0, -30, -50, -16, -60, -2, -50, 12, -62, 28, -50, 38, 0),
      sub(po('extra', -46, 0, -34, -18, -26, 0), 0.5),
      sub(po('extra', 30, 0, 38, -16, 50, 0), 0.5),
      lw('M-14 -8L-12 -40', 0.7),
      lw('M14 -6L16 -34', 0.7),
    ),
    px('tail', 'body', 1, fur, ...feathers('base', [-40, -104], 108, 124, 3, 98, 28, { shrink: 0.1 })),
    px(
      'body',
      'body',
      2,
      {
        ...fur,
        belly: { fill: 'second', depth: 0.3 },
        marking: { kind: 'stripes', fill: 'extra', n: 6, size: 0.05, angle: 8, area: [0, 0, 0.7, 0.5] },
      },
      pa(
        'base',
        'M0 -214C42 -214 70 -176 70 -128C70 -84 46 -54 6 -54C-38 -54 -66 -86 -66 -132C-66 -180 -40 -214 0 -214Z',
      ),
      lw('M30 -96Q26 -82 32 -68', 0.6),
      lw('M50 -104Q46 -90 52 -78', 0.6),
    ),
    px(
      'wing',
      'body',
      3,
      fur,
      lf('base', -10, -172, -54, -70, 50, -8),
      ...feathers('base', [-40, -112], 100, 118, 3, 58, 22, { shrink: 0.1 }),
      sub(lf('base', -12, -166, -46, -118, 36, -6), 0.5),
      lw('M-22 -152Q-36 -124 -46 -98', 0.7),
    ),
    px(
      'head',
      'head',
      4,
      fur,
      el('base', 30, -170, 52, 44, -6),
      mk(el('second', 46, -178, 36, 26, -6)),
      lw('M-6 -146Q0 -160 -4 -176', 0.6),
    ),
    pc('browF', 'earF', 5, ...feathers('second', [72, -196], 300, 322, 2, 20, 10, { line: 0.5 })),
    px(
      'gape',
      'head',
      6,
      { surface: 'glossy', role: 'hook' },
      sub(pa('base', 'M12 -144L90 -134C88 -124 70 -118 50 -122C32 -126 18 -134 12 -144Z'), 0.5),
      sub(pa('accent', 'M8 -158Q48 -146 92 -147L90 -137Q48 -134 10 -147Z'), 0.4),
      pa(
        'extra',
        'M62 -164C80 -168 96 -158 102 -144C102 -134 97 -130 92 -133C92 -140 88 -145 80 -147L62 -150Z',
      ),
      lw('M8 -158Q36 -150 64 -149', 0.8),
      lw('M72 -160L80 -156', 0.6),
    ),
    pc('bristle', 'earN', 7, ...feathers('second', [76, -156], 300, 335, 3, 18, 10, { line: 0.5 })),
    pc('feet', 'legFN', 8, ...foot(-16, -64), ...foot(16, -66)),
  ],
  eyes: {
    style: 'wide',
    at: [
      [24, -184],
      [62, -186],
    ],
    size: 46,
    iris: 'accent',
  },
  head: [30, -170],
  mouth: [96, -140],
  center: [0, -134],
  motion: motion('bob', 'pounce', 0.35, 0.03),
  anatomy: ['legs', 'beak', 'wings', 'claws'],
  hook: 'huge yellow eyes above an enormous wide gape running back under them',
});

export default {
  provenance: provenance('content/families/nightgape/brief.ts', 'P10', 1),
  arts: growingStages([nightgape], ['gulpern', 1, 0.9202, -6, 0, 'm'], ['nightnip', 4, 0.9754, -6, 0, 'xs']),
} satisfies FormArtModule;
