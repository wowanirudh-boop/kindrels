import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  claws,
  el,
  form,
  lf,
  ln,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'dauntfang';
/** Jade scales, pale lime belly, ivory horn and claws, deep teal stripes and plates. */
const palette = { base: '#3D8F6A', second: '#E4ECC4', accent: '#F0DDA8', extra: '#1F4F48' };
type XY = [number, number];
type T = [number, number, number];

/**
 * A raptor hind leg: a heavy haunch, the shin back to the raised hock, a long metatarsus down to the
 * ball of the foot, toes forward along the ground, and the raised ivory sickle claw.
 */
function hindLeg(hip: XY, knee: XY, hock: XY, ball: XY, t: number, near: boolean) {
  const [mx, my] = [(hip[0] + knee[0]) / 2, (hip[1] + knee[1]) / 2];
  const len = Math.hypot(knee[0] - hip[0], knee[1] - hip[1]);
  const ang = (Math.atan2(knee[1] - hip[1], knee[0] - hip[0]) * 180) / Math.PI;
  const toeX = ball[0] + t * 0.55;
  return [
    ca('base', knee[0], knee[1], hock[0], hock[1], t * 0.55, t * 0.42),
    sub(ca('base', hock[0], hock[1], ball[0], ball[1], t * 0.42, t * 0.36), 0.45),
    sub(el('base', toeX, -t * 0.3, t * 0.8, t * 0.3), 0.5),
    ...(near ? [lw(`M${toeX + t * 0.3} ${-t * 0.55}L${toeX + t * 0.36} -2`, 0.7)] : []),
    sub(el('base', Math.round(mx), Math.round(my), Math.round(len / 2 + t * 0.45), t, Math.round(ang)), 0.55),
    ...(near
      ? claws(
          'accent',
          [
            [toeX + t * 0.78, -t * 0.34],
            [toeX + t * 0.5, -t * 0.24],
          ],
          t * 0.5,
          0,
          0.4,
        )
      : []),
    ...claws('accent', [[ball[0] + t * 0.15, -t * 0.5]], t * 1.0, -72, 0.6),
  ];
}

/** A small clawed forearm tucked under the chest. */
const arm = (sh: XY, el2: XY, hand: XY, r: number) => [
  ca('base', sh[0], sh[1], el2[0], el2[1], r, r * 0.8),
  sub(ca('base', el2[0], el2[1], hand[0], hand[1], r * 0.8, r * 0.7), 0.45),
  ...claws(
    'accent',
    [
      [hand[0], hand[1] - 2],
      [hand[0] - 3, hand[1] + 5],
    ],
    r * 1.3,
    70,
    0.35,
  ),
];

/** The raptor head: long skull, a pale jaw with a mouth seam and a fang, a nostril. */
const head = (x: number, y: number, s: number) => [
  el('base', x, y, s, s * 0.6, -6),
  sub(el('base', x + s * 0.85, y + s * 0.1, s * 0.6, s * 0.34, -4), 0.5),
  sub(el('second', x + s * 0.5, y + s * 0.4, s * 0.78, s * 0.2, -3), 0.45),
  ln(`M${x + s * 1.38} ${y + s * 0.16}Q${x + s * 0.8} ${y + s * 0.42} ${x + s * 0.05} ${y + s * 0.3}`),
  sub(lf('accent', x + s * 1.05, y + s * 0.24, x + s * 1.0, y + s * 0.66, Math.max(13, s * 0.4), 0), 0.4),
  lw(`M${x + s * 1.26} ${y - s * 0.12}L${x + s * 1.34} ${y - s * 0.04}`, 0.7),
];

/** Swept-back ivory horns over the brow: curved tubes ending in sharp points, with growth rings. */
const horn = (x: number, y: number, s: number) => {
  const tip: XY = [x - s, y - s * 0.62];
  return [
    pa(
      'accent',
      tube([
        [x, y, 8],
        [x - s * 0.5, y - s * 0.2, 7],
        [tip[0], tip[1], 6.8],
      ]),
    ),
    lf('accent', tip[0] + 4, tip[1] + 3, tip[0] - s * 0.22, tip[1] - s * 0.2, 14, 0),
  ];
};
const horns = (x: number, y: number, s: number) => [
  ...horn(x - 6, y + 2, s * 0.78),
  ...horn(x, y, s),
  lw(`M${x - s * 0.36} ${y - s * 0.04}L${x - s * 0.3} ${y - s * 0.24}`, 0.6),
];

/** Neck and body with a long counterbalance tail, as one tube. */
const torso = (pts: T[]) => pa('base', tube(pts));

const dauntfang = form({
  id: 'dauntfang',
  family,
  plan: 'theropod',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    pc('legsF', 'legBF', 1, ...hindLeg([-30, -112], [-46, -68], [-84, -40], [-100, -12], 27, false)),
    pc('armF', 'armF', 2, ...arm([36, -118], [50, -100], [62, -110], 9.5)),
    px(
      'body',
      'body',
      3,
      {
        belly: { fill: 'second', depth: 0.3 },
        marking: {
          kind: 'stripes',
          fill: 'extra',
          n: 5,
          size: 0.12,
          angle: 20,
          area: [0.12, 0.1, 0.62, 0.5],
        },
      },
      torso([
        [-154, -150, 10],
        [-128, -136, 17],
        [-94, -122, 27],
        [-50, -114, 38],
        [2, -118, 40],
        [42, -136, 24],
        [64, -156, 16],
        [80, -170, 16],
      ]),
    ),
    pc('legs', 'legBN', 4, ...hindLeg([-12, -112], [18, -66], [-8, -36], [8, -12], 30, true)),
    pc('arm', 'armN', 5, ...arm([46, -114], [60, -94], [74, -104], 9.5)),
    px('horns', 'earN', 6, { role: 'hook' }, ...horns(88, -186, 48)),
    pc('head', 'head', 7, ...head(100, -174, 34)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [102, -182],
      [119, -183],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [102, -174],
  mouth: [138, -162],
  center: [-20, -118],
  k: 0.775,
  dx: 10,
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'a jade raptor-dragon with swept ivory horns, a sickle claw and a long level tail',
  batch: 'p03',
});

/** A bony frill fanning up behind the skull, with ivory rays. */
const frill = (x: number, y: number, s: number) => {
  const tips: XY[] = [
    [x - s * 1.05, y - s * 0.35],
    [x - s * 0.8, y - s * 0.92],
    [x - s * 0.2, y - s * 1.15],
  ];
  const d = `M${x + s * 0.12} ${y}L${tips
    .map((t, i) => {
      const n = tips[i + 1];
      return n
        ? `${t[0]} ${t[1]}Q${(t[0] + n[0]) / 2 + s * 0.12} ${(t[1] + n[1]) / 2 + s * 0.14} `
        : `${t[0]} ${t[1]}`;
    })
    .join('')}Q${x + s * 0.1} ${y - s * 0.7} ${x + s * 0.3} ${y - s * 0.08}Z`;
  return [
    pa('accent', d),
    ...tips.map((t) => lw(`M${x} ${y - 4}L${t[0] * 0.8 + x * 0.2} ${t[1] * 0.8 + y * 0.2}`, 0.7)),
  ];
};

/** Armoured back plates along the spine: ivory-edged teal scutes with a seam. */
const plates = (pts: [number, number, number, number][]) =>
  pts.map(([x, y, s, a]) =>
    sub(lf('extra', x, y + s * 0.2, x + Math.cos(a) * s, y - Math.sin(a) * s * 1.2, s * 0.8, 0), 0.5),
  );

const dauntcrest = form({
  id: 'dauntcrest',
  family,
  plan: 'theropod',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    pc('legsF', 'legBF', 1, ...hindLeg([-34, -120], [-54, -74], [-92, -44], [-108, -14], 30, false)),
    pc('armF', 'armF', 2, ...arm([42, -126], [58, -106], [72, -118], 10)),
    px(
      'plates',
      'crest',
      2,
      { role: 'feature' },
      ...plates([
        [-130, -164, 20, 2.3],
        [-100, -152, 24, 2.1],
        [-64, -152, 28, 1.9],
        [-24, -158, 30, 1.8],
        [16, -156, 26, 1.7],
      ]),
    ),
    px('frill', 'crest', 3, { role: 'hook' }, ...frill(78, -200, 80)),
    px(
      'body',
      'body',
      4,
      {
        belly: { fill: 'second', depth: 0.3 },
        marking: {
          kind: 'stripes',
          fill: 'extra',
          n: 5,
          size: 0.12,
          angle: 20,
          area: [0.12, 0.1, 0.62, 0.5],
        },
      },
      torso([
        [-172, -164, 9],
        [-142, -148, 14],
        [-104, -132, 25],
        [-50, -122, 38],
        [6, -126, 40],
        [46, -146, 24],
        [66, -174, 18],
        [80, -192, 18],
      ]),
    ),
    pc('legs', 'legBN', 5, ...hindLeg([-14, -120], [20, -70], [-8, -38], [10, -14], 34, true)),
    pc('arm', 'armN', 6, ...arm([52, -122], [68, -100], [82, -112], 10)),
    pc('horns', 'earN', 7, ...horns(90, -212, 50)),
    pc('head', 'head', 8, ...head(102, -198, 36)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [104, -206],
      [122, -207],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [104, -198],
  mouth: [142, -184],
  center: [-20, -124],
  k: 0.72,
  dx: 14,
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'a tall teal bony frill fans behind the horned head, and armour plates run down the spine',
  batch: 'p03',
});

export default {
  provenance: provenance('content/families/dauntfang/brief.ts', 'p03', 1),
  arts: growingStages([dauntfang, dauntcrest], ['dauntjaw', 16, 0.9964, -6, 0, 'm']),
} satisfies FormArtModule;
