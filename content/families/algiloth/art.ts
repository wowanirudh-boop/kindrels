import type { FormArtModule, PaletteSlot, Prim } from '../../../src/contracts/art';
import { ca, claws, el, form, limb, lw, motion, muzzle, pa, pc, po, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'algiloth';
type XY = [number, number];
const R = (v: number) => Math.round(v);
/** Frosted ice-white fur, slate skin, glacier-cyan ice plates, deep slate claws. */
const palette = { base: '#CFE3EC', second: '#5C6F80', accent: '#5CC8E6', extra: '#2F3B4A' };
const fur = { surface: 'fur' } as const;

/**
 * A shaggy mass: the back line (an SVG path tail from (x0, y)), then a fringe of pointed,
 * frost-stiffened locks back along the underside, each lock `drop` long.
 */
function shag(back: string, x0: number, x1: number, y: number, locks: number, drop: number, fill: PaletteSlot = 'base') {
  const step = (x1 - x0) / locks;
  let d = `M${x0} ${y}${back}`;
  for (let i = locks - 1; i >= 0; i--) {
    const x = x0 + i * step;
    const dd = drop * (0.75 + 0.25 * Math.sin((i / locks) * Math.PI));
    d += `Q${R(x + step * 0.8)} ${R(y + dd * 0.5)} ${R(x + step * 0.45)} ${R(y + dd)}Q${R(x + step * 0.3)} ${R(y + dd * 0.4)} ${R(x)} ${R(y)}`;
  }
  return pa(fill, `${d}Z`);
}

/** A hexagonal glacier plate with a facet seam, as a sub-part. */
const plate = (cx: number, cy: number, r: number, tilt = 0): Prim[] => {
  const pts: number[] = [];
  for (let i = 0; i < 6; i++) {
    const a = ((i * 60 + tilt) * Math.PI) / 180;
    pts.push(R(cx + r * Math.cos(a)), R(cy + r * 0.88 * Math.sin(a)));
  }
  return [
    sub(po('accent', ...pts), 0.55),
    lw(`M${R(cx - r * 0.45)} ${R(cy - r * 0.35)}L${R(cx + r * 0.1)} ${R(cy - r * 0.55)}`, 0.6),
  ];
};

/** A pointed icicle hanging from a fur fringe. */
const icicle = (x: number, y: number, len: number, w = 12) =>
  sub(po('accent', R(x - w / 2), y, R(x + w / 2), y, R(x + 1), y + len), 0.45);

/** A thick plantigrade hind leg with a long sole and blunt claws. */
const hindLeg = (hip: XY, knee: XY, ankle: XY, t: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.72,
    fill: 'base',
    foot: 'sole',
    footFill: 'second',
    footLen: t * 2.6,
    toes: 3,
    claws: 'extra',
  });

/**
 * A foreleg walked on the knuckles: a shaggy upper arm, a thick forearm, a knuckle pad on the
 * ground and three long hooked claws curled back under the hand.
 */
const foreLeg = (sh: XY, el0: XY, wr: XY, t: number, near: boolean): Prim[] => [
  ca('base', sh[0], sh[1], el0[0], el0[1], t, t * 0.9),
  sub(ca('base', el0[0], el0[1], wr[0], wr[1], t * 0.9, t * 0.8), 0.5),
  sub(el('second', wr[0] + 4, -12, t * 0.95, 12), 0.5),
  ...(near ? [sub(tuft('base', [el0[0] - 2, el0[1] - 6], [el0[0] - 6, el0[1] + 26], 3, t * 1.6, false), 0.45)] : []),
  ...claws(
    'extra',
    [
      [wr[0] + t * 0.9, -14],
      [wr[0] + t * 0.5, -8],
      [wr[0] + t * 0.05, -6],
    ],
    near ? 30 : 24,
    176,
    0.35,
  ),
];

/** The near foreleg lifted mid-step: shaggy arm, thick forearm, and three long claws hooked down. */
const liftLeg = (sh: XY, el0: XY, wr: XY, t: number): Prim[] => [
  ca('base', sh[0], sh[1], el0[0], el0[1], t, t * 0.9),
  sub(ca('base', el0[0], el0[1], wr[0], wr[1], t * 0.9, t * 0.75), 0.5),
  sub(tuft('base', [sh[0] + 6, sh[1] + 16], [sh[0] + 2, sh[1] + 50], 3, t * 1.7, false), 0.45),
  sub(el('second', wr[0] + 4, wr[1] + 6, t * 0.8, t * 0.6, 30), 0.5),
  ...claws(
    'extra',
    [
      [wr[0] + 14, wr[1] + 10],
      [wr[0] + 6, wr[1] + 16],
      [wr[0] - 4, wr[1] + 16],
    ],
    36,
    78,
    0.45,
  ),
];

const algiloth = form({
  id: 'algiloth',
  family,
  plan: 'heavy',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legFF', 1, ...foreLeg([34, -120], [58, -76], [62, -28], 17, false)),
    pc('legBF', 'legBF', 1, ...hindLeg([-70, -104], [-58, -62], [-64, -16], 20)),
    px(
      'tail',
      'tail1',
      2,
      fur,
      ca('base', -84, -96, -116, -26, 30, 15),
      sub(tuft('base', [-112, -40], [-126, -8], 3, 30, false), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.1 } },
      shag('Q-110 -168 -56 -184Q-6 -192 36 -158Q64 -138 70 -100', -96, 70, -82, 7, 30),
      lw('M-74 -140Q-62 -126 -70 -110', 0.7),
      lw('M-26 -150Q-14 -134 -22 -118', 0.7),
      lw('M18 -140Q30 -126 22 -110', 0.7),
    ),
    px(
      'fringe',
      'body',
      4,
      { role: 'feature', surface: 'gel' },
      icicle(-78, -62, 22),
      icicle(-30, -58, 26),
      icicle(16, -60, 22),
    ),
    px(
      'plates',
      'crest',
      4,
      { role: 'hook', surface: 'gel' },
      ...plate(-80, -170, 20, 14),
      ...plate(-42, -190, 23, 4),
      ...plate(-2, -190, 21, -8),
      ...plate(32, -164, 17, -20),
    ),
    px('legBN', 'legBN', 5, fur, ...hindLeg([-58, -98], [-40, -58], [-48, -16], 24)),
    px(
      'head',
      'head',
      6,
      fur,
      el('base', 86, -116, 32, 28, 16),
      sub(tuft('base', [66, -136], [50, -158], 3, 28, false), 0.45),
      sub(el('second', 98, -110, 24, 18, 24), 0.5),
      ...muzzle('second', 118, -92, 15, 12, { nose: 'extra', rot: 34 }),
      sub(el('second', 70, -138, 10, 8, -30), 0.45),
    ),
    px('legs', 'legFN', 7, { ...fur, role: 'feature' }, ...liftLeg([58, -112], [86, -84], [100, -66], 20)),
  ],
  eyes: { style: 'sleepy', at: [[94, -122], [108, -116]], size: 20, lid: 0.15 },
  head: [90, -114],
  mouth: [124, -84],
  center: [-14, -120],
  k: 0.98,
  motion: motion('breathe', 'slam', 0.28, 0.02),
  anatomy: ['legs', 'jaws', 'claws', 'tail'],
  hook: 'a row of hexagonal glacier plates set in the frosted fur of a huge ground sloth',
});

export default {
  provenance: provenance('content/families/algiloth/brief.ts', 'p16', 1),
  arts: [algiloth],
} satisfies FormArtModule;
