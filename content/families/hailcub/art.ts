import type { FormArtModule, MarkingSpec } from '../../../src/contracts/art';
import {
  ci,
  claws,
  el,
  form,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'hailcub';
/** Slate fur, a pale iron-stone mantle, star-gold flecks (the astra cue), night-dark nose and craters. */
const palette = { base: '#5E6479', second: '#D3CCBC', accent: '#F0D274', extra: '#2E3047' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];

/**
 * The mantle: a pale band hugging the back from rump to shoulder, topped by a ridge of angular
 * iron-stone plates (each [x, y, height, width], rear first so each overlap shows a seam), each
 * with a facet seam and every other one with a strata seam.
 */
const mantle = (band: string, plates: [number, number, number, number][]) => [
  pa('second', band),
  ...plates.flatMap(([x, y, h, w], i) => {
    const t: XY = [x + w * 0.1, y - h * 0.92];
    const out = [
      sub(
        po(
          'second',
          x - w / 2,
          y + 12,
          x - w / 2 - 4,
          y - h * 0.45,
          x - w * 0.3,
          y - h,
          ...t,
          x + w / 2,
          y - h * 0.45,
          x + w / 2 + 2,
          y + 12,
        ),
        0.5,
      ),
      lw(`M${t[0]} ${t[1]}L${x + 2} ${y - h * 0.3}L${x + w / 2} ${y - h * 0.2}`, 0.6),
    ];
    if (i % 2 === 0) out.push(lw(`M${x - w * 0.42} ${y - h * 0.22}L${x - w * 0.04} ${y - h * 0.3}`, 0.6));
    return out;
  }),
];

/** Star-gold flecks scattered over the slate flank, like stars on a night sky (the astra cue). */
const flecks: MarkingSpec = {
  kind: 'spots',
  fill: 'accent',
  n: 9,
  size: 0.04,
  seed: 4,
  area: [0.12, 0.42, 0.8, 0.74],
};

/** Big curved digging claws at the front of a forepaw. */
const digClaws = (x: number, y: number, len: number) =>
  claws(
    'second',
    [
      [x - 4, y - 22],
      [x + 2, y - 13],
      [x + 2, y - 4],
    ],
    len,
    8,
    0.3,
  );

/** A clawed slate leg (haunch, shin, paw with toe seams and pale claws). */
const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, footLen?: number) =>
  limb({ hip, knee, ankle, thigh, shin, fill: 'base', foot: 'paw', claws: 'second', toes: 3, footLen });

/** The face: a pale blunt muzzle with a dark nose, a small round ear and a crown mantle patch. */
const face = (
  hx: number,
  hy: number,
  r: number,
  mx: number,
  my: number,
  mrx: number,
  mry: number,
  rot = -8,
) => [
  el('base', hx - r * 0.7, hy - r * 0.78, r * 0.3, r * 0.26),
  ci('base', hx, hy, r),
  mk(el('second', hx - r * 0.25, hy - r * 0.62, r * 0.95, r * 0.42, -8)),
  ...muzzle('second', mx, my, mrx, mry, { rot }),
  sub(el('extra', mx + mrx * 0.74, my - mry * 0.42, 10, 8), 0.4),
  lw(`M${hx - r * 0.5} ${hy + r * 0.55}Q${hx} ${hy + r * 0.85} ${hx + r * 0.4} ${hy + r * 0.62}`, 0.7),
];

/** The cub digs: rump and plated back high, head down at the ground between short clawed forepaws. */
const hailcub = form({
  id: 'hailcub',
  family,
  plan: 'heavy',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([20, -74], [36, -44], [46, -16], 14, 12),
      ...leg([-84, -100], [-94, -56], [-88, -16], 16, 13),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, marking: flecks },
      el('base', -18, -98, 76, 46, 18),
      ci('base', -46, -114, 42),
    ),
    px(
      'mantle',
      'body',
      4,
      { surface: 'stone', role: 'hook' },
      ...mantle(
        'M-100 -92C-102 -138 -64 -160 -22 -154C10 -150 32 -130 46 -106L30 -98C12 -118 -20 -130 -56 -126C-76 -122 -90 -110 -94 -86Z',
        [
          [-84, -140, 24, 30],
          [-50, -152, 30, 34],
          [-14, -146, 26, 32],
        ],
      ),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([34, -74], [58, -46], [70, -16], 16, 14),
      ...leg([-66, -104], [-76, -58], [-68, -16], 19, 15),
    ),
    px('head', 'head', 6, fur, ...face(84, -62, 40, 114, -40, 23, 17, 14)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [92, -74],
      [110, -74],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [84, -62],
  mouth: [124, -30],
  center: [-18, -92],
  motion: motion('breathe', 'pounce', 0.4, 0.03),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a pale mantle of three pitted iron-stone plates on the high back of a digging cub',
  k: 0.93,
  dx: -6,
});

const hailbrute = form({
  id: 'hailbrute',
  family,
  plan: 'heavy',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([38, -74], [24, -42], [14, -16], 17, 14),
      ...leg([-96, -70], [-104, -40], [-98, -16], 18, 14),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, marking: flecks },
      el('base', -30, -86, 104, 50),
      ci('base', 20, -104, 46),
    ),
    px(
      'mantle',
      'body',
      4,
      { surface: 'stone', role: 'hook' },
      ...mantle(
        'M-130 -78C-128 -118 -60 -142 20 -150C52 -152 66 -130 68 -110L50 -104C20 -122 -50 -124 -90 -104C-108 -92 -122 -80 -128 -62Z',
        [
          [-112, -102, 28, 30],
          [-80, -120, 38, 36],
          [-42, -134, 56, 40],
          [-2, -144, 60, 42],
          [38, -138, 46, 36],
        ],
      ),
    ),
    pc('legBack', 'legFN', 5, ...leg([-84, -94], [-100, -50], [-100, -16], 20, 17)),
    px(
      'forepaw',
      'legFN',
      5,
      { ...fur, role: 'feature' },
      ...limb({
        hip: [64, -98],
        knee: [96, -60],
        ankle: [108, -18],
        thigh: 21,
        shin: 19,
        fill: 'base',
        footLen: 56,
      }),
      ...digClaws(150, -10, 32),
    ),
    px('head', 'head', 6, fur, ...face(104, -60, 40, 136, -42, 24, 17, -6)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [114, -72],
      [132, -72],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [104, -60],
  mouth: [146, -34],
  center: [-30, -86],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a raised ridge of five pitted iron-stone plates flecked with star dots',
  k: 0.72,
  dx: -10,
});

/** An impact crater pocked into the hump: a slate hollow with a pale lower lip seam. */
const crater = (x: number, y: number, r: number) => [
  sub(el('base', x, y, r, r * 0.78, -12), 0.6),
  lw(`M${x - r * 0.8} ${y + r * 0.1}Q${x} ${y + r * 0.95} ${x + r * 0.85} ${y - r * 0.15}`, 0.7),
];

/** Hailcrater stands tall at the shoulder on long forelegs, its hump towering, rump and head both low. */
const hailcrater = form({
  id: 'hailcrater',
  family,
  plan: 'heavy',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([26, -132], [32, -76], [30, -18], 20, 17, 48),
      ...leg([-66, -70], [-80, -42], [-76, -18], 19, 15),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, marking: flecks },
      el('base', -8, -100, 72, 52, -24),
      ci('base', 14, -150, 58),
    ),
    px(
      'craters',
      'body',
      5,
      { surface: 'stone', role: 'feature' },
      ...crater(-8, -194, 16),
      ...crater(26, -204, 11),
      ...crater(44, -176, 13),
    ),
    px(
      'mantle',
      'body',
      4,
      { surface: 'stone', role: 'hook' },
      ...mantle(
        'M-82 -64C-84 -116 -52 -184 -18 -212L-8 -228Q8 -216 22 -230L32 -230Q46 -222 56 -214C74 -190 80 -166 76 -146L58 -140C36 -166 -24 -150 -62 -104C-72 -90 -78 -78 -80 -58Z',
        [
          [-78, -84, 26, 28],
          [-62, -120, 36, 34],
          [-38, -160, 44, 38],
        ],
      ),
    ),
    pc('legBack', 'legFN', 6, ...leg([-54, -78], [-70, -44], [-62, -18], 21, 17)),
    px(
      'forepaw',
      'legFN',
      6,
      fur,
      ...limb({
        hip: [48, -140],
        knee: [56, -80],
        ankle: [58, -18],
        thigh: 24,
        shin: 21,
        fill: 'base',
        footLen: 56,
      }),
      ...digClaws(100, -10, 32),
    ),
    px('head', 'head', 7, fur, ...face(92, -96, 38, 124, -78, 22, 16, -24)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [100, -108],
      [118, -110],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [92, -96],
  mouth: [132, -66],
  center: [-6, -110],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a towering plated shoulder hump crowned with ringed impact craters, held high on long forelegs',
  k: 0.9,
  dx: -10,
});

export default {
  provenance: provenance('content/families/hailcub/brief.ts', 'P06', 2),
  arts: [hailcub, hailbrute, hailcrater],
} satisfies FormArtModule;
