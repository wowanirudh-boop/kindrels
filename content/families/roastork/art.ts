import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  feathers,
  form,
  lf,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'roastork';
/** Ember red, coal black, flame gold, ash pale. */
const palette = { base: '#D9483B', second: '#2E2628', accent: '#FFB52E', extra: '#F4E2D2' };

/** A flame-tip plume: a red teardrop feather with a gold tip and a shaft seam. */
function plume(x0: number, y0: number, x1: number, y1: number, w: number) {
  const tx = x0 + (x1 - x0) * 0.55;
  const ty = y0 + (y1 - y0) * 0.55;
  return [
    lf('base', x0, y0, x1, y1, w, 3),
    sub(lf('accent', tx, ty, x1, y1, w * 0.8, 2), 0.45),
    lw(`M${x0} ${y0}Q${(x0 + tx) / 2} ${(y0 + ty) / 2 - 2} ${tx} ${ty}`, 0.6),
  ];
}

/** A wading foot: three forward toes and a hind toe, coal black. */
const foot = (x: number) => [
  lf('second', x - 2, -7, x + 36, -6, 13),
  sub(lf('second', x, -8, x + 28, -14, 13, -2), 0.45),
  lf('second', x + 2, -7, x - 22, -6, 13),
];

const roastork = form({
  id: 'roastork',
  family,
  plan: 'wader',
  cls: 'm',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ca('second', -8, -112, 22, -86, 8, 6.5),
      ca('second', 24, -84, -14, -78, 6.5, 6.2),
      sub(lf('second', -14, -78, -36, -66, 13, -3), 0.45),
    ),
    pc('tail', 'tail1', 2, ...feathers('second', [-76, -134], 156, 176, 3, 50, 22)),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'extra', depth: 0.26 } },
      pa(
        'base',
        'M-88 -140C-84 -178 -32 -190 20 -180C50 -174 64 -150 56 -126C46 -98 6 -88 -30 -94C-66 -100 -90 -114 -88 -140Z',
      ),
      lw('M-40 -110Q-16 -104 10 -110', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ca('second', 4, -104, 10, -58, 8, 6.5),
      sub(ci('second', 10, -58, 8), 0.45),
      ca('second', 10, -58, 4, -10, 6.5, 6),
      ...foot(4),
    ),
    pc(
      'wing',
      'wingN',
      5,
      lf('base', 40, -160, -60, -128, 52, 6),
      ...feathers('second', [-24, -136], 164, 178, 3, 92, 24, { shrink: 0.15 }),
      sub(lf('base', 34, -152, -20, -132, 32, 4), 0.5),
      lw('M20 -156Q4 -146 -8 -144', 0.6),
      lw('M6 -162Q-10 -150 -24 -148', 0.6),
    ),
    px(
      'plumes',
      'head',
      6,
      { surface: 'fur', role: 'hook' },
      ...plume(48, -234, -6, -264, 20),
      ...plume(42, -226, -10, -236, 18),
      ...plume(54, -240, 14, -282, 18),
    ),
    px(
      'neck',
      'head',
      2,
      { surface: 'fur' },
      pa(
        'base',
        tube([
          [18, -140, 22],
          [50, -176, 13],
          [40, -198, 12],
          [52, -218, 14],
        ]),
      ),
      lw('M42 -168Q50 -178 50 -190', 0.6),
    ),
    px('head', 'head', 7, { surface: 'fur' }, ci('base', 58, -224, 27), lw('M40 -214Q46 -204 56 -200', 0.6)),
    px(
      'bill',
      'head',
      8,
      { surface: 'glossy' },
      pa('second', 'M74 -238C100 -232 124 -210 142 -186C118 -198 96 -208 76 -212Z'),
      lw('M76 -222Q104 -210 134 -188', 0.7),
    ),
  ],
  eyes: {
    style: 'oval',
    at: [
      [56, -232],
      [70, -234],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [60, -222],
  mouth: [138, -186],
  center: [-14, -136],
  motion: motion('bob', 'strike', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a crest of long red plumes swept back from the head, each with a gold flame tip',
  k: 0.84,
  dx: -2,
});

export default {
  provenance: provenance('content/families/roastork/brief.ts', 'P12', 1),
  arts: growingStages([roastork], ['emberbill', 0, 1, -5, 0, 'm'], ['roastpip', 1, 1, -5, 0, 'xs']),
} satisfies FormArtModule;
