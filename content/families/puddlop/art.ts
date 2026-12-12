import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, el, form, lf, ln, lw, motion, pa, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'puddlop';
/** Slate-blue skin, cream belly, ochre mud, pale rain-water drops. */
const palette = { base: '#4F7FA0', second: '#E3E6CF', accent: '#C8963E', extra: '#A6DDF0' };
const skin = { surface: 'glossy' } as const;
const mud = { surface: 'stone' } as const;

/** A water drop (teardrop, point up) as a sub-part. */
const drop = (x: number, y: number, r: number) =>
  sub(
    pa(
      'extra',
      `M${x} ${y - r * 1.9}C${x + r * 0.5} ${y - r} ${x + r} ${y - r * 0.5} ${x + r} ${y}C${x + r} ${y + r * 0.6} ${x + r * 0.5} ${y + r} ${x} ${y + r}C${x - r * 0.5} ${y + r} ${x - r} ${y + r * 0.6} ${x - r} ${y}C${x - r} ${y - r * 0.5} ${x - r * 0.5} ${y - r} ${x} ${y - r * 1.9}Z`,
    ),
    0.45,
  );

/** A long webbed hind foot along the ground: sole, three toes with round pads, web seams. */
const hindFoot = (heel: number, toe: number, h = 14) => [
  sub(lf('base', heel, -h / 2, toe, -h / 2, h + 2, 0), 0.5),
  sub(ca('base', toe - 14, -8, toe + 10, -16, 5, 5), 0.45),
  sub(ca('base', toe - 14, -7, toe + 14, -6, 5, 5), 0.45),
  sub(ci('base', toe + 12, -16, 6), 0.4),
  sub(ci('base', toe + 16, -6, 6), 0.4),
  lw(`M${toe - 20} -12L${toe + 6} -11`, 0.6),
];

/** A short straight arm with three splayed fingers ending in round toe pads. */
const arm = (sx: number, sy: number, wx: number, r: number) => [
  ca('base', sx, sy, wx, -14, r, r * 0.8),
  sub(ca('base', wx, -10, wx + 18, -6, 5, 5), 0.45),
  sub(ca('base', wx, -10, wx - 12, -6, 5, 5), 0.45),
  sub(ci('base', wx + 20, -6, 6), 0.4),
  sub(ci('base', wx - 14, -6, 6), 0.4),
];

/** An ear drum: a round disc behind the eye with a rim seam. */
const drum = (x: number, y: number, r: number) => [sub(ci('base', x, y, r), 0.5)];

const puddlop = form({
  id: 'puddlop',
  family,
  plan: 'hopper',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    px('legsF', 'legBF', 1, skin, sub(lf('base', -100, -8, -56, -8, 14, 0), 0.5), ...arm(32, -44, 36, 9)),
    px(
      'body',
      'body',
      2,
      { ...skin, belly: { fill: 'second', depth: 0.36 } },
      el('base', -16, -62, 80, 46, -10),
      drop(-70, -80, 6),
      drop(-40, -96, 5),
    ),
    px(
      'legs',
      'legBN',
      3,
      skin,
      ca('base', 0, -26, -64, -14, 12, 10),
      sub(el('base', -34, -44, 42, 23, 14), 0.55),
      ...hindFoot(-76, 4),
    ),
    px('arm', 'legFN', 4, skin, ...arm(54, -50, 60, 10)),
    px(
      'head',
      'head',
      5,
      { ...skin, belly: { fill: 'second', depth: 0.36 } },
      el('base', 52, -88, 56, 34, -4),
      ...drum(14, -84, 12),
      ln('M106 -86Q74 -66 20 -76'),
      sub(ci('base', 100, -102, 5), 0.4),
      drop(84, -74, 5),
    ),
    px(
      'cap',
      'head',
      6,
      { ...mud, role: 'hook' },
      pa(
        'accent',
        'M4 -98C2 -132 26 -152 54 -150C82 -148 98 -132 96 -110L84 -106L80 -96L68 -104L50 -98L40 -108L24 -100L16 -110Z',
      ),
      lw('M53 -144L50 -132L60 -118L56 -104', 0.8),
      lw('M50 -132L30 -124L22 -110', 0.8),
    ),
    px('domes', 'head', 7, skin, ci('base', 38, -126, 18), ci('base', 72, -130, 18)),
  ],
  eyes: {
    style: 'round',
    at: [
      [40, -129],
      [74, -133],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [52, -96],
  mouth: [104, -84],
  center: [-16, -62],
  motion: motion('breathe', 'pounce', 0.5, 0.035),
  anatomy: ['legs', 'jaws'],
  hook: 'an ochre cap of dried mud sealed over its head, eyes bulging through',
  batch: 'P11',
});

/** A dried mud plate: an irregular polygon sub-part. */
const plate = (...pts: number[]) => sub(po('accent', ...pts), 0.5);

const puddlemaw = form({
  id: 'puddlemaw',
  family,
  plan: 'hopper',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    px('legsF', 'legBF', 1, skin, sub(lf('base', -104, -8, -58, -8, 16, 0), 0.5), ...arm(44, -84, 46, 11)),
    px(
      'body',
      'body',
      2,
      { ...skin, belly: { fill: 'second', depth: 0.4 } },
      el('base', -16, -88, 80, 66, -34),
      drop(-92, -62, 6),
    ),
    px(
      'plates',
      'tail1',
      3,
      { ...mud, role: 'hook' },
      plate(-100, -58, -104, -92, -84, -98, -72, -74, -84, -56),
      plate(-96, -104, -86, -132, -62, -134, -58, -110, -78, -96),
      plate(-68, -94, -56, -116, -30, -118, -28, -96, -48, -82),
      plate(-54, -136, -38, -160, -10, -158, -10, -134, -30, -124),
      plate(-22, -120, -4, -134, 16, -136, 18, -114, 0, -102),
      plate(-2, -160, 22, -170, 36, -150, 20, -138),
    ),
    px(
      'legs',
      'legBN',
      4,
      skin,
      ca('base', 4, -32, -72, -18, 15, 12),
      sub(el('base', -40, -54, 48, 28, 24), 0.55),
      ...hindFoot(-86, 8, 16),
    ),
    px('arm', 'legFN', 5, skin, ...arm(66, -96, 72, 12)),
    px(
      'head',
      'head',
      6,
      { ...skin, belly: { fill: 'second', depth: 0.44 } },
      el('base', 62, -136, 64, 42, -8),
      ...drum(18, -128, 14),
      ln('M124 -142Q96 -96 18 -118'),
      lw('M44 -108Q74 -96 104 -110', 0.7),
      sub(ci('base', 118, -160, 5), 0.4),
    ),
    px(
      'cap',
      'head',
      7,
      { ...mud, role: 'feature' },
      pa(
        'accent',
        'M14 -150C14 -186 40 -200 66 -198C96 -196 110 -180 108 -156L96 -152L92 -142L80 -150L62 -144L50 -154L34 -146L26 -156Z',
      ),
      lw('M65 -192L62 -178L72 -164L68 -150', 0.8),
      lw('M62 -178L40 -170L34 -156', 0.8),
      lw('M72 -164L92 -168L100 -160', 0.8),
    ),
    px('domes', 'head', 8, skin, ci('base', 50, -174, 19), ci('base', 86, -178, 19)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [52, -177],
      [88, -181],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [62, -140],
  mouth: [120, -136],
  center: [-16, -88],
  motion: motion('breathe', 'pounce', 0.4, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'dried mud plates cracked like a riverbed over the back of a wide-mouthed bullfrog',
  batch: 'P11',
});

export default {
  provenance: provenance('content/families/puddlop/brief.ts', 'P11', 1),
  arts: growingStages([puddlop, puddlemaw], ['puddleap', 4, 1, -4, -1, 'm']),
} satisfies FormArtModule;
