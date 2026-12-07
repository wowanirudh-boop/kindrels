import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  earLeaf,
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
  po,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'grizzpark';
/** Sand-cream fur, charcoal claws and tail bands, electric-yellow spark tips, white stripe and belly. */
const palette = { base: '#EFE2B4', second: '#34323B', accent: '#FFCF0A', extra: '#FFFBF0' };
type XY = [number, number];
const fur = { surface: 'fur' } as const;

/** A hind leg: bent haunch, shin and a long charcoal sole with pale claws. */
const hind = (hip: XY, knee: XY, ankle: XY, t: number, s: number, fl: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: s,
    fill: 'base',
    foot: 'sole',
    footFill: 'second',
    footLen: fl,
    claws: 'extra',
  });

/** A forearm held at the chest with the charcoal paw drooping and three pale claws. */
const arm = (sh: XY, el0: XY, paw: XY, r: number, ang = 100) => [
  ca('base', sh[0], sh[1], el0[0], el0[1], r, r * 0.85),
  sub(ca('base', el0[0], el0[1], paw[0], paw[1], r * 0.85, r * 0.75), 0.45),
  sub(el('second', paw[0] + 2, paw[1] + r * 0.5, r * 0.9, r * 1.1, 10), 0.45),
  ...claws(
    'extra',
    [
      [paw[0] + r * 0.3, paw[1] + r * 1.4],
      [paw[0] + r * 1.2, paw[1] + r * 1.2],
    ],
    10,
    ang,
    0.2,
  ),
];

/** The parasol tail: a bushy banded plume along `pts`, its rim fringed with yellow spark tips. */
const parasol = (pts: [number, number, number][], tips: [XY, XY, number, number][]) => [
  pa('base', tube(pts)),
  ...tips.map(([b, t, n, w]) => sub(tuft('accent', b, t, n, w, false), 0.45)),
];

/** Head: skull, a white eye ring, a blunt muzzle with a charcoal nose, a small round ear. */
function head(c: XY, r: number, mz: [number, number, number, number, number], ring: XY) {
  const [x, y] = c;
  return [
    ci('base', x, y, r),
    sub(tuft('base', [x - r * 0.6, y + r * 0.5], [x - r * 1.05, y + r * 0.95], 3, r * 0.8, false), 0.45),
    mk(el('extra', ring[0], ring[1], r * 0.42, r * 0.34, -6)),
    ...muzzle('extra', mz[0], mz[1], mz[2], mz[3], { nose: 'second', rot: mz[4] }),
  ];
}

const grizzpark = form({
  id: 'grizzpark',
  family,
  batch: 'P05',
  plan: 'biped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'tail1',
      0,
      { ...fur, role: 'hook' },
      ...parasol(
        [
          [-22, -46, 12],
          [-62, -70, 22],
          [-90, -122, 32],
          [-88, -184, 34],
          [-60, -226, 28],
          [-22, -240, 16],
        ],
        [
          [[-118, -150], [-150, -158], 3, 50],
          [[-104, -206], [-130, -232], 3, 44],
          [[-50, -248], [-42, -280], 3, 40],
        ],
      ),
      lw('M-66 -96Q-82 -140 -80 -186', 0.7),
      mk(pa('second', 'M-112 -112C-96 -122 -76 -124 -60 -118L-64 -104C-78 -108 -94 -106 -108 -98Z')),
      mk(pa('second', 'M-120 -176C-104 -182 -84 -182 -64 -176L-66 -160C-84 -164 -100 -164 -118 -160Z')),
    ),
    pc('legF', 'legBN', 1, ...hind([-22, -58], [-6, -32], [-18, -14], 18, 13, 40)),
    pc('armF', 'armF', 1, ...arm([-4, -132], [14, -112], [26, -116], 8)),
    px(
      'body',
      'body',
      2,
      { belly: { fill: 'extra', depth: 0.14 } },
      el('base', -2, -96, 42, 58, 8),
      mk(pa('extra', 'M-38 -112Q-6 -128 30 -114L28 -104Q-6 -116 -38 -102Z')),
    ),
    pc('leg', 'legFN', 3, ...hind([8, -56], [30, -32], [18, -14], 20, 13, 44)),
    pc('arm', 'armN', 4, ...arm([16, -136], [36, -114], [50, -120], 9)),
    px('head', 'head', 6, fur, ...head([12, -170], 36, [52, -160, 24, 16, 10], [32, -180])),
    pc('ear', 'earN', 7, ...earLeaf('base', 'second', [-8, -196], [-8, -222], 22)),
  ],
  eyes: {
    style: 'round',
    at: [
      [26, -180],
      [40, -182],
    ],
    size: 22,
  },
  head: [12, -170],
  mouth: [72, -158],
  center: [-2, -96],
  motion: motion('sway', 'strike', 0.55, 0.04),
  anatomy: ['legs', 'hands', 'tail', 'claws'],
  hook: 'a bushy grizzled tail arched up behind like a furled parasol, its rim tipped with yellow static sparks',
  k: 0.84,
  dx: 20,
  dy: -2,
});

/** A leg up on tiptoe: haunch, shin, a raised charcoal foot with pale claws at the toe. */
const tiptoe = (hip: XY, knee: XY, ankle: XY, toe: XY, t: number, s: number) => [
  ...limb({ hip, knee, ankle, thigh: t, shin: s, fill: 'base', foot: 'none' }),
  sub(lf('second', ankle[0], ankle[1], toe[0], toe[1], 17, 2), 0.5),
  ...claws('extra', [[toe[0] - 2, toe[1] - 2]], 10, 20, 0.2),
];

/** A static spark tick: a small yellow bolt. */
const spark = (x: number, y: number) =>
  po('accent', x, y, x + 12, y - 12, x + 5, y - 12, x + 16, y - 26, x - 2, y - 9, x + 5, y - 9);

const grizzvolt = form({
  id: 'grizzvolt',
  family,
  batch: 'P05',
  plan: 'biped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'tail1',
      0,
      { ...fur, role: 'hook' },
      ...parasol(
        [
          [-22, -70, 12],
          [-52, -110, 20],
          [-66, -170, 26],
          [-58, -228, 30],
          [-24, -268, 32],
          [30, -280, 32],
          [76, -262, 26],
          [104, -230, 16],
        ],
        [
          [[-86, -222], [-118, -232], 3, 44],
          [[-40, -290], [-56, -310], 3, 40],
          [[80, -286], [102, -304], 3, 40],
          [[106, -230], [124, -204], 3, 30],
        ],
      ),
      lw('M-68 -150Q-72 -210 -36 -250Q10 -276 70 -258', 0.7),
      mk(pa('second', 'M-96 -190C-78 -198 -58 -198 -40 -190L-44 -174C-60 -180 -78 -180 -94 -174Z')),
      mk(pa('second', 'M-10 -306C-2 -290 2 -272 -2 -252L12 -250C16 -270 12 -290 6 -308Z')),
      mk(pa('second', 'M62 -294C60 -278 56 -262 48 -248L62 -242C70 -258 74 -276 76 -290Z')),
      spark(-128, -238),
      spark(120, -192),
    ),
    pc('legF', 'legBN', 1, ...tiptoe([-16, -72], [-6, -46], [-14, -24], [6, -4], 17, 12)),
    pc('armF', 'armF', 5, ...arm([4, -170], [34, -200], [54, -230], 11, 10)),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'extra', depth: 0.14 } },
      el('base', -4, -124, 34, 74, 4),
      mk(pa('extra', 'M-34 -170Q-8 -150 26 -114L16 -100Q-14 -138 -36 -152Z')),
    ),
    pc('leg', 'legFN', 4, ...tiptoe([10, -72], [26, -46], [18, -24], [40, -4], 19, 13)),
    pc('arm', 'armN', 7, ...arm([20, -168], [42, -146], [56, -152], 11)),
    px('head', 'head', 6, fur, ...head([16, -212], 30, [50, -202, 24, 20, 8], [32, -222])),
    pc('ear', 'earN', 7, ...earLeaf('base', 'second', [-4, -234], [-6, -254], 26)),
  ],
  eyes: {
    style: 'round',
    at: [
      [28, -222],
      [42, -224],
    ],
    size: 26,
  },
  head: [16, -212],
  mouth: [72, -202],
  center: [-4, -124],
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['legs', 'hands', 'tail', 'claws'],
  hook: 'the bushy grizzled tail swept up and over the head as an open parasol canopy, its rim crackling with spark tips',
  k: 0.75,
  dx: 0,
});

export default {
  provenance: provenance('content/families/grizzpark/brief.ts', 'P05', 3),
  arts: [grizzpark, grizzvolt],
} satisfies FormArtModule;
