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

/** A jointed raptor leg: haunch, shin, a long sole with toes and claws, and a raised sickle claw. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number) => [
  ...limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: Math.max(13.5, t * 0.7),
    fill: 'base',
    foot: 'sole',
    footLen: t * 2.4,
    toes: 3,
    claws: 'accent',
    ground: 0,
  }),
  ...claws('accent', [[ankle[0] + 4, -14]], 20, -70, 0.45),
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
  [-30, -122, 34],
  [-74, -116, 23],
  [-110, -102, 14],
  [-130, -86, 7],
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
    px('legsF', 'legBF', 1, {}, ...leg([-30, -112], [-2, -74], [-26, -34], 17)),
    px(
      'armF',
      'armF',
      1,
      {},
      ca('base', 26, -112, 42, -92, 8, 6.5),
      ...claws('accent', [[44, -88]], 12, 60, 0.4),
    ),
    px(
      'fin',
      'tail1',
      2,
      { role: 'feature' },
      pa('accent', 'M-112 -104L-140 -138Q-138 -112 -150 -88Q-136 -84 -124 -70L-120 -94Z'),
      lw('M-122 -100L-138 -128', 0.6),
      lw('M-124 -94L-144 -90', 0.6),
    ),
    px(
      'tail',
      'tail1',
      3,
      { belly: { fill: 'second', depth: 0.3 } },
      pa('base', tube(tail)),
      spike(-50, -138, 9),
      spike(-82, -130, 8),
      spike(-108, -116, 7),
    ),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.34 } },
      el('base', -6, -118, 62, 46, -10),
      spike(-30, -156, 11),
      spike(0, -160, 12),
      lw('M-30 -106Q-20 -96 -6 -100', 0.6),
      lw('M-14 -122Q-4 -112 10 -116', 0.6),
    ),
    px('legs', 'legBN', 5, {}, ...leg([-10, -112], [22, -74], [-2, -34], 19)),
    px(
      'arm',
      'armN',
      6,
      {},
      ca('base', 38, -118, 58, -96, 9, 7),
      ...claws(
        'accent',
        [
          [60, -92],
          [54, -88],
        ],
        13,
        70,
        0.4,
      ),
    ),
    px(
      'frill',
      'crest',
      6,
      { surface: 'matte', role: 'hook' },
      ...frill([70, -174], 84, -206, -78, 5),
      sub(lf('accent', 92, -186, 62, -250, 18, -8), 0.5),
      sub(lf('accent', 80, -182, 24, -222, 16, -6), 0.5),
    ),
    px(
      'head',
      'head',
      7,
      {},
      ca('base', 24, -136, 62, -168, 27, 20),
      sub(pa('second', 'M24 -118Q46 -128 62 -150Q72 -150 72 -140Q56 -124 36 -110Z'), 0.45),
      el('base', 94, -174, 40, 21, -8),
      sub(pa('second', 'M74 -164Q100 -156 128 -168Q132 -156 120 -148Q100 -140 76 -150Z'), 0.45),
      lw('M84 -160Q104 -160 126 -168', 0.8),
      lw('M124 -182L128 -178', 0.6),
      spike(70, -190, 7, -2),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [92, -182],
      [108, -185],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [94, -174],
  mouth: [126, -166],
  center: [-6, -120],
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws', 'horns', 'fins'],
  hook: 'a horned frill crest: a crimson-rimmed spined fan with a dark core behind the head, and two gold back-swept horns',
  k: 0.82,
  dx: 6,
});

export default {
  provenance: provenance('content/families/thrasaur/brief.ts', 'P14', 1),
  arts: [thrasaur],
} satisfies FormArtModule;
