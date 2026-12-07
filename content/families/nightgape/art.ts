import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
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
  plan: 'round',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'branch',
      'legBN',
      0,
      ca('extra', -70, -15, 84, -15, 14, 14),
      po('extra', -70, -29, -86, -24, -78, -17, -92, -12, -76, -5, -70, -1),
      sub(el('second', 84, -15, 8, 13), 0.5),
      sub(ci('extra', 52, -18, 6), 0.45),
      lw('M-56 -9Q-20 -6 30 -9', 0.7),
    ),
    px(
      'tail',
      'body',
      1,
      fur,
      ...feathers('base', [-60, -86], 118, 142, 3, 84, 30, { shrink: 0.1 }),
    ),
    px(
      'body',
      'body',
      2,
      {
        ...fur,
        belly: { fill: 'second', depth: 0.3 },
        marking: { kind: 'stripes', fill: 'extra', n: 7, size: 0.045, angle: 12, area: [0, 0, 0.75, 0.55] },
      },
      pa(
        'base',
        'M-2 -194C54 -194 90 -150 90 -104C90 -54 56 -26 2 -26C-56 -26 -94 -58 -92 -108C-90 -160 -54 -194 -2 -194Z',
      ),
      lw('M30 -70Q24 -56 30 -44', 0.6),
      lw('M50 -78Q46 -62 52 -50', 0.6),
    ),
    px(
      'wing',
      'body',
      3,
      fur,
      lf('base', -2, -150, -82, -56, 60, -8),
      ...feathers('base', [-50, -96], 112, 136, 3, 64, 24, { shrink: 0.1 }),
      sub(lf('base', -6, -146, -56, -98, 40, -6), 0.5),
      lw('M-18 -134Q-40 -110 -56 -84', 0.7),
    ),
    px(
      'head',
      'head',
      4,
      fur,
      el('base', 40, -146, 58, 48, -6),
      mk(el('second', 58, -156, 40, 30, -6)),
      lw('M2 -118Q10 -130 6 -146', 0.6),
    ),
    pc('browF', 'earF', 5, ...feathers('second', [96, -172], 318, 338, 2, 22, 11, { line: 0.5 })),
    pc('brow', 'earN', 6, ...feathers('second', [58, -184], 300, 320, 2, 24, 11, { line: 0.5 })),
    px(
      'gape',
      'head',
      7,
      { surface: 'glossy', role: 'hook' },
      sub(pa('accent', 'M18 -118L98 -112L96 -96L20 -110Z'), 0.4),
      pa('extra', 'M16 -124C58 -142 104 -136 118 -114C120 -106 116 -100 110 -100C104 -108 94 -112 82 -114L18 -118Z'),
      pa('extra', 'M18 -112L90 -100C96 -98 98 -94 96 -90C76 -82 44 -90 20 -106Z'),
      lw('M50 -132Q82 -130 104 -118', 0.6),
    ),
    pc('feet', 'legFN', 8, ...foot(-28, -40), ...foot(22, -40)),
  ],
  eyes: {
    style: 'wide',
    at: [
      [36, -158],
      [78, -160],
    ],
    size: 52,
    iris: 'accent',
  },
  head: [40, -146],
  mouth: [112, -110],
  center: [-2, -110],
  motion: motion('bob', 'pounce', 0.35, 0.03),
  anatomy: ['legs', 'beak', 'wings', 'claws'],
  hook: 'huge yellow eyes above an enormous wide gape running back under them',
});

export default {
  provenance: provenance('content/families/nightgape/brief.ts', 'P10', 1),
  arts: [nightgape],
} satisfies FormArtModule;
