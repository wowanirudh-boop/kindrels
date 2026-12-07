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
  size: 0.036,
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
      ...leg([32, -70], [38, -40], [40, -16], 14, 12),
      ...leg([-74, -70], [-82, -40], [-78, -16], 15, 12),
    ),
    px('body', 'body', 3, { ...fur, marking: flecks }, el('base', -16, -80, 76, 54), ci('base', 8, -98, 42)),
    px(
      'mantle',
      'body',
      4,
      { surface: 'stone', role: 'hook' },
      ...mantle(
        'M-104 -74C-102 -118 -50 -140 6 -142C40 -142 52 -124 54 -104L36 -98C14 -112 -36 -112 -66 -96C-82 -88 -94 -78 -100 -60Z',
        [
          [-70, -114, 24, 32],
          [-38, -126, 30, 36],
          [0, -134, 32, 38],
        ],
      ),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([50, -90], [58, -42], [60, -16], 18, 15),
      ...leg([-56, -90], [-64, -42], [-60, -16], 19, 15),
    ),
    px('head', 'head', 6, fur, ...face(86, -90, 45, 122, -74, 25, 18)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [96, -100],
      [116, -102],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [86, -90],
  mouth: [130, -66],
  center: [-22, -80],
  motion: motion('breathe', 'pounce', 0.4, 0.03),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a pale mantle of three pitted iron-stone plates flecked with star dots',
  k: 0.93,
  dx: -14,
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
      ...leg([40, -72], [48, -40], [50, -16], 17, 14),
      ...leg([-100, -70], [-108, -40], [-104, -16], 18, 14),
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
          [-42, -134, 48, 40],
          [-2, -144, 50, 42],
          [38, -138, 38, 36],
        ],
      ),
    ),
    pc('legBack', 'legFN', 5, ...leg([-80, -94], [-90, -44], [-84, -16], 20, 17)),
    px(
      'forepaw',
      'legFN',
      5,
      { ...fur, role: 'feature' },
      ...limb({
        hip: [60, -98],
        knee: [76, -46],
        ankle: [80, -18],
        thigh: 21,
        shin: 19,
        fill: 'base',
        footLen: 56,
      }),
      ...digClaws(122, -10, 32),
    ),
    px('head', 'head', 6, fur, ...face(112, -76, 40, 146, -60, 24, 17, -14)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [122, -88],
      [140, -90],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [112, -76],
  mouth: [154, -50],
  center: [-30, -86],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a raised ridge of five pitted iron-stone plates flecked with star dots',
  k: 0.76,
  dx: -7,
});

/** An impact crater pocked into the hump: a slate hollow with a pale lower lip seam. */
const crater = (x: number, y: number, r: number) => [
  sub(el('base', x, y, r, r * 0.78, -12), 0.6),
  lw(`M${x - r * 0.8} ${y + r * 0.1}Q${x} ${y + r * 0.95} ${x + r * 0.85} ${y - r * 0.15}`, 0.7),
];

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
      ...leg([40, -80], [50, -44], [52, -18], 21, 17, 52),
      ...leg([-98, -74], [-106, -42], [-102, -18], 20, 16),
    ),
    px('body', 'body', 3, { ...fur, marking: flecks }, el('base', -34, -84, 94, 58), ci('base', 8, -144, 64)),
    px(
      'craters',
      'body',
      5,
      { surface: 'stone', role: 'feature' },
      ...crater(-8, -182, 16),
      ...crater(28, -194, 11),
      ...crater(46, -158, 13),
    ),
    px(
      'mantle',
      'body',
      4,
      { surface: 'stone', role: 'hook' },
      ...mantle(
        'M-130 -74C-130 -124 -84 -180 -44 -202L-32 -224Q-12 -208 6 -226L16 -230Q32 -222 42 -212L52 -210Q62 -198 72 -204C88 -180 90 -156 84 -134L66 -128C40 -150 -40 -138 -96 -104C-112 -90 -124 -78 -128 -58Z',
        [
          [-112, -102, 30, 30],
          [-86, -124, 40, 36],
          [-56, -158, 50, 40],
        ],
      ),
    ),
    pc('legBack', 'legFN', 6, ...leg([-84, -100], [-96, -46], [-90, -18], 22, 19)),
    px(
      'forepaw',
      'legFN',
      6,
      fur,
      ...limb({
        hip: [66, -110],
        knee: [84, -52],
        ankle: [88, -18],
        thigh: 24,
        shin: 21,
        fill: 'base',
        footLen: 60,
      }),
      ...digClaws(134, -10, 34),
    ),
    px('head', 'head', 7, fur, ...face(122, -62, 40, 156, -46, 24, 17, -20)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [132, -74],
      [150, -76],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [122, -62],
  mouth: [164, -36],
  center: [-40, -84],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a towering plated shoulder hump crowned with ringed impact craters',
  k: 0.71,
  dx: -8,
});

export default {
  provenance: provenance('content/families/hailcub/brief.ts', 'P06', 1),
  arts: [hailcub, hailbrute, hailcrater],
} satisfies FormArtModule;
