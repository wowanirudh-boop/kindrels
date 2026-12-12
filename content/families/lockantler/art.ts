import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  form,
  lf,
  limb,
  lw,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  shingles,
  sub,
  tuft,
} from '../../art/plans/kit';

type XY = [number, number];
const family = 'lockantler';
/** Iron-grey coat, slate mane and legs, bright steel tines and plates, brass rivets. */
const palette = { base: '#7E8EA3', second: '#3C4554', accent: '#D3DCE6', extra: '#C2953E' };
const fur = { surface: 'fur' } as const;
const r1 = (v: number) => Math.round(v * 10) / 10;

const hoofLeg = (
  hip: XY,
  knee: XY,
  ankle: XY,
  thigh: number,
  shin: number,
  fill: 'base' | 'second' = 'second',
) => limb({ hip, knee, ankle, thigh, shin, fill, foot: 'hoof', footFill: 'second' });

/**
 * A lance tine: a straight tapering steel spike from `a` to `b` (width w at the root) with two
 * ring bands near its root.
 */
function lance(a: XY, b: XY, w: number) {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const nx = -Math.sin(ang) * (w / 2);
  const ny = Math.cos(ang) * (w / 2);
  const at = (t: number): XY => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const ring = (t: number) => {
    const p = at(t);
    return lw(
      `M${r1(p[0] + nx * 0.9)} ${r1(p[1] + ny * 0.9)}L${r1(p[0] - nx * 0.9)} ${r1(p[1] - ny * 0.9)}`,
      0.7,
    );
  };
  const m = at(0.7);
  return [
    po(
      'accent',
      r1(a[0] + nx),
      r1(a[1] + ny),
      r1(m[0] + nx * 0.8),
      r1(m[1] + ny * 0.8),
      b[0],
      b[1],
      r1(m[0] - nx * 0.8),
      r1(m[1] - ny * 0.8),
      r1(a[0] - nx),
      r1(a[1] - ny),
    ),
    ring(0.18),
    ring(0.34),
  ];
}

/** The antler: a steel beam from the skull sweeping back and up, with lance tines pointing forward. */
function antler(root: XY, top: XY, tines: [number, number, number, number][], w: number) {
  return [
    ca('accent', root[0], root[1], top[0], top[1], w * 0.5, w * 0.38),
    ...tines.flatMap(([t, dx, dy, tw]) => {
      const p: XY = [root[0] + (top[0] - root[0]) * t, root[1] + (top[1] - root[1]) * t];
      return lance(p, [p[0] + dx, p[1] + dy], tw);
    }),
    sub(ci('extra', root[0], root[1], w * 0.55), 0.45),
  ];
}

const lockantler = form({
  id: 'lockantler',
  family,
  plan: 'ungulate',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'antlerF',
      'earF',
      0,
      { surface: 'metal', role: 'hook' },
      ...antler(
        [78, -232],
        [12, -268],
        [
          [0.45, 46, -48, 18],
          [1, 44, -50, 18],
        ],
        19,
      ),
    ),
    pc(
      'legsF',
      'legFF',
      1,
      ...hoofLeg([44, -118], [52, -66], [46, -16], 16, 10),
      ...hoofLeg([-80, -120], [-92, -68], [-80, -16], 18, 10),
    ),
    pc('tail', 'tail1', 2, lf('second', -102, -150, -122, -118, 18, -4)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.25 } },
      pa(
        'base',
        'M-104 -146C-104 -176 -60 -180 -10 -180C30 -180 60 -200 76 -196C96 -186 92 -140 76 -114C50 -96 -30 -98 -80 -104C-100 -110 -106 -126 -104 -146Z',
      ),
      lw('M-66 -112Q-40 -104 -12 -108', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...hoofLeg([60, -116], [70, -64], [64, -16], 17, 11, 'base'),
      ...hoofLeg([-62, -118], [-74, -66], [-62, -16], 19, 11, 'base'),
    ),
    px(
      'neck',
      'body',
      5,
      fur,
      pa('base', 'M40 -186C56 -216 82 -232 104 -226C118 -210 112 -176 96 -150C80 -130 56 -132 44 -150Z'),
      sub(tuft('second', [70, -140], [70, -104], 4, 40), 0.5),
      sub(tuft('second', [52, -200], [24, -206], 3, 26), 0.5),
    ),
    px(
      'plates',
      'body',
      6,
      { surface: 'metal' },
      ...shingles('accent', 14, -164, 60, 34, 3, 3, 30, { tilt: 30 }),
      sub(ci('extra', -14, -176, 7.5), 0.4),
      sub(ci('extra', 22, -178, 7.5), 0.4),
    ),
    pc('ear', 'earN', 7, lf('base', 96, -228, 68, -246, 22, 6), lf('second', 92, -229, 72, -241, 14, 4)),
    px(
      'head',
      'head',
      8,
      fur,
      pa(
        'base',
        'M84 -236C104 -250 132 -240 152 -214C166 -196 168 -178 156 -170C140 -164 120 -176 104 -186C88 -196 76 -218 84 -236Z',
      ),
      ...muzzle('second', 152, -188, 24, 22, { nose: 'base', rot: 34 }),
    ),
    px(
      'antler',
      'earN',
      9,
      { surface: 'metal', role: 'hook' },
      ...antler(
        [98, -240],
        [24, -280],
        [
          [0.12, 66, -26, 20],
          [0.55, 50, -46, 20],
          [1, 44, -52, 19],
        ],
        22,
      ),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [112, -222],
      [126, -220],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [118, -210],
  mouth: [160, -178],
  center: [-10, -140],
  motion: motion('breathe', 'lunge', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'steel lance antlers with forward tines, ringed at the root',
  k: 0.72,
  dx: -20,
});

export default {
  provenance: provenance('content/families/lockantler/brief.ts', 'P08', 1),
  arts: growingStages([lockantler], ['keytine', 16, 0.9958, 6, 0, 'm'], ['lockcalf', 1, 0.9958, 2, 0, 'xs']),
} satisfies FormArtModule;
