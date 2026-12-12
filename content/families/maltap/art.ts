import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'maltap';
/** Night-slate fur, pale guard hairs and face, orange night eyes, black leathery skin. */
const palette = { base: '#4B4E6B', second: '#CFC9BC', accent: '#F29A2E', extra: '#2A2735' };
const mo = motion('sway', 'pounce', 0.45, 0.03);
const fur = { surface: 'fur' } as const;
const r = Math.round;
type XY = [number, number];

/** A huge bare ear: a rounded black leaf with a slate inner fold. */
const ear = (b: XY, t: XY, w: number, bend: number): Prim[] => [
  lf('extra', b[0], b[1], t[0], t[1], w, bend),
  mk(
    lf(
      'base',
      r(b[0] + (t[0] - b[0]) * 0.15),
      r(b[1] + (t[1] - b[1]) * 0.15),
      r(b[0] + (t[0] - b[0]) * 0.92),
      r(b[1] + (t[1] - b[1]) * 0.92),
      r(w * 0.62),
      bend,
    ),
  ),
  lw(
    `M${r(b[0] + (t[0] - b[0]) * 0.3)} ${r(b[1] + (t[1] - b[1]) * 0.3)}Q${r((b[0] + t[0]) / 2 + bend)} ${r((b[1] + t[1]) / 2)} ${r(b[0] + (t[0] - b[0]) * 0.75)} ${r(b[1] + (t[1] - b[1]) * 0.75)}`,
    0.6,
  ),
];

/**
 * The tapping hand: a broad black palm at the wrist with two short curled fingers, and the long,
 * thin, bony middle finger in two dark segments with one knuckle (a slate bump, not a ring) and a
 * large pale hooked claw at the tip. `bow` bends the finger sideways.
 */
function hand(w: XY, tip: XY, s: number, bow = 10, clawAng = 90, t = 5.5): Prim[] {
  const dx = tip[0] - w[0];
  const dy = tip[1] - w[1];
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = uy;
  const ny = -ux;
  const at = (u: number, b: number): XY => [r(w[0] + dx * u + nx * b), r(w[1] + dy * u + ny * b)];
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const palm = at(0.08, 0);
  const k1 = at(0.5, bow);
  const f1 = at(0.2, s * 6);
  const f2 = at(0.18, -s * 6);
  return [
    el('extra', palm[0], palm[1], s * 7, s * 5.5, ang),
    sub(ca('extra', palm[0], palm[1], f1[0], f1[1], t + 0.5, t), 0.45),
    sub(ca('extra', palm[0], palm[1], f2[0], f2[1], t + 0.5, t), 0.45),
    ...claws('second', [f1, f2], 8, ang + 40, 0.4),
    sub(ca('extra', palm[0], palm[1], k1[0], k1[1], t + 0.5, t), 0.45),
    sub(ca('extra', k1[0], k1[1], tip[0], tip[1], t, t), 0.45),
    sub(ci('base', k1[0], k1[1], t + 0.5), 0.45),
    ...claws('second', [tip], 18, clawAng, 0.55),
  ];
}

/** An arm from the shoulder to the elbow and wrist, furred. */
const arm = (sh: XY, el2: XY, wr: XY, t: number, fill: 'base' | 'extra' = 'base'): Prim[] => [
  ca(fill, sh[0], sh[1], el2[0], el2[1], t, t * 0.8),
  sub(ca(fill, el2[0], el2[1], wr[0], wr[1], t * 0.8, t * 0.6), 0.45),
];

/**
 * The bushy tail: a broad shaggy plume (a bent leaf), with pointed locks along its outer edge and
 * a frosted tip of pale guard hairs.
 */
const tail = (
  b: XY,
  t: XY,
  w: number,
  bend: number,
  locks: [XY, XY][],
  tip: [XY, XY],
  plume?: [XY, XY, number],
) =>
  px(
    'tail',
    'tail1',
    2,
    fur,
    lf('base', b[0], b[1], t[0], t[1], w, bend),
    // Malgloom: the upper half of the plume turns frost-pale, a banner held over the back.
    ...(plume ? [mk(lf('second', plume[0][0], plume[0][1], plume[1][0], plume[1][1], plume[2], bend))] : []),
    ...locks.map(([lb, lt]) => sub(tuft('base', lb, lt, 3, 26, false), 0.45)),
    sub(tuft('second', tip[0], tip[1], 4, r(w * 0.6), false), 0.45),
  );

/** The head: a round skull, a short pale muzzle with a pink-free nose, two pale teeth, cheek fluff. */
const head = (x: number, y: number, s: number, extra: Prim[] = []) =>
  px(
    'head',
    'head',
    7,
    fur,
    ci('base', x, y, s),
    mk(el('second', r(x + s * 0.35), r(y + s * 0.2), r(s * 0.7), r(s * 0.6))),
    ...muzzle('second', r(x + s * 0.9), r(y + s * 0.3), r(s * 0.42), r(s * 0.32), { nose: 'extra', rot: 10 }),
    sub(
      po(
        'second',
        r(x + s * 1.02),
        r(y + s * 0.5),
        r(x + s * 1.22),
        r(y + s * 0.5),
        r(x + s * 1.1),
        r(y + s * 0.92),
      ),
      0.45,
    ),
    sub(
      tuft('base', [r(x - s * 0.3), r(y + s * 0.7)], [r(x - s * 0.5), r(y + s * 1.2)], 3, r(s * 0.8)),
      0.45,
    ),
    ...extra,
  );

/** Stage 1 creeps on all fours, low and long, the finger reaching ahead to tap the ground. */
const maltap = form({
  id: 'maltap',
  family,
  plan: 'climber',
  cls: 's',
  palette,
  batch: 'ART2-C',
  pieces: [
    pc('earF', 'earF', 1, ...ear([52, -140], [22, -198], 52, -8)),
    pc('armF', 'armF', 1, ...arm([28, -92], [38, -54], [44, -16], 12), el('extra', 52, -8, 14, 8)),
    pc(
      'legsF',
      'legBF',
      1,
      ...limb({
        hip: [-52, -72],
        knee: [-34, -46],
        ankle: [-56, -14],
        thigh: 18,
        shin: 10,
        fill: 'base',
        foot: 'paw',
        footFill: 'extra',
        claws: 'second',
        toes: 3,
      }),
    ),
    tail(
      [-56, -86],
      [-92, -196],
      50,
      -26,
      [
        [
          [-96, -116],
          [-112, -118],
        ],
        [
          [-104, -150],
          [-122, -158],
        ],
      ],
      [
        [-90, -178],
        [-96, -210],
      ],
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.22 } },
      el('base', -10, -80, 64, 38, -6),
      sub(tuft('second', [-6, -110], [-40, -124], 4, 50, false), 0.45),
      sub(tuft('base', [26, -70], [36, -48], 3, 26, false), 0.45),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...limb({
        hip: [-36, -68],
        knee: [-14, -42],
        ankle: [-34, -14],
        thigh: 20,
        shin: 11,
        fill: 'base',
        foot: 'paw',
        footFill: 'extra',
        claws: 'second',
        toes: 3,
      }),
    ),
    px(
      'arm',
      'armN',
      5,
      { ...fur, role: 'hook' },
      ...arm([40, -94], [70, -62], [90, -56], 13),
      ...hand([92, -56], [146, -18], 2, 12, 100, 6.2),
    ),
    head(66, -120, 32),
    pc('ear', 'earN', 7, ...ear([74, -144], [98, -206], 54, 8)),
  ],
  eyes: {
    style: 'wide',
    at: [
      [68, -128],
      [92, -128],
    ],
    size: 28,
    iris: 'accent',
  },
  head: [66, -120],
  mouth: [98, -104],
  center: [-10, -80],
  k: 0.86,
  dx: -10,
  motion: mo,
  anatomy: ['legs', 'tail', 'hands', 'jaws', 'claws'],
  hook: 'a long thin skeletal finger reaching ahead to tap the ground, on a low creeping climber with huge black ears',
});

/**
 * Stage 2 rears upright on its hind legs: the tapping finger raised high over its head, the bushy
 * tail lifted in a tall plume behind, much larger ears, and a frosted mantle of pale guard hairs.
 */
const malgloom = form({
  id: 'malgloom',
  family,
  plan: 'climber',
  cls: 'm',
  palette,
  batch: 'ART2-C',
  pieces: [
    pc('earF', 'earF', 1, ...ear([0, -216], [-56, -280], 66, -10)),
    tail(
      [-40, -96],
      [-96, -264],
      62,
      -34,
      [
        [
          [-96, -130],
          [-114, -128],
        ],
        [
          [-110, -176],
          [-130, -180],
        ],
        [
          [-112, -222],
          [-132, -232],
        ],
      ],
      [
        [-92, -244],
        [-96, -280],
      ],
      [[-86, -186], [-104, -300], 90],
    ),
    pc(
      'legsF',
      'legBF',
      1,
      ...limb({
        hip: [-34, -80],
        knee: [-12, -48],
        ankle: [-34, -14],
        thigh: 20,
        shin: 11,
        fill: 'base',
        foot: 'paw',
        footFill: 'extra',
        claws: 'second',
        toes: 3,
      }),
    ),
    pc('armF', 'armF', 2, ...arm([6, -164], [30, -128], [52, -122], 13), el('extra', 58, -122, 12, 10)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.28 } },
      el('base', -10, -126, 44, 66, -10),
      sub(tuft('base', [12, -96], [22, -70], 3, 30, false), 0.45),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...limb({
        hip: [-20, -78],
        knee: [8, -46],
        ankle: [-12, -14],
        thigh: 22,
        shin: 12,
        fill: 'base',
        foot: 'paw',
        footFill: 'extra',
        claws: 'second',
        toes: 3,
      }),
    ),
    px(
      'mantle',
      'body',
      5,
      { ...fur, role: 'feature' },
      // New at stage 2: a shaggy mane of pale guard hairs over the shoulders and down the chest.
      tuft('second', [-30, -186], [-70, -150], 5, 64, false),
      tuft('second', [14, -180], [20, -112], 5, 66, false),
      sub(tuft('second', [-12, -176], [-36, -122], 4, 50, false), 0.45),
    ),
    px(
      'arm',
      'armN',
      6,
      { ...fur, role: 'hook' },
      ...arm([18, -170], [64, -164], [84, -204], 14),
      ...hand([86, -206], [110, -282], 2, -10, -76, 6.5),
    ),
    head(22, -200, 34, [sub(tuft('second', [0, -226], [-16, -246], 3, 30, false), 0.45)]),
    pc('ear', 'earN', 8, ...ear([28, -222], [58, -290], 72, 10)),
  ],
  eyes: {
    style: 'wide',
    at: [
      [26, -208],
      [52, -208],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [22, -200],
  mouth: [56, -184],
  center: [-10, -126],
  k: 0.8,
  dx: 0,
  motion: mo,
  anatomy: ['legs', 'tail', 'hands', 'jaws', 'claws'],
  hook: 'a very long skeletal finger raised high overhead, held up by an upright climber with huge black ears and a lifted bushy tail',
});

export default {
  provenance: provenance('content/families/maltap/brief.ts', 'ART2-C', 2),
  arts: growingStages([maltap, malgloom], ['maltrush', 4, 1, -3, -1, 'm']),
} satisfies FormArtModule;
