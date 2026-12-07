import type { ArtPiece, FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  feathers,
  form,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'oastchick';
/** Ember-orange plumage, charcoal legs, beak and quills, a kiln-gold casque, red wattles. */
const fire = { base: '#F08A2C', second: '#2E2628', accent: '#FFC83D', extra: '#D8322A' };
/** The storm branch: the casque turns electric cyan and the wattles crackle blue. */
const volt = { base: '#F08A2C', second: '#2E2628', accent: '#8FE8FF', extra: '#3D7BEB' };
type XY = [number, number];
const r = Math.round;

/**
 * A bird leg: a feathered drumstick (hip to heel), a scaly charcoal shank with scute seams and a
 * three-toed foot with a hind toe; the inner toe claw becomes a long dagger when `dagger` is set.
 */
function leg(hip: XY, heel: XY, x: number, t: number, toe: number, dagger = 0): Prim[] {
  const a = (Math.atan2(heel[1] - hip[1], heel[0] - hip[0]) * 180) / Math.PI;
  const len = Math.hypot(heel[0] - hip[0], heel[1] - hip[1]);
  const s = t * 0.42;
  const at = (f: number): XY => [r(x + (heel[0] - x) * f), r(-10 + (heel[1] + 10) * f)];
  const [ax, ay] = at(0.3);
  const [bx, by] = at(0.6);
  return [
    ca('second', heel[0], heel[1], x, -10, s, s * 0.85),
    sub(
      el('base', r((hip[0] + heel[0]) / 2), r((hip[1] + heel[1]) / 2), r(len / 2 + t * 0.4), t, r(a)),
      0.55,
    ),
    lw(`M${r(ax - s)} ${ay}l${r(s * 2)} 3`, 0.6),
    lw(`M${r(bx - s)} ${by}l${r(s * 2)} 3`, 0.6),
    sub(ca('second', x - 4, -9, x - toe * 0.4, -7, 7, 6.5), 0.5),
    ca('second', x, -9, x + toe, -7, 7, 6.5),
    sub(ca('second', x, -8, x + toe * 0.72, -7, 7.5, 7), 0.5),
    ...claws('accent', [[x + toe + 3, -9]], 12, 20, 0.3),
    ...claws('accent', [[x + toe * 0.72 + 3, -8]], dagger || 12, dagger ? 0 : 20, 0.15),
  ];
}

/** A plumed body: a dome with shaggy hair-like plumes drooping from the rump. */
const body = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rot: number,
  plume: 'base' | 'second',
  n: number,
): Prim[] => [
  el('base', cx, cy, rx, ry, rot),
  ...feathers(plume, [cx - rx * 0.5, cy - ry * 0.6], 150, 200, n, rx * 0.95, ry * 0.55, {
    shrink: 0.25,
    bend: 4,
  }),
];

/** Head on a neck: a tapering neck, a rounded head, a charcoal dagger beak with a gape seam. */
function head(nb: XY, hx: number, hy: number, h: number, beak: number): Prim[] {
  const bx = hx + h * 0.7;
  return [
    ca('base', nb[0], nb[1], hx - h * 0.2, hy + h * 0.3, h * 0.78, h * 0.6),
    el('base', hx, hy, h, h * 0.84, -6),
    sub(
      pa(
        'second',
        `M${r(bx)} ${r(hy - h * 0.42)}Q${r(bx + beak * 0.6)} ${r(hy - h * 0.32)} ${r(bx + beak)} ${r(hy + h * 0.12)}Q${r(bx + beak * 0.45)} ${r(hy + h * 0.46)} ${r(bx - h * 0.05)} ${r(hy + h * 0.4)}Z`,
      ),
      0.5,
    ),
    lw(`M${r(bx)} ${r(hy + h * 0.02)}L${r(bx + beak * 0.85)} ${r(hy + h * 0.1)}`, 0.7),
  ];
}

/**
 * The casque: a laterally flat helmet rising from the beak ridge and sweeping back to a flame point;
 * grown casques show a glowing ember core and a growth line along the front edge.
 */
function casque(hx: number, hy: number, h: number, H: number, flame: boolean): Prim[] {
  const fb: XY = [r(hx + h * 0.95), r(hy - h * 0.3)];
  const bb: XY = [r(hx - h * 0.7), r(hy - h * 0.45)];
  const tp: XY = [r(hx - H * 0.2), r(hy - h * 0.6 - H)];
  const P = (x: number, y: number) => `${r(x)} ${r(y)}`;
  const front = `M${P(...fb)}C${P(fb[0] + h * 0.15, fb[1] - H * 0.7)} ${P(tp[0] + h * 0.7, tp[1])} ${P(...tp)}`;
  if (!flame)
    return [
      pa(
        'accent',
        `${front}C${P(tp[0] - h * 0.35, tp[1] + H * 0.15)} ${P(bb[0] - h * 0.2, bb[1] - H * 0.4)} ${P(...bb)}Z`,
      ),
    ];
  // Two flame licks trail from the back edge.
  const p1: XY = [tp[0] - h * 0.75, tp[1] + H * 0.38];
  const n1: XY = [tp[0] - h * 0.05, tp[1] + H * 0.42];
  const p2: XY = [bb[0] - h * 0.65, bb[1] - H * 0.22];
  return [
    pa(
      'accent',
      `${front}Q${P(tp[0] - h * 0.2, tp[1] + H * 0.1)} ${P(...p1)}Q${P(tp[0] - h * 0.25, tp[1] + H * 0.32)} ${P(...n1)}Q${P(n1[0] - h * 0.2, n1[1] + H * 0.25)} ${P(...p2)}Q${P(bb[0] - h * 0.1, bb[1] - H * 0.15)} ${P(...bb)}Z`,
    ),
    lw(
      `M${P(fb[0] - 8, fb[1] - 8)}C${P(fb[0] - 2, fb[1] - H * 0.6)} ${P(tp[0] + h * 0.5, tp[1] + 10)} ${P(tp[0] + 2, tp[1] + 10)}`,
      0.6,
    ),
    lw(
      `M${P(n1[0] + 2, n1[1] + 4)}Q${P(n1[0] + h * 0.3, n1[1] + H * 0.2)} ${P(hx + h * 0.1, hy - h * 0.6)}`,
      0.6,
    ),
  ];
}

/** The storm crest: a low casque whose tip shoots up into a forked zigzag lightning rod. */
function rod(hx: number, hy: number, h: number): Prim[] {
  const [tx, ty] = [r(hx - h * 0.1), r(hy - h * 1.2)];
  return [
    po(
      'accent',
      tx - 10,
      ty + 8,
      tx - 2,
      ty - 22,
      tx - 14,
      ty - 24,
      tx - 2,
      ty - 50,
      tx - 26,
      ty - 76,
      tx,
      ty - 66,
      tx + 6,
      ty - 92,
      tx + 14,
      ty - 50,
      tx + 4,
      ty - 32,
      tx + 16,
      ty - 28,
      tx + 10,
      ty + 8,
    ),
    lw(`M${tx - 4} ${ty - 30}L${tx + 4} ${ty - 46}`, 0.7),
    ...casque(hx, hy, h, h * 0.7, false),
  ];
}

/** Dangling throat wattles. */
const wattles = (x: number, y: number, len: number): Prim[] => [
  lf('extra', x - 6, y, x - 12, y + len, 14, -3),
  sub(lf('extra', x + 5, y - 2, x + 5, y + len * 0.8, 13, 3), 0.5),
];

const oastchick = form({
  id: 'oastchick',
  family,
  plan: 'theropod',
  cls: 's',
  palette: fire,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legBF', 1, ...leg([-30, -78], [-38, -44], -36, 18, 28)),
    pc('tail', 'tail1', 2, sub(tuft('base', [-62, -98], [-104, -116], 3, 36), 0.5)),
    px(
      'body',
      'body',
      3,
      { marking: { kind: 'stripes', fill: 'second', n: 4, size: 0.1, angle: 84 } },
      el('base', -8, -100, 66, 56, -4),
      sub(el('base', -4, -106, 30, 20, -24), 0.5),
      lw('M-12 -98Q2 -92 18 -100', 0.6),
    ),
    pc('legs', 'legBN', 4, ...leg([-2, -76], [-10, -44], -6, 20, 30)),
    px('casque', 'crest', 5, { surface: 'glossy', role: 'hook' }, ...casque(60, -152, 34, 26, false)),
    px(
      'head',
      'head',
      6,
      { marking: { kind: 'stripes', fill: 'second', n: 2, size: 0.12, angle: 84, area: [0, 0.3, 0.55, 1] } },
      ...head([30, -122], 60, -152, 34, 26),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [52, -158],
      [74, -160],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [60, -152],
  mouth: [108, -150],
  center: [-8, -100],
  motion: motion('bob', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a stubby ember casque nub on a striped downy chick',
  batch: 'P10',
});

const oastrunner = form({
  id: 'oastrunner',
  family,
  plan: 'theropod',
  cls: 'm',
  palette: fire,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legBF', 1, ...leg([-30, -108], [-52, -66], -74, 22, 32)),
    pc('tail', 'tail1', 2, sub(tuft('base', [-76, -120], [-116, -104], 4, 40), 0.5)),
    px('body', 'body', 3, {}, ...body(-12, -122, 74, 52, -8, 'base', 4)),
    pc('legs', 'legBN', 4, ...leg([-2, -108], [22, -66], 32, 24, 34)),
    px('wattle', 'jaw', 5, { surface: 'glossy', role: 'feature' }, ...wattles(88, -166, 32)),
    px('casque', 'crest', 6, { surface: 'glossy', role: 'hook' }, ...casque(84, -178, 28, 50, true)),
    px('head', 'head', 7, {}, ...head([44, -136], 84, -178, 28, 36)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [80, -185],
      [98, -187],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [84, -178],
  mouth: [134, -174],
  center: [-12, -122],
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a growing ember casque swept back like a flame, with red wattles',
  batch: 'P10',
  k: 0.92,
  dx: -4,
});

/** The heavy adult, shared by the fire final and the storm branch. */
function adult(hx: number, hy: number, crest: Prim[]): ArtPiece[] {
  return [
    pc('legsF', 'legBF', 1, ...leg([-30, -112], [-44, -62], -40, 28, 36, 20)),
    pc('tail', 'tail1', 2, sub(tuft('second', [-82, -126], [-128, -84], 4, 48), 0.5)),
    px('body', 'body', 3, {}, ...body(-14, -136, 82, 60, -6, 'second', 5)),
    pc('legs', 'legBN', 4, ...leg([0, -110], [-4, -60], 10, 30, 38, 28)),
    px(
      'quills',
      'body',
      5,
      { surface: 'glossy', role: 'feature' },
      ...[0, 1, 2].map((i) =>
        sub(lf('second', 20 - i * 14, -140 + i * 4, -18 - i * 18, -96 + i * 8, 14, 3), 0.5),
      ),
    ),
    px('wattle', 'jaw', 6, { surface: 'glossy' }, ...wattles(hx + 4, hy + 14, 40)),
    px('casque', 'crest', 7, { surface: 'gel', role: 'hook' }, ...crest),
    px('head', 'head', 8, {}, ...head([40, -160], hx, hy, 29, 40)),
  ];
}

const oastcrown = form({
  id: 'oastcrown',
  family,
  plan: 'theropod',
  cls: 'l',
  palette: fire,
  surface: 'fur',
  pieces: adult(78, -186, casque(78, -186, 29, 72, true)),
  eyes: {
    style: 'keen',
    at: [
      [74, -193],
      [92, -195],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [78, -186],
  mouth: [130, -182],
  center: [-14, -136],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a tall glowing kiln-coal casque over black quill plumes and a dagger toe claw',
  batch: 'P10',
  k: 0.84,
  dx: 6,
});

const oastvolt = form({
  id: 'oastvolt',
  family,
  plan: 'theropod',
  cls: 'l',
  palette: volt,
  surface: 'fur',
  pieces: adult(92, -164, rod(92, -164, 29)),
  eyes: {
    style: 'keen',
    at: [
      [88, -171],
      [106, -173],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [92, -164],
  mouth: [144, -160],
  center: [-14, -136],
  motion: motion('breathe', 'strike', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a forked lightning-rod casque over crackling blue wattles',
  batch: 'P10',
  k: 0.8,
  dx: -2,
});

export default {
  provenance: provenance('content/families/oastchick/brief.ts', 'P10', 1),
  arts: [oastchick, oastrunner, oastcrown, oastvolt],
} satisfies FormArtModule;
