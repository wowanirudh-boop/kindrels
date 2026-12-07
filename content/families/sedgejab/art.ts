import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lf,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'sedgejab';
/** Sedge green fur, cream belly and muzzle, rust-red seed-head fists, seed brown. */
const palette = { base: '#9BBE5A', second: '#F2E8C8', accent: '#C4532F', extra: '#6E4E2E' };
const fur = { surface: 'fur' } as const;
const r = (v: number) => Math.round(v);
type XY = [number, number];

/** A sedge-blade ear: a long leaf with a midrib seam. */
const ear = (base: XY, tip: XY, w: number, bend: number) => [
  lf('base', base[0], base[1], tip[0], tip[1], w, bend),
  mk(
    lf(
      'second',
      r(base[0] + (tip[0] - base[0]) * 0.1),
      r(base[1] + (tip[1] - base[1]) * 0.1),
      r(base[0] + (tip[0] - base[0]) * 0.8),
      r(base[1] + (tip[1] - base[1]) * 0.8),
      r(w * 0.42),
      bend * 0.8,
    ),
  ),
  lw(
    `M${base[0]} ${base[1]}Q${r((base[0] + tip[0]) / 2 + bend * 0.5)} ${r((base[1] + tip[1]) / 2)} ${r(base[0] + (tip[0] - base[0]) * 0.86)} ${r(base[1] + (tip[1] - base[1]) * 0.86)}`,
    0.6,
  ),
];

/** A seed-head fist: a round paw with knuckle knobs along its front (`dir` 1 faces right). */
function fist(cx: number, cy: number, rad: number, a0 = -50, knobs = 3) {
  const out = [ci('accent', cx, cy, rad)];
  for (let i = 0; i < knobs; i++) {
    const a = ((a0 + (i * 100) / Math.max(1, knobs - 1)) * Math.PI) / 180;
    out.push(
      sub(
        ci('accent', r(cx + Math.cos(a) * rad * 0.68), r(cy + Math.sin(a) * rad * 0.68), r(rad * 0.4)),
        0.45,
      ),
    );
  }
  return out;
}

/** A hare hind leg: a long foot on the ground (heel to toe) with toe seams and claws, the haunch over it. */
function hindLeg(
  hx: number,
  hy: number,
  hrx: number,
  hry: number,
  rot: number,
  heel: number,
  toe: number,
  t: number,
) {
  const ank = heel + 22;
  return [
    pa(
      'base',
      `M${heel} -10C${heel} ${-t * 2.4} ${ank} ${-t * 3} ${ank + 16} ${-t * 2.3}L${toe - 10} ${-t * 1.9}C${toe + 8} ${-t * 1.8} ${toe + 10} 0 ${toe - 6} 0L${heel + 8} 0C${heel + 2} 0 ${heel} -4 ${heel} -10Z`,
    ),
    sub(el('base', hx, hy, hrx, hry, rot), 0.55),
    lw(`M${toe - 14} ${-t * 1.8}Q${toe - 12} ${-t} ${toe - 14} -1`, 0.7),
    lw(`M${toe - 28} ${-t * 1.9}Q${toe - 26} ${-t} ${toe - 28} -1`, 0.7),
    ...claws('extra', [[toe - 4, -t * 0.9]], 12, 10, 0.3),
  ];
}

/** A scythe blade of dried sedge along the outer forearm, from the wrist sweeping back past the elbow. */
const blade = (wx: number, wy: number, tx: number, ty: number, w: number, bend: number) => [
  sub(lf('second', wx, wy, tx, ty, w, bend), 0.5),
  lw(
    `M${wx} ${wy}Q${r((wx + tx) / 2)} ${r((wy + ty) / 2 + bend * 0.4)} ${r(wx + (tx - wx) * 0.85)} ${r(wy + (ty - wy) * 0.85)}`,
    0.6,
  ),
];

const sedgejab = form({
  id: 'sedgejab',
  family,
  plan: 'hopper',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear([56, -184], [74, -262], 30, 6)),
    pc('legsF', 'legBF', 1, el('base', -14, -12, 50, 11), sub(el('base', -26, -44, 34, 26, -25), 0.5)),
    pc('armF', 'legFF', 2, ca('base', 50, -118, 84, -148, 10, 9), ...fist(98, -160, 19, -60, 2)),
    pc('tail', 'tail1', 2, sub(tuft('second', [-62, -90], [-100, -96], 3, 30), 0.45)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.42 } },
      el('base', -12, -80, 50, 58, -22),
      sub(tuft('second', [34, -112], [52, -92], 3, 26), 0.45),
    ),
    pc('legs', 'legBN', 4, ...hindLeg(-40, -46, 42, 32, -28, -72, 52, 12)),
    px(
      'head',
      'head',
      5,
      fur,
      ci('base', 44, -148, 44),
      sub(tuft('base', [6, -136], [-12, -120], 3, 26), 0.45),
      sub(tuft('base', [36, -186], [30, -208], 3, 26), 0.45),
      ...muzzle('second', 80, -128, 19, 14, { nose: 'extra', rot: -6 }),
    ),
    px('ears', 'earN', 6, { role: 'hook' }, ...ear([26, -182], [-8, -270], 30, -8)),
    px(
      'arm',
      'legFN',
      7,
      { role: 'feature' },
      ca('base', 34, -100, 70, -92, 12, 11),
      ...fist(86, -94, 24),
      lw('M40 -112Q52 -106 60 -110', 0.6),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [38, -156],
      [66, -158],
    ],
    size: 27,
    iris: 'extra',
  },
  head: [44, -148],
  mouth: [90, -120],
  center: [-12, -80],
  motion: motion('breathe', 'pounce', 0.5, 0.035),
  anatomy: ['legs', 'jaws', 'hands', 'tail'],
  hook: 'long sedge-blade leaf ears over a crouching leveret holding up two round seed-head fists',
  batch: 'P13',
  k: 0.84,
  dx: -8,
});

const scythejab = form({
  id: 'scythejab',
  family,
  plan: 'hopper',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear([28, -246], [-6, -326], 34, -6)),
    pc('legsF', 'legBF', 1, ...hindLeg(-24, -62, 30, 44, -75, -58, 36, 12).slice(0, 2)),
    pc('armF', 'legFF', 2, ca('base', 10, -174, 84, -206, 11, 10), ...fist(98, -214, 21, -70, 2)),
    pc('tail', 'tail1', 2, sub(tuft('second', [-38, -82], [-74, -72], 3, 28), 0.45)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.4 } },
      el('base', -2, -130, 40, 70, -4),
      sub(tuft('second', [30, -160], [44, -136], 3, 24), 0.45),
    ),
    pc('legs', 'legBN', 4, ...hindLeg(-8, -60, 32, 48, -72, -44, 62, 13)),
    px(
      'head',
      'head',
      5,
      fur,
      ci('base', 28, -210, 40),
      sub(tuft('base', [-6, -196], [-24, -180], 3, 24), 0.45),
      sub(tuft('base', [22, -246], [18, -268], 3, 24), 0.45),
      ...muzzle('second', 62, -194, 18, 15, { rot: -8 }),
      sub(el('extra', 76, -202, 10, 8), 0.4),
    ),
    px('ears', 'earN', 6, { role: 'hook' }, ...ear([6, -244], [-58, -308], 34, -14)),
    px(
      'arm',
      'legFN',
      7,
      { role: 'feature' },
      ca('base', 18, -160, 56, -140, 13, 12),
      ...blade(44, -128, 148, -98, 32, 24),
      ca('base', 56, -140, 100, -152, 12, 11),
      ...fist(118, -156, 25),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [24, -218],
      [50, -220],
    ],
    size: 25,
    iris: 'extra',
  },
  head: [28, -210],
  mouth: [72, -186],
  center: [-2, -128],
  motion: motion('breathe', 'lunge', 0.5, 0.035),
  anatomy: ['legs', 'jaws', 'hands', 'tail'],
  hook: 'stands tall to box: long swept sedge-blade ears, a jab and a high guard, scythe blades along both forearms',
  batch: 'P13',
  k: 0.72,
  dx: -16,
});

const stookjab = form({
  id: 'stookjab',
  family,
  plan: 'hopper',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear([70, -200], [14, -274], 32, -8)),
    pc('legsF', 'legBF', 1, ...hindLeg(-58, -54, 40, 36, -30, -110, 0, 13).slice(0, 2)),
    pc('armF', 'legFF', 2, ca('base', 40, -146, 100, -106, 15, 13), ...fist(118, -104, 28, -60, 2)),
    pc('tail', 'tail1', 2, sub(tuft('second', [-98, -110], [-130, -112], 3, 28), 0.45)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.36 } },
      el('base', -20, -112, 74, 64, -16),
      sub(tuft('second', [-14, -166], [-52, -222], 4, 52), 0.5),
      sub(tuft('second', [18, -168], [12, -226], 4, 50), 0.5),
      sub(tuft('second', [42, -136], [70, -104], 4, 40), 0.5),
      lw('M-12 -170Q-2 -184 6 -172', 0.6),
    ),
    pc('legs', 'legBN', 4, ...hindLeg(-50, -54, 50, 40, -28, -104, 28, 15)),
    px(
      'head',
      'head',
      5,
      fur,
      ci('base', 60, -170, 36),
      ...muzzle('second', 90, -154, 18, 13, { nose: 'extra', rot: -10 }),
    ),
    px('ears', 'earN', 6, { role: 'hook' }, ...ear([54, -198], [-18, -266], 32, -10)),
    px(
      'arm',
      'legFN',
      7,
      { role: 'feature' },
      ca('base', 28, -118, 76, -64, 18, 16),
      ...blade(80, -56, 2, -96, 24, -14),
      ...fist(100, -38, 36),
      lw('M40 -132Q52 -122 50 -108', 0.6),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [60, -178],
      [82, -180],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [60, -170],
  mouth: [100, -146],
  center: [-20, -112],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'jaws', 'hands', 'tail'],
  hook: 'heavy hunched shoulders under a straw-bundle ruff, sedge-blade ears swept flat back, enormous seed-head fists',
  batch: 'P13',
  k: 0.82,
  dx: -10,
});

export default {
  provenance: provenance('content/families/sedgejab/brief.ts', 'P13', 1),
  arts: [sedgejab, scythejab, stookjab],
} satisfies FormArtModule;
