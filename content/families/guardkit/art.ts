import type { FormArtModule } from '../../../src/contracts/art';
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
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'guardkit';
/** Lemon-cream fur, charcoal mask and paws, electric-yellow static crest, white belly. */
const palette = { base: '#EFE2B4', second: '#34323B', accent: '#FFCF0A', extra: '#FFFBF0' };
type XY = [number, number];
const fur = { surface: 'fur' } as const;

/** A thin tail lying along the ground behind, with a charcoal tip. */
const tail = (pts: [number, number, number][], tip: [number, number, number, number]) => [
  pa('base', tube(pts)),
  sub(lf('second', tip[0], tip[1], tip[2], tip[3], 13, 1), 0.45),
];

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

/** Static crest: spiky raised tufts in electric yellow, with a seam down the middle tuft. */
const crest = (tufts: [XY, XY, number, number][]) =>
  tufts.map(([b, t, n, w]) => tuft('accent', b, t, n, w, false));

/** Head: skull, a pointed white muzzle with a charcoal nose, a low round dark ear. */
function head(c: XY, r: number, mz: [number, number, number, number, number], mask: string) {
  const [x, y] = c;
  return [
    ci('base', x, y, r),
    sub(tuft('base', [x - r * 0.6, y + r * 0.5], [x - r * 1.05, y + r * 0.95], 3, r * 0.8, false), 0.45),
    mk(pa('second', mask)),
    ...muzzle('extra', mz[0], mz[1], mz[2], mz[3], { nose: 'second', rot: mz[4] }),
  ];
}

const guardkit = form({
  id: 'guardkit',
  family,
  batch: 'P05',
  plan: 'biped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'tail',
      'tail1',
      0,
      ...tail(
        [
          [-20, -48, 11],
          [-52, -22, 9],
          [-88, -12, 7],
          [-116, -10, 6],
        ],
        [-100, -10, -126, -9],
      ),
    ),
    pc('legF', 'legBN', 1, ...hind([-22, -58], [-6, -32], [-18, -14], 18, 11, 40)),
    pc('armF', 'armF', 1, ...arm([-4, -132], [14, -112], [26, -116], 8)),
    px('body', 'body', 2, { belly: { fill: 'extra', depth: 0.14 } }, el('base', -2, -96, 42, 58, 8)),
    pc('leg', 'legFN', 3, ...hind([8, -56], [30, -32], [18, -14], 20, 11, 44)),
    pc('arm', 'armN', 4, ...arm([16, -136], [36, -114], [50, -120], 9)),
    px('crest', 'crest', 5, { role: 'hook' }, ...crest([[[2, -194], [-22, -232], 4, 40]])),
    px(
      'head',
      'head',
      6,
      fur,
      ...head(
        [12, -170],
        36,
        [50, -160, 26, 15, 10],
        'M10 -190Q30 -202 50 -190Q56 -176 44 -164Q34 -156 22 -140Q12 -156 8 -170Q6 -184 10 -190Z',
      ),
    ),
    pc('ear', 'earN', 7, lf('second', -18, -166, -6, -186, 16, -5)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [22, -176],
      [38, -178],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [12, -170],
  mouth: [72, -158],
  center: [-2, -96],
  motion: motion('sway', 'strike', 0.55, 0.04),
  anatomy: ['legs', 'hands', 'tail', 'claws'],
  hook: 'a small crest of static-raised yellow fur on the crown of an upright pup',
  k: 0.97,
  dx: 8,
  dy: -2,
});

/** A leg up on tiptoe: haunch, shin, a raised charcoal foot with pale claws at the toe. */
const tiptoe = (hip: XY, knee: XY, ankle: XY, toe: XY, t: number, s: number) => [
  ...limb({ hip, knee, ankle, thigh: t, shin: s, fill: 'base', foot: 'none' }),
  sub(lf('second', ankle[0], ankle[1], toe[0], toe[1], 15, 2), 0.5),
  ...claws('extra', [[toe[0] - 2, toe[1] - 2]], 10, 20, 0.2),
];

/** A static spark tick: a small yellow bolt at a crest tip. */
const spark = (x: number, y: number) =>
  po('accent', x, y, x + 9, y - 9, x + 4, y - 9, x + 12, y - 19, x - 1, y - 7, x + 4, y - 7);

const guardvolt = form({
  id: 'guardvolt',
  family,
  batch: 'P05',
  plan: 'biped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'tail',
      'tail1',
      0,
      ...tail(
        [
          [-24, -76, 12],
          [-44, -48, 10],
          [-56, -22, 8],
          [-76, -10, 7],
          [-102, -10, 6],
        ],
        [-88, -10, -112, -9],
      ),
    ),
    pc('legF', 'legBN', 1, ...tiptoe([-16, -72], [-6, -46], [-14, -24], [6, -7], 17, 10)),
    pc('armF', 'armF', 5, ...arm([4, -170], [34, -206], [52, -242], 9, 10)),
    px(
      'crest',
      'crest',
      2,
      { role: 'hook' },
      ...crest([
        [[-24, -176], [-64, -194], 3, 30],
        [[-14, -200], [-52, -234], 4, 36],
        [[6, -230], [-12, -270], 5, 42],
      ]),
      spark(-70, -192),
      spark(-58, -228),
      spark(-34, -252),
    ),
    px(
      'body',
      'body',
      3,
      {
        belly: { fill: 'extra', depth: 0.14 },
      },
      el('base', -4, -124, 34, 74, 4),
      lw('M-38 -150Q-28 -144 -20 -150', 1.2),
      lw('M-38 -134Q-28 -128 -20 -134', 1.2),
      lw('M-36 -118Q-28 -112 -20 -118', 1.2),
      lw('M10 -156Q20 -150 28 -156', 0.6),
      lw('M12 -134Q22 -128 30 -134', 0.6),
      lw('M10 -112Q20 -106 28 -112', 0.6),
    ),
    pc('leg', 'legFN', 4, ...tiptoe([10, -72], [26, -46], [18, -24], [40, -7], 19, 11)),
    pc('arm', 'armN', 7, ...arm([20, -168], [42, -146], [56, -152], 10)),
    px(
      'head',
      'head',
      6,
      fur,
      ...head(
        [16, -212],
        30,
        [52, -204, 23, 13, 8],
        'M10 -230L52 -232L50 -208L40 -202L46 -196L24 -172L30 -192L16 -194L22 -206L10 -212Z',
      ),
    ),
    pc('ear', 'earN', 7, lf('second', -12, -206, 0, -226, 16, -5)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [26, -216],
      [40, -218],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [16, -212],
  mouth: [72, -202],
  center: [-4, -124],
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['legs', 'hands', 'tail', 'claws'],
  hook: 'a tall crackling crest of static-raised fur from crown to shoulders with spark ticks, and a lightning-bolt dark mask',
  k: 0.86,
  dx: 12,
});

export default {
  provenance: provenance('content/families/guardkit/brief.ts', 'P05', 2),
  arts: [guardkit, guardvolt],
} satisfies FormArtModule;
