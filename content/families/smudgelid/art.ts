import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, limb, lw, motion, muzzle, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'smudgelid';
/** Dusk-mauve smoky fur, pale ash face rings, soot eye patches, pink glow and nose. */
const palette = { base: '#B07AA6', second: '#D2C8CE', accent: '#F28DB8', extra: '#4E4450' };
const fur = { surface: 'fur' } as const;

/**
 * The ringed face: a pale ash facial disc, a soot patch round each eye with a thin pale inner ring,
 * so each eye sits in concentric rings; the pale nose stripe runs up between them.
 */
const face = (cx: number, cy: number, r: number, e1: [number, number], e2: [number, number], er: number) => [
  sub(el('second', cx, cy, r, r * 0.9), 0.45),
  sub(el('extra', e1[0] - er * 0.12, e1[1] - er * 0.16, er, er * 1.22, 24), 0.4),
  sub(el('extra', e2[0] + er * 0.12, e2[1] - er * 0.16, er, er * 1.22, -24), 0.4),
  sub(ci('second', e1[0], e1[1], er * 0.7), 0.35),
  sub(ci('second', e2[0], e2[1], er * 0.7), 0.35),
];

/** A long, slow grasping limb: upper arm, forearm and a hand with finger seams and a thumb. */
const arm = (
  sh: [number, number],
  el2: [number, number],
  hand: [number, number],
  t: number,
  claws?: 'second',
) => [
  ...limb({
    hip: sh,
    knee: el2,
    ankle: hand,
    thigh: t,
    shin: t * 0.72,
    fill: 'base',
    foot: 'paw',
    footLen: t * 2.4,
    toes: 4,
    ...(claws ? { claws } : {}),
  }),
];

const smudgelid = form({
  id: 'smudgelid',
  family,
  plan: 'climber',
  surface: 'fur',
  cls: 'xs',
  palette,
  pieces: [
    px('armF', 'armF', 1, fur, ...arm([36, -112], [70, -70], [88, -14], 13)),
    px('legsF', 'legBF', 1, fur, ...arm([-46, -76], [-80, -46], [-66, -14], 15)),
    px(
      'body',
      'body',
      2,
      { surface: 'fur', belly: { fill: 'second', depth: 0.32 } },
      el('base', -12, -96, 70, 56, -18),
      sub(tuft('base', [-70, -110], [-96, -96], 3, 30), 0.45),
      lw('M-40 -132Q-20 -142 2 -140', 0.6),
    ),
    px('legs', 'legBN', 3, fur, ...arm([-30, -72], [-56, -40], [-42, -14], 17)),
    px('arm', 'armN', 4, fur, ...arm([46, -106], [86, -66], [104, -14], 14)),
    px(
      'head',
      'head',
      5,
      { surface: 'fur', role: 'hook' },
      ci('base', 60, -152, 58),
      sub(ci('base', 18, -198, 14), 0.45),
      ...face(66, -150, 50, [42, -160], [92, -162], 30),
      sub(ca('second', 67, -198, 67, -146, 7, 6), 0.4),
      ...muzzle('second', 68, -120, 20, 13, { nose: 'accent' }),
      sub(tuft('base', [12, -132], [-6, -118], 3, 26), 0.45),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [
      [42, -160],
      [92, -162],
    ],
    size: 28,
    iris: 'accent',
  },
  head: [60, -152],
  mouth: [80, -116],
  center: [-10, -96],
  motion: motion('sway', 'pounce', 0.3, 0.03),
  anatomy: ['legs', 'hands', 'jaws'],
  hook: 'huge glowing eyes inside concentric pale face rings',
  batch: 'P13',
  dx: -2,
});

/** A soot plume of crown fur streaming up and back like stack smoke. */
const plume = (x: number, y: number, s: number) => [
  tuft('second', [x, y], [x - 34 * s, y - 50 * s], 4, 46 * s),
  sub(tuft('extra', [x - 14 * s, y - 20 * s], [x - 60 * s, y - 40 * s], 3, 30 * s), 0.45),
];

const smoglid = form({
  id: 'smoglid',
  family,
  plan: 'climber',
  surface: 'fur',
  cls: 's',
  palette,
  pieces: [
    px('legsF', 'legBF', 1, fur, ...arm([-40, -84], [-70, -48], [-56, -14], 16)),
    px('armF', 'armF', 1, fur, ...arm([28, -150], [62, -92], [78, -14], 14)),
    px('plume', 'crest', 1, { surface: 'fur', role: 'feature' }, ...plume(34, -236, 1)),
    px(
      'body',
      'body',
      2,
      { surface: 'fur', belly: { fill: 'second', depth: 0.3 } },
      el('base', -12, -116, 56, 78, -32),
      sub(tuft('base', [-60, -120], [-86, -104], 3, 30), 0.45),
      lw('M-30 -168Q-10 -178 10 -172', 0.6),
    ),
    px('legs', 'legBN', 3, fur, ...arm([-22, -80], [-48, -42], [-30, -14], 19)),
    px(
      'head',
      'head',
      4,
      { surface: 'fur', role: 'hook' },
      ci('base', 58, -196, 54),
      sub(ci('base', 18, -238, 13), 0.45),
      ...face(64, -194, 46, [42, -204], [88, -206], 28),
      sub(ca('second', 65, -240, 65, -190, 7, 6), 0.4),
      ...muzzle('second', 66, -166, 19, 12, { nose: 'accent' }),
    ),
    px('arm', 'armN', 5, fur, ...arm([40, -140], [92, -112], [134, -126], 14)),
  ],
  eyes: {
    style: 'glow',
    at: [
      [42, -204],
      [88, -206],
    ],
    size: 27,
    iris: 'accent',
  },
  head: [58, -196],
  mouth: [76, -162],
  center: [-10, -116],
  motion: motion('sway', 'pounce', 0.3, 0.03),
  anatomy: ['legs', 'hands', 'jaws'],
  hook: 'huge glowing eyes inside concentric pale face rings, under a streaming soot plume',
  batch: 'P13',
  k: 0.83,
  dx: -4,
});

const stacklid = form({
  id: 'stacklid',
  family,
  plan: 'climber',
  surface: 'fur',
  cls: 'm',
  palette,
  pieces: [
    px('legsF', 'legBF', 1, fur, ...arm([-48, -80], [-84, -46], [-70, -14], 20, 'second')),
    px('armF', 'armF', 1, fur, ...arm([24, -150], [96, -188], [112, -246], 16, 'second')),
    px('plume', 'crest', 1, { surface: 'fur', role: 'feature' }, ...plume(28, -214, 1.1)),
    px(
      'body',
      'body',
      2,
      { surface: 'fur', belly: { fill: 'second', depth: 0.3 } },
      el('base', -16, -108, 76, 76, -20),
      lw('M-70 -112Q-60 -86 -40 -74', 0.6),
    ),
    px(
      'mane',
      'body',
      3,
      { surface: 'fur', role: 'feature' },
      tuft('second', [-2, -166], [-40, -128], 5, 64),
      sub(tuft('base', [6, -148], [-18, -110], 4, 44), 0.45),
      tuft('second', [26, -134], [26, -90], 4, 50),
    ),
    px('legs', 'legBN', 4, fur, ...arm([-30, -74], [-60, -40], [-40, -14], 23, 'second')),
    px(
      'head',
      'head',
      5,
      { surface: 'fur', role: 'hook' },
      ci('base', 52, -174, 50),
      sub(ci('base', 14, -212, 12), 0.45),
      ...face(58, -172, 43, [38, -182], [80, -184], 26),
      sub(ca('second', 59, -214, 59, -168, 7, 6), 0.4),
      ...muzzle('second', 60, -146, 18, 12, { nose: 'accent' }),
    ),
    px('arm', 'armN', 6, fur, ...arm([44, -128], [88, -74], [102, -14], 17, 'second')),
  ],
  eyes: {
    style: 'glow',
    at: [
      [38, -182],
      [80, -184],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [52, -174],
  mouth: [70, -142],
  center: [-14, -108],
  motion: motion('sway', 'slam', 0.25, 0.025),
  anatomy: ['legs', 'hands', 'jaws', 'claws'],
  hook: 'huge glowing eyes inside concentric pale face rings; one long arm raised as if climbing a stack',
  batch: 'P13',
  k: 0.86,
  dx: -10,
});

export default {
  provenance: provenance('content/families/smudgelid/brief.ts', 'P13', 1),
  arts: [smudgelid, smoglid, stacklid],
} satisfies FormArtModule;
