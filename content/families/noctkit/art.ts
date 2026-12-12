import type { ArtPiece, FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  limb,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'noctkit';
/** Charcoal-brown shag, pale grizzled tips, brow patches and chest, electric-cyan sparks, amber eyes. */
const palette = { base: '#4A3F3A', second: '#D8D0C2', accent: '#7FE8FF', extra: '#E9C27E' };
const fur = { surface: 'fur' } as const;
const r = Math.round;
type XY = [number, number];
type P3 = [number, number, number];

/** A four-point spark star centred on (x, y), arms `s` long. */
const spark = (x: number, y: number, s: number): Prim =>
  sub(
    po(
      'accent',
      x,
      y - s,
      r(x + s * 0.28),
      r(y - s * 0.28),
      x + s,
      y,
      r(x + s * 0.28),
      r(y + s * 0.28),
      x,
      y + s,
      r(x - s * 0.28),
      r(y + s * 0.28),
      x - s,
      y,
      r(x - s * 0.28),
      r(y - s * 0.28),
    ),
    0.4,
  );

/** A jagged arc of lightning through `pts`, `w` thick, as one filled ribbon. */
const bolt = (pts: XY[], w: number): Prim => {
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)] as XY;
    const b = pts[Math.min(pts.length - 1, i + 1)] as XY;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    const t = 1 - (0.25 * i) / pts.length;
    const [x, y] = pts[i] as XY;
    left.push(`${r(x + nx * w * t)} ${r(y + ny * w * t)}`);
    right.push(`${r(x - nx * w * t)} ${r(y - ny * w * t)}`);
  }
  return sub(pa('accent', `M${left.join('L')}L${right.reverse().join('L')}Z`), 0.4);
};

/** A long-fingered hand: a palm at `p` and three thin fingers fanning around `ang` degrees. */
const hand = (p: XY, len: number, ang: number, fill: 'base' | 'second' = 'base'): Prim[] => {
  const out: Prim[] = [sub(el(fill, p[0], p[1], 11, 9, ang), 0.5)];
  for (const d of [-26, 0, 26]) {
    const a = ((ang + d) * Math.PI) / 180;
    const l = d === 0 ? len : len * 0.78;
    out.push(sub(ca(fill, p[0], p[1], r(p[0] + Math.cos(a) * l), r(p[1] + Math.sin(a) * l), 8, 7.5), 0.45));
  }
  return out;
};

/** An arm: upper arm and forearm. */
const arm = (sh: XY, elb: XY, wr: XY, t: number): Prim[] => [
  ca('base', sh[0], sh[1], elb[0], elb[1], t, t * 0.85),
  sub(ca('base', elb[0], elb[1], wr[0], wr[1], t * 0.85, t * 0.65), 0.45),
];

/**
 * The night face: a round shaggy head, two pale brow patches over the eyes split by a dark
 * centre stripe, a pale muzzle with a dark nose, small low ears and grizzled cheek fluff.
 */
const head = (x: number, y: number, s: number, extra: Prim[] = []) =>
  px(
    'head',
    'head',
    7,
    fur,
    sub(el('base', r(x - s * 0.82), r(y - s * 0.1), r(s * 0.24), r(s * 0.3)), 0.5),
    ci('base', x, y, s),
    mk(el('second', r(x + s * 0.1), r(y - s * 0.52), r(s * 0.3), r(s * 0.22), -10)),
    mk(el('second', r(x + s * 0.68), r(y - s * 0.5), r(s * 0.26), r(s * 0.2), 10)),
    ...muzzle('second', r(x + s * 0.55), r(y + s * 0.45), r(s * 0.4), r(s * 0.28), { rot: -4 }),
    sub(el('base', r(x + s * 0.8), r(y + s * 0.34), 9, 7.5), 0.4),
    sub(
      tuft('second', [r(x - s * 0.55), r(y + s * 0.55)], [r(x - s * 0.95), r(y + s * 1.0)], 3, r(s * 0.7)),
      0.45,
    ),
    ...extra,
  );

/** A long shaggy tail along `pts`, with a few locks of fur standing off its outer edge. */
const tail = (pts: P3[], locks: [XY, XY][]): ArtPiece =>
  px(
    'tail',
    'tail1',
    2,
    fur,
    pa('base', tube(pts)),
    ...locks.map(([b, t]) => sub(tuft('base', b, t, 3, 22, false), 0.45)),
  );

/** Stage 1 sits hunched upright like a small owl, one long finger raised with a spark at its tip. */
const noctkit = form({
  id: 'noctkit',
  family,
  plan: 'climber',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    tail(
      [
        [-46, -44, 13],
        [-82, -24, 13],
        [-112, -38, 12],
        [-122, -76, 12],
        [-108, -110, 12],
      ],
      [
        [
          [-120, -60],
          [-138, -62],
        ],
      ],
    ),
    pc(
      'legsF',
      'legBF',
      1,
      ...limb({
        hip: [-32, -48],
        knee: [-4, -34],
        ankle: [-20, -12],
        thigh: 22,
        shin: 10,
        fill: 'base',
        foot: 'paw',
        footLen: 34,
        toes: 3,
      }),
    ),
    pc('armF', 'armF', 2, ...arm([-6, -108], [24, -72], [34, -40], 11), ...hand([38, -34], 18, 70)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.32 } },
      el('base', -10, -82, 48, 60, -8),
      sub(tuft('base', [-40, -112], [-66, -126], 4, 40, false), 0.45),
      sub(tuft('second', [-38, -118], [-60, -134], 3, 22, false), 0.4),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...limb({
        hip: [-14, -46],
        knee: [18, -32],
        ankle: [4, -12],
        thigh: 24,
        shin: 11,
        fill: 'base',
        foot: 'paw',
        footLen: 36,
        toes: 3,
      }),
    ),
    px(
      'arm',
      'armN',
      5,
      { ...fur, role: 'hook' },
      ...arm([14, -104], [52, -112], [60, -158], 12),
      ...hand([62, -164], 26, -84),
      spark(64, -204, 15),
      bolt(
        [
          [74, -196],
          [86, -206],
          [80, -218],
          [94, -230],
        ],
        7,
      ),
    ),
    head(10, -158, 42),
  ],
  eyes: {
    style: 'wide',
    at: [
      [10, -162],
      [38, -162],
    ],
    size: 34,
    iris: 'extra',
  },
  head: [10, -158],
  mouth: [36, -134],
  center: [-10, -82],
  motion: motion('sway', 'pounce', 0.5, 0.035),
  anatomy: ['legs', 'tail', 'hands', 'jaws'],
  hook: 'one long finger raised with an electric-cyan spark at its tip, on a small hunched night monkey with pale brow patches',
  batch: 'P10',
  k: 0.96,
  dx: 6,
});

/**
 * Stage 2 stretches long and low in a lunge: one arm flung far forward with lightning arcing from
 * its fingers, a static-raised shag of cyan-tipped guard hairs along the back, the tail streaming
 * up behind.
 */
const noctvolt = form({
  id: 'noctvolt',
  family,
  plan: 'climber',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('armF', 'armF', 1, ...arm([40, -112], [52, -66], [58, -26], 13), ...hand([62, -18], 20, 20)),
    tail(
      [
        [-84, -104, 14],
        [-112, -118, 13],
        [-130, -156, 13],
        [-126, -196, 11],
        [-104, -218, 10],
        [-88, -204, 8],
      ],
      [
        [
          [-128, -140],
          [-148, -146],
        ],
      ],
    ),
    pc(
      'legsF',
      'legBF',
      1,
      ...limb({
        hip: [-72, -84],
        knee: [-46, -52],
        ankle: [-76, -14],
        thigh: 24,
        shin: 12,
        fill: 'base',
        foot: 'paw',
        footLen: 40,
        toes: 3,
      }),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.3 } },
      el('base', -14, -100, 82, 42, -8),
    ),
    px(
      'shag',
      'body',
      4,
      { ...fur, role: 'feature' },
      tuft('base', [-60, -122], [-84, -168], 4, 50, false),
      tuft('base', [-10, -132], [-14, -182], 4, 56, false),
      tuft('base', [36, -128], [52, -170], 3, 42, false),
      sub(tuft('second', [-58, -134], [-80, -164], 3, 30, false), 0.4),
      sub(tuft('second', [-10, -144], [-14, -178], 3, 34, false), 0.4),
      sub(tuft('second', [36, -138], [50, -166], 3, 26, false), 0.4),
      spark(-84, -170, 10),
      spark(-14, -186, 11),
      spark(54, -172, 9),
    ),
    pc(
      'legs',
      'legBN',
      5,
      ...limb({
        hip: [-50, -82],
        knee: [-18, -48],
        ankle: [-46, -14],
        thigh: 26,
        shin: 12,
        fill: 'base',
        foot: 'paw',
        footLen: 42,
        toes: 3,
      }),
    ),
    px(
      'arm',
      'armN',
      6,
      { ...fur, role: 'hook' },
      ...arm([52, -104], [92, -92], [124, -110], 15),
      ...hand([130, -112], 28, -6),
      spark(166, -116, 17),
      bolt(
        [
          [166, -104],
          [178, -92],
          [170, -80],
          [186, -64],
        ],
        8.5,
      ),
      bolt(
        [
          [168, -130],
          [180, -142],
          [172, -154],
          [188, -166],
        ],
        8.5,
      ),
    ),
    head(80, -140, 38),
  ],
  eyes: {
    style: 'wide',
    at: [
      [80, -144],
      [106, -144],
    ],
    size: 30,
    iris: 'extra',
    lid: 0.2,
  },
  head: [80, -140],
  mouth: [106, -118],
  center: [-14, -100],
  motion: motion('sway', 'pounce', 0.42, 0.03),
  anatomy: ['legs', 'tail', 'hands', 'jaws'],
  hook: 'one arm flung far forward with lightning arcing from its long fingers, along a long low lunging night monkey',
  batch: 'P10',
  k: 0.7,
  dx: -16,
});

export default {
  provenance: provenance('content/families/noctkit/brief.ts', 'P10', 2),
  arts: growingStages([noctkit, noctvolt], ['noctpaw', 4, 0.9765, 13, 0, 'm']),
} satisfies FormArtModule;
