import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, el, form, lw, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'chimarrow';
/** Pale silvery-lilac skin, dusky lilac fins, violet venom spine, dark plum marbling. */
const palette = { base: '#DCD6E8', second: '#8F80B4', accent: '#A23FD6', extra: '#463A63' };

const chimarrow = form({
  id: 'chimarrow',
  family,
  plan: 'swimmer',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc('finF', 'wingF', 1, pa('second', 'M40 -90C20 -76 -10 -64 -46 -64C-30 -80 -4 -96 20 -104Z')),
    px(
      'wisps',
      'tail2',
      1,
      { surface: 'gel' },
      pa(
        'base',
        tube([
          [-96, -112, 7],
          [-124, -124, 7],
          [-146, -146, 6],
          [-142, -172, 6],
          [-126, -176, 6],
        ]),
      ),
      sub(
        pa(
          'base',
          tube([
            [-100, -108, 7],
            [-122, -104, 6],
            [-138, -106, 6],
          ]),
        ),
        0.45,
      ),
      sub(
        pa(
          'second',
          tube([
            [-98, -104, 6],
            [-114, -90, 6],
            [-130, -86, 6],
          ]),
        ),
        0.45,
      ),
    ),
    px(
      'dorsal2',
      'crest',
      2,
      {},
      pa('second', 'M14 -146C-14 -156 -60 -134 -100 -120L-96 -106C-60 -118 -10 -132 14 -134Z'),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.24 } },
      pa(
        'base',
        'M120 -100C120 -138 98 -162 62 -162C20 -162 -20 -138 -62 -122Q-84 -116 -100 -114L-100 -104Q-82 -102 -62 -96C-26 -82 10 -52 54 -52C92 -52 120 -68 120 -100Z',
      ),
      sub(el('base', 110, -92, 19, 18), 0.45),
      lw('M100 -74Q106 -68 116 -72', 0.8),
      lw('M-50 -110Q-10 -124 20 -110Q46 -98 70 -104Q86 -108 98 -100', 1),
      lw('M50 -146Q64 -126 56 -102', 0.7),
      lw('M78 -150Q94 -136 98 -116', 0.7),
      lw('M16 -84Q40 -78 64 -82', 0.7),
    ),
    px(
      'spine',
      'crest',
      4,
      { surface: 'glossy', role: 'hook' },
      pa('second', 'M56 -156C50 -180 44 -204 34 -222C26 -196 4 -170 -8 -150Z'),
      ca('accent', 58, -154, 34, -224, 8, 6.5),
      lw('M44 -170Q26 -168 8 -158', 0.6),
    ),
    // A pelvic limb-fin held forward under the snout like a hand: a fin stalk, a palm and three
    // thick fin rays curled as grasping fingers.
    pc(
      'grip',
      'armN',
      4,
      ca('second', 60, -70, 76, -54, 9, 8),
      el('second', 84, -48, 15, 11, 25),
      ca('second', 88, -52, 108, -48, 7, 6.5),
      ca('second', 92, -44, 106, -34, 7, 6.5),
      ca('second', 82, -42, 86, -32, 7, 6.5),
    ),
    px(
      'fin',
      'wingN',
      5,
      { surface: 'glossy' },
      pa('second', 'M70 -86C54 -58 18 -32 -36 -26C-22 -54 6 -80 38 -100Z'),
      lw('M58 -84Q30 -56 -14 -36', 0.6),
      lw('M46 -92Q22 -70 -16 -50', 0.6),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [
      [70, -120],
      [94, -122],
    ],
    size: 42,
    iris: 'accent',
  },
  head: [80, -114],
  mouth: [108, -78],
  center: [10, -104],
  motion: motion('swim', 'lunge', 0.35, 0.04),
  anatomy: ['fins', 'tail', 'noLegs', 'stinger', 'floating', 'hands'],
  hook: 'a tall violet venom spine at the front of its dorsal fin',
  batch: 'T23c',
  k: 0.82,
  dx: 10,
  dy: 0,
});

export default {
  provenance: provenance('content/families/chimarrow/brief.ts', 'T23c', 2),
  arts: growingStages([chimarrow], ['charmaw', 0, 1, 0, 20, 's'], ['ashkit', 0, 1, 0, 20, 'xs']),
} satisfies FormArtModule;
