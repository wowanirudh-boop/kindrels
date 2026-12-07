import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, type XY } from '../../art/plans/arachnid';
import { ca, ci, el, form, lw, mk, motion, pa, pc, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'itchspin';
/** Velvet red body, cream bristle tufts and silk, dark plum-brown mouthparts, lilac irritant puffs. */
const palette = { base: '#C8343A', second: '#F3E3C6', accent: '#3E1A22', extra: '#B884E6' };
const r1 = (v: number) => Math.round(v);

/** A cream bristle tuft with a lilac irritant puff drifting off its tip. */
const bristle = (base: XY, tip: XY, spread: number): Prim => tuft('second', base, tip, 3, spread);
const puff = (x: number, y: number, r: number): Prim => sub(ci('extra', x, y, r), 0.4);

/**
 * The mite's mouthparts: a small dark snout (the gnathosoma) at the front of the round body, with
 * two short palps hanging under it. No waist: the body is one fused round.
 */
function snout(x: number, y: number, s: number, tilt = 0): Prim[] {
  const t = (tilt * Math.PI) / 180;
  const P = (u: number, v: number): XY => [
    r1(x + u * Math.cos(t) - v * Math.sin(t)),
    r1(y + u * Math.sin(t) + v * Math.cos(t)),
  ];
  const [a, b] = P(4 * s, 10 * s);
  const [c, d] = P(14 * s, 22 * s);
  const [e, f] = P(16 * s, 4 * s);
  const [g, h] = P(28 * s, 14 * s);
  return [
    el('accent', x, y, 20 * s, 15 * s, tilt),
    sub(ca('accent', a, b, c, d, 6.5 * s, 5.5 * s), 0.45),
    sub(ca('accent', e, f, g, h, 6.5 * s, 5.5 * s), 0.45),
  ];
}

/** Velvet creases: two soft interior arcs on the plush body. */
const creases = (x: number, y: number, rx: number, ry: number): Prim[] => [
  lw(
    `M${r1(x - rx * 0.7)} ${r1(y - ry * 0.35)}Q${r1(x - rx * 0.2)} ${r1(y - ry * 0.05)} ${r1(x + rx * 0.35)} ${r1(y - ry * 0.45)}`,
    0.5,
  ),
  lw(
    `M${r1(x - rx * 0.55)} ${r1(y + ry * 0.25)}Q${r1(x)} ${r1(y + ry * 0.5)} ${r1(x + rx * 0.55)} ${r1(y + ry * 0.2)}`,
    0.5,
  ),
];

/* Itchspin: a tiny plush red velvet mite, one round body, short splayed legs, bristle tufts. */
const itchspin = form({
  id: 'itchspin',
  family,
  plan: 'arachnid',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...aLeg(
        'base',
        [
          [40, -66],
          [86, -96],
          [112, -66],
          [122, -36],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [22, -64],
          [52, -92],
          [76, -60],
          [80, -32],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [-30, -64],
          [-62, -90],
          [-84, -60],
          [-88, -34],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [-48, -66],
          [-92, -92],
          [-114, -62],
          [-120, -36],
        ],
        6,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'accent', depth: 0.16 } },
      el('base', -6, -92, 84, 70, -4),
      ...creases(-6, -92, 84, 70),
    ),
    pc('snout', 'head', 3, ...snout(80, -64, 1, 20)),
    px(
      'bristles',
      'crest',
      4,
      { role: 'hook' },
      bristle([-60, -140], [-84, -178], 30),
      bristle([-14, -156], [-16, -196], 32),
      bristle([34, -144], [52, -180], 28),
      puff(-92, -190, 8),
      puff(60, -192, 7),
    ),
    pc(
      'legsN',
      'legBN',
      5,
      ...aLeg(
        'base',
        [
          [44, -48],
          [96, -76],
          [118, -40],
          [124, -6],
        ],
        7.5,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [18, -38],
          [56, -62],
          [72, -30],
          [74, -6],
        ],
        7.5,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [-30, -38],
          [-66, -62],
          [-80, -30],
          [-80, -6],
        ],
        7.5,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [-56, -46],
          [-102, -72],
          [-118, -38],
          [-122, -6],
        ],
        7.5,
        { band: 'second' },
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [50, -98],
      [66, -88],
    ],
    size: 18,
  },
  head: [62, -90],
  mouth: [96, -52],
  center: [-6, -92],
  motion: motion('breathe', 'pounce', 0.6, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'one round plush velvet-red body with no waist, cream bristle tufts puffing lilac irritant dust',
});

/** The silk tent: a pale draped dome with a few hanging folds, the mite sitting on its crown. */
function tent(): Prim[] {
  return [
    pa(
      'second',
      'M-118 -5Q-122 -70 -86 -108Q-44 -144 0 -142Q44 -144 86 -108Q122 -70 118 -5Q96 -16 74 -5Q50 -18 24 -5Q0 -16 -24 -5Q-50 -18 -74 -5Q-96 -16 -118 -5Z',
    ),
    lw('M-82 -104Q-98 -60 -96 -14', 0.5),
    lw('M-40 -134Q-52 -70 -50 -16', 0.5),
    lw('M40 -134Q52 -70 50 -16', 0.5),
    lw('M82 -104Q98 -60 96 -14', 0.5),
    lw('M-104 -64Q0 -96 104 -64', 0.45),
  ];
}

/* Itchweaver: a spider-mite matriarch on top of its silk tent; the silhouette is a dome. */
const itchweaver = form({
  id: 'itchweaver',
  family,
  plan: 'arachnid',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px('tent', 'tail1', 1, { role: 'hook', surface: 'matte' }, ...tent()),
    pc(
      'legsF',
      'legBF',
      2,
      ...aLeg(
        'base',
        [
          [30, -150],
          [70, -182],
          [96, -150],
          [104, -118],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [-40, -150],
          [-80, -180],
          [-102, -146],
          [-106, -114],
        ],
        6,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'accent', depth: 0.14 } },
      el('base', -6, -170, 74, 50, -4),
      mk(el('accent', -44, -168, 16, 13, -10)),
      mk(el('accent', 22, -170, 14, 12, 0)),
      lw('M-60 -186Q-6 -200 50 -190', 0.5),
    ),
    pc(
      'bristles',
      'crest',
      4,
      bristle([-40, -206], [-56, -236], 26),
      bristle([12, -212], [18, -244], 26),
      puff(36, -236, 7),
    ),
    pc('snout', 'head', 3, ...snout(70, -150, 0.95, 20)),
    pc(
      'legsN',
      'legBN',
      5,
      ...aLeg(
        'base',
        [
          [40, -140],
          [92, -158],
          [112, -118],
          [122, -78],
        ],
        7.5,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [14, -132],
          [52, -148],
          [66, -118],
          [70, -132],
        ],
        7,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [-26, -132],
          [-62, -146],
          [-74, -118],
          [-78, -128],
        ],
        7,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [-56, -140],
          [-100, -156],
          [-116, -116],
          [-122, -80],
        ],
        7.5,
        { band: 'second' },
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [46, -176],
      [60, -166],
    ],
    size: 18,
  },
  head: [56, -168],
  mouth: [86, -136],
  center: [0, -110],
  motion: motion('breathe', 'pounce', 0.45, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a red spider-mite matriarch with two dark side blotches, sitting on top of a pale draped silk tent',
});

/* Itchpounce: a big plush velvet mite rearing up, front legs raised to quest, a fluffy crest. */
const itchpounce = form({
  id: 'itchpounce',
  family,
  plan: 'arachnid',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...aLeg(
        'base',
        [
          [30, -130],
          [52, -186],
          [86, -214],
          [104, -200],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [-10, -70],
          [-20, -100],
          [-44, -66],
          [-48, -30],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [-50, -60],
          [-92, -86],
          [-112, -56],
          [-118, -28],
        ],
        6,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'accent', depth: 0.16 } },
      el('base', -22, -96, 82, 64, -34),
      ...creases(-22, -96, 70, 56),
    ),
    pc('snout', 'head', 3, ...snout(54, -148, 1.05, -30)),
    px(
      'bristles',
      'crest',
      4,
      { role: 'hook' },
      bristle([-6, -150], [-10, -200], 40),
      bristle([-52, -128], [-80, -168], 36),
      bristle([-82, -86], [-122, -104], 30),
      puff(-24, -212, 8),
      puff(-98, -176, 7),
    ),
    pc(
      'legsN',
      'legBN',
      5,
      ...aLeg(
        'base',
        [
          [38, -112],
          [78, -158],
          [112, -168],
          [120, -142],
        ],
        8,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [20, -66],
          [58, -84],
          [72, -46],
          [76, -6],
        ],
        8,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [-24, -46],
          [-48, -76],
          [-66, -40],
          [-70, -6],
        ],
        8,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [-64, -48],
          [-108, -64],
          [-122, -32],
          [-122, -6],
        ],
        8,
        { band: 'second' },
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [26, -146],
      [38, -134],
    ],
    size: 20,
  },
  head: [36, -138],
  mouth: [70, -142],
  center: [-22, -96],
  motion: motion('bob', 'pounce', 0.6, 0.035),
  anatomy: ['legs', 'jaws'],
  hook: 'a big plush velvet mite rearing with front legs raised, a fluffy cream bristle crest puffing lilac dust',
});

export default {
  provenance: provenance('content/families/itchspin/brief.ts', 'T23c', 2),
  arts: [itchspin, itchweaver, itchpounce],
} satisfies FormArtModule;
