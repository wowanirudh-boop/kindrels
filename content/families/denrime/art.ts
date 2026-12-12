import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ci,
  el,
  form,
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

const family = 'denrime';
/** Frost-pale fur, grey cliff rock, ice-cyan crystals, dark nose and soles. */
const palette = { base: '#A9D6E8', second: '#5E6670', accent: '#5EC4EE', extra: '#2C2F38' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A hexagonal ice prism from base centre (x, y), `w` wide and `h` tall, leaning `tilt` degrees. */
function crystal(x: number, y: number, w: number, h: number, tilt: number) {
  const a = (tilt * Math.PI) / 180;
  const ux = Math.sin(a);
  const uy = -Math.cos(a);
  const nx = -uy;
  const ny = ux;
  const P = (u: number, o: number) => [r1(x + ux * u + nx * o), r1(y + uy * u + ny * o)];
  const pts = [...P(0, -w / 2), ...P(h * 0.72, -w / 2), ...P(h, 0), ...P(h * 0.72, w / 2), ...P(0, w / 2)];
  const [fx, fy] = P(h * 0.72, w * 0.12) as [number, number];
  const [tx, ty] = P(h * 0.9, w * 0.02) as [number, number];
  const [bx, by] = P(4, w * 0.12) as [number, number];
  return [po('accent', ...pts), lw(`M${tx} ${ty}L${fx} ${fy}L${bx} ${by}`, 0.7)];
}

/** A frozen waterfall over the rump: an ice curtain breaking into icicles near the ground. */
const curtain = (x: number, y: number, s: number) => {
  const P = (dx: number, dy: number) => [r1(x + dx * s), r1(y + dy * s)];
  return [
    po(
      'accent',
      ...P(20, -10),
      ...P(-16, 4),
      ...P(-34, 30),
      ...P(-40, 62),
      ...P(-38, 96),
      ...P(-30, 74),
      ...P(-24, 100),
      ...P(-16, 70),
      ...P(-8, 92),
      ...P(0, 62),
      ...P(8, 80),
      ...P(14, 40),
    ),
    lw(`M${P(-14, 10).join(' ')}Q${P(-28, 40).join(' ')} ${P(-28, 76).join(' ')}`, 0.6),
    lw(`M${P(4, 6).join(' ')}Q${P(-10, 36).join(' ')} ${P(-12, 64).join(' ')}`, 0.6),
  ];
};

/** A stubby leg on a dark padded sole with toe seams. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, fill: 'base' | 'second' = 'base') =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.75,
    fill,
    foot: 'paw',
    footFill: 'second',
    toes: 3,
    footLen: t * 2.4,
  });

/** A small round ear with a dark inner ear. */
const ear = (x: number, y: number, r: number) => [
  ci('base', x, y, r),
  mk(ci('extra', r1(x + 2), r1(y + 2), r1(r * 0.55))),
];

/**
 * Denrime: a hunkered pup lying low on its belly, legs tucked under and its chin resting forward
 * on its front paws, with three small crystals on the slab.
 */
const denrime = form({
  id: 'denrime',
  family,
  plan: 'mineral',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([-62, -30], [-70, -20], [-66, -12], 16),
      ...leg([38, -26], [52, -16], [62, -12], 15),
    ),
    px(
      'crystals',
      'crest',
      2,
      { surface: 'gel', role: 'hook' },
      ...crystal(-58, -92, 26, 54, -34),
      ...crystal(-28, -104, 32, 72, -6),
      ...crystal(2, -98, 22, 46, 24),
    ),
    px(
      'rock',
      'crest',
      3,
      { surface: 'stone' },
      po('second', -92, -68, -80, -98, -42, -114, 4, -110, 30, -84, 16, -68, -70, -60),
      lw('M-70 -92L-40 -104L-8 -98', 0.7),
      lw('M-40 -104L-46 -80', 0.6),
    ),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.16 } },
      el('base', -18, -50, 84, 44),
      sub(tuft('base', [-96, -50], [-118, -40], 3, 26), 0.45),
      lw('M-46 -16Q-32 -8 -16 -10', 0.7),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([-44, -26], [-50, -18], [-46, -12], 18),
      ...leg([50, -24], [68, -16], [80, -12], 17),
    ),
    pc('earN', 'earN', 6, ...ear(52, -82, 15)),
    px(
      'head',
      'head',
      7,
      fur,
      ci('base', 74, -48, 38),
      sub(tuft('base', [48, -22], [34, -10], 3, 22), 0.45),
      ...muzzle('base', 104, -34, 16, 14, { nose: 'extra', rot: 8 }),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [70, -56],
      [94, -54],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [76, -50],
  mouth: [110, -28],
  center: [-18, -50],
  k: 0.96,
  motion: motion('pulse', 'slam', 0.5, 0.02),
  anatomy: ['legs', 'jaws'],
  hook: 'a stubby frost-furred hyrax lying low, with three faceted ice crystals growing from a rock slab on its back',
  batch: 'p03',
});

/**
 * Dendricle: a sentinel on a cliff ledge, front legs braced straight so the body slopes up to a
 * raised head with a longer snout; the crystals fan up from the slab into a wide crown, and a
 * frozen cascade hangs over the rump.
 */
const dendricle = form({
  id: 'dendricle',
  family,
  plan: 'mineral',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([-70, -60], [-86, -36], [-72, -14], 22),
      ...leg([36, -116], [40, -64], [42, -14], 19),
    ),
    px(
      'crystals',
      'crest',
      2,
      { surface: 'gel', role: 'hook' },
      ...crystal(-78, -118, 22, 66, -60),
      ...crystal(-50, -146, 28, 106, -30),
      ...crystal(-16, -166, 32, 128, -4),
      ...crystal(16, -170, 26, 96, 24),
      ...crystal(38, -160, 20, 60, 50),
    ),
    px(
      'rock',
      'crest',
      3,
      { surface: 'stone' },
      po('second', -100, -92, -88, -128, -46, -164, 6, -186, 50, -174, 54, -142, -76, -82),
      lw('M-76 -126L-36 -158L10 -176', 0.7),
      lw('M10 -176L38 -156', 0.6),
    ),
    px('cascade', 'tail1', 3, { surface: 'gel', role: 'feature' }, ...curtain(-94, -98, 0.7)),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.18 } },
      el('base', -14, -100, 86, 50, -28),
      sub(tuft('base', [-94, -68], [-118, -56], 3, 28), 0.45),
      lw('M-34 -50Q-16 -48 4 -60', 0.7),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...leg([-50, -56], [-66, -34], [-52, -14], 25),
      ...leg([54, -124], [60, -66], [64, -14], 22),
    ),
    pc('earN', 'earN', 7, ...ear(68, -214, 16)),
    px(
      'head',
      'head',
      8,
      fur,
      ci('base', 88, -182, 40),
      sub(tuft('base', [66, -150], [54, -132], 3, 26), 0.45),
      sub(el('base', 124, -172, 32, 18, 8), 0.5),
      ...muzzle('base', 138, -168, 18, 13, { rot: 8 }),
      sub(el('extra', 152, -174, 9, 8), 0.4),
      lw('M74 -210Q86 -216 100 -212', 0.7),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [88, -192],
      [112, -190],
    ],
    size: 25,
    iris: 'extra',
  },
  head: [94, -184],
  mouth: [148, -162],
  center: [-14, -100],
  motion: motion('pulse', 'slam', 0.4, 0.02),
  anatomy: ['legs', 'jaws'],
  hook: 'a wide crown of ice crystals fanning up from a rock slab, with a frozen cascade over the rump',
  batch: 'p03',
  k: 0.74,
  dx: -8,
});

export default {
  provenance: provenance('content/families/denrime/brief.ts', 'p03', 1),
  arts: growingStages([denrime, dendricle], ['densleet', 4, 1, -3, 0, 'm']),
} satisfies FormArtModule;
