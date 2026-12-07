import type { FormArtModule, MarkingSpec, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  earLeaf,
  el,
  form,
  limb,
  lw,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'jotquoll';
/** Night-violet fur, sand belly, muzzle and paws, ochre claws and stone plates, pale star spots. */
const palette = { base: '#5A4E86', second: '#E6D2A8', accent: '#B67C3C', extra: '#EEE8FF' };
type XY = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Pale star spots scattered over a piece (the astra cue). */
const spots = (n: number, seed: number, size = 0.07): MarkingSpec => ({
  kind: 'spots',
  fill: 'extra',
  n,
  size,
  seed,
  area: [0.05, 0.05, 0.95, 0.7],
});
const fur = (n: number, seed: number) => ({ surface: 'fur' as const, marking: spots(n, seed) });
const belly = { fill: 'second', depth: 0.22 } as const;

/** A leg with a sand paw and ochre claws. */
const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, foot: 'paw' | 'sole' = 'paw') =>
  limb({ hip, knee, ankle, thigh, shin, fill: 'base', foot, footFill: 'second', toes: 3, claws: 'accent' });

/**
 * The head: a round skull at (x, y) with a tapering snout along angle `a` (degrees), a sand muzzle
 * with a dark nose, two rounded ears and a jaw seam. `open` parts the jaws (the howl).
 */
function head(x: number, y: number, r: number, a: number, open = false): Prim[] {
  const c = Math.cos(rad(a));
  const s = Math.sin(rad(a));
  const at = (u: number, v: number): XY => [r1(x + c * u - s * v), r1(y + s * u + c * v)];
  const tip = at(r * 1.55, r * 0.1);
  const mz = at(r * 1.15, r * 0.22);
  return [
    ...earLeaf(
      'base',
      'second',
      at(-r * 0.55, -r * 0.6),
      at(-r * 0.95, -r * 1.55),
      Math.max(13, r * 0.7),
      -0.2,
    ),
    ci('base', x, y, r),
    ca('base', x, y, tip[0], tip[1], r * 0.72, r * 0.34),
    ...muzzle('second', mz[0], mz[1], r * 0.62, r * 0.36, { nose: 'base', rot: a, mouth: !open }),
    ...(open
      ? [
          sub(ca('second', ...at(r * 0.6, r * 0.55), ...at(r * 1.35, r * 0.62), r * 0.3, r * 0.2), 0.5),
          lw(`M${at(r * 0.55, r * 0.42).join(' ')}L${at(r * 1.5, r * 0.36).join(' ')}`, 0.8),
        ]
      : []),
    ...earLeaf(
      'base',
      'second',
      at(-r * 0.15, -r * 0.82),
      at(-r * 0.3, -r * 1.85),
      Math.max(14, r * 0.74),
      0.15,
    ),
    lw(
      `M${at(-r * 0.6, r * 0.2).join(' ')}Q${at(-r * 0.75, r * 0.6).join(' ')} ${at(-r * 0.3, r * 0.9).join(' ')}`,
      0.7,
    ),
  ];
}

/** A bushy tail along a tube of [x, y, half-width] points, with a pale tip. */
const tail = (pts: [number, number, number][]) => {
  const [x, y, w] = pts[pts.length - 1] as [number, number, number];
  return [pa('base', tube(pts)), sub(ci('extra', x, y, w * 1.05), 0.4)];
};

/** A stone plate: an angular ochre scute with one facet seam (the terra cue). */
const plate = ([x, y]: XY, r: number, tilt = 0): Prim[] => {
  const p = (u: number, v: number) => {
    const c = Math.cos(rad(tilt));
    const s = Math.sin(rad(tilt));
    return [r1(x + c * u - s * v), r1(y + s * u + c * v)];
  };
  return [
    sub(
      po(
        'accent',
        ...p(-r, r * 0.5),
        ...p(-r * 0.7, -r * 0.6),
        ...p(r * 0.1, -r),
        ...p(r, -r * 0.3),
        ...p(r * 0.8, r * 0.6),
      ),
      0.5,
    ),
    lw(`M${p(-r * 0.7, -r * 0.6).join(' ')}L${p(0, 0).join(' ')}L${p(r * 0.8, r * 0.6).join(' ')}`, 0.6),
  ];
};

/** Stage 1: sits up on its haunches, one forepaw lifted, the tail curled round its feet. */
const jotquoll = form({
  id: 'jotquoll',
  family,
  plan: 'quadruped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('legFF', 'legFF', 1, ...leg([4, -96], [0, -56], [6, -12], 12, 10)),
    px(
      'tail',
      'tail1',
      2,
      fur(4, 3),
      ...tail([
        [-40, -32, 15],
        [-78, -18, 14],
        [-108, -28, 12],
        [-120, -56, 10],
        [-108, -80, 8],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur(6, 2), belly },
      el('base', -26, -56, 40, 42),
      el('base', -4, -98, 34, 52, -18),
      lw('M-40 -88Q-50 -64 -40 -40', 0.7),
    ),
    pc('legBN', 'legBN', 4, ...leg([-34, -60], [-2, -36], [-26, -12], 22, 12, 'sole')),
    px('head', 'head', 5, { surface: 'fur' }, ...head(20, -150, 30, -12)),
    pc(
      'legFN',
      'legFN',
      6,
      ca('base', 22, -110, 40, -86, 12, 10),
      sub(el('second', 46, -82, 12, 10, -20), 0.5),
      ...claws(
        'accent',
        [
          [56, -86],
          [58, -78],
        ],
        8,
        20,
        0.3,
      ),
      ...leg([12, -104], [20, -60], [24, -12], 13, 11).slice(1),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [30, -160],
      [44, -164],
    ],
    size: 24,
  },
  head: [20, -150],
  mouth: [62, -150],
  center: [-14, -80],
  motion: motion('breathe', 'pounce', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a night-violet quoll speckled with pale star spots, sitting up with a long bushy tail curled round its feet',
  k: 1.05,
  dx: 14,
  dy: -2,
});

/** Stage 2: a long, low stalk, head down and forward, one forepaw lifted, the tail arched high. */
const jotprowl = form({
  id: 'jotprowl',
  family,
  plan: 'quadruped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('legBF', 'legBF', 1, ...leg([-58, -74], [-82, -42], [-70, -12], 14, 11)),
    pc('legFF', 'legFF', 1, ...leg([36, -66], [40, -38], [34, -12], 12, 10)),
    px(
      'tail',
      'tail1',
      2,
      fur(5, 9),
      ...tail([
        [-70, -86, 14],
        [-102, -108, 12],
        [-116, -146, 10],
        [-104, -180, 8],
        [-80, -190, 6.5],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur(9, 4), belly },
      el('base', -44, -80, 44, 34, -6),
      el('base', 10, -72, 62, 30, 6),
      lw('M-20 -100Q-26 -80 -18 -56', 0.7),
      lw('M30 -90Q24 -72 32 -52', 0.7),
    ),
    pc('legBN', 'legBN', 4, ...leg([-50, -80], [-70, -44], [-50, -12], 22, 13)),
    px('head', 'head', 5, { surface: 'fur' }, ...head(82, -68, 29, 14)),
    pc('legFN', 'legFN', 6, ...leg([52, -64], [80, -54], [96, -34], 14, 11)),
  ],
  eyes: {
    style: 'round',
    at: [
      [88, -80],
      [102, -78],
    ],
    size: 22,
  },
  head: [82, -68],
  mouth: [118, -54],
  center: [-10, -84],
  motion: motion('breathe', 'pounce', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a long, low stalking quoll with a star-spotted coat, one forepaw lifted and its tail arched high',
  k: 0.92,
  dx: -2,
  dy: -2,
});

/** Stage 3: stands tall, shoulders high and stone-plated, head thrown back to howl at the sky. */
const jothowler = form({
  id: 'jothowler',
  family,
  plan: 'quadruped',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc('legBF', 'legBF', 1, ...leg([-56, -84], [-38, -50], [-62, -12], 16, 13)),
    pc('legFF', 'legFF', 1, ...leg([26, -104], [30, -58], [28, -12], 15, 12)),
    px(
      'tail',
      'tail1',
      2,
      fur(4, 6),
      ...tail([
        [-80, -96, 15],
        [-110, -76, 13],
        [-132, -66, 11],
        [-148, -78, 9],
        [-150, -102, 7],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur(10, 8), belly },
      el('base', -50, -92, 44, 40, -10),
      el('base', 12, -118, 60, 46, -26),
      lw('M-10 -146Q-20 -116 -10 -84', 0.7),
    ),
    pc('legBN', 'legBN', 4, ...leg([-62, -92], [-42, -52], [-70, -12], 26, 15)),
    px('head', 'head', 5, { surface: 'fur' }, ...head(56, -180, 30, -58, true)),
    px(
      'plates',
      'body',
      6,
      { surface: 'stone', role: 'feature' },
      ...plate([-64, -132], 12, -10),
      ...plate([-32, -146], 14, -18),
      ...plate([0, -160], 15, -26),
      ...plate([28, -172], 13, -34),
    ),
    pc('legFN', 'legFN', 7, ...leg([40, -112], [48, -60], [46, -12], 18, 14)),
  ],
  eyes: {
    style: 'round',
    at: [
      [56, -196],
      [68, -204],
    ],
    size: 22,
  },
  head: [56, -180],
  mouth: [84, -218],
  center: [-14, -110],
  motion: motion('breathe', 'slam', 0.35, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a tall star-spotted quoll with ochre stone plates along its hunched shoulders, howling at the sky',
  k: 0.92,
  dx: 20,
  dy: -2,
});

export default {
  provenance: provenance('content/families/jotquoll/brief.ts', 'P06', 2),
  arts: [jotquoll, jotprowl, jothowler],
} satisfies FormArtModule;
