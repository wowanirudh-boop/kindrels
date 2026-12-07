import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  claws,
  el,
  form,
  limb,
  mk,
  motion,
  muzzle,
  type PieceOpts,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'tickeen';
/** Pale sand fur, cream front, violet rings and irises, dark umber eye patches, ears and claws. */
const palette = { base: '#E9C9A0', second: '#FFFCF7', accent: '#9A6AD0', extra: '#5A4A3E' };
const fur = { surface: 'fur' } as const;
type P = [number, number, number];

/** The ringed tail: a tapering tube with a dark tip (its violet rings are a bands marking). */
function tail(pts: P[]) {
  const t = pts[pts.length - 1] as P;
  return [pa('base', tube(pts)), sub(ci('extra', t[0], t[1], t[2] + 1), 0.45)];
}
const rings = (n: number, x1: number): PieceOpts => ({
  role: 'hook',
  marking: { kind: 'bands', fill: 'accent', n, size: 0.17, area: [0, 0, x1, 1] },
});

/** A forearm held up at the chest, ending in a paw with dark claws hanging down. */
const fore = (hip: [number, number], knee: [number, number], ankle: [number, number], s: number) => [
  ...limb({ hip, knee, ankle, thigh: s + 2, shin: s, fill: 'base', foot: 'none' }),
  sub(el('base', ankle[0] + 4, ankle[1] + 3, s + 3, s), 0.45),
  ...claws(
    'extra',
    [
      [ankle[0] + 8, ankle[1] + 6],
      [ankle[0], ankle[1] + 7],
    ],
    11,
    85,
    0.2,
  ),
];

/** A crouched or straight hind leg on a clawed paw. */
const hind = (hip: [number, number], knee: [number, number], ankle: [number, number], t: number, s: number) =>
  limb({ hip, knee, ankle, thigh: t, shin: s, fill: 'base', foot: 'paw', footLen: 34, claws: 'extra' });

/** Head: round skull, cheek fluff, a pointed cream snout, a dark eye patch round each eye. */
const head = (x: number, y: number, r: number) => [
  ci('base', x, y, r),
  mk(el('extra', x + r * 0.3, y - r * 0.16, r * 0.4, r * 0.44, -14)),
  mk(el('extra', x + r * 0.86, y - r * 0.18, r * 0.34, r * 0.42, -14)),
  sub(tuft('base', [x - r * 0.3, y + r * 0.6], [x - r * 0.6, y + r * 1.0], 3, r * 0.8), 0.45),
  ...muzzle('second', x + r * 1.0, y + r * 0.3, r * 0.56, r * 0.34, { nose: 'extra', rot: 8 }),
];

/** A small round dark ear set low on the side of the head. */
const ear = (x: number, y: number, r: number) => [
  el('extra', x, y, r, r * 1.1),
  mk(el('base', x + 2, y + 2, r * 0.55, r * 0.6)),
];

const tickeen = form({
  id: 'tickeen',
  family,
  plan: 'biped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      rings(4, 0.7),
      ...tail([
        [-14, -60, 15],
        [-46, -36, 13],
        [-66, -20, 11],
        [-96, -16, 10],
        [-122, -24, 9],
        [-134, -46, 8],
      ]),
    ),
    pc('legsF', 'legBN', 2, ...hind([-14, -56], [6, -36], [-8, -14], 15, 11)),
    pc('armF', 'armF', 2, ...fore([10, -132], [22, -112], [30, -100], 8)),
    px(
      'body',
      'body',
      3,
      fur,
      pa(
        'base',
        'M-34 -40C-46 -88 -28 -146 6 -156C40 -160 50 -120 44 -80C40 -44 26 -24 -2 -22C-22 -22 -30 -30 -34 -40Z',
      ),
      mk(pa('second', 'M14 -150C36 -146 44 -112 40 -78C36 -46 22 -30 4 -28C14 -60 14 -110 14 -150Z')),
      sub(tuft('base', [-34, -90], [-50, -100], 3, 24), 0.45),
    ),
    pc('legs', 'legFN', 4, ...hind([4, -54], [24, -34], [12, -14], 16, 12)),
    pc('arm', 'armN', 5, ...fore([24, -134], [40, -116], [48, -102], 9)),
    pc('ear', 'earN', 6, ...ear(-2, -178, 14)),
    px('head', 'head', 7, fur, ...head(16, -176, 38)),
  ],
  eyes: {
    style: 'oval',
    at: [
      [28, -184],
      [50, -184],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [16, -176],
  mouth: [56, -160],
  center: [4, -96],
  motion: motion('sway', 'strike', 0.5, 0.03),
  anatomy: ['legs', 'hands', 'claws', 'jaws', 'tail'],
  hook: 'a long violet-ringed tail planted on the ground behind it as a prop',
  k: 1.0,
  dx: 28,
  dy: -2,
  batch: 'P14',
});

const ticksentry = form({
  id: 'ticksentry',
  family,
  plan: 'biped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      rings(5, 0.86),
      ...tail([
        [-12, -84, 15],
        [-40, -50, 13],
        [-60, -22, 12],
        [-92, -16, 11],
        [-122, -28, 10],
        [-130, -62, 9],
        [-110, -84, 9],
        [-92, -64, 8],
        [-104, -46, 8],
      ]),
    ),
    pc('legsF', 'legBN', 2, ...hind([-10, -86], [0, -48], [-8, -14], 18, 11)),
    pc('armF', 'armF', 2, ...fore([12, -176], [26, -158], [36, -146], 8)),
    px(
      'body',
      'body',
      3,
      fur,
      pa(
        'base',
        'M-30 -60C-42 -120 -22 -196 12 -210C42 -212 50 -170 46 -120C42 -70 26 -40 0 -38C-18 -38 -26 -48 -30 -60Z',
      ),
      mk(pa('second', 'M18 -204C40 -196 46 -160 42 -116C38 -70 22 -48 4 -44C14 -90 16 -160 18 -204Z')),
      sub(tuft('base', [-30, -130], [-48, -140], 3, 26), 0.45),
    ),
    pc('legs', 'legFN', 4, ...hind([6, -84], [18, -46], [12, -14], 20, 12)),
    pc('arm', 'armN', 5, ...fore([26, -178], [44, -160], [54, -146], 9)),
    pc('ear', 'earN', 6, ...ear(0, -232, 14)),
    px('head', 'head', 7, fur, ...head(18, -230, 34)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [28, -238],
      [48, -238],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [18, -230],
  mouth: [56, -216],
  center: [6, -128],
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['legs', 'hands', 'claws', 'jaws', 'tail'],
  hook: 'a long violet-ringed tail planted as a prop, its tip curled into a full ring',
  k: 0.86,
  dy: -2,
  dx: 24,
  batch: 'P14',
});

export default {
  provenance: provenance('content/families/tickeen/brief.ts', 'P14', 1),
  arts: [tickeen, ticksentry],
} satisfies FormArtModule;
