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
 * A paddle leg from `root` to `tip`: a short jointed stalk, then a flat oval paddle `w` wide with
 * a rib, and a fringe of swimming hairs along its lower edge.
 */
const paddle = (root: XY, tip: XY, w: number, hairs = true) => {
  const dx = tip[0] - root[0];
  const dy = tip[1] - root[1];
  const l = Math.hypot(dx, dy);
  const ang = r1((Math.atan2(dy, dx) * 180) / Math.PI);
  const at = (t: number): XY => [r1(root[0] + dx * t), r1(root[1] + dy * t)];
  const m = at(0.38);
  const c = at(0.68);
  const out = [
    ca('second', root[0], root[1], m[0], m[1], 7, 6),
    sub(el('second', c[0], c[1], r1(l * 0.36), r1(w / 2), ang), 0.5),
    lw(`M${at(0.42)[0]} ${at(0.42)[1]}L${at(0.92)[0]} ${at(0.92)[1]}`, 0.6),
  ];
  if (hairs) {
    // Hairs hang from the lower edge of the paddle.
    const h = at(0.7);
    out.push(sub(tuft('second', [h[0], r1(h[1] + w * 0.25)], [h[0], r1(h[1] + w * 0.25 + 12)], 4, r1(l * 0.5)), 0.4));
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
      ...paddle([-44, -50], [-108, -74], 24, false),
      ...fore(
        [
          [50, -48],
          [80, -44],
          [102, -18],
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
      ...paddle([-30, -38], [-106, -36], 30),
      ...paddle([16, -34], [-30, -14], 26),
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
          [62, -42],
          [94, -38],
          [118, -12],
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
  dx: -10,
  dy: 2,
  motion: motion('bob', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'jaws', 'shell'],
  hook: 'a glossy domed whirligig with split eyes above and below a ridge, on fringed gold paddles',
});

/**
 * The whirl: a wake of water under the beetle and a curling crest rising behind it, curled over
 * at the top, with two thrown drops.
 */
const whirl = () => [
  el('accent', -6, -8, 98, 8),
  pa(
    'accent',
    'M-40 -24C-82 -24 -110 -60 -105 -112C-101 -150 -77 -176 -48 -176C-30 -176 -18 -160 -21 -142C-25 -126 -40 -122 -48 -132C-40 -134 -35 -142 -38 -150C-43 -160 -60 -158 -74 -144C-91 -124 -91 -80 -74 -56C-64 -42 -50 -36 -35 -36Z',
  ),
  sub(ci('accent', -88, -186, 6.5), 0.4),
  sub(ci('accent', -106, -162, 5.5), 0.4),
  lw('M-88 -116Q-88 -146 -64 -160', 0.6),
  lw('M-94 -80Q-98 -60 -78 -44', 0.6),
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
      ...paddle([-34, -44], [-102, -66], 26, false),
      ...fore(
        [
          [56, -44],
          [84, -40],
          [104, -16],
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
      ...paddle([-20, -34], [-104, -30], 34),
      ...paddle([24, -30], [-26, -12], 28),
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
          [64, -40],
          [94, -36],
          [114, -14],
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
  dx: -6,
  dy: -1,
  motion: motion('bob', 'pounce', 0.5, 0.035),
  anatomy: ['legs', 'jaws', 'shell'],
  hook: 'a streamlined glossy whirligig with split eyes, spinning up a curling whirl of water behind it',
});

export default {
  provenance: provenance('content/families/bobspin/brief.ts', 'P01', 1),
  arts: [bobspin, bobwhirl],
} satisfies FormArtModule;
