import type { FormArtModule } from '../../../src/contracts/art';
import {
  el,
  form,
  jointLeg,
  lf,
  ln,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  rr,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'kiteray';
const palette = { base: '#23767A', second: '#F2EAD6', accent: '#F2735C' };
const gloss = { surface: 'glossy' } as const;

/** One ivory horn on the snout tip, curving up and forward (`x`,`y` is the snout tip, `s` its length), with ridges. */
const horn = (x: number, y: number, s: number) => [
  pa(
    'second',
    `M${x - s * 0.5} ${y - s * 0.2}Q${x + s * 0.3} ${y - s * 0.4} ${x + s * 0.5} ${y - s * 1.2}Q${x + s * 0.6} ${y - s * 0.3} ${x + s * 0.05} ${y + s * 0.3}Z`,
  ),
  lw(`M${x - s * 0.05} ${y - s * 0.32}L${x + s * 0.28} ${y - s * 0.2}`, 0.6),
  lw(`M${x + s * 0.18} ${y - s * 0.66}L${x + s * 0.42} ${y - s * 0.58}`, 0.6),
];

/** A whip tail through the given points (x, y, half-width), ending in a small coral fin with a seam. */
const tail = (pts: [number, number, number][], fin: number) => {
  const [x, y] = pts[pts.length - 1] as [number, number, number];
  return [
    pa('base', tube(pts)),
    sub(lf('accent', x + 4, y, x - fin, y + fin * 0.2, fin * 0.7, -6), 0.45),
    lw(`M${x} ${y + 1}L${x - fin * 0.7} ${y + fin * 0.15}`, 0.6),
  ];
};

/** A ray's head: skull, a cream jaw and a mouth seam. */
const head = (x: number, y: number, rx: number, ry: number) => [
  el('base', x, y, rx, ry),
  sub(el('second', x + rx * 0.22, y + ry * 0.55, rx * 0.66, ry * 0.36, -6), 0.45),
  ln(`M${x + rx * 0.3} ${y + ry * 0.36}Q${x + rx * 0.7} ${y + ry * 0.42} ${x + rx * 0.96} ${y + ry * 0.12}`),
];

/** Fin rays across a wing: lines from the root towards each given point. */
const rays = (x: number, y: number, tips: [number, number][]) =>
  tips.map(([tx, ty]) => lw(`M${x} ${y}Q${(x + tx) / 2} ${(y + ty) / 2 + 6} ${tx} ${ty}`, 0.6));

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
      lw('M-70 -110Q-30 -104 20 -112', 0.6),
      lw('M-6 -66L4 -60', 0.6),
      lw('M-16 -64L-6 -56', 0.6),
    ),
    px(
      'fins',
      'wingN',
      3,
      { role: 'feature' },
      lf('accent', -34, -40, -60, -6, 26, -6),
      lw('M-36 -36L-54 -12', 0.6),
      lf('accent', 4, -40, 14, -4, 26, 6),
      lw('M5 -36L12 -10', 0.6),
    ),
    px('head', 'head', 4, gloss, ...head(64, -104, 52, 46)),
    pc('horn', 'earN', 5, ...horn(112, -108, 28)),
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
    pc(
      'wingF',
      'wingF',
      1,
      pa('base', 'M34 -146Q-6 -184 -70 -214Q-56 -178 -62 -138Z'),
      lw('M20 -150Q-20 -172 -60 -200', 0.6),
    ),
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
      ...jointLeg(
        'base',
        [
          [-40, -104],
          [-50, -70],
          [-40, -50],
        ],
        12,
      ),
      ...jointLeg(
        'base',
        [
          [-4, -100],
          [-10, -64],
          [2, -44],
        ],
        12,
      ),
      lf('second', -40, -52, -26, -40, 14, 3),
      lf('second', 2, -46, 16, -34, 14, 3),
    ),
    px(
      'body',
      'body',
      3,
      { ...gloss, belly: { fill: 'second', depth: 0.34 } },
      // Body, shoulder and neck in one sweep up to the head, so the neck grows out of the back.
      pa(
        'base',
        'M-76 -112Q-40 -158 20 -160Q56 -164 76 -176Q100 -170 108 -150Q96 -128 70 -122Q50 -100 20 -90Q-40 -84 -76 -112Z',
      ),
      po('accent', -40, -150, -28, -170, -16, -156),
      lw('M-18 -150Q10 -158 40 -160', 0.6),
    ),
    px('head', 'head', 4, gloss, ...head(112, -152, 40, 28)),
    pc('horn', 'earN', 5, ...horn(146, -156, 34)),
    px(
      'wing',
      'wingN',
      6,
      { role: 'hook' },
      pa('base', 'M48 -122Q6 -70 -72 -30Q-56 -78 -66 -116Z'),
      mk(pa('accent', 'M-68 -36Q-60 -60 -64 -80Q-40 -66 -20 -58Q-44 -48 -68 -36Z')),
      ...rays(30, -118, [
        [-60, -46],
        [-52, -86],
      ]),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [104, -158],
      [126, -160],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [112, -152],
  mouth: [146, -136],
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
    pc(
      'wingF',
      'wingF',
      1,
      pa('base', 'M76 -150Q4 -204 -72 -238Q-60 -192 -78 -140Z'),
      lw('M50 -160Q0 -196 -60 -222', 0.6),
    ),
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
      sub(po('accent', -6, -158, 8, -186, 22, -160), 0.45),
      sub(po('accent', 30, -160, 46, -184, 58, -158), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      { ...gloss, belly: { fill: 'second', depth: 0.34 } },
      pa('base', 'M-84 -128Q-30 -166 40 -164Q104 -160 132 -138Q106 -108 40 -102Q-30 -100 -84 -128Z'),
      ln('M110 -124Q124 -120 134 -128'),
      lw('M40 -112L48 -104', 0.6),
      lw('M30 -112L38 -104', 0.6),
      lw('M20 -112L28 -104', 0.6),
    ),
    px(
      'lobes',
      'head',
      4,
      gloss,
      lf('base', 120, -146, 150, -164, 18, 4),
      sub(lf('second', 122, -130, 152, -112, 18, -4), 0.45),
      lw('M126 -148L144 -158', 0.6),
    ),
    pc('horn', 'earN', 5, ...horn(128, -158, 40)),
    px(
      'wing',
      'wingN',
      6,
      { ...gloss, role: 'hook' },
      pa('base', 'M96 -122Q24 -58 -62 -22Q-50 -70 -74 -118Z'),
      mk(pa('accent', 'M-62 -22Q-54 -48 -60 -70Q-30 -56 -6 -46Q-36 -34 -62 -22Z')),
      ...rays(84, -118, [
        [-54, -32],
        [-60, -60],
        [-66, -96],
      ]),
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
  provenance: provenance('content/families/kiteray/brief.ts', 'pilot-a-v3', 3),
  arts: [kiteray, raydrake, vaultmanta],
} satisfies FormArtModule;
