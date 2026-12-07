import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  feathers,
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
    shin: t * 0.66,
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
      ...feathers('extra', [72, -172], -196, -92, 5, 64, 26, { shrink: 0.15 }),
      lf('accent', 80, -186, 40, -240, 16, -6),
      lf('accent', 68, -178, 14, -206, 15, -5),
    ),
    px(
      'head',
      'head',
      7,
      {},
      ca('base', 26, -138, 60, -168, 24, 18),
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
  hook: 'a horned frill crest: a fan of dark spined membrane behind the head with two gold back-swept horns',
  k: 0.82,
  dx: 6,
});

export default {
  provenance: provenance('content/families/thrasaur/brief.ts', 'P14', 1),
  arts: [thrasaur],
} satisfies FormArtModule;
