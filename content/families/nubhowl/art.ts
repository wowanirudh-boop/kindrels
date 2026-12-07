import type { FormArtModule, PaletteSlot, Prim } from '../../../src/contracts/art';
import {
  ci,
  el,
  form,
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

const family = 'nubhowl';
/** Mahogany-plum fur, pale peach face skin, a tawny throat sac, plum-black palms, soles and mouth. */
const palette = { base: '#9A3D52', second: '#EBC3A8', accent: '#E9AE78', extra: '#3A2632' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const r = Math.round;

/** A long arm: upper arm, forearm and a dark palm flat on the ground with finger seams. */
const arm = (sh: XY, elb: XY, wr: XY, t: number, fill: PaletteSlot = 'base') =>
  limb({
    hip: sh,
    knee: elb,
    ankle: wr,
    thigh: t,
    shin: t * 0.78,
    fill,
    haunch: false,
    foot: 'paw',
    footFill: 'extra',
    footLen: t * 2.8,
    toes: 4,
  });

/** A crouched hind leg: thigh, shin and a long dark grasping foot. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.66,
    fill: 'base',
    foot: 'paw',
    footFill: 'extra',
    footLen: t * 2.4,
    toes: 3,
  });

/** A prehensile tail curling at the tip, with a bare grip pad on the inner curl. */
const tail = (pts: [number, number, number][]): Prim[] => {
  const e = pts[pts.length - 2] as [number, number, number];
  return [pa('base', tube(pts)), mk(ci('extra', e[0], e[1], Math.max(6.5, e[2] * 0.7)))];
};

/** Round head with a dark face mask, a crown tuft, a small ear and a jutting dark muzzle. */
const head = (x: number, y: number, h: number, rot: number, open = false): Prim[] => {
  const mx = x + h * 0.88 * Math.cos((rot * Math.PI) / 180) + 2;
  const my = y + h * 0.5 + rot * 0.55;
  const out: Prim[] = [
    ci('base', x, y, h),
    mk(el('second', r(x + h * 0.42), r(y + h * 0.08), r(h * 0.62), r(h * 0.72), rot * 0.3)),
    sub(tuft('base', [x - h * 0.3, y - h * 0.8], [x - h * 0.75, y - h * 1.4], 3, h * 0.9), 0.5),
    sub(ci('second', r(x - h * 0.28), r(y + h * 0.05), r(h * 0.24)), 0.45),
    lw(
      `M${r(x - h * 0.36)} ${r(y - h * 0.08)}Q${r(x - h * 0.16)} ${r(y)} ${r(x - h * 0.3)} ${r(y + h * 0.18)}`,
      0.6,
    ),
    ...muzzle('second', r(mx), r(my), r(h * 0.44), r(h * 0.33), { rot, mouth: !open, nose: 'extra' }),
    lw(
      `M${r(x + h * 0.1)} ${r(y - h * 0.42)}Q${r(x + h * 0.48)} ${r(y - h * 0.62)} ${r(x + h * 0.86)} ${r(y - h * 0.4)}`,
      0.8,
    ),
  ];
  if (open) out.push(sub(el('extra', r(mx + h * 0.16), r(my - h * 0.02), r(h * 0.2), r(h * 0.26), rot), 0.4));
  return out;
};

/** The hook: an inflated tawny throat pouch hanging from the chin, a plum beard fringing it behind. */
const sac = (x: number, y: number, rx: number, ry: number, beard: number): Prim[] => [
  sub(tuft('base', [x - rx * 0.55, y + ry * 0.2], [x - rx * 0.85, y + ry + beard], 4, rx * 1.1), 0.5),
  pa(
    'accent',
    `M${r(x - rx * 0.45)} ${r(y - ry)}C${r(x - rx * 1.2)} ${r(y - ry * 0.3)} ${r(x - rx * 0.95)} ${r(y + ry)} ${r(x)} ${r(y + ry)}C${r(x + rx * 1.05)} ${r(y + ry)} ${r(x + rx * 1.2)} ${r(y - ry * 0.35)} ${r(x + rx * 0.45)} ${r(y - ry)}Z`,
  ),
  lw(
    `M${r(x - rx * 0.5)} ${r(y - ry * 0.5)}Q${r(x)} ${r(y - ry * 0.78)} ${r(x + rx * 0.55)} ${r(y - ry * 0.55)}`,
    0.6,
  ),
];

/** Long fur hanging from a body edge: `n` locks along x0..x1 at y, each `len` long. */
const fringe = (x0: number, x1: number, y: number, n: number, len: number, slope = 0): Prim[] => {
  const out: Prim[] = [];
  const step = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const x = x0 + step * (i + 0.5);
    const yy = y + slope * i;
    out.push(sub(tuft('base', [x, yy - 8], [x - 8, yy + len], 3, step * 1.1), 0.5));
  }
  return out;
};

const nubhowl = form({
  id: 'nubhowl',
  family,
  plan: 'climber',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('armF', 'armF', 1, ...arm([2, -128], [16, -78], [26, -18], 12)),
    pc('legsF', 'legBF', 1, ...leg([-34, -60], [0, -66], [-10, -18], 16)),
    pc(
      'tail',
      'tail1',
      2,
      ...tail([
        [-52, -54, 12],
        [-92, -48, 11],
        [-120, -78, 10],
        [-116, -122, 9],
        [-92, -136, 8],
        [-78, -118, 7],
        [-90, -104, 6],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -16, -92, 48, 60, -12),
      lw('M-40 -120Q-30 -110 -36 -96', 0.6),
      lw('M-52 -86Q-42 -76 -48 -62', 0.6),
    ),
    pc('legs', 'legBN', 4, ...leg([-22, -54], [18, -56], [8, -18], 19)),
    pc('arm', 'armN', 5, ...arm([10, -124], [30, -76], [40, -18], 13)),
    px('sac', 'jaw', 6, { surface: 'glossy', role: 'hook' }, ...sac(64, -122, 28, 25, 26)),
    px('head', 'head', 7, fur, ...head(28, -170, 45, -4)),
  ],
  eyes: {
    style: 'round',
    at: [
      [46, -176],
      [70, -178],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [28, -170],
  mouth: [74, -152],
  center: [-16, -92],
  motion: motion('sway', 'pounce', 0.5, 0.03),
  anatomy: ['legs', 'tail', 'hands', 'jaws'],
  hook: 'a small tawny throat sac under the chin with a plum beard fringe',
  batch: 'P10',
  k: 0.98,
  dx: 6,
});

const nubbellow = form({
  id: 'nubbellow',
  family,
  plan: 'climber',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('armF', 'armF', 1, ...arm([28, -132], [42, -80], [36, -18], 13)),
    pc('legsF', 'legBF', 1, ...leg([-70, -114], [-42, -70], [-64, -18], 18)),
    pc(
      'tail',
      'tail1',
      2,
      ...tail([
        [-80, -128, 13],
        [-112, -146, 12],
        [-126, -184, 10],
        [-108, -212, 9],
        [-84, -208, 8],
        [-82, -188, 7],
        [-94, -182, 6],
      ]),
    ),
    px('body', 'body', 3, fur, el('base', -16, -128, 74, 44, -10), ...fringe(-74, 26, -98, 4, 26, 3)),
    pc('legs', 'legBN', 4, ...leg([-56, -108], [-24, -64], [-46, -18], 20)),
    pc('arm', 'armN', 5, ...arm([48, -138], [66, -86], [62, -18], 15)),
    px('sac', 'jaw', 6, { surface: 'glossy', role: 'hook' }, ...sac(100, -112, 34, 30, 32)),
    px('head', 'head', 7, fur, ...head(82, -160, 36, 2)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [93, -167],
      [114, -169],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [82, -160],
  mouth: [118, -138],
  center: [-16, -128],
  motion: motion('sway', 'pounce', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'hands', 'jaws'],
  hook: 'a swollen tawny throat sac with a longer beard, on a four-limbed walker',
  batch: 'P10',
  k: 0.88,
  dx: 2,
});

const nubthunder = form({
  id: 'nubthunder',
  family,
  plan: 'climber',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'tail',
      'tail1',
      1,
      ...tail([
        [-40, -62, 15],
        [-86, -50, 14],
        [-122, -78, 12],
        [-126, -126, 10],
        [-104, -152, 9],
        [-82, -140, 8],
        [-90, -122, 7],
      ]),
    ),
    pc('legsF', 'legBF', 1, ...leg([-30, -72], [8, -66], [-6, -18], 22)),
    pc('armF', 'armF', 2, ...arm([2, -170], [40, -112], [52, -18], 15)),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -16, -120, 56, 80, -14),
      lw('M-18 -96Q-8 -84 -16 -70', 0.6),
      lw('M-44 -150Q-34 -140 -40 -126', 0.6),
    ),
    pc('legs', 'legBN', 4, ...leg([-14, -66], [28, -58], [16, -18], 25)),
    pc('arm', 'armN', 5, ...arm([18, -164], [62, -110], [84, -18], 17)),
    px(
      'mane',
      'body',
      6,
      { ...fur, role: 'feature' },
      sub(tuft('base', [-2, -200], [-40, -150], 3, 34), 0.5),
      sub(tuft('base', [-30, -176], [-66, -124], 3, 34), 0.5),
      sub(tuft('base', [-46, -144], [-80, -96], 3, 30), 0.5),
    ),
    px('sac', 'jaw', 7, { surface: 'glossy', role: 'hook' }, ...sac(64, -150, 44, 40, 36)),
    px('head', 'head', 8, fur, ...head(26, -210, 36, -28, true)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [34, -220],
      [56, -226],
    ],
    size: 22,
    iris: 'accent',
    tilt: -0.2,
  },
  head: [26, -210],
  mouth: [64, -228],
  center: [-16, -120],
  motion: motion('sway', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'hands', 'jaws'],
  hook: 'a huge resonant throat sac and beard, head thrown back mid-howl',
  batch: 'P10',
  k: 0.9,
  dx: 2,
});

export default {
  provenance: provenance('content/families/nubhowl/brief.ts', 'P10', 1),
  arts: [nubhowl, nubbellow, nubthunder],
} satisfies FormArtModule;
