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
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

type XY = [number, number];
const family = 'kelpup';
/** Slate sea-blue fur, a cream face and chest, kelp olive fronds, a dark nose and pebble. */
const palette = { base: '#5C7891', second: '#EFE3C8', accent: '#9A8C2C', extra: '#535A68' };
const fur = { surface: 'fur' } as const;

/** An otter head: a round skull, a cream face mask, a muzzle with a dark nose, a small round ear. */
const head = (x: number, y: number, r: number) => [
  ci('base', x - r * 0.62, y - r * 0.62, r * 0.3),
  mk(ci('second', x - r * 0.6, y - r * 0.6, r * 0.17)),
  ci('base', x, y, r),
  mk(el('second', x + r * 0.42, y + r * 0.34, r * 0.78, r * 0.6, -8)),
  ...muzzle('second', x + r * 0.82, y + r * 0.3, r * 0.44, r * 0.32, { nose: 'extra', rot: -6 }),
];

/** A kelp frond: a float bladder on the fur, then a long wavy ribbon blade with a midrib. */
function frond(a: XY, ang: number, len: number, w: number, wave = 1) {
  const t = (ang * Math.PI) / 180;
  const pts: [number, number, number][] = [];
  for (let i = 0; i <= 5; i++) {
    const u = (i / 5) * len;
    const v = Math.sin((i / 5) * Math.PI * 1.6) * w * 0.7 * wave;
    pts.push([
      a[0] + Math.cos(t) * u - Math.sin(t) * v,
      a[1] + Math.sin(t) * u + Math.cos(t) * v,
      Math.max(5.5, w * Math.sin(0.25 + (i / 5) * 2.6)),
    ]);
  }
  const mid = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${Math.round(x)} ${Math.round(y)}`).join('');
  return [
    pa('accent', tube(pts)),
    lw(mid.slice(0, mid.lastIndexOf('L')), 0.55),
    sub(ci('accent', a[0], a[1], Math.max(7, w * 0.6)), 0.45),
  ];
}

/** A webbed hind leg: haunch, shin and a long flat sole with four toe seams. */
const hind = (hip: XY, knee: XY, ankle: XY, t: number, len: number) =>
  limb({ hip, knee, ankle, thigh: t, shin: t * 0.6, fill: 'base', foot: 'sole', footLen: len, toes: 4 });

/** A flat rudder tail: a paddle with two seams. */
const rudder = (a: XY, b: XY, w: number, bend: number) => [
  lf('base', a[0], a[1], b[0], b[1], w, bend),
  lw(`M${a[0] + (b[0] - a[0]) * 0.3} ${a[1] + (b[1] - a[1]) * 0.3}l${-w * 0.2} ${w * 0.3}`, 0.6),
  lw(`M${a[0] + (b[0] - a[0]) * 0.6} ${a[1] + (b[1] - a[1]) * 0.6}l${-w * 0.2} ${w * 0.3}`, 0.6),
];

/** A forearm ending in a paw with short claws. */
const arm = (s: XY, e: XY, r: number, clawLen = 0) => [
  ca('base', s[0], s[1], e[0], e[1], r, r * 0.85),
  sub(el('base', e[0] + r * 0.3, e[1], r, r * 0.8), 0.5),
  ...(clawLen
    ? claws(
        'second',
        [
          [e[0] + r * 1.1, e[1] - r * 0.4],
          [e[0] + r * 1.2, e[1] + r * 0.2],
          [e[0] + r * 0.9, e[1] + r * 0.7],
        ],
        clawLen,
        30,
        0.4,
      )
    : []),
];

const pebble = (x: number, y: number, rx: number, ry: number) => [
  el('extra', x, y, rx, ry, -10),
  lw(`M${x - rx * 0.5} ${y - ry * 0.2}Q${x} ${y - ry * 0.6} ${x + rx * 0.4} ${y - ry * 0.3}`, 0.6),
];

const kelpup = form({
  id: 'kelpup',
  family,
  plan: 'biped',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    pc('tail', 'tail1', 1, ...rudder([-56, -30], [-108, -14], 26, 6)),
    pc('footF', 'legBN', 1, sub(el('base', 58, -14, 24, 11, -8), 0.5)),
    px('body', 'body', 2, fur, el('base', -10, -72, 62, 66, -18), mk(el('second', 14, -76, 40, 52, -24))),
    pc('leg', 'legFN', 3, ...hind([-14, -44], [18, -34], [34, -16], 22, 46)),
    pc('head', 'head', 4, ...head(40, -138, 46)),
    px(
      'kelp',
      'crest',
      3,
      { role: 'hook' },
      ...frond([12, -170], 215, 56, 12),
      ...frond([2, -158], 180, 50, 11, -1),
    ),
    pc('arms', 'armN', 6, ca('base', 4, -104, 34, -100, 12, 10), ca('base', 20, -92, 50, -66, 12, 10)),
    px('pebble', 'armF', 7, { surface: 'stone', role: 'feature' }, ...pebble(58, -86, 24, 19)),
    pc('paws', 'armN', 8, sub(el('base', 40, -100, 12, 10), 0.5), sub(el('base', 56, -66, 13, 10), 0.5)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [50, -150],
      [74, -152],
    ],
    size: 24,
  },
  head: [40, -138],
  mouth: [80, -124],
  center: [-10, -72],
  motion: motion('bob', 'lunge', 0.5, 0.035),
  anatomy: ['legs', 'hands', 'tail', 'jaws'],
  hook: 'kelp fronds with float bladders growing from the crown of its fur',
});

const kelpaddle = form({
  id: 'kelpaddle',
  family,
  plan: 'biped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px('tail', 'tail1', 1, { role: 'feature' }, ...rudder([-30, -56], [-124, -12], 34, 10)),
    pc('legF', 'legBN', 1, ...hind([-2, -64], [-10, -34], [-4, -14], 20, 42)),
    px('body', 'body', 2, fur, el('base', 0, -104, 48, 66, 8), mk(el('second', 22, -104, 28, 54, 8))),
    pc('leg', 'legFN', 3, ...hind([12, -66], [18, -34], [24, -14], 20, 46)),
    pc('armF', 'armF', 3, ...arm([-6, -138], [-30, -110], 11)),
    pc('head', 'head', 4, ...head(30, -186, 40)),
    px(
      'kelp',
      'crest',
      3,
      { role: 'hook' },
      ...frond([14, -214], 215, 64, 13),
      ...frond([4, -202], 185, 64, 12, -1),
      ...frond([0, -186], 150, 50, 11),
    ),
    pc('arm', 'armN', 6, ca('base', 20, -142, 58, -122, 13, 11)),
    px('pebble', 'armN', 7, { surface: 'stone' }, ...pebble(74, -118, 18, 14)),
    pc('paw', 'armN', 8, sub(el('base', 62, -124, 13, 10), 0.5)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [40, -196],
      [60, -198],
    ],
    size: 22,
  },
  head: [30, -186],
  mouth: [66, -174],
  center: [0, -104],
  motion: motion('sway', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'hands', 'tail', 'jaws'],
  hook: 'standing on webbed feet, kelp fronds on its crown and a long flat rudder tail',
  k: 0.9,
  dx: 8,
});

const kelpwarden = form({
  id: 'kelpwarden',
  family,
  plan: 'biped',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    px('tail', 'tail1', 1, { role: 'feature' }, ...rudder([-30, -64], [-136, -14], 40, 12)),
    px(
      'mane',
      'crest',
      3.5,
      { role: 'hook' },
      ...frond([12, -240], 210, 70, 12),
      ...frond([2, -226], 175, 78, 12, -1),
      ...frond([-8, -208], 140, 90, 12),
    ),
    pc('legF', 'legBN', 2, ...hind([-14, -70], [-24, -38], [-16, -14], 24, 48)),
    pc('armF', 'armF', 2, ...arm([-16, -160], [-40, -112], 16, 12)),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', 2, -118, 62, 78, 6),
      mk(el('second', 30, -120, 34, 62, 6)),
      sub(tuft('base', [-20, -168], [-46, -140], 3, 34), 0.45),
    ),
    pc('leg', 'legFN', 4, ...hind([10, -72], [18, -38], [24, -14], 24, 52)),
    pc('head', 'head', 5, ...head(26, -206, 40)),
    pc('arm', 'armN', 7, ca('base', 26, -166, 62, -128, 22, 19), ...arm([62, -128], [84, -168], 19, 15)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [36, -216],
      [56, -218],
    ],
    size: 22,
  },
  head: [26, -206],
  mouth: [62, -194],
  center: [0, -116],
  motion: motion('sway', 'slam', 0.35, 0.025),
  anatomy: ['legs', 'hands', 'tail', 'jaws', 'claws'],
  hook: 'a tall otter guardian with a cascading mane of living kelp and heavy clawed forearms',
  k: 0.84,
  dx: 8,
});

export default {
  provenance: provenance('content/families/kelpup/brief.ts', 'P07', 1),
  arts: [kelpup, kelpaddle, kelpwarden],
} satisfies FormArtModule;
