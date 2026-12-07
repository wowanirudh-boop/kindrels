import type { FormArtModule, Prim } from '../../../src/contracts/art';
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
 * The tapping hand: a black palm at the wrist, two short curled fingers, and the long skeletal
 * middle finger in three bony segments with knuckles and a hooked claw at the tip.
 */
function hand(w: XY, tip: XY, s: number, arch = 10): Prim[] {
  const k1: XY = [r(w[0] + (tip[0] - w[0]) * 0.4), r(w[1] + (tip[1] - w[1]) * 0.2 - arch)];
  const k2: XY = [r(w[0] + (tip[0] - w[0]) * 0.8), r(w[1] + (tip[1] - w[1]) * 0.45 - arch * 0.6)];
  return [
    el('extra', w[0], w[1], s * 5, s * 4.5),
    sub(ca('extra', w[0] + s * 3, w[1] + s * 2, w[0] + s * 7, w[1] + s * 7, 5.5, 5.5), 0.45),
    sub(ca('extra', w[0], w[1] + s * 3, w[0] + s * 3, w[1] + s * 9, 5.5, 5.5), 0.45),
    sub(ca('extra', w[0] + s * 2, w[1] - s, k1[0], k1[1], 5.5, 5.5), 0.45),
    sub(ca('extra', k1[0], k1[1], k2[0], k2[1], 5.5, 5.5), 0.45),
    sub(ca('extra', k2[0], k2[1], tip[0], tip[1], 5.5, 5.5), 0.45),
    sub(ci('second', k1[0], k1[1], 6), 0.45),
    sub(ci('second', k2[0], k2[1], 6), 0.45),
    ...claws('second', [tip], 12, 90, 0.4),
  ];
}

/** An arm from the shoulder to the elbow and wrist, furred. */
const arm = (sh: XY, el2: XY, wr: XY, t: number, fill: 'base' | 'extra' = 'base'): Prim[] => [
  ca(fill, sh[0], sh[1], el2[0], el2[1], t, t * 0.8),
  sub(ca(fill, el2[0], el2[1], wr[0], wr[1], t * 0.8, t * 0.6), 0.45),
];

/**
 * The bushy tail: a broad shaggy plume curling up behind (a bent leaf), with pointed guard-hair
 * locks along its outer edge and a pale tip.
 */
const tail = (b: XY, t: XY, w: number, bend: number, locks: [XY, XY][]) =>
  px(
    'tail',
    'tail1',
    2,
    fur,
    lf('base', b[0], b[1], t[0], t[1], w, bend),
    ...locks.map(([lb, lt]) => sub(tuft('base', lb, lt, 3, 26, false), 0.45)),
    sub(tuft('base', [t[0] + 4, t[1] + 14], [t[0] + 2, t[1] - 10], 3, 22, false), 0.45),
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

const maltap = form({
  id: 'maltap',
  family,
  plan: 'climber',
  cls: 's',
  palette,
  batch: 'P09',
  pieces: [
    pc('earF', 'earF', 1, ...ear([28, -164], [0, -226], 56, -8)),
    pc('armF', 'armF', 1, ...arm([14, -106], [30, -62], [34, -16], 12), el('extra', 42, -8, 14, 8)),
    pc(
      'legsF',
      'legBF',
      1,
      ...limb({
        hip: [-52, -82],
        knee: [-30, -54],
        ankle: [-48, -14],
        thigh: 18,
        shin: 10,
        fill: 'base',
        foot: 'paw',
        footFill: 'extra',
        claws: 'second',
        toes: 3,
      }),
    ),
    tail([-40, -100], [-58, -214], 52, -24, [
      [
        [-84, -138],
        [-100, -142],
      ],
      [
        [-86, -176],
        [-102, -188],
      ],
    ]),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.25 } },
      el('base', -14, -94, 52, 44, -24),
      sub(tuft('base', [-30, -134], [-52, -150], 4, 44, false), 0.45),
      sub(tuft('base', [16, -82], [28, -58], 3, 30, false), 0.45),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...limb({
        hip: [-38, -78],
        knee: [-12, -50],
        ankle: [-28, -14],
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
      ...arm([30, -112], [54, -70], [82, -86], 13),
      ...hand([84, -88], [140, -44], 2, 6),
    ),
    head(52, -146, 34),
    pc('ear', 'earN', 7, ...ear([60, -170], [84, -234], 58, 8)),
  ],
  eyes: {
    style: 'wide',
    at: [
      [54, -154],
      [80, -154],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [52, -146],
  mouth: [86, -130],
  center: [-14, -94],
  k: 0.94,
  dx: -18,
  motion: mo,
  anatomy: ['legs', 'tail', 'hands', 'jaws', 'claws'],
  hook: 'a long thin skeletal middle finger reaching out to tap, on a shaggy slate climber with huge black ears',
});

const malgloom = form({
  id: 'malgloom',
  family,
  plan: 'climber',
  cls: 'm',
  palette,
  batch: 'P09',
  pieces: [
    pc('earF', 'earF', 1, ...ear([24, -186], [-14, -252], 62, -8)),
    pc('armF', 'armF', 1, ...arm([10, -120], [28, -66], [32, -16], 13), el('extra', 40, -8, 15, 8)),
    pc(
      'legsF',
      'legBF',
      1,
      ...limb({
        hip: [-54, -84],
        knee: [-30, -54],
        ankle: [-50, -14],
        thigh: 19,
        shin: 11,
        fill: 'base',
        foot: 'paw',
        footFill: 'extra',
        claws: 'second',
        toes: 3,
      }),
    ),
    tail([-40, -104], [-64, -224], 56, -26, [
      [
        [-86, -140],
        [-102, -146],
      ],
      [
        [-90, -184],
        [-106, -198],
      ],
    ]),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.25 } },
      el('base', -12, -104, 54, 52, -34),
      sub(tuft('base', [12, -86], [24, -60], 3, 30, false), 0.45),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...limb({
        hip: [-38, -80],
        knee: [-10, -50],
        ankle: [-28, -14],
        thigh: 21,
        shin: 12,
        fill: 'base',
        foot: 'paw',
        footFill: 'extra',
        claws: 'second',
        toes: 3,
      }),
    ),
    px(
      'mane',
      'body',
      5,
      { ...fur, role: 'feature' },
      tuft('extra', [14, -158], [-40, -196], 5, 64, false),
      sub(tuft('extra', [0, -138], [-48, -150], 4, 44, false), 0.45),
    ),
    px(
      'arm',
      'armN',
      6,
      { ...fur, role: 'hook' },
      ...arm([28, -124], [54, -80], [80, -110], 14),
      ...hand([84, -114], [140, -66], 2, 10),
    ),
    head(48, -164, 36, [sub(tuft('extra', [20, -190], [4, -210], 3, 30, false), 0.45)]),
    pc('ear', 'earN', 8, ...ear([58, -190], [86, -256], 64, 8)),
  ],
  eyes: {
    style: 'wide',
    at: [
      [50, -172],
      [78, -172],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [48, -164],
  mouth: [84, -146],
  center: [-12, -104],
  k: 0.92,
  dx: -16,
  motion: mo,
  anatomy: ['legs', 'tail', 'hands', 'jaws', 'claws'],
  hook: 'a very long skeletal tapping finger with pale knuckles, raised by a maned night climber with huge black ears',
});

export default {
  provenance: provenance('content/families/maltap/brief.ts', 'P09', 1),
  arts: [maltap, malgloom],
} satisfies FormArtModule;
