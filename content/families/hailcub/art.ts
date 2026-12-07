import type { FormArtModule, MarkingSpec } from '../../../src/contracts/art';
import {
  ca,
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

/** A short stub tail held up behind the rump. */
const stub = (x: number, y: number, tx: number, ty: number, w: number) => [
  ca('base', x, y, tx, ty, w, w * 0.62),
  sub(ci('second', tx, ty, w * 0.62), 0.45),
];

/** The cub sits up on its haunches: a round body, short legs, a big head and a pale mantle down its back. */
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
      ...leg([10, -92], [14, -54], [16, -16], 13, 11),
      ...leg([-50, -58], [-14, -40], [-20, -16], 18, 12),
    ),
    pc('tail', 'body', 2, ...stub(-66, -34, -92, -24, 12)),
    px(
      'body',
      'body',
      3,
      { ...fur, marking: flecks },
      el('base', -14, -82, 52, 62, -8),
      ci('base', -30, -48, 44),
    ),
    px(
      'mantle',
      'body',
      4,
      { surface: 'stone', role: 'hook' },
      ...mantle(
        'M-80 -34C-90 -80 -76 -124 -42 -150C-22 -166 -2 -180 16 -190L30 -170C10 -160 -14 -146 -30 -128C-50 -104 -56 -70 -54 -32Z',
        [
          [-72, -92, 14, 20],
          [-58, -126, 16, 22],
          [-36, -152, 14, 20],
        ],
      ),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([-36, -54], [6, -36], [2, -16], 21, 14),
      ...leg([24, -96], [30, -56], [34, -16], 14, 12),
    ),
    px('head', 'head', 6, fur, ...face(30, -146, 47, 66, -124, 25, 19, -4)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [38, -158],
      [58, -158],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [30, -146],
  mouth: [76, -114],
  center: [-14, -82],
  motion: motion('breathe', 'pounce', 0.4, 0.03),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a pale mantle from crown to rump topped with three small iron-stone plates on a round slate cub sitting on its haunches',
  k: 1.06,
  dx: 6,
});

/** Hailbrawn lunges: shoulders hunched into a plated hump, long snout low, hind legs driving back. */
const hailbrawn = form({
  id: 'hailbrawn',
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
      ...leg([40, -100], [58, -60], [54, -16], 18, 14),
      ...leg([-92, -74], [-110, -44], [-116, -16], 18, 14),
    ),
    pc('tail', 'body', 2, ...stub(-114, -94, -132, -114, 14)),
    px(
      'body',
      'body',
      3,
      { ...fur, marking: flecks },
      el('base', -30, -88, 98, 42, -8),
      ci('base', 28, -114, 50),
    ),
    px(
      'mantle',
      'body',
      4,
      { surface: 'stone', role: 'hook' },
      ...mantle(
        'M-128 -80C-128 -112 -84 -124 -36 -138C-4 -158 36 -176 74 -152C88 -142 98 -122 104 -102L84 -92C72 -118 42 -134 10 -122C-30 -108 -84 -102 -112 -70Z',
        [
          [-102, -110, 20, 26],
          [-68, -124, 28, 30],
          [-30, -144, 34, 34],
          [10, -162, 44, 38],
          [50, -162, 32, 32],
        ],
      ),
    ),
    pc('legBack', 'legFN', 5, ...leg([-76, -78], [-96, -42], [-104, -16], 21, 17)),
    px(
      'forepaw',
      'legFN',
      5,
      { ...fur, role: 'feature' },
      ...limb({
        hip: [60, -110],
        knee: [94, -68],
        ankle: [108, -18],
        thigh: 22,
        shin: 19,
        fill: 'base',
        footLen: 56,
      }),
      ...digClaws(150, -10, 32),
    ),
    px('head', 'head', 6, fur, ...face(116, -74, 38, 154, -58, 32, 17, 8)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [124, -86],
      [142, -86],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [116, -74],
  mouth: [170, -50],
  center: [-30, -88],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a hunched shoulder hump ridged with five iron-stone plates over a low lunging slate brawler',
  k: 0.7,
  dx: -10,
});

/** An impact crater pocked into the hump: a slate hollow with a pale lower lip seam. */
const crater = (x: number, y: number, r: number) => [
  sub(el('base', x, y, r, r * 0.78, -12), 0.6),
  lw(`M${x - r * 0.8} ${y + r * 0.1}Q${x} ${y + r * 0.95} ${x + r * 0.85} ${y - r * 0.15}`, 0.7),
];

/** Hailcrater rears up on its hind legs, forepaws raised with huge claws, cratered mantle hump. */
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
      ...leg([-56, -60], [-30, -40], [-34, -16], 20, 16, 50),
      ...limb({
        hip: [36, -200],
        knee: [78, -186],
        ankle: [106, -204],
        thigh: 20,
        shin: 16,
        fill: 'base',
        claws: 'second',
        footLen: 44,
      }),
    ),
    pc('tail', 'body', 2, ...stub(-84, -56, -116, -48, 12)),
    px(
      'body',
      'body',
      3,
      { ...fur, marking: flecks },
      el('base', -8, -132, 100, 60, -58),
      ci('base', -34, -72, 52),
      ci('base', 30, -196, 48),
    ),
    px(
      'mantle',
      'body',
      4,
      { surface: 'stone', role: 'hook' },
      ...mantle(
        'M-96 -58C-104 -112 -86 -172 -46 -222C-16 -260 26 -290 64 -282L76 -262C52 -254 30 -238 8 -206C-18 -170 -36 -120 -44 -64Z',
        [
          [-90, -104, 24, 28],
          [-74, -150, 32, 32],
          [-50, -196, 38, 34],
        ],
      ),
    ),
    px(
      'craters',
      'body',
      5,
      { surface: 'stone', role: 'feature' },
      ...crater(-56, -128, 12),
      ...crater(-30, -178, 15),
      ...crater(4, -226, 11),
    ),
    pc('legBack', 'legFN', 6, ...leg([-30, -58], [10, -38], [16, -16], 22, 17, 54)),
    px(
      'forepaw',
      'legFN',
      6,
      fur,
      ...limb({
        hip: [46, -184],
        knee: [90, -156],
        ankle: [120, -160],
        thigh: 23,
        shin: 19,
        fill: 'base',
        footLen: 50,
      }),
      ...digClaws(158, -156, 34),
    ),
    px('head', 'head', 7, fur, ...face(78, -248, 40, 110, -238, 24, 17, -16)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [86, -262],
      [104, -264],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [78, -248],
  mouth: [120, -226],
  center: [-8, -132],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a reared-up slate digger whose pale mantle hump is pocked with ringed impact craters, forepaws raised with huge claws',
  k: 0.75,
  dx: -26,
});

export default {
  provenance: provenance('content/families/hailcub/brief.ts', 'P06', 2),
  arts: [hailcub, hailbrawn, hailcrater],
} satisfies FormArtModule;
