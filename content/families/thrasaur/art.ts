import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  claws,
  el,
  form,
  lf,
  limb,
  lw,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'thrasaur';
/** Crimson scales, cream throat and belly, gold horns and claws, dark wine frill and ridge. */
const palette = { base: '#A8324A', second: '#F0D9C0', accent: '#E8B23A', extra: '#4A1E2A' };
type XY = [number, number];

/** A digitigrade raptor leg: haunch, slim shin, a raised metatarsus, a forward toe with claws and a raised sickle claw. */
const leg = (hip: XY, knee: XY, ankle: XY, foot: XY, t: number) => [
  ...limb({ hip, knee, ankle, thigh: t, shin: 9.5, fill: 'base', foot: 'none' }),
  sub(ca('base', ...ankle, ...foot, 8, 7.5), 0.5),
  sub(ca('base', ...foot, foot[0] + 26, -9, 8, 7.5), 0.5),
  lw(`M${foot[0] + 8} -15L${foot[0] + 10} -2`, 0.6),
  ...claws('accent', [[foot[0] + 30, -11]], 12, 30, 0.3),
  ...claws('accent', [[foot[0] + 6, foot[1] - 6]], 20, -78, 0.5),
];

/** A triangular back plate. */
const spike = (x: number, y: number, s: number, lean = -8) =>
  sub(po('extra', x - s, y + 4, x + lean, y - s * 1.3, x + s, y + 4), 0.5);

/** A fan frill: a spined membrane fanning from `c` between angles a0 and a1 (degrees), with rays. */
function frill(c: XY, r: number, a0: number, a1: number, n: number) {
  const P = (a: number, rr: number) => {
    const t = (a * Math.PI) / 180;
    return `${Math.round(c[0] + Math.cos(t) * rr)} ${Math.round(c[1] + Math.sin(t) * rr)}`;
  };
  let d = `M${P(a0, r * 0.35)}`;
  const rays = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    d += `L${P(a, r)}`;
    if (i < n) d += `Q${P(a + (a1 - a0) / n / 2, r * 0.62)} ${P(a + (a1 - a0) / n, r)}`;
    if (i > 0 && i < n) rays.push(lw(`M${P(a, r * 0.3)}L${P(a, r * 0.84)}`, 0.6));
  }
  let e = `M${P(a0 + 6, r * 0.3)}`;
  for (let i = 0; i <= 6; i++) e += `L${P(a0 + 6 + ((a1 - a0 - 12) * i) / 6, r * 0.64)}`;
  return [
    pa('base', `${d}L${P(a1, r * 0.35)}Z`),
    sub(pa('extra', `${e}L${P(a1 - 6, r * 0.3)}Z`), 0.45),
    ...rays,
  ];
}

const tail: [number, number, number][] = [
  [-36, -134, 36],
  [-76, -138, 26],
  [-106, -140, 17],
  [-126, -142, 10],
];

const thrasaur = form({
  id: 'thrasaur',
  family,
  plan: 'theropod',
  cls: 'l',
  palette,
  surface: 'glossy',
  batch: 'P14',
  pieces: [
    px('legsF', 'legBF', 1, {}, ...leg([-26, -128], [8, -96], [-30, -44], [-16, -12], 19)),
    px(
      'armF',
      'armF',
      1,
      {},
      ca('base', 26, -128, 40, -108, 8, 7),
      ...claws('accent', [[44, -104]], 12, 50, 0.4),
    ),
    px(
      'fin',
      'tail1',
      2,
      { role: 'feature' },
      pa('accent', 'M-108 -146L-138 -194Q-136 -160 -154 -140Q-138 -128 -132 -92L-116 -132Z'),
      lw('M-122 -144L-138 -178', 0.6),
      lw('M-124 -138L-148 -138', 0.6),
    ),
    px(
      'tail',
      'tail1',
      3,
      { belly: { fill: 'second', depth: 0.3 } },
      pa('base', tube(tail)),
      spike(-64, -164, 9),
      spike(-92, -158, 8),
      spike(-116, -152, 7),
    ),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.36 } },
      el('base', -6, -130, 60, 42, -4),
      spike(-34, -168, 10),
      spike(-4, -172, 11),
      spike(24, -168, 10),
      lw('M-36 -112Q-24 -104 -10 -108', 0.6),
      lw('M-6 -120Q6 -112 20 -116', 0.6),
    ),
    px('legs', 'legBN', 5, {}, ...leg([-8, -128], [30, -94], [-4, -42], [10, -12], 22)),
    px(
      'arm',
      'armN',
      6,
      {},
      ca('base', 38, -132, 52, -110, 9, 8),
      sub(ca('base', 52, -110, 66, -118, 8, 7), 0.45),
      ...claws(
        'accent',
        [
          [68, -114],
          [66, -108],
        ],
        12,
        60,
        0.4,
      ),
    ),
    px(
      'frill',
      'crest',
      6,
      { surface: 'matte', role: 'hook' },
      ...frill([72, -176], 60, -232, -62, 5),
      sub(lf('accent', 90, -190, 30, -226, 17, -8), 0.5),
      sub(lf('accent', 80, -186, 10, -196, 15, -6), 0.5),
    ),
    px(
      'head',
      'head',
      7,
      {},
      ca('base', 24, -144, 64, -172, 28, 20),
      sub(pa('second', 'M28 -128Q48 -138 66 -158Q74 -158 74 -148Q58 -132 38 -122Z'), 0.45),
      el('base', 86, -178, 28, 22, -6),
      ca('base', 98, -180, 136, -172, 15, 11),
      sub(pa('second', 'M80 -166Q108 -162 136 -166Q138 -156 128 -152Q104 -148 82 -156Z'), 0.45),
      sub(po('second', 104, -168, 109, -158, 114, -168), 0.4),
      sub(po('second', 118, -169, 123, -159, 128, -169), 0.4),
      lw('M84 -166Q110 -168 140 -170', 0.8),
      lw('M134 -182L140 -178', 0.6),
      spike(68, -194, 7, -2),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [84, -186],
      [100, -188],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [88, -180],
  mouth: [136, -168],
  center: [-6, -134],
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws', 'horns', 'fins'],
  hook: 'a horned frill crest: a crimson-rimmed spined fan with a dark core behind the head, and two gold back-swept horns',
  k: 0.78,
  dx: 6,
});

export default {
  provenance: provenance('content/families/thrasaur/brief.ts', 'P14', 1),
  arts: growingStages([thrasaur], ['thundertooth', 0, 1, -3, 1, 'm'], ['thrashlet', 0, 1, -3, 1, 'xs']),
} satisfies FormArtModule;
