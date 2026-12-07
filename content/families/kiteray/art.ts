import type { FormArtModule } from '../../../src/contracts/art';
import { ca, el, form, lf, ln, mk, motion, pc, po, provenance } from '../../art/plans/kit';

const family = 'kiteray';
const palette = { base: '#6A4FA8', second: '#F2E4C8', accent: '#F28A2E' };

/** A diamond-shaped tail tip. */
const tip = (x: number, y: number, s: number) =>
  po('accent', x, y - s, x + s * 0.7, y, x, y + s, x - s * 0.7, y);

const kiteray = form({
  id: 'kiteray',
  family,
  plan: 'drake',
  cls: 's',
  palette,
  pieces: [
    pc('hornF', 'earF', 1, lf('accent', 80, -146, 30, -184, 18, 4)),
    pc('tail', 'tail1', 1, ca('base', -78, -110, -110, -168, 9, 6), tip(-113, -176, 18)),
    pc(
      'body',
      'body',
      2,
      po('base', -90, -112, -14, -196, 50, -114, -14, -46),
      mk(po('second', -90, -112, 50, -114, -14, -46)),
      ln('M-14 -190L-14 -52'),
    ),
    pc('feet', 'legFN', 3, el('second', -30, -44, 14, 10), el('second', 4, -46, 14, 10)),
    pc('head', 'head', 4, el('base', 72, -114, 50, 44), ln('M96 -92Q107 -85 118 -93')),
    pc('horn', 'earN', 5, lf('accent', 64, -148, 4, -170, 20, 4)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [68, -120],
      [98, -122],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [72, -114],
  mouth: [110, -90],
  center: [-10, -120],
  k: 0.9,
  dx: 4,
  motion: motion('hover', 'swoop', 0.5, 0.05),
  anatomy: ['wings', 'tail', 'jaws', 'horns', 'floating'],
  hook: 'a diamond kite body with two swept-back horns',
});

const raydrake = form({
  id: 'raydrake',
  family,
  plan: 'drake',
  cls: 'l',
  palette,
  pieces: [
    pc('wingF', 'wingF', 1, po('base', -4, -140, -54, -234, -124, -160, -40, -112)),
    pc('tail', 'tail1', 2, ca('base', -60, -96, -114, -140, 14, 7), tip(-120, -148, 20)),
    pc('legsF', 'legFF', 2, ca('base', 20, -76, 22, -12, 13, 9), ca('base', -46, -76, -50, -12, 13, 9)),
    pc(
      'body',
      'body',
      3,
      el('base', -10, -94, 62, 40),
      mk(el('second', 4, -64, 56, 20)),
      ca('base', 30, -110, 66, -160, 22, 16),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ca('base', 36, -76, 44, -12, 14, 10),
      ca('base', -30, -76, -34, -12, 14, 10),
      el('second', 50, -8, 16, 8),
    ),
    pc('head', 'head', 5, el('base', 86, -172, 38, 26, -6), ln('M104 -156Q113 -151 122 -157')),
    pc('hornF', 'earF', 4, lf('accent', 90, -188, 44, -216, 16, 4)),
    pc('horn', 'earN', 6, lf('accent', 76, -186, 20, -204, 18, 4)),
    pc('wing', 'wingN', 7, po('base', 6, -132, -24, -228, -110, -136, -26, -100)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [84, -178],
      [104, -181],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [86, -172],
  mouth: [118, -156],
  center: [-10, -100],
  k: 0.9,
  dx: 4,
  motion: motion('breathe', 'swoop', 0.4, 0.03),
  anatomy: ['wings', 'tail', 'jaws', 'horns', 'legs', 'claws'],
  hook: 'diamond wings raised high, swept horns and a diamond tail tip',
});

const vaultmanta = form({
  id: 'vaultmanta',
  family,
  plan: 'drake',
  cls: 'xl',
  palette,
  pieces: [
    pc('tail', 'tail1', 1, ca('base', -116, -78, -150, -132, 11, 7), tip(-154, -142, 18)),
    pc('hornF', 'earF', 1, lf('accent', 112, -190, 70, -232, 18, 4)),
    pc(
      'body',
      'body',
      2,
      po('base', -130, -70, -62, -226, 92, -172, 22, -36),
      mk(po('second', -130, -70, 92, -172, 22, -36)),
      ln('M-58 -218L18 -46'),
      ln('M-100 -130Q-40 -150 30 -190'),
    ),
    pc('head', 'head', 4, el('base', 106, -168, 34, 28, -14), ln('M124 -150Q132 -147 139 -153')),
    pc('horn', 'earN', 5, lf('accent', 96, -188, 40, -214, 20, 4)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [102, -174],
      [124, -180],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [106, -168],
  mouth: [134, -150],
  center: [-20, -130],
  k: 0.78,
  dx: 8,
  motion: motion('hover', 'swoop', 0.3, 0.04),
  anatomy: ['wings', 'tail', 'jaws', 'horns', 'floating'],
  hook: 'one vast diamond wing banked to climb, horns swept back like fins',
});

export default {
  provenance: provenance('content/families/kiteray/brief.ts'),
  arts: [kiteray, raydrake, vaultmanta],
} satisfies FormArtModule;
