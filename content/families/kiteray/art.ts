import type { FormArtModule } from '../../../src/contracts/art';
import { ca, el, form, lf, ln, lw, motion, pa, pc, po, provenance, px, rr, tube } from '../../art/plans/kit';

const family = 'kiteray';
const palette = { base: '#23767A', second: '#F2EAD6', accent: '#F2735C' };
const gloss = { surface: 'glossy' } as const;

/** One ivory horn on the snout tip, curving up and forward (`x`,`y` is the snout tip, `s` its length). */
const horn = (x: number, y: number, s: number) =>
  pa(
    'second',
    `M${x - s * 0.5} ${y - s * 0.2}Q${x + s * 0.3} ${y - s * 0.4} ${x + s * 0.5} ${y - s * 1.2}Q${x + s * 0.6} ${y - s * 0.3} ${x + s * 0.05} ${y + s * 0.3}Z`,
  );

/** A whip tail through the given points (x, y, half-width), ending in a small coral fin. */
const tail = (pts: [number, number, number][], fin: number) => {
  const [x, y] = pts[pts.length - 1] as [number, number, number];
  return [pa('base', tube(pts)), lf('accent', x + 4, y, x - fin, y + fin * 0.2, fin * 0.7, -6)];
};

const kiteray = form({
  id: 'kiteray',
  family,
  plan: 'ray',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'tail',
      'tail1',
      1,
      ...tail(
        [
          [-60, -110, 8],
          [-92, -126, 6],
          [-108, -150, 4],
        ],
        26,
      ),
    ),
    px(
      'body',
      'body',
      2,
      { ...gloss, role: 'hook', belly: { fill: 'second', depth: 0.42 } },
      rr('base', -20, -110, 110, 110, 26, 45),
    ),
    px(
      'fins',
      'wingN',
      3,
      { role: 'feature' },
      lf('accent', -34, -40, -60, -6, 26, -6),
      lf('accent', 4, -40, 14, -4, 26, 6),
    ),
    px(
      'head',
      'head',
      4,
      { ...gloss, belly: { fill: 'second', depth: 0.34 } },
      el('base', 64, -104, 52, 46),
      ln('M90 -80Q102 -74 114 -82'),
    ),
    pc('horn', 'earN', 5, horn(112, -108, 28)),
  ],
  eyes: {
    style: 'round',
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
  k: 0.9,
  motion: motion('hover', 'swoop', 0.5, 0.05),
  anatomy: ['wings', 'fins', 'tail', 'jaws', 'horns', 'floating'],
  hook: 'a rounded diamond kite body with an ivory snout horn and coral fin tassels',
});

const raydrake = form({
  id: 'raydrake',
  family,
  plan: 'ray',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    pc('wingF', 'wingF', 1, pa('base', 'M34 -146Q-6 -184 -70 -214Q-56 -178 -62 -138Z')),
    pc(
      'tail',
      'tail1',
      1,
      ...tail(
        [
          [-60, -112, 11],
          [-96, -112, 7],
          [-118, -132, 5],
        ],
        28,
      ),
    ),
    pc(
      'legs',
      'legBF',
      2,
      ca('base', -40, -100, -48, -60, 15, 11),
      lf('second', -48, -60, -36, -42, 15, 3),
      ca('base', -4, -98, -8, -56, 16, 12),
      lf('second', -8, -56, 4, -38, 15, 3),
    ),
    px(
      'body',
      'body',
      3,
      { ...gloss, belly: { fill: 'second', depth: 0.36 } },
      pa('base', 'M-76 -112Q-40 -158 20 -158Q70 -154 88 -128Q70 -92 20 -86Q-40 -82 -76 -112Z'),
    ),
    px(
      'head',
      'head',
      4,
      { ...gloss, belly: { fill: 'second', depth: 0.36 } },
      ca('base', 60, -132, 92, -142, 22, 20),
      el('base', 112, -146, 40, 30),
      ln('M128 -128Q140 -124 150 -132'),
    ),
    pc('horn', 'earN', 5, horn(146, -150, 34)),
    px(
      'wing',
      'wingN',
      6,
      { role: 'hook' },
      pa('base', 'M44 -122Q4 -74 -68 -36Q-54 -78 -62 -114Z'),
      lw('M30 -118Q-14 -86 -60 -46', 0.8),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [104, -154],
      [128, -156],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [112, -146],
  mouth: [146, -130],
  center: [0, -120],
  k: 0.77,
  dx: -4,
  motion: motion('hover', 'swoop', 0.4, 0.04),
  anatomy: ['wings', 'fins', 'tail', 'jaws', 'horns', 'legs', 'claws', 'floating'],
  hook: 'one broad diamond wing swept down and back, a reaching horned head and dangling claws',
});

const vaultmanta = form({
  id: 'vaultmanta',
  family,
  plan: 'ray',
  cls: 'xl',
  palette,
  surface: 'glossy',
  pieces: [
    pc('wingF', 'wingF', 1, pa('base', 'M76 -150Q4 -204 -72 -238Q-60 -192 -78 -140Z')),
    pc(
      'tail',
      'tail1',
      1,
      ...tail(
        [
          [-70, -124, 12],
          [-106, -118, 8],
          [-124, -94, 5],
        ],
        32,
      ),
    ),
    px(
      'ridge',
      'crest',
      2,
      { role: 'feature' },
      po('accent', -40, -150, -28, -176, -14, -154),
      po('accent', -6, -158, 8, -186, 22, -160),
      po('accent', 30, -160, 46, -184, 58, -158),
    ),
    px(
      'body',
      'body',
      3,
      { ...gloss, belly: { fill: 'second', depth: 0.34 } },
      pa('base', 'M-84 -128Q-30 -166 40 -164Q104 -160 132 -138Q106 -108 40 -102Q-30 -100 -84 -128Z'),
      ln('M110 -124Q124 -120 134 -128'),
    ),
    px(
      'lobes',
      'head',
      4,
      gloss,
      lf('base', 120, -146, 150, -164, 18, 4),
      lf('base', 122, -130, 152, -112, 18, -4),
    ),
    pc('horn', 'earN', 5, horn(128, -158, 40)),
    px(
      'wing',
      'wingN',
      6,
      { ...gloss, role: 'hook' },
      pa('base', 'M96 -122Q24 -58 -62 -22Q-50 -70 -74 -118Z'),
      lw('M70 -118Q10 -70 -54 -32', 0.8),
      lw('M20 -120Q-20 -80 -60 -50', 0.8),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [94, -146],
      [114, -148],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [104, -144],
  mouth: [126, -126],
  center: [0, -128],
  k: 0.77,
  motion: motion('hover', 'swoop', 0.3, 0.04),
  anatomy: ['wings', 'fins', 'tail', 'jaws', 'horns', 'floating'],
  hook: 'one vast diamond of wing with coral-edged tips, cephalic lobes and a long ivory horn',
});

export default {
  provenance: provenance('content/families/kiteray/brief.ts'),
  arts: [kiteray, raydrake, vaultmanta],
} satisfies FormArtModule;
