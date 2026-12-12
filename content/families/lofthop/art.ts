import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'lofthop';
/** Rose-grey fur, dusky mauve tail band and soles, sky-blue ear sails and flap rims, cream belly. */
const palette = { base: '#D9C4C9', second: '#6E5A63', accent: '#9FD0EA', extra: '#FFF6F0' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const r = (v: number) => Math.round(v);

/** A sail ear: a long base leaf with a sky inner sail and two vein lines towards the tip. */
const sail = (b: XY, t: XY, w: number, bend: number, veins = true): Prim[] => {
  const m = (f: number): XY => [r(b[0] + (t[0] - b[0]) * f), r(b[1] + (t[1] - b[1]) * f)];
  const out: Prim[] = [
    lf('base', b[0], b[1], t[0], t[1], w, bend),
    mk(lf('accent', ...m(0.14), ...m(0.94), r(w * 0.62), bend)),
  ];
  if (veins) out.push(lw(`M${m(0.25).join(' ')}Q${m(0.55)[0] + 4} ${m(0.55)[1]} ${m(0.85).join(' ')}`, 0.6));
  return out;
};

/** A jerboa tail: a thin tube ending in a dark band and a pale feathered tuft. */
const tail = (pts: [number, number, number][], tip: XY, to: XY): Prim[] => [
  pa('base', tube(pts)),
  sub(tuft('second', tip, to, 4, 22), 0.45),
  sub(
    tuft(
      'extra',
      [r((tip[0] + to[0]) / 2), r((tip[1] + to[1]) / 2)],
      [r(to[0] * 1.08 - tip[0] * 0.08), r(to[1] * 1.08 - tip[1] * 0.08)],
      3,
      18,
    ),
    0.4,
  ),
];

/** A long hind leg folded under a big haunch, on a long sole with toe seams. */
const hind = (hip: XY, knee: XY, ankle: XY, thigh: number, len: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh,
    shin: 13,
    fill: 'base',
    foot: 'sole',
    footLen: len,
    footFill: 'base',
    toes: 3,
    claws: 'second',
  });

const head = (x: number, y: number, s: number): Prim[] => [
  ci('base', x, y, r(30 * s)),
  ...muzzle('base', r(x + 26 * s), r(y + 10 * s), r(18 * s), r(13 * s), { nose: 'second', rot: -6 }),
];

const lofthop = form({
  id: 'lofthop',
  family,
  plan: 'hopper',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...sail([34, -142], [40, -232], 40, 6, false)),
    pc('legsF', 'legBF', 1, ...hind([-26, -48], [-2, -26], [-18, -10], 22, 60)),
    pc(
      'tail',
      'tail1',
      2,
      ...tail(
        [
          [-36, -36, 8],
          [-78, -22, 6],
          [-108, -38, 6],
          [-118, -74, 6],
        ],
        [-118, -72],
        [-112, -108],
      ),
    ),
    pc('armF', 'legFF', 2, ca('base', 24, -84, 34, -62, 7, 6)),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'extra', depth: 0.35 } },
      el('base', -2, -70, 42, 52, -18),
    ),
    pc('legs', 'legBN', 4, ...hind([-14, -44], [12, -24], [-4, -10], 26, 64)),
    pc('arm', 'legFN', 5, ca('base', 34, -86, 46, -64, 8, 7), ...[el('base', 48, -60, 9, 7)]),
    px('head', 'head', 6, fur, ...head(26, -122, 1)),
    px('ear', 'earN', 7, { role: 'hook' }, ...sail([10, -140], [-30, -232], 46, -8)),
  ],
  eyes: {
    style: 'round',
    at: [
      [28, -130],
      [48, -132],
    ],
    size: 30,
    iris: 'second',
  },
  head: [26, -122],
  mouth: [54, -108],
  center: [-2, -70],
  motion: motion('bob', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'two huge upright ear sails with sky-blue insides, taller than the whole body',
  batch: 'pilot-b',
  k: 0.95,
  dx: 20,
});

const driftloft = form({
  id: 'driftloft',
  family,
  plan: 'hopper',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...sail([40, -200], [-32, -262], 36, -14, false)),
    pc('armF', 'armF', 1, ca('base', 14, -146, 62, -196, 9, 8), el('base', 66, -200, 10, 9)),
    pc('legsF', 'legBF', 1, ...hind([-40, -60], [-10, -32], [-30, -10], 26, 72)),
    pc(
      'tail',
      'tail1',
      2,
      ...tail(
        [
          [-44, -52, 9],
          [-84, -62, 8],
          [-108, -90, 7],
          [-112, -128, 7],
          [-100, -156, 6],
        ],
        [-101, -154],
        [-88, -188],
      ),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'extra', depth: 0.32 } },
      el('base', 0, -100, 44, 62, -18),
    ),
    pc('legs', 'legBN', 4, ...hind([-24, -54], [8, -30], [-12, -10], 30, 78)),
    px(
      'wing',
      'wingN',
      5,
      { role: 'feature' },
      pa('base', 'M28 -134L124 -128Q96 -60 16 -26L-2 -64Z'),
      mk(pa('accent', 'M132 -130Q104 -52 12 -16L6 -34Q86 -70 112 -132Z')),
      lw('M50 -128Q66 -96 44 -54', 0.6),
      lw('M82 -128Q92 -102 74 -66', 0.6),
      ca('base', 28, -134, 122, -128, 11, 9),
      el('base', 128, -128, 12, 10, -10),
      lw('M134 -134L138 -124', 0.6),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      ...head(50, -174, 1.05),
      sub(tuft('base', [26, -160], [8, -160], 3, 22), 0.45),
    ),
    px('ear', 'earN', 7, { role: 'hook' }, ...sail([36, -194], [-66, -244], 48, -16)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [52, -182],
      [74, -184],
    ],
    size: 28,
    iris: 'second',
  },
  head: [50, -174],
  mouth: [82, -160],
  center: [0, -100],
  motion: motion('sway', 'swoop', 0.4, 0.035),
  anatomy: ['legs', 'tail', 'jaws', 'wings'],
  hook: 'huge ear sails swept back like crescents, with sky-rimmed gliding flaps spread from wrist to knee',
  batch: 'pilot-b',
  k: 0.84,
  dx: -8,
});

export default {
  provenance: provenance('content/families/lofthop/brief.ts', 'pilot-b', 1),
  arts: growingStages([lofthop, driftloft], ['loftbound', 14, 1, 7, -1, 'm']),
} satisfies FormArtModule;
