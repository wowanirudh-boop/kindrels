import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lf,
  limb,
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

const family = 'guardkit';
/** Lemon-cream fur, charcoal mask and paws, electric-yellow static crest, white belly. */
const palette = { base: '#EFE2B4', second: '#34323B', accent: '#FFCF0A', extra: '#FFFBF0' };
type XY = [number, number];
const fur = { surface: 'fur' } as const;

/** A thin tail lying along the ground behind, with a charcoal tip. */
const tail = (pts: [number, number, number][], tip: [number, number, number, number]) => [
  pa('base', tube(pts)),
  sub(lf('second', tip[0], tip[1], tip[2], tip[3], 12, 1), 0.45),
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
const arm = (sh: XY, el0: XY, paw: XY, r: number) => [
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
    100,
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
          [-26, -56, 12],
          [-50, -24, 10],
          [-86, -10, 8],
          [-120, -10, 6],
        ],
        [-102, -10, -130, -9],
      ),
    ),
    pc('legF', 'legBN', 1, ...hind([-22, -64], [-8, -34], [-22, -14], 18, 12, 44)),
    pc('armF', 'armF', 1, ...arm([0, -156], [20, -134], [32, -140], 9)),
    px(
      'crest',
      'crest',
      2,
      { role: 'hook' },
      ...crest([
        [[-26, -168], [-66, -186], 3, 30],
        [[-16, -190], [-54, -222], 4, 36],
        [[4, -216], [-16, -258], 5, 42],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'extra', depth: 0.14 } },
      el('base', -4, -118, 36, 76, 6),
      sub(tuft('base', [-36, -150], [-56, -132], 3, 28, false), 0.45),
    ),
    pc('leg', 'legFN', 4, ...hind([8, -62], [30, -36], [18, -14], 20, 12, 48)),
    pc('arm', 'armN', 5, ...arm([20, -158], [42, -136], [56, -142], 10)),
    px(
      'head',
      'head',
      6,
      fur,
      ...head(
        [14, -196],
        32,
        [50, -188, 24, 14, 8],
        'M8 -214L50 -216L48 -192L38 -186L44 -180L22 -156L28 -176L14 -178L20 -190L8 -196Z',
      ),
    ),
    pc('ear', 'earN', 7, lf('second', -14, -190, -2, -210, 16, -5)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [24, -200],
      [38, -202],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [14, -196],
  mouth: [72, -186],
  center: [-6, -114],
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['legs', 'hands', 'tail', 'claws'],
  hook: 'a tall crackling crest of static-raised fur from crown to shoulders, and a lightning-bolt dark mask',
  k: 0.9,
  dx: 8,
  dy: -2,
});

export default {
  provenance: provenance('content/families/guardkit/brief.ts', 'P05', 1),
  arts: [guardkit, guardvolt],
} satisfies FormArtModule;
