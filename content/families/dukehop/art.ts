import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pc,
  po,
  provenance,
  px,
  scarBrow,
  sub,
  tuft,
  wraps,
} from '../../art/plans/kit';

const family = 'dukehop';
/** Warm grey-brown agouti fur, black ear tips and nose, blue-white static, pale belly, muzzle and scut. */
const palette = { base: '#9C7E62', second: '#26232A', accent: '#BFEAFF', extra: '#EFE6D8' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A point `u` along base→tip and `o` across it. */
const at = (b: XY, t: XY, u: number, o: number): [number, number] => {
  const l = Math.hypot(t[0] - b[0], t[1] - b[1]);
  const nx = -(t[1] - b[1]) / l;
  const ny = (t[0] - b[0]) / l;
  return [r1(b[0] + (t[0] - b[0]) * u + nx * o), r1(b[1] + (t[1] - b[1]) * u + ny * o)];
};

/** A long, narrow ear laid back: outer leaf, pale inner ear and a solid black tip (both clipped). */
const ear = (b: XY, t: XY, w: number, bend = 0, inner = true): Prim[] => {
  const out = [lf('base', b[0], b[1], t[0], t[1], w, bend)];
  if (inner)
    out.push(mk(lf('extra', ...at(b, t, 0.12, 0), ...at(b, t, 0.72, 0), Math.max(12, w * 0.5), bend)));
  out.push(
    mk(po('second', ...at(b, t, 0.74, -w), ...at(b, t, 0.8, w), ...at(b, t, 1.1, w), ...at(b, t, 1.1, -w))),
  );
  return out;
};

/** A furred fist-paw: a big round paw with a pale palm pad and knuckle seams, facing `dir`. */
const fist = (x: number, y: number, r: number, dir: 1 | -1 = 1): Prim[] => [
  ci('base', x, y, r),
  sub(el('extra', r1(x - dir * r * 0.3), r1(y + r * 0.5), r1(r * 0.48), r1(r * 0.34), -dir * 15), 0.45),
  lw(
    `M${r1(x + dir * r * 0.45)} ${r1(y - r * 0.75)}Q${r1(x + dir * r * 0.85)} ${r1(y - r * 0.2)} ${r1(x + dir * r * 0.55)} ${r1(y + r * 0.2)}`,
    0.7,
  ),
  lw(
    `M${r1(x + dir * r * 0.0)} ${r1(y - r * 0.95)}Q${r1(x + dir * r * 0.45)} ${r1(y - r * 0.45)} ${r1(x + dir * r * 0.2)} ${r1(y + r * 0.05)}`,
    0.7,
  ),
];

/** A blue-white static bolt from (x, y) towards angle `a` (degrees), `len` long. */
const spark = (x: number, y: number, a: number, len = 26): Prim => {
  const c = Math.cos((a * Math.PI) / 180);
  const s = Math.sin((a * Math.PI) / 180);
  const L = (along: number, across: number) => {
    const u = (along / 22) * len;
    return [r1(x + c * u - s * across), r1(y + s * u + c * across)];
  };
  return sub(
    po('accent', ...L(0, 2), ...L(11, -6), ...L(11, 1), ...L(22, -3), ...L(8, 9), ...L(8, 2), ...L(0, 6)),
    0.4,
  );
};

/** A big hind leg: heavy haunch, shin and a long foot planted flat, with toe seams and claws. */
const hindLeg = (hip: XY, knee: XY, ankle: XY, thigh: number, len: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh,
    shin: thigh * 0.52,
    fill: 'base',
    foot: 'sole',
    footLen: len,
    toes: 3,
    claws: 'second',
  });

/** A bent boxing arm: upper arm and forearm (a fine seam at the elbow) ending in a fist-paw. */
const arm = (sh: XY, elb: XY, f: XY, r: number, fr: number, dir: 1 | -1 = 1): Prim[] => [
  ca('base', sh[0], sh[1], elb[0], elb[1], r, r * 0.9),
  sub(ca('base', elb[0], elb[1], f[0], f[1], r * 0.9, r * 0.8), 0.5),
  ...fist(f[0], f[1], fr, dir),
];

/** A pale fluffy scut. */
const scut = (x: number, y: number, r: number): Prim[] => [
  ci('extra', x, y, r),
  sub(tuft('extra', [x - 6, y - 4], [x - r - 8, y - 10], 3, r * 1.2), 0.45),
];

/* ---------------------------------------------------------------- stage 1: Dukehop (s) */

/** A leveret crouched low like a loaf on its long feet, ears laid flat along the back, fists tucked under the chin. */
const dukehop = form({
  id: 'dukehop',
  family,
  plan: 'hopper',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear([30, -120], [-62, -150], 20, 6, false)),
    px(
      'fistF',
      'armF',
      1,
      { ...fur, role: 'hook' },
      ca('base', 50, -66, 76, -40, 10, 9),
      ...fist(84, -34, 19),
    ),
    px('tail', 'tail1', 2, fur, ...scut(-96, -60, 17)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'extra', depth: 0.16 } },
      el('base', -16, -60, 82, 50, -6),
      sub(tuft('base', [-50, -104], [-74, -116], 3, 26), 0.45),
    ),
    pc('legs', 'legBN', 4, ...hindLeg([-46, -54], [-6, -28], [-60, -12], 30, 108)),
    px(
      'head',
      'head',
      5,
      fur,
      ci('base', 62, -94, 38),
      sub(tuft('base', [32, -76], [16, -60], 3, 24), 0.45),
      ...muzzle('extra', 94, -80, 19, 15, { nose: 'second', rot: -6 }),
      // Fighting cue: a heavy scarred charcoal brow over the near eye.
      ...scarBrow('second', [82, -98], 15),
    ),
    px('ear', 'earN', 6, fur, ...ear([44, -124], [-50, -168], 22, 6)),
    px(
      'fist',
      'armN',
      7,
      { ...fur, role: 'hook' },
      ca('base', 30, -54, 92, -46, 12, 11),
      // Fighting cue: charcoal tape wrapped round the wrist above the fist-paw.
      ...wraps('second', [30, -54], [92, -46], 12, { n: 2, from: 0.5, to: 0.82, band: 11 }),
      ...fist(108, -48, 22),
      spark(126, -64, -40, 30),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [60, -104],
      [82, -106],
    ],
    size: 22,
  },
  head: [62, -96],
  mouth: [100, -74],
  center: [-16, -60],
  motion: motion('bob', 'pounce', 0.55, 0.035),
  anatomy: ['legs', 'jaws', 'hands'],
  hook: 'a grey-brown leveret crouched low, black-tipped ears laid back, two big fist-paws tucked under its chin with a blue-white spark',
  batch: 'p03',
  k: 0.88,
  dx: -4,
});

/* ---------------------------------------------------------------- stage 2: Dukejab (m) */

/** A wide, low boxer's crouch: long feet planted flat and far apart, head tucked behind a high guard. */
const dukejab = form({
  id: 'dukejab',
  family,
  plan: 'hopper',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear([0, -200], [-86, -222], 20, 4, false)),
    pc('legsF', 'legBF', 1, ...hindLeg([-26, -84], [-66, -52], [-80, -14], 32, 92)),
    px(
      'fistF',
      'armF',
      1,
      { ...fur, role: 'hook' },
      ...arm([-4, -160], [50, -168], [92, -200], 13, 22),
      spark(108, -226, -60, 34),
    ),
    px('tail', 'tail1', 2, fur, ...scut(-58, -96, 16)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'extra', depth: 0.18 } },
      el('base', -8, -126, 52, 64, 14),
      sub(tuft('base', [-46, -160], [-68, -172], 3, 24), 0.45),
    ),
    pc('legs', 'legBN', 4, ...hindLeg([12, -82], [52, -50], [34, -14], 34, 96)),
    px(
      'head',
      'head',
      6,
      fur,
      ci('base', 22, -186, 33),
      sub(tuft('base', [-6, -172], [-22, -156], 3, 22), 0.45),
      ...muzzle('extra', 48, -172, 20, 17, { nose: 'second', rot: 4 }),
      ...scarBrow('second', [42, -186], 16),
    ),
    px('ear', 'earN', 7, fur, ...ear([10, -210], [-78, -246], 22, 4)),
    px(
      'fist',
      'armN',
      8,
      { ...fur, role: 'hook' },
      ...arm([14, -146], [56, -126], [94, -150], 14, 25),
      ...wraps('second', [56, -126], [94, -150], 13, { n: 2, from: 0.3, to: 0.78, band: 12 }),
      spark(118, -164, -20, 34),
      spark(116, -130, 35, 30),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [22, -194],
      [42, -195],
    ],
    size: 24,
  },
  head: [22, -186],
  mouth: [54, -166],
  center: [-8, -126],
  motion: motion('bob', 'pounce', 0.55, 0.035),
  anatomy: ['legs', 'jaws', 'hands'],
  hook: 'a wide, low boxing crouch on long flat feet, ears laid back, a high guard of two fist-paws crackling blue-white',
  batch: 'p03',
  k: 0.9,
  dx: -10,
});

/* ---------------------------------------------------------------- stage 3: Dukevolt (l) */

/** A stocky heavyweight leaning in: a hunched shoulder hump over a low head, thick legs planted wide, huge sparking fists. */
const dukevolt = form({
  id: 'dukevolt',
  family,
  plan: 'hopper',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear([10, -168], [-88, -176], 22, 4, false)),
    pc('legsF', 'legBF', 1, ...hindLeg([-50, -70], [-92, -46], [-100, -14], 36, 92)),
    px(
      'fistF',
      'armF',
      1,
      { ...fur, role: 'hook' },
      ...arm([20, -150], [70, -166], [108, -162], 16, 27),
      spark(130, -186, -45, 36),
    ),
    px('tail', 'tail1', 2, fur, ...scut(-94, -92, 17)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'extra', depth: 0.16 } },
      el('base', -16, -110, 80, 60, -16),
      sub(el('base', -2, -150, 62, 42, -24), 0.5),
      sub(tuft('base', [-34, -178], [-60, -194], 4, 28), 0.45),
      lw('M-26 -132Q8 -140 40 -118', 0.7),
    ),
    pc('legs', 'legBN', 4, ...hindLeg([-6, -70], [38, -46], [22, -14], 38, 100)),
    px(
      'head',
      'head',
      6,
      fur,
      ci('base', 52, -130, 31),
      sub(tuft('base', [26, -118], [10, -104], 3, 22), 0.45),
      ...muzzle('extra', 76, -118, 19, 16, { nose: 'second', rot: 8 }),
      ...scarBrow('second', [70, -130], 16),
    ),
    px('ear', 'earN', 7, fur, ...ear([30, -156], [-74, -192], 24, 4)),
    px(
      'fist',
      'armN',
      8,
      { ...fur, role: 'hook' },
      ...arm([10, -112], [56, -82], [104, -86], 18, 31),
      ...wraps('second', [56, -82], [104, -86], 16, { n: 2, from: 0.35, to: 0.8, band: 12 }),
      spark(134, -104, -15, 36),
      spark(128, -62, 40, 32),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [52, -138],
      [70, -139],
    ],
    size: 24,
  },
  head: [52, -130],
  mouth: [82, -112],
  center: [-16, -110],
  motion: motion('bob', 'slam', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'hands'],
  hook: 'a stocky heavyweight hare leaning in under a hunched shoulder hump, thick legs planted wide on long flat feet, huge fist-paws crackling blue-white',
  batch: 'p03',
  k: 0.83,
  dx: -12,
});

export default {
  provenance: provenance('content/families/dukehop/brief.ts', 'p03', 3),
  arts: [dukehop, dukejab, dukevolt],
} satisfies FormArtModule;
