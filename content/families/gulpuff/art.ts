import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, ln, lw, motion, pa, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'gulpuff';
/** Sulfur-chartreuse skin, crimson belly and crater rock, violet fumes and sac, ember vent mouths. */
const palette = { base: '#E2D43A', second: '#8C2438', accent: '#8B4FC6', extra: '#F47A2C' };
const skin = { surface: 'glossy' } as const;
const R = (v: number) => Math.round(v);
type XY = [number, number];

/** A sulfur wart vent: a skin cone with a glowing ember mouth. */
const wart = (x: number, y: number, r: number, fill: 'base' | 'second' = 'base') => [
  sub(po(fill, x - r, y + 3, x - r * 0.45, y - r, x + r * 0.45, y - r, x + r, y + 3), 0.5),
  sub(el('extra', x, y - r, Math.max(7, r * 0.5), 6), 0.4),
];

/** Violet fumes: a billowing cloud on a narrow stem rising from a vent mouth, leaning back. */
const fume = (x: number, y: number, h: number, w: number) => {
  const cx = x - h * 0.22;
  const cy = y - h + w;
  const P = (t: number, r: number) => {
    const a = (t * Math.PI) / 180;
    return `${R(cx + r * Math.cos(a))} ${R(cy + r * Math.sin(a))}`;
  };
  let d = `M${x - 3} ${y}Q${R(x - w * 0.5)} ${R(y - h * 0.3)} ${P(150, w)}`;
  for (let t = 150; t < 390; t += 48) d += `Q${P(t + 24, w * 1.32)} ${P(t + 48, w)}`;
  d += `Q${R(x + w * 0.45)} ${R(y - h * 0.3)} ${x + 3} ${y}Z`;
  return [
    pa('accent', d),
    lw(`M${R(cx + w * 0.1)} ${R(cy + w * 0.6)}Q${x} ${R(y - h * 0.3)} ${x} ${y - 4}`, 0.6),
  ];
};

/** Webbed digits: splayed toes from a root, each with a round pad at the tip. */
const toes = (fill: 'base' | 'second', root: XY, tips: XY[], w: number) =>
  tips.flatMap(([x, y]) => [
    sub(lf(fill, root[0], root[1], x, y, Math.max(12, w), 0), 0.45),
    sub(ci(fill, x, y, R(Math.max(5.5, w * 0.45))), 0.4),
  ]);

/** A folded hind leg: thigh, a shin tucked back under it, a long foot and toes. */
const hindLeg = (fill: 'base' | 'second', hx: number, hy: number, s: number) => [
  ca(
    fill,
    R(hx + 20 * s),
    R(hy + 22 * s),
    R(hx - 26 * s),
    Math.min(R(hy + 30 * s), -R(9 * s) - 2),
    R(11 * s),
    R(9 * s),
  ),
  sub(el(fill, hx, hy, R(40 * s), R(26 * s), -24), 0.55),
  sub(lf(fill, R(hx - 26 * s), -R(7 * s), R(hx + 34 * s), -R(7 * s), R(13 * s), 0), 0.5),
  ...toes(
    fill,
    [R(hx + 30 * s), -8],
    [
      [R(hx + 50 * s), -14],
      [R(hx + 54 * s), -7],
    ],
    R(10 * s),
  ),
];

/** A short straight arm with a splayed three-fingered hand. */
const arm = (fill: 'base' | 'second', sx: number, sy: number, ex: number, ey: number, r: number) => [
  ca(fill, sx, sy, ex, ey, r, R(r * 0.8)),
  ...toes(
    fill,
    [ex, ey + 2],
    [
      [ex - r * 1.2, -7],
      [ex + r * 0.6, -6],
      [ex + r * 1.8, -8],
    ],
    R(r * 0.9),
  ),
];

/** The broad toad head: skull, two raised eye bumps, a wide mouth seam. */
const head = (x: number, y: number, s: number, rot = -8) => [
  el('base', x, y, R(52 * s), R(32 * s), rot),
  ci('base', R(x - 8 * s), R(y - 26 * s), R(18 * s)),
  ci('base', R(x + 24 * s), R(y - 28 * s), R(18 * s)),
  ln(`M${R(x + 6 * s)} ${R(y + 14 * s)}Q${R(x + 32 * s)} ${R(y + 20 * s)} ${R(x + 50 * s)} ${R(y + 6 * s)}`),
];

const eyes = (x: number, y: number, s: number) => ({
  style: 'bar' as const,
  at: [
    [R(x - 8 * s), R(y - 29 * s)],
    [R(x + 26 * s), R(y - 31 * s)],
  ] as XY[],
  size: R(22 * s),
  iris: 'extra' as const,
});

const gulpuff = form({
  id: 'gulpuff',
  family,
  plan: 'hopper',
  cls: 's',
  palette,
  batch: 'P05',
  surface: 'glossy',
  pieces: [
    pc('legsF', 'legBF', 1, ...hindLeg('base', -30, -44, 0.85)),
    pc('armF', 'legFF', 2, ...arm('base', 38, -56, 48, -12, 8)),
    px(
      'body',
      'body',
      3,
      { ...skin, marking: { kind: 'spots', fill: 'second', n: 6, size: 0.09, seed: 3 } },
      el('base', -6, -66, 70, 46, -16),
    ),
    px(
      'vents',
      'crest',
      4,
      { surface: 'matte', role: 'hook' },
      ...wart(-52, -88, 12),
      ...wart(-18, -106, 14),
      ...wart(18, -110, 11),
      ...fume(-18, -118, 30, 11),
    ),
    pc('legs', 'legBN', 5, ...hindLeg('base', -40, -40, 1)),
    pc('arm', 'legFN', 6, ...arm('base', 50, -60, 64, -14, 10)),
    px('sac', 'jaw', 7, { surface: 'gel', role: 'feature' }, el('accent', 70, -78, 20, 13, -10)),
    px('head', 'head', 8, skin, ...head(58, -104, 1)),
  ],
  eyes: eyes(58, -104, 1),
  head: [58, -104],
  mouth: [104, -98],
  center: [-6, -66],
  motion: motion('breathe', 'pounce', 0.5, 0.035),
  anatomy: ['legs', 'jaws'],
  hook: 'three sulfur-wart vents on the back, the biggest puffing violet fumes',
  k: 1.12,
});

const gulvapor = form({
  id: 'gulvapor',
  family,
  plan: 'hopper',
  cls: 'm',
  palette,
  batch: 'P05',
  surface: 'glossy',
  pieces: [
    pc('legsF', 'legBF', 1, ...hindLeg('base', -40, -46, 0.95)),
    pc('armF', 'legFF', 2, ...arm('base', 22, -112, 34, -14, 10)),
    px(
      'body',
      'body',
      3,
      { ...skin, marking: { kind: 'spots', fill: 'second', n: 6, size: 0.09, seed: 3 } },
      el('base', -18, -96, 74, 46, -62),
    ),
    px(
      'vents',
      'crest',
      4,
      { surface: 'matte', role: 'hook' },
      ...wart(-62, -82, 11),
      ...wart(-54, -114, 13),
      ...wart(-36, -144, 14),
      ...wart(-8, -164, 11),
      ...fume(-54, -127, 30, 11),
      ...fume(-36, -158, 38, 13),
    ),
    pc('legs', 'legBN', 5, ...hindLeg('base', -50, -42, 1.1)),
    pc('arm', 'legFN', 6, ...arm('base', 34, -118, 54, -14, 13)),
    px('sac', 'jaw', 7, { surface: 'gel', role: 'feature' }, el('accent', 50, -142, 32, 27, -20)),
    px('head', 'head', 8, skin, ...head(40, -178, 0.95, -24)),
  ],
  eyes: eyes(40, -178, 0.95),
  head: [40, -178],
  mouth: [84, -180],
  center: [-18, -96],
  motion: motion('breathe', 'pounce', 0.45, 0.035),
  anatomy: ['legs', 'jaws'],
  hook: 'four bigger vents and two fume clouds; rears up tall on straight forelegs with the throat sac blown up',
  k: 1,
});

/** A hind leg kicked straight back in a sprawl: thigh, shin, a long foot and toes. */
const sprawlLeg = (x: number, y: number, s: number) => [
  ca('base', x, y, R(x - 36 * s), R(y + 20 * s), R(16 * s), R(13 * s)),
  ca('base', R(x - 36 * s), R(y + 20 * s), R(x - 62 * s), -12, R(11 * s), R(9 * s)),
  sub(el('base', R(x + 4 * s), R(y - 4 * s), R(30 * s), R(20 * s), -20), 0.55),
  sub(lf('base', R(x - 50 * s), -9, R(x - 84 * s), -9, Math.max(12, R(13 * s)), 0), 0.5),
  ...toes(
    'base',
    [R(x - 78 * s), -9],
    [
      [R(x - 92 * s), -14],
      [R(x - 90 * s), -6],
    ],
    R(9 * s),
  ),
];

const gulcrater = form({
  id: 'gulcrater',
  family,
  plan: 'hopper',
  cls: 'l',
  palette,
  batch: 'P05',
  surface: 'glossy',
  pieces: [
    pc('legsF', 'legBF', 1, ...sprawlLeg(-50, -44, 0.8)),
    pc('armF', 'legFF', 2, ...arm('base', 40, -40, 60, -14, 10)),
    px(
      'body',
      'body',
      3,
      { ...skin, marking: { kind: 'spots', fill: 'second', n: 8, size: 0.07, seed: 5 } },
      el('base', -6, -46, 86, 32, -3),
    ),
    px(
      'vents',
      'crest',
      4,
      { surface: 'stone', role: 'hook' },
      pa('second', 'M-66 -66C-54 -96 -46 -132 -34 -160L20 -160C30 -132 38 -96 50 -68Z'),
      lw('M-44 -84Q-36 -112 -28 -150', 0.7),
      lw('M30 -86Q22 -116 12 -150', 0.7),
      lw('M-12 -72L-10 -110', 0.6),
      sub(po('base', -52, -84, -42, -104, -28, -94, -34, -76), 0.5),
      sub(po('base', 22, -100, 34, -86, 26, -74, 14, -84), 0.5),
      el('second', -7, -160, 32, 11),
      sub(el('extra', -7, -161, 22, 7), 0.5),
      ...wart(-80, -62, 10),
      ...wart(40, -74, 9),
      ...fume(-7, -164, 48, 17),
      ...fume(-80, -72, 26, 10),
    ),
    pc('legs', 'legBN', 5, ...sprawlLeg(-44, -38, 0.86)),
    pc('arm', 'legFN', 6, ...arm('base', 56, -42, 84, -14, 12)),
    px('sac', 'jaw', 7, { surface: 'gel', role: 'feature' }, el('accent', 94, -40, 24, 14, -6)),
    px(
      'head',
      'head',
      8,
      skin,
      ...head(90, -60, 0.85, -4),
      sub(el('base', 58, -72, 16, 9, -10), 0.5),
    ),
  ],
  eyes: { ...eyes(90, -60, 0.85), style: 'stern' as const, size: 21 },
  head: [90, -60],
  mouth: [132, -54],
  center: [-6, -46],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'a flat sprawling toad carrying a tall basalt crater cone on its back, an ember pool at the rim and violet fumes rising; wart vents smoke on its flanks',
  k: 0.9,
  dx: 2,
});

export default {
  provenance: provenance('content/families/gulpuff/brief.ts', 'P05', 1),
  arts: [gulpuff, gulvapor, gulcrater],
} satisfies FormArtModule;
