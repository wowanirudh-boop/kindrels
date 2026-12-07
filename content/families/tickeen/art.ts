import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  claws,
  el,
  form,
  lf,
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
      rings(4, 0.8),
      ...tail([
        [-14, -96, 16],
        [-40, -60, 14],
        [-62, -26, 12],
        [-86, -18, 11],
        [-104, -36, 10],
      ]),
    ),
    pc('legsF', 'legBN', 2, ...hind([-12, -100], [2, -58], [-8, -22], 20, 12)),
    pc('armF', 'armF', 2, ...fore([12, -186], [24, -166], [34, -156], 9)),
    px(
      'body',
      'body',
      3,
      fur,
      pa(
        'base',
        'M-36 -80C-50 -140 -26 -214 12 -228C46 -230 54 -190 48 -146C44 -96 28 -60 0 -58C-18 -58 -30 -68 -36 -80Z',
      ),
      mk(pa('second', 'M18 -222C42 -214 50 -180 44 -142C40 -98 24 -68 4 -64C16 -110 18 -186 18 -222Z')),
    ),
    pc('legs', 'legFN', 4, ...hind([4, -98], [18, -56], [14, -22], 22, 13)),
    pc(
      'arm',
      'armN',
      5,
      ...limb({
        hip: [24, -190],
        knee: [50, -198],
        ankle: [74, -208],
        thigh: 11,
        shin: 9.5,
        fill: 'base',
        foot: 'none',
      }),
      sub(el('base', 80, -210, 13, 11, -10), 0.45),
      ...claws(
        'extra',
        [
          [90, -212],
          [88, -204],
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
      lf('base', -4, -256, -14, -292, 18, -4),
      sub(lf('accent', -10, -276, -14, -292, 14, -2), 0.45),
      sub(lf('base', 6, -258, 10, -288, 15, 3), 0.45),
      sub(lf('accent', 8, -274, 10, -288, 13, 2), 0.45),
    ),
    pc('ear', 'earN', 7, ...ear(-2, -246, 14)),
    px('head', 'head', 8, fur, ...head(20, -244, 34)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [30, -250],
      [52, -250],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [20, -244],
  mouth: [60, -230],
  center: [6, -150],
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['legs', 'hands', 'claws', 'jaws', 'tail'],
  hook: 'a long violet-ringed tail planted as a prop behind its tall tiptoe stance',
  k: 0.8,
  dx: 26,
  dy: -2,
  batch: 'P14',
});

export default {
  provenance: provenance('content/families/tickeen/brief.ts', 'P14', 1),
  arts: [tickeen, ticksentry],
} satisfies FormArtModule;
