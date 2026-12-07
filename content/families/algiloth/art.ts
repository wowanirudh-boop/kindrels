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
    150,
    -0.55,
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
    pc('legsF', 'legFF', 1, ...foreLeg([40, -110], [52, -66], [48, -26], 18, false)),
    pc('legBF', 'legBF', 1, ...hindLeg([-62, -104], [-50, -60], [-58, -16], 20)),
    px(
      'tail',
      'tail1',
      2,
      fur,
      ca('base', -96, -100, -118, -40, 26, 16),
      sub(tuft('base', [-118, -50], [-122, -14], 3, 30, false), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.12 } },
      shag('Q-108 -150 -60 -176Q0 -194 50 -160Q80 -136 76 -90', -100, 76, -86, 7, 32),
      lw('M-70 -130Q-60 -118 -66 -104', 0.7),
      lw('M-20 -140Q-8 -126 -16 -110', 0.7),
      lw('M30 -136Q40 -122 32 -108', 0.7),
    ),
    px(
      'fringe',
      'body',
      4,
      { role: 'feature', surface: 'gel' },
      icicle(-82, -66, 22),
      icicle(-32, -62, 26),
      icicle(18, -62, 24),
      icicle(56, -70, 18, 11),
    ),
    px(
      'plates',
      'crest',
      4,
      { role: 'hook', surface: 'gel' },
      ...plate(-74, -164, 20, 10),
      ...plate(-36, -186, 23, 0),
      ...plate(6, -190, 22, -6),
      ...plate(44, -170, 18, -14),
    ),
    px('legBN', 'legBN', 5, fur, ...hindLeg([-52, -98], [-34, -56], [-42, -16], 24)),
    px(
      'head',
      'head',
      6,
      fur,
      el('base', 92, -104, 30, 28, 10),
      sub(tuft('base', [72, -122], [56, -142], 3, 28, false), 0.45),
      sub(el('second', 102, -100, 22, 18, 16), 0.5),
      ...muzzle('second', 120, -86, 16, 12, { nose: 'extra', rot: 20 }),
      sub(el('second', 72, -126, 10, 8, -30), 0.45),
    ),
    px('legs', 'legFN', 7, { ...fur, role: 'feature' }, ...foreLeg([62, -106], [80, -62], [76, -26], 21, true)),
  ],
  eyes: { style: 'sleepy', at: [[100, -110], [114, -106]], size: 20, lid: 0.15 },
  head: [96, -102],
  mouth: [126, -80],
  center: [-14, -120],
  k: 0.98,
  dx: 0,
  motion: motion('breathe', 'slam', 0.28, 0.02),
  anatomy: ['legs', 'jaws', 'claws', 'tail'],
  hook: 'a row of hexagonal glacier plates set in the frosted fur of a huge ground sloth',
});

export default {
  provenance: provenance('content/families/algiloth/brief.ts', 'p16', 1),
  arts: [algiloth],
} satisfies FormArtModule;
