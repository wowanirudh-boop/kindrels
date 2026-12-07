import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'bobspin';
/** Glossy pond green, gold paddles and rim, aqua water, dark green antennae and seams. */
const palette = { base: '#2E6B4F', second: '#F0D77A', accent: '#74D4E6', extra: '#163828' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/**
 * A flat paddle leg from `root` to `tip`, `w` wide: a leaf blade with a rib and a fringe of
 * swimming hairs along its trailing (lower) edge.
 */
const paddle = (root: XY, tip: XY, w: number, bend: number, hairs = true) => {
  const out = [
    lf('second', root[0], root[1], tip[0], tip[1], w, bend),
    lw(`M${root[0]} ${root[1]}L${r1(root[0] + (tip[0] - root[0]) * 0.8)} ${r1(root[1] + (tip[1] - root[1]) * 0.8)}`, 0.6),
  ];
  if (hairs) {
    const mx = root[0] + (tip[0] - root[0]) * 0.62;
    const my = root[1] + (tip[1] - root[1]) * 0.62;
    const l = Math.hypot(tip[0] - root[0], tip[1] - root[1]);
    const nx = (tip[1] - root[1]) / l;
    const ny = -(tip[0] - root[0]) / l;
    // Hairs on the side facing away from the body (down and back).
    const sx = ny > 0 ? 1 : -1;
    out.push(
      sub(
        tuft(
          'second',
          [r1(mx - nx * sx * w * 0.2), r1(my - ny * sx * w * 0.2)],
          [r1(mx - nx * sx * w * 0.75), r1(my - ny * sx * w * 0.75)],
          4,
          r1(l * 0.5),
        ),
        0.4,
      ),
    );
  }
  return out;
};

/** A long grasping foreleg with a tarsal hook. */
const fore = (pts: XY[], r: number) => jointLeg('second', pts, r, { hook: 'extra', knees: true });

/** Mandibles: two small curved pincers. */
const mandibles = (x: number, y: number, s: number) =>
  claws(
    'second',
    [
      [x, y],
      [x - s * 0.3, y + s * 0.45],
    ],
    s,
    30,
    0.5,
  );

/** A short clubbed antenna. */
const antenna = (a: XY, b: XY) => [ca('extra', a[0], a[1], b[0], b[1], 5, 5), sub(el('extra', b[0], b[1], 8, 6, -40), 0.4)];

const bobspin = form({
  id: 'bobspin',
  family,
  batch: 'P01',
  plan: 'round',
  cls: 'xs',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...paddle([-40, -40], [-96, -12], 24, -4, false),
      ...fore(
        [
          [54, -60],
          [80, -36],
          [102, -12],
        ],
        5.5,
      ),
    ),
    px(
      'body',
      'body',
      2,
      { belly: { fill: 'second', depth: 0.16 } },
      el('base', -14, -92, 88, 64, -4),
      lw('M44 -146Q-24 -160 -96 -112', 1),
      lw('M30 -126Q-26 -136 -86 -96', 0.6),
      lw('M22 -104Q-28 -112 -74 -80', 0.6),
    ),
    pc(
      'pronotum',
      'body',
      3,
      sub(el('base', 50, -98, 30, 44, 12), 0.55),
      lw('M40 -136Q54 -120 54 -94', 0.6),
    ),
    pc(
      'paddles',
      'legBN',
      4,
      ...paddle([-24, -40], [-84, -8], 30, -6),
      ...paddle([18, -38], [-12, -6], 24, -4),
    ),
    px(
      'head',
      'head',
      5,
      { role: 'hook' },
      el('base', 86, -84, 32, 32),
      lw('M66 -86Q88 -80 114 -88', 1),
      ...mandibles(108, -62, 14),
      ...antenna([100, -110], [114, -128]),
    ),
    pc(
      'foreleg',
      'legFN',
      6,
      ...fore(
        [
          [62, -58],
          [94, -38],
          [120, -12],
        ],
        6,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [92, -100],
      [94, -66],
    ],
    size: 22,
  },
  head: [86, -84],
  mouth: [110, -60],
  center: [-14, -92],
  motion: motion('bob', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'jaws', 'shell'],
  hook: 'a glossy domed whirligig with split eyes above and below a ridge, on fringed gold paddles',
});

/** The whirl: a curling crest of water rising behind the beetle, curled over at the top. */
const whirl = () => [
  pa(
    'accent',
    'M-40 -24C-90 -24 -122 -60 -116 -112C-112 -150 -84 -176 -50 -176C-28 -176 -14 -160 -18 -142C-22 -126 -40 -122 -50 -132C-40 -134 -34 -142 -38 -150C-44 -160 -64 -158 -80 -144C-100 -124 -100 -80 -80 -56C-68 -42 -52 -36 -34 -36Z',
  ),
  lw('M-96 -116Q-96 -146 -70 -160', 0.6),
  lw('M-104 -80Q-108 -60 -86 -44', 0.6),
];

const bobwhirl = form({
  id: 'bobwhirl',
  family,
  batch: 'P01',
  plan: 'round',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    px('whirl', 'tail1', 0, { surface: 'gel', role: 'feature' }, ...whirl()),
    pc(
      'legsF',
      'legBF',
      1,
      ...paddle([-30, -36], [-96, -10], 26, -4, false),
      ...fore(
        [
          [58, -52],
          [86, -32],
          [108, -12],
        ],
        5.5,
      ),
    ),
    px(
      'body',
      'body',
      2,
      { belly: { fill: 'second', depth: 0.18 } },
      el('base', -6, -80, 94, 52, -4),
      lw('M50 -124Q-16 -138 -92 -96', 1),
      lw('M38 -108Q-16 -118 -84 -84', 0.6),
      lw('M30 -90Q-18 -98 -74 -70', 0.6),
    ),
    pc(
      'pronotum',
      'body',
      3,
      sub(el('base', 58, -86, 28, 38, 12), 0.55),
      lw('M50 -120Q62 -106 62 -84', 0.6),
    ),
    pc(
      'paddles',
      'legBN',
      4,
      ...paddle([-14, -34], [-90, -6], 34, -6),
      ...paddle([24, -32], [-14, -4], 28, -4),
    ),
    px(
      'head',
      'head',
      5,
      { role: 'hook' },
      el('base', 92, -76, 28, 28),
      lw('M74 -78Q94 -72 116 -80', 1),
      ...mandibles(112, -56, 13),
      ...antenna([106, -98], [120, -114]),
    ),
    pc(
      'foreleg',
      'legFN',
      6,
      ...fore(
        [
          [68, -52],
          [100, -34],
          [124, -12],
        ],
        6,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [98, -90],
      [100, -61],
    ],
    size: 19,
  },
  head: [92, -76],
  mouth: [114, -54],
  center: [-6, -80],
  motion: motion('bob', 'pounce', 0.5, 0.035),
  anatomy: ['legs', 'jaws', 'shell'],
  hook: 'a streamlined glossy whirligig with split eyes, spinning up a curling whirl of water behind it',
});

export default {
  provenance: provenance('content/families/bobspin/brief.ts', 'P01', 1),
  arts: [bobspin, bobwhirl],
} satisfies FormArtModule;
