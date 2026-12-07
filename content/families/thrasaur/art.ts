import type { FormArtModule } from '../../../src/contracts/art';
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
  ...limb({ hip, knee, ankle, thigh: t, shin: 9, fill: 'base', foot: 'none' }),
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
  [-36, -152, 36],
  [-80, -156, 25],
  [-116, -158, 15],
  [-138, -160, 9],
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
    px('legsF', 'legBF', 1, {}, ...leg([-26, -146], [4, -104], [-30, -44], [-16, -12], 21)),
    px(
      'armF',
      'armF',
      1,
      {},
      ca('base', 26, -146, 40, -126, 8, 7),
      ...claws('accent', [[44, -122]], 12, 50, 0.4),
    ),
    px(
      'fin',
      'tail1',
      2,
      { role: 'feature' },
      pa('accent', 'M-120 -164L-150 -204Q-148 -176 -166 -158Q-150 -148 -144 -118L-128 -150Z'),
      lw('M-136 -162L-150 -188', 0.6),
      lw('M-138 -156L-160 -156', 0.6),
    ),
    px(
      'tail',
      'tail1',
      3,
      { belly: { fill: 'second', depth: 0.3 } },
      pa('base', tube(tail)),
      spike(-64, -180, 9),
      spike(-98, -174, 8),
      spike(-126, -168, 7),
    ),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.36 } },
      el('base', -6, -148, 60, 42, -4),
      spike(-34, -184, 10),
      spike(-4, -188, 11),
      spike(24, -184, 10),
      lw('M-36 -136Q-24 -128 -10 -132', 0.6),
      lw('M-6 -140Q6 -132 20 -136', 0.6),
    ),
    px('legs', 'legBN', 5, {}, ...leg([-8, -146], [26, -102], [-4, -42], [10, -12], 24)),
    px(
      'arm',
      'armN',
      6,
      {},
      ca('base', 38, -150, 52, -128, 9, 8),
      sub(ca('base', 52, -128, 66, -136, 8, 7), 0.45),
      ...claws(
        'accent',
        [
          [68, -132],
          [66, -126],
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
      ...frill([72, -194], 72, -224, -70, 5),
      sub(lf('accent', 90, -208, 36, -252, 17, -8), 0.5),
      sub(lf('accent', 80, -204, 12, -224, 15, -6), 0.5),
    ),
    px(
      'head',
      'head',
      7,
      {},
      ca('base', 26, -164, 64, -190, 24, 18),
      sub(pa('second', 'M28 -146Q48 -156 66 -176Q74 -176 74 -166Q58 -150 38 -140Z'), 0.45),
      el('base', 86, -196, 28, 22, -6),
      ca('base', 98, -198, 136, -190, 15, 11),
      sub(pa('second', 'M80 -184Q108 -180 136 -184Q138 -174 128 -170Q104 -166 82 -174Z'), 0.45),
      sub(po('second', 104, -186, 109, -176, 114, -186), 0.4),
      sub(po('second', 118, -187, 123, -177, 128, -187), 0.4),
      lw('M84 -184Q110 -186 140 -188', 0.8),
      lw('M134 -200L140 -196', 0.6),
      spike(68, -212, 7, -2),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [84, -204],
      [100, -206],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [88, -198],
  mouth: [136, -186],
  center: [-6, -152],
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws', 'horns', 'fins'],
  hook: 'a horned frill crest: a crimson-rimmed spined fan with a dark core behind the head, and two gold back-swept horns',
  k: 0.76,
  dx: 8,
});

export default {
  provenance: provenance('content/families/thrasaur/brief.ts', 'P14', 1),
  arts: [thrasaur],
} satisfies FormArtModule;
