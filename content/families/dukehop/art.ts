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
  scarBrow,
  sub,
  tuft,
  wraps,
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

/** Stage 1: a woolly leveret crouched low like a loaf, ears laid back, fist-paws tucked under the chin. */
const dukehop = form({
  id: 'dukehop',
  family,
  plan: 'hopper',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear([30, -120], [-70, -168], 20, 8, false)),
    px(
      'fistF',
      'armF',
      1,
      { ...fur, role: 'hook' },
      ca('base', 50, -66, 78, -38, 10, 9),
      ...fist(84, -30, 19),
    ),
    px(
      'tail',
      'tail1',
      2,
      fur,
      ci('extra', -96, -60, 17),
      sub(tuft('extra', [-102, -64], [-122, -72], 3, 20), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -16, -60, 82, 50, -6),
      mk(el('extra', 40, -46, 22, 28, -20)),
      sub(tuft('base', [-50, -104], [-74, -118], 3, 26), 0.45),
    ),
    pc('legs', 'legBN', 4, ...hindLeg([-46, -58], [-6, -30], [-66, -12], 30, 104)),
    px(
      'head',
      'head',
      5,
      fur,
      ci('base', 62, -96, 40),
      sub(tuft('base', [32, -78], [16, -60], 3, 24), 0.45),
      ...muzzle('extra', 94, -82, 19, 15, { nose: 'second', rot: -6 }),
      // Fighting cue: a heavy scarred charcoal brow over the near eye.
      ...scarBrow('second', [82, -102], 15),
    ),
    px('ear', 'earN', 6, fur, ...ear([44, -126], [-56, -186], 24, 8)),
    px(
      'fist',
      'armN',
      7,
      { ...fur, role: 'hook' },
      ca('base', 30, -54, 92, -44, 12, 11),
      // Fighting cue: cream tape wrapped round the wrist above the fist-paw.
      ...wraps('extra', [30, -54], [92, -44], 12, { n: 2, from: 0.5, to: 0.82, band: 11 }),
      ...fist(108, -46, 22),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [60, -106],
      [82, -108],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [62, -98],
  mouth: [100, -76],
  center: [-16, -60],
  motion: motion('bob', 'pounce', 0.55, 0.035),
  anatomy: ['legs', 'jaws', 'hands'],
  hook: 'a woolly leveret crouched low, ears laid back, two big charcoal fist-paws tucked under its chin',
  batch: 'p03',
  k: 0.88,
  dx: -4,
});

/** Stage 2: up on its hind legs in a sparring stance, feet apart, one fist-paw jabbing straight out. */
const dukejab = form({
  id: 'dukejab',
  family,
  plan: 'hopper',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear([-6, -250], [-38, -318], 26, -6, false)),
    pc('legsF', 'legBF', 1, ...hindLeg([-26, -108], [-14, -62], [-72, -18], 34, 70)),
    px(
      'fistF',
      'armF',
      1,
      { ...fur, role: 'hook' },
      ca('base', -4, -176, 46, -160, 12, 10),
      ...fist(60, -170, 22),
    ),
    px(
      'tail',
      'tail1',
      2,
      fur,
      ci('extra', -50, -112, 15),
      sub(tuft('extra', [-56, -114], [-74, -120], 3, 18), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -8, -150, 50, 72, -10),
      sub(tuft('base', [-40, -180], [-58, -194], 3, 24), 0.45),
    ),
    pc('legs', 'legBN', 4, ...hindLeg([0, -104], [40, -60], [16, -16], 36, 80)),
    px('ruff', 'body', 5, { ...fur, role: 'feature' }, tuft('extra', [20, -200], [38, -156], 4, 42)),
    px(
      'head',
      'head',
      6,
      fur,
      ci('base', 14, -222, 40),
      sub(tuft('base', [-16, -210], [-28, -192], 3, 22), 0.45),
      ...muzzle('extra', 42, -206, 24, 22, { nose: 'second', rot: -8 }),
      ...scarBrow('second', [36, -223], 19),
    ),
    px('ear', 'earN', 7, fur, ...ear([8, -252], [4, -328], 30, -4)),
    px(
      'fist',
      'armN',
      8,
      { ...fur, role: 'hook' },
      ca('base', -6, -170, 60, -176, 13, 12),
      sub(ca('base', 56, -176, 112, -180, 12, 11), 0.5),
      ...wraps('extra', [56, -176], [112, -180], 12, { n: 2, from: 0.3, to: 0.72, band: 12 }),
      ...fist(130, -180, 25),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [12, -232],
      [38, -234],
    ],
    size: 27,
    iris: 'accent',
  },
  head: [16, -224],
  mouth: [50, -200],
  center: [-8, -148],
  motion: motion('bob', 'pounce', 0.55, 0.035),
  anatomy: ['legs', 'jaws', 'hands'],
  hook: 'stands up in a sparring stance, one charcoal fist-paw jabbing straight out, the other guarding the chin',
  batch: 'p03',
  k: 0.72,
});

/** Stage 3: a burly hare-boxer in a leaping kick, long ears streaming back and throwing sparks. */
const dukevolt = form({
  id: 'dukevolt',
  family,
  plan: 'hopper',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear([-40, -206], [-120, -214], 26, 6, false)),
    px(
      'fistF',
      'armF',
      1,
      { ...fur, role: 'hook' },
      ca('base', -60, -158, -96, -150, 15, 13),
      ...fist(-108, -150, 22, -1),
    ),
    pc('legsF', 'legBF', 1, ...hindLeg([-40, -84], [-12, -50], [-50, -14], 32, 84)),
    px(
      'tail',
      'tail1',
      2,
      fur,
      ci('extra', -84, -92, 16),
      sub(tuft('extra', [-90, -94], [-108, -100], 3, 20), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -38, -122, 50, 64, 28),
      sub(el('base', -40, -162, 54, 30, 16), 0.5),
      sub(tuft('base', [-80, -150], [-104, -162], 3, 24), 0.45),
      lw('M-60 -88Q-48 -78 -32 -82', 0.7),
    ),
    px('ruff', 'body', 4, fur, tuft('extra', [-6, -168], [10, -126], 4, 36)),
    px(
      'legs',
      'legBN',
      5,
      fur,
      ca('base', 34, -98, 80, -112, 16, 13),
      sub(el('base', 10, -96, 46, 32, -6), 0.55),
      sub(el('base', 102, -116, 32, 15, -22), 0.5),
      mk(el('extra', 104, -106, 24, 6, -22)),
      lw('M118 -132Q124 -124 122 -114', 0.7),
      lw('M106 -128Q112 -120 110 -108', 0.7),
    ),
    px(
      'sparks',
      'crest',
      6,
      { surface: 'glossy', role: 'feature' },
      spark(-120, -214, 176, 26, 16),
      spark(-112, -246, -170, 28, 16),
      spark(-26, -226, -110, 26, 16),
    ),
    px(
      'head',
      'head',
      7,
      fur,
      ci('base', -14, -192, 32),
      sub(tuft('base', [-36, -210], [-64, -222], 4, 22), 0.5),
      sub(tuft('base', [-38, -186], [-54, -168], 3, 20), 0.45),
      ...muzzle('extra', 14, -180, 20, 18, { nose: 'second', rot: -8 }),
      ...scarBrow('second', [8, -196], 16),
    ),
    px('ear', 'earN', 8, fur, ...ear([-30, -214], [-112, -246], 30, 6)),
    px(
      'fist',
      'armN',
      9,
      { ...fur, role: 'hook' },
      ca('base', -24, -150, 8, -122, 16, 14),
      ...wraps('extra', [-24, -150], [8, -122], 15, { n: 2, from: 0.4, to: 0.85, band: 12 }),
      sub(ca('base', 6, -122, 26, -128, 14, 12), 0.5),
      ...fist(40, -132, 26),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [-14, -202],
      [8, -204],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [-12, -192],
  mouth: [20, -174],
  center: [-30, -120],
  motion: motion('bob', 'slam', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'hands'],
  hook: 'a burly boxing hare in a leaping kick, fists up, long ears streaming back and crackling with sparks',
  batch: 'p03',
  k: 0.84,
  dx: 4,
});

export default {
  provenance: provenance('content/families/dukehop/brief.ts', 'p03', 2),
  arts: [dukehop, dukejab, dukevolt],
} satisfies FormArtModule;
