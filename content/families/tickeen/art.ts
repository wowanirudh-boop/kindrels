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
      rings(3, 0.78),
      ...tail([
        [-30, -40, 15],
        [-60, -20, 13],
        [-92, -16, 11],
        [-116, -28, 10],
      ]),
    ),
    pc('legsF', 'legBN', 2, ...hind([-20, -44], [8, -30], [-2, -14], 20, 12)),
    pc('armF', 'armF', 2, ...fore([12, -112], [24, -94], [32, -84], 9)),
    px(
      'body',
      'body',
      3,
      fur,
      pa(
        'base',
        'M-50 -40C-62 -90 -36 -134 4 -136C44 -136 58 -100 52 -64C48 -32 28 -18 0 -18C-26 -18 -44 -24 -50 -40Z',
      ),
      mk(pa('second', 'M14 -130C42 -124 52 -96 48 -66C44 -38 30 -24 6 -22C20 -56 20 -100 14 -130Z')),
      sub(el('base', -22, -46, 34, 26, -10), 0.55),
    ),
    pc('legs', 'legFN', 4, ...hind([-6, -42], [24, -28], [18, -14], 22, 13)),
    pc('arm', 'armN', 5, ...fore([26, -114], [42, -96], [50, -86], 10)),
    pc('ear', 'earN', 6, ...ear(-6, -170, 15)),
    px('head', 'head', 7, fur, ...head(18, -164, 44)),
  ],
  eyes: {
    style: 'round',
    at: [
      [30, -174],
      [56, -174],
    ],
    size: 28,
    iris: 'accent',
  },
  head: [18, -164],
  mouth: [62, -146],
  center: [0, -80],
  motion: motion('sway', 'strike', 0.5, 0.03),
  anatomy: ['legs', 'hands', 'claws', 'jaws', 'tail'],
  hook: 'a short violet-ringed tail laid on the ground behind it as a prop',
  k: 1.06,
  dx: 34,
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
      rings(5, 0.84),
      ...tail([
        [-14, -96, 14],
        [-40, -60, 12],
        [-64, -24, 11],
        [-96, -16, 10],
        [-126, -24, 9],
        [-140, -42, 8],
      ]),
    ),
    pc('legsF', 'legBN', 2, ...hind([-8, -100], [4, -58], [-6, -22], 16, 11)),
    pc('armF', 'armF', 2, ...fore([12, -196], [24, -176], [34, -166], 8)),
    px(
      'body',
      'body',
      3,
      fur,
      pa(
        'base',
        'M-26 -80C-36 -140 -18 -222 12 -236C40 -238 46 -196 42 -146C38 -96 24 -64 0 -62C-14 -62 -22 -70 -26 -80Z',
      ),
      mk(pa('second', 'M18 -230C38 -222 42 -186 38 -142C34 -98 20 -72 4 -68C14 -110 16 -186 18 -230Z')),
    ),
    pc('legs', 'legFN', 4, ...hind([4, -98], [16, -56], [12, -22], 18, 12)),
    pc(
      'arm',
      'armN',
      5,
      ...limb({
        hip: [24, -204],
        knee: [48, -212],
        ankle: [70, -230],
        thigh: 11,
        shin: 9,
        fill: 'base',
        foot: 'none',
      }),
      sub(el('base', 76, -234, 12, 10, -30), 0.45),
      ...claws(
        'extra',
        [
          [84, -236],
          [82, -228],
        ],
        11,
        10,
        0.3,
      ),
    ),
    px(
      'tufts',
      'earN',
      6,
      { role: 'feature' },
      lf('base', -4, -268, -14, -312, 16, -4),
      sub(lf('accent', -10, -292, -14, -312, 12, -2), 0.45),
      sub(lf('base', 6, -270, 10, -306, 13, 3), 0.45),
      sub(lf('accent', 8, -290, 10, -306, 10, 2), 0.45),
    ),
    pc('ear', 'earN', 7, ...ear(-2, -260, 13)),
    px('head', 'head', 8, fur, ...head(20, -258, 32)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [28, -264],
      [48, -264],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [20, -258],
  mouth: [56, -244],
  center: [6, -150],
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['legs', 'hands', 'claws', 'jaws', 'tail'],
  hook: 'a long violet-ringed tail planted as a prop behind its tall tiptoe stance',
  k: 0.76,
  dx: 34,
  dy: -2,
  batch: 'P14',
});

export default {
  provenance: provenance('content/families/tickeen/brief.ts', 'P14', 1),
  arts: [tickeen, ticksentry],
} satisfies FormArtModule;
