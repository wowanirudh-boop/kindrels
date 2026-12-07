import type { FormArtModule, PaletteSlot, Prim } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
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
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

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
function shag(
  back: string,
  x0: number,
  x1: number,
  y: number,
  locks: number,
  drop: number,
  fill: PaletteSlot = 'base',
) {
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
    fill: 'second',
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
  sub(ca('second', el0[0], el0[1], wr[0], wr[1], t * 0.9, t * 0.8), 0.5),
  sub(el('second', wr[0] + 4, -12, t * 0.95, 12), 0.5),
  ...(near
    ? [sub(tuft('base', [el0[0] - 2, el0[1] - 6], [el0[0] - 6, el0[1] + 26], 3, t * 1.6, false), 0.45)]
    : []),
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
  sub(ca('second', el0[0], el0[1], wr[0], wr[1], t * 0.85, t * 0.7), 0.5),
  sub(tuft('base', [el0[0] - 10, el0[1] - 18], [el0[0] - 6, el0[1] + 18], 3, t * 1.8, false), 0.45),
  sub(el('second', wr[0] + 6, wr[1] + 4, t * 0.85, t * 0.62, 20), 0.5),
  ...claws(
    'extra',
    [
      [wr[0] + 12, wr[1] + 8],
      [wr[0] + 2, wr[1] + 13],
      [wr[0] - 8, wr[1] + 13],
    ],
    38,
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
    pc('legsF', 'legFF', 1, ...foreLeg([30, -120], [50, -76], [52, -28], 17, false)),
    pc('legBF', 'legBF', 1, ...hindLeg([-74, -100], [-66, -60], [-72, -16], 20)),
    px(
      'tail',
      'tail1',
      2,
      fur,
      pa(
        'base',
        tube([
          [-80, -112, 30],
          [-108, -70, 24],
          [-120, -30, 17],
          [-104, -12, 12],
        ]),
      ),
      sub(tuft('base', [-112, -70], [-128, -62], 3, 26, false), 0.45),
    ),
    px('legBN', 'legBN', 2, fur, ...hindLeg([-54, -96], [-38, -58], [-46, -16], 24)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.1 } },
      shag('Q-104 -150 -76 -178Q-40 -204 4 -186Q40 -168 56 -138Q72 -118 68 -96', -94, 68, -84, 7, 34),
      lw('M-74 -142Q-62 -128 -70 -112', 0.7),
      lw('M-28 -152Q-16 -136 -24 -120', 0.7),
      lw('M14 -144Q26 -130 18 -114', 0.7),
    ),
    px(
      'fringe',
      'body',
      4,
      { role: 'feature', surface: 'gel' },
      icicle(-74, -60, 22),
      icicle(-26, -56, 26),
      icicle(20, -58, 22),
    ),
    px(
      'plates',
      'crest',
      4,
      { role: 'hook', surface: 'gel' },
      ...plate(-78, -176, 19, 18),
      ...plate(-42, -198, 23, 6),
      ...plate(-2, -190, 21, -10),
      ...plate(30, -166, 17, -24),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      el('base', 84, -134, 34, 28, 10),
      sub(tuft('base', [62, -150], [44, -172], 3, 30, false), 0.45),
      sub(el('second', 114, -120, 28, 17, 28), 0.5),
      ...muzzle('second', 128, -106, 13, 11, { nose: 'extra', rot: 34 }),
      sub(lf('second', 70, -142, 112, -130, 13, 2), 0.45),
      sub(el('second', 66, -156, 10, 8, -30), 0.45),
    ),
    px('legs', 'legFN', 7, { ...fur, role: 'feature' }, ...liftLeg([48, -104], [76, -66], [108, -58], 20)),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [90, -138],
      [104, -134],
    ],
    size: 22,
    lid: 0.15,
  },
  head: [88, -130],
  mouth: [128, -100],
  center: [-14, -120],
  k: 0.84,
  dx: 2,
  motion: motion('breathe', 'slam', 0.28, 0.02),
  anatomy: ['legs', 'jaws', 'claws', 'tail'],
  hook: 'a row of hexagonal glacier plates set in the frosted fur of a huge ground sloth',
});

export default {
  provenance: provenance('content/families/algiloth/brief.ts', 'p16', 1),
  arts: [algiloth],
} satisfies FormArtModule;
