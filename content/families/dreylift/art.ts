import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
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

const family = 'dreylift';
/** Rufous fur, cream belly and muzzle, cloud-white membrane rim, dark eyes, nose and claws. */
const palette = { base: '#C65A3A', second: '#F3E3CF', accent: '#EEF4F8', extra: '#3B2622' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const rd = Math.round;

/** A rounded squirrel ear with a cream inner ear. */
const ear = (x: number, y: number, rx: number, ry: number, rot: number, inner = true) => {
  const out = [el('base', x, y, rx, ry, rot)];
  if (inner) out.push(mk(el('second', x + 1, y + 2, rx * 0.58, ry * 0.62, rot)));
  return out;
};

/** A small forepaw at the wrist with three dark claws pointing along `deg`. */
const paw = (x: number, y: number, r: number, deg: number) => [
  sub(el('base', x, y, r * 1.2, r * 0.9, deg), 0.5),
  ...claws(
    'extra',
    [
      [x + Math.cos((deg * Math.PI) / 180) * r, y + Math.sin((deg * Math.PI) / 180) * r - 3],
      [x + Math.cos((deg * Math.PI) / 180) * r, y + Math.sin((deg * Math.PI) / 180) * r + 3],
    ],
    10,
    deg,
    0.3,
  ),
];

/** The pale cartilage wrist spur bracing the membrane's leading edge. */
const spur = (w: XY, t: XY) => sub(lf('second', w[0], w[1], t[0], t[1], 11, 2), 0.45);

/** The squirrel head: skull, cream muzzle with nose and incisors, cheek tuft. */
const head = (x: number, y: number, r: number, rot: number) => [
  ci('base', x, y, r),
  ...muzzle('second', x + r * 0.78, y + r * 0.34, r * 0.5, r * 0.38, { nose: 'extra', rot }),
  sub(po('second', x + r * 0.86, y + r * 0.66, x + r * 1.18, y + r * 0.62, x + r * 1.02, y + r * 1.0), 0.4),
  sub(tuft('base', [x - r * 0.75, y - r * 0.1], [x - r * 1.2, y + r * 0.1], 3, r * 0.6), 0.45),
];

/** A flat rudder tail: a wide furred blade with fringe tufts and a midline. */
const tail = (a: XY, b: XY, w: number, bend: number) => [
  lf('base', a[0], a[1], b[0], b[1], w, bend),
  sub(
    tuft(
      'base',
      [a[0] + (b[0] - a[0]) * 0.7, a[1] + (b[1] - a[1]) * 0.7],
      [b[0] + (b[0] - a[0]) * 0.12, b[1] + (b[1] - a[1]) * 0.12],
      3,
      w * 0.6,
    ),
    0.45,
  ),
  lw(
    `M${a[0]} ${a[1]}Q${rd((a[0] + b[0]) / 2 + bend * 0.5)} ${rd((a[1] + b[1]) / 2)} ${rd(a[0] + (b[0] - a[0]) * 0.75)} ${rd(a[1] + (b[1] - a[1]) * 0.75)}`,
    0.6,
  ),
];

const leg = (hip: XY, knee: XY, ankle: XY, t: number, dir: 1 | -1 = 1, ground?: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.62,
    fill: 'base',
    foot: 'paw',
    claws: 'extra',
    dir,
    ground,
  });

const dreylift = form({
  id: 'dreylift',
  family,
  plan: 'chiropter',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear(42, -158, 12, 17, -20, false)),
    pc(
      'armsF',
      'armF',
      1,
      ca('base', 22, -94, 44, -58, 9, 8),
      sub(ca('base', 44, -58, 52, -22, 8, 7), 0.45),
      ...paw(58, -14, 9, 10),
    ),
    pc('legsF', 'legBF', 1, ...leg([-30, -62], [-12, -40], [-26, -14], 13)),
    px('tail', 'tail1', 2, fur, ...tail([-50, -74], [-122, -98], 40, -8)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.36 } },
      el('base', -6, -80, 56, 36, -22),
    ),
    px(
      'wing',
      'wingN',
      4,
      { ...fur, role: 'hook' },
      pa('base', 'M70 -40L30 -92L-46 -64L-54 -24Q-32 -4 -12 -22Q10 -4 30 -26Q50 -14 70 -40Z'),
      sub(
        pa(
          'second',
          'M-54 -24Q-32 -4 -12 -22Q10 -4 30 -26Q50 -14 70 -40L66 -50Q50 -26 30 -38Q10 -16 -12 -34Q-32 -16 -52 -36Z',
        ),
        0.4,
      ),
      lw('M-32 -26Q-24 -46 -14 -58', 0.6),
      lw('M10 -26Q14 -50 22 -70', 0.6),
      spur([66, -42], [86, -60]),
    ),
    pc('legs', 'legBN', 5, ...leg([-40, -58], [-20, -34], [-38, -12], 17)),
    pc(
      'arms',
      'armN',
      6,
      ca('base', 34, -92, 60, -60, 10, 9),
      sub(ca('base', 60, -60, 70, -24, 9, 8), 0.45),
      ...paw(76, -16, 10, 10),
    ),
    px('head', 'head', 7, fur, ...head(58, -124, 32, -14)),
    pc('ear', 'earN', 8, ...ear(56, -160, 13, 18, 12)),
  ],
  eyes: {
    style: 'round',
    at: [
      [62, -132],
      [82, -134],
    ],
    size: 26,
  },
  head: [58, -124],
  mouth: [88, -110],
  center: [-6, -80],
  motion: motion('breathe', 'pounce', 0.55, 0.035),
  anatomy: ['wings', 'jaws', 'legs', 'tail', 'claws'],
  hook: 'a young flying squirrel crouched on its forepaws, its furred gliding membrane folded along the flank from wrist to ankle',
  dx: 8,
  dy: -1.5,
  batch: 'p03',
});

/** A membrane rim of cloud-white fur along the free edge. */
const rim = (pts: [number, number, number][]) => sub(pa('accent', tube(pts)), 0.45);

const dreysail = form({
  id: 'dreysail',
  family,
  plan: 'chiropter',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      fur,
      pa('base', 'M78 -196L22 -138L-40 -134L-86 -190Q-44 -166 -4 -168Q40 -166 78 -196Z'),
      rim([
        [-84, -188, 6],
        [-44, -170, 7],
        [-4, -170, 7],
        [40, -170, 7],
        [76, -194, 6],
      ]),
      ca('base', 22, -138, 76, -192, 8, 6),
      ca('base', -40, -134, -84, -186, 8, 6),
      ...paw(80, -198, 9, -50),
      ...paw(-88, -192, 9, -130),
    ),
    pc('earF', 'earF', 1, ...ear(52, -158, 11, 15, -20, false)),
    px('tail', 'tail1', 2, fur, ...tail([-58, -118], [-122, -108], 42, -6)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.42 } },
      el('base', -6, -114, 58, 32, -6),
    ),
    px(
      'wing',
      'wingN',
      2,
      { ...fur, role: 'hook' },
      pa('base', 'M92 -44L30 -108L-40 -104L-98 -42Q-50 -66 -4 -64Q46 -66 92 -44Z'),
      rim([
        [-96, -44, 6],
        [-50, -62, 7.5],
        [-4, -62, 8],
        [46, -62, 7.5],
        [90, -46, 6],
      ]),
      lw('M-60 -84Q-10 -74 50 -82', 0.6),
    ),
    pc(
      'limbs',
      'armN',
      4,
      ca('base', 30, -106, 88, -48, 9, 7),
      ca('base', -38, -104, -94, -46, 10, 7),
      sub(el('base', -46, -98, 24, 15, 45), 0.5),
      sub(el('base', 40, -100, 18, 12, 45), 0.5),
      spur([88, -48], [108, -50]),
      spur([-94, -46], [-114, -48]),
      ...paw(92, -42, 10, 50),
      ...paw(-98, -40, 10, 130),
    ),
    px('head', 'head', 5, fur, ...head(70, -130, 30, -4)),
    pc('ear', 'earN', 6, ...ear(64, -162, 12, 16, 14)),
  ],
  eyes: {
    style: 'round',
    at: [
      [72, -138],
      [92, -139],
    ],
    size: 24,
  },
  head: [70, -130],
  mouth: [98, -116],
  center: [-6, -116],
  motion: motion('hover', 'swoop', 0.4, 0.04),
  anatomy: ['wings', 'jaws', 'tail', 'claws', 'floating'],
  hook: 'a broad gliding membrane spread wide between all four limbs, rimmed with cloud-white fur',
  k: 0.94,
  dx: 2,
  batch: 'p03',
});

export default {
  provenance: provenance('content/families/dreylift/brief.ts', 'p03', 1),
  arts: growingStages([dreylift, dreysail], ['dreyglide', 0, 1, 6, 0, 'm']),
} satisfies FormArtModule;
