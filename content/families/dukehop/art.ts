import type { FormArtModule } from '../../../src/contracts/art';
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
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'dukehop';
/** Woolly red-brown fur, charcoal fist-paws, yellow static, cream muzzle, chest and scut. */
const palette = { base: '#B7412F', second: '#2E2A30', accent: '#FFD23F', extra: '#F3E3CF' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A point `t` along base→tip and `o` across it. */
const at = (b: XY, t: XY, u: number, o: number): [number, number] => {
  const l = Math.hypot(t[0] - b[0], t[1] - b[1]);
  const nx = -(t[1] - b[1]) / l;
  const ny = (t[0] - b[0]) / l;
  return [r1(b[0] + (t[0] - b[0]) * u + nx * o), r1(b[1] + (t[1] - b[1]) * u + ny * o)];
};

/** A long ear: outer leaf, cream inner ear and a yellow zigzag tip (both clipped). */
const ear = (b: XY, t: XY, w: number, bend = 0, inner = true) => {
  const out = [lf('base', b[0], b[1], t[0], t[1], w, bend)];
  const m = at(b, t, 0.14, 0);
  if (inner) out.push(mk(lf('extra', m[0], m[1], ...at(b, t, 0.8, 0), w * 0.5, bend)));
  out.push(
    mk(
      po(
        'accent',
        ...at(b, t, 0.62, -w),
        ...at(b, t, 0.74, -w * 0.3),
        ...at(b, t, 0.66, w * 0.25),
        ...at(b, t, 0.78, w),
        ...at(b, t, 1.1, w),
        ...at(b, t, 1.1, -w),
      ),
    ),
  );
  return out;
};

/** A fist-paw: a big round charcoal paw with a thumb pad and knuckle seams, facing `dir`. */
const fist = (x: number, y: number, r: number, dir: 1 | -1 = 1) => [
  ci('second', x, y, r),
  sub(el('second', r1(x - dir * r * 0.35), r1(y + r * 0.55), r1(r * 0.5), r1(r * 0.32), -dir * 15), 0.45),
  lw(
    `M${r1(x + dir * r * 0.45)} ${r1(y - r * 0.75)}Q${r1(x + dir * r * 0.8)} ${r1(y - r * 0.2)} ${r1(x + dir * r * 0.5)} ${r1(y + r * 0.2)}`,
    0.7,
  ),
  lw(
    `M${r1(x + dir * r * 0.05)} ${r1(y - r * 0.9)}Q${r1(x + dir * r * 0.45)} ${r1(y - r * 0.4)} ${r1(x + dir * r * 0.2)} ${r1(y + r * 0.05)}`,
    0.7,
  ),
];

/** A long hind leg folded under a big haunch, on a long sole with toe seams. */
const hindLeg = (
  hip: XY,
  knee: XY,
  ankle: XY,
  thigh: number,
  len: number,
  fill: 'base' | 'second' = 'base',
) => limb({ hip, knee, ankle, thigh, shin: thigh * 0.5, fill, foot: 'sole', footLen: len, toes: 3 });

/** A yellow zigzag spark from (x, y) towards angle `a` (degrees), `len` long, `w` wide. */
const spark = (x: number, y: number, a: number, len: number, w = 14) => {
  const c = Math.cos((a * Math.PI) / 180);
  const s = Math.sin((a * Math.PI) / 180);
  const zig: XY[] = [
    [0, 0],
    [0.38, w * 0.9],
    [0.62, -w * 0.9],
    [1, 0],
  ].map(([u, o]) => [
    x + c * (u as number) * len - s * (o as number),
    y + s * (u as number) * len + c * (o as number),
  ]);
  const left: number[] = [];
  const right: number[] = [];
  zig.forEach(([px0, py0], i) => {
    const p = zig[Math.max(0, i - 1)] as XY;
    const q = zig[Math.min(zig.length - 1, i + 1)] as XY;
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const h = i === zig.length - 1 ? 0.5 : w * 0.5;
    left.push(r1(px0 - ((q[1] - p[1]) / l) * h), r1(py0 + ((q[0] - p[0]) / l) * h));
    right.unshift(r1(py0 - ((q[0] - p[0]) / l) * h), r1(px0 + ((q[1] - p[1]) / l) * h));
  });
  for (let i = 0; i < right.length; i += 2)
    [right[i], right[i + 1]] = [right[i + 1] as number, right[i] as number];
  return sub(po('accent', ...left, ...right), 0.4);
};

const dukehop = form({
  id: 'dukehop',
  family,
  plan: 'hopper',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear([2, -160], [-64, -214], 24, -6, false)),
    pc('legsF', 'legBF', 1, ...hindLeg([-26, -74], [4, -36], [-46, -14], 20, 70)),
    px(
      'fistF',
      'armF',
      1,
      { ...fur, role: 'hook' },
      ca('base', 4, -100, 60, -112, 11, 10),
      ...fist(90, -116, 20),
    ),
    px(
      'tail',
      'tail1',
      2,
      fur,
      ci('extra', -100, -80, 16),
      sub(tuft('extra', [-106, -84], [-124, -94], 3, 20), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -30, -76, 70, 50, -18),
      mk(el('extra', 14, -78, 20, 30, -20)),
      sub(tuft('base', [-60, -118], [-82, -132], 3, 26), 0.45),
    ),
    pc('legs', 'legBN', 4, ...hindLeg([-52, -76], [-14, -34], [-70, -14], 24, 92)),
    px(
      'head',
      'head',
      5,
      fur,
      ci('base', 30, -132, 44),
      sub(tuft('base', [-8, -118], [-22, -96], 3, 28), 0.45),
      ...muzzle('extra', 64, -114, 20, 15, { nose: 'second', rot: -8 }),
    ),
    px('ear', 'earN', 6, fur, ...ear([14, -168], [-40, -234], 26, -6)),
    px(
      'fist',
      'armN',
      7,
      { ...fur, role: 'hook' },
      ca('base', 0, -86, 64, -80, 13, 12),
      ...fist(84, -78, 24),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [30, -142],
      [54, -144],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [30, -134],
  mouth: [70, -108],
  center: [-20, -80],
  motion: motion('bob', 'pounce', 0.55, 0.035),
  anatomy: ['legs', 'jaws', 'hands'],
  hook: 'a woolly leveret holding up two big charcoal fist-paws',
  batch: 'p03',
});

const dukejab = form({
  id: 'dukejab',
  family,
  plan: 'hopper',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear([-2, -200], [-46, -262], 22, -6, false)),
    pc('legsF', 'legBF', 1, ...hindLeg([-2, -96], [26, -50], [0, -14], 26, 74)),
    px(
      'fistF',
      'armF',
      1,
      { ...fur, role: 'hook' },
      ca('base', 4, -134, 44, -142, 11, 10),
      ...fist(62, -150, 20),
    ),
    px(
      'tail',
      'tail1',
      2,
      fur,
      ci('extra', -50, -92, 15),
      sub(tuft('extra', [-56, -94], [-74, -100], 3, 18), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -8, -116, 44, 64, -8),
      sub(tuft('base', [-40, -150], [-58, -162], 3, 24), 0.45),
    ),
    pc('legs', 'legBN', 4, ...hindLeg([-26, -96], [8, -46], [-28, -14], 26, 88)),
    px('ruff', 'body', 5, { ...fur, role: 'feature' }, tuft('extra', [16, -162], [36, -126], 4, 46)),
    px(
      'head',
      'head',
      6,
      fur,
      ci('base', 14, -182, 38),
      sub(tuft('base', [-18, -170], [-30, -150], 3, 24), 0.45),
      ...muzzle('extra', 46, -166, 18, 14, { nose: 'second', rot: -8 }),
      lw('M20 -204Q32 -210 46 -204', 0.8),
    ),
    px('ear', 'earN', 7, fur, ...ear([10, -210], [-14, -270], 24, -4)),
    px(
      'fist',
      'armN',
      8,
      { ...fur, role: 'hook' },
      ca('base', -4, -110, 48, -118, 13, 12),
      sub(ca('base', 44, -118, 80, -124, 12, 11), 0.5),
      ...fist(100, -126, 24),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [16, -190],
      [38, -192],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [16, -184],
  mouth: [52, -160],
  center: [-8, -116],
  motion: motion('bob', 'pounce', 0.55, 0.035),
  anatomy: ['legs', 'jaws', 'hands'],
  hook: 'stands up in a boxing stance, one charcoal fist-paw jabbing forward, the other at the chin',
  batch: 'p03',
  k: 0.86,
});

const dukevolt = form({
  id: 'dukevolt',
  family,
  plan: 'hopper',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear([4, -226], [-64, -290], 26, -8, false)),
    pc('legsF', 'legBF', 1, ...hindLeg([0, -104], [36, -56], [14, -14], 30, 88)),
    px(
      'fistF',
      'armF',
      1,
      { ...fur, role: 'hook' },
      ca('base', 16, -170, 48, -146, 15, 13),
      sub(ca('base', 48, -146, 64, -196, 13, 12), 0.5),
      ...fist(68, -208, 26),
    ),
    px(
      'tail',
      'tail1',
      2,
      fur,
      ci('extra', -74, -104, 17),
      sub(tuft('extra', [-80, -106], [-100, -112], 3, 22), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -14, -128, 64, 74, -6),
      sub(el('base', 0, -172, 70, 38, -10), 0.5),
      sub(tuft('base', [-64, -156], [-90, -168], 3, 32), 0.45),
      lw('M-36 -108Q-26 -96 -10 -98', 0.7),
    ),
    pc('legs', 'legBN', 4, ...hindLeg([-40, -106], [6, -54], [-38, -14], 34, 104)),
    px('ruff', 'body', 5, fur, tuft('extra', [18, -180], [42, -130], 5, 58)),
    px(
      'sparks',
      'crest',
      6,
      { surface: 'glossy', role: 'feature' },
      spark(-4, -262, -105, 48, 16),
      spark(-66, -292, -160, 44, 16),
      spark(4, -300, -60, 42, 16),
    ),
    px(
      'head',
      'head',
      7,
      fur,
      ci('base', 22, -204, 38),
      sub(tuft('base', [8, -236], [-8, -270], 4, 34), 0.5),
      sub(tuft('base', [-12, -194], [-26, -172], 3, 26), 0.45),
      ...muzzle('extra', 54, -188, 22, 21, { nose: 'second', rot: -8 }),
      lw('M26 -228Q38 -234 54 -226', 0.8),
    ),
    px('ear', 'earN', 8, fur, ...ear([20, -232], [-8, -306], 30, -4)),
    px(
      'fist',
      'armN',
      9,
      { ...fur, role: 'hook' },
      ca('base', 0, -160, 52, -128, 18, 15),
      sub(ca('base', 50, -128, 84, -160, 15, 13), 0.5),
      ...fist(96, -172, 30),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [24, -214],
      [50, -216],
    ],
    size: 27,
    iris: 'accent',
  },
  head: [24, -202],
  mouth: [58, -180],
  center: [-10, -126],
  motion: motion('bob', 'slam', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'hands'],
  hook: 'a burly boxing hare, fists up; zigzag sparks crackle from its ear tips and fur crest',
  batch: 'p03',
  k: 0.71,
  dx: 6,
});

export default {
  provenance: provenance('content/families/dukehop/brief.ts', 'p03', 1),
  arts: [dukehop, dukejab, dukevolt],
} satisfies FormArtModule;
