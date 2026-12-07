import type { FormArtModule } from '../../../src/contracts/art';
import { ca, el, form, lf, ln, mk, motion, pa, pc, po, provenance, rr } from '../../art/plans/kit';

const family = 'kiteray';
const palette = { base: '#23767A', second: '#F2EAD6', accent: '#F2735C' };

/** One ivory horn on the snout tip, curving up and forward (`x`,`y` is the snout tip, `s` its length). */
const lobes = (x: number, y: number, s: number) => [
  pa(
    'second',
    `M${x - s * 0.5} ${y - s * 0.2}Q${x + s * 0.3} ${y - s * 0.4} ${x + s * 0.5} ${y - s * 1.2}Q${x + s * 0.6} ${y - s * 0.3} ${x + s * 0.05} ${y + s * 0.3}Z`,
  ),
];

/** A whip tail ending in a small coral fin. */
const tail = (x1: number, y1: number, x2: number, y2: number, r: number) => [
  ca('base', x1, y1, x2, y2, r, r * 0.6),
  lf('accent', x2, y2, x2 - 30, y2 - 18, 22, -6),
];

const kiteray = form({
  id: 'kiteray',
  family,
  plan: 'drake',
  cls: 's',
  palette,
  pieces: [
    pc('tail', 'tail1', 1, ...tail(-70, -100, -96, -130, 10)),
    pc(
      'body',
      'body',
      2,
      rr('base', -20, -110, 110, 110, 26, 45),
      mk(po('second', -120, -110, 80, -110, -20, -20)),
    ),
    pc('feet', 'legFN', 3, el('second', -42, -28, 15, 10), el('second', 0, -28, 15, 10)),
    pc(
      'head',
      'head',
      4,
      el('base', 64, -104, 52, 46),
      mk(el('second', 76, -76, 34, 16)),
      ln('M90 -80Q102 -74 114 -82'),
    ),
    pc('horn', 'earN', 5, ...lobes(112, -108, 28)),
  ],
  eyes: {
    style: 'oval',
    at: [
      [56, -114],
      [90, -116],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [64, -104],
  mouth: [108, -80],
  center: [-20, -110],
  k: 0.93,
  motion: motion('hover', 'swoop', 0.5, 0.05),
  anatomy: ['wings', 'tail', 'jaws', 'horns', 'floating'],
  hook: 'a rounded diamond body with an ivory snout horn curving forward',
});

const raydrake = form({
  id: 'raydrake',
  family,
  plan: 'drake',
  cls: 'l',
  palette,
  pieces: [
    pc('wingF', 'wingF', 1, po('base', -10, -150, -50, -214, -120, -180, -60, -130)),
    pc('tail', 'tail1', 1, ...tail(-80, -100, -124, -126, 13)),
    pc('legF', 'legBF', 2, ca('base', -50, -90, -64, -18, 16, 10), el('second', -56, -10, 18, 9)),
    pc(
      'body',
      'body',
      3,
      el('base', -24, -106, 74, 44, -8),
      mk(el('second', -14, -76, 60, 18, -8)),
      ca('base', 30, -122, 76, -118, 26, 22),
    ),
    pc('leg', 'legBN', 4, ca('base', -20, -90, -26, -18, 18, 12), el('second', -16, -10, 22, 10)),
    pc(
      'head',
      'head',
      5,
      el('base', 102, -116, 46, 32),
      mk(el('second', 112, -96, 30, 12)),
      ln('M120 -98Q132 -93 144 -100'),
    ),
    pc('horn', 'earN', 6, ...lobes(144, -116, 36)),
    pc('wing', 'wingN', 7, po('base', 20, -132, -40, -204, -130, -146, -40, -98), ln('M10 -128L-100 -144')),
  ],
  eyes: {
    style: 'oval',
    at: [
      [96, -124],
      [124, -126],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [102, -116],
  mouth: [140, -98],
  center: [-24, -106],
  k: 0.75,
  dx: 2,
  motion: motion('breathe', 'swoop', 0.4, 0.03),
  anatomy: ['wings', 'tail', 'jaws', 'horns', 'legs', 'claws'],
  hook: 'wide diamond wings swept back level, a low reaching neck and an ivory snout horn',
});

const vaultmanta = form({
  id: 'vaultmanta',
  family,
  plan: 'drake',
  cls: 'xl',
  palette,
  pieces: [
    pc('wingF', 'wingF', 1, po('base', 0, -160, -8, -250, -60, -170)),
    pc('tail', 'tail1', 1, ...tail(-80, -116, -118, -100, 12)),
    pc('body', 'body', 2, el('base', 0, -126, 86, 52, -6), mk(el('second', 16, -98, 70, 22, -6))),
    pc(
      'head',
      'head',
      3,
      el('base', 92, -140, 50, 40, -6),
      mk(el('second', 106, -114, 34, 14)),
      ln('M116 -114Q128 -108 140 -116'),
    ),
    pc('horn', 'earN', 4, ...lobes(138, -146, 42)),
    pc(
      'wing',
      'wingN',
      5,
      po('base', 40, -150, -50, -266, -126, -150, -40, -118),
      ln('M-50 -258Q-40 -180 20 -146'),
      ln('M-118 -150Q-70 -150 -20 -136'),
    ),
  ],
  eyes: {
    style: 'oval',
    at: [
      [86, -150],
      [114, -152],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [92, -140],
  mouth: [136, -116],
  center: [0, -126],
  k: 0.77,
  dx: -6,
  motion: motion('hover', 'swoop', 0.3, 0.04),
  anatomy: ['wings', 'tail', 'jaws', 'horns', 'floating'],
  hook: 'a broad body with a great pointed wing growing from each shoulder, a big ivory snout horn',
});

export default {
  provenance: provenance('content/families/kiteray/brief.ts'),
  arts: [kiteray, raydrake, vaultmanta],
} satisfies FormArtModule;
