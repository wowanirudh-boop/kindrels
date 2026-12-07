import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  feathers,
  form,
  jointLeg,
  lf,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'usnipede';
/** Sage lichen green, dark olive legs and underside, pale lichen tufts; rust mandibles, pink flowers. */
const palette = { base: '#9DB58A', second: '#4D5D43', accent: '#DCE6C4', extra: '#A8643F' };
const grovePal = { ...palette, extra: '#E07FA4' };
const shell = { surface: 'chitin', belly: { fill: 'second', depth: 0.18 } } as const;
/** A segment: centre x, y, half-height r and the plate's tilt in degrees. */
type Seg = [number, number, number, number];
type XY = [number, number];

/** The body tube under the plates, through the segment centres. */
const core = (s: Seg[]) => pa('base', tube(s.map(([x, y, r]) => [x, y, r] as [number, number, number])));

/** Domed segment plates, tail first, each overlapping the one behind; leaf-tipped keels below. */
const plates = (s: Seg[]) =>
  s.flatMap(([x, y, r, a], i) => {
    const out = [sub(el('base', x, y - 3, Math.max(12, r * 0.6), r + 4, a), 0.5)];
    if (i > 0 && i < s.length - 2 && i % 2 === 1)
      out.unshift(sub(lf('base', x + 2, y + r * 0.4, x - 12, y + r + 12, 16, -3), 0.5));
    return out;
  });

/** Near legs: one jointed leg per segment, knee bent forward, so the row reads as a comb. */
function legs(s: Seg[]): Prim[] {
  const out: Prim[] = [];
  for (const [x, y, r] of s.slice(1, -1)) {
    const top = y + r * 0.5;
    const reared = y + r < -40;
    const knee: XY = reared ? [x + 16, top + 6] : [x + 12, top + 10];
    const foot: XY = reared ? [x + 24, top + 22] : [x + 4, -5];
    out.push(...jointLeg('second', [[x, top], knee, foot], 5.6));
  }
  return out;
}

/** Far legs: stubs behind every other near leg. */
const farLegs = (s: Seg[]) =>
  s
    .slice(1, -1)
    .filter(([, y, r], i) => i % 2 === 1 && y + r > -40)
    .map(([x, y, r]) => ca('second', x + 12, y + r * 0.4, x + 16, -5, 5.6, 5.2));

/** Bushy lichen tufts standing up and back from the chosen plates. */
const lichen = (s: Seg[], at: number[], len: number) =>
  at.map((i) => {
    const [x, y, r] = s[i] as Seg;
    return sub(tuft('accent', [x + 2, y - r + 4], [x - 14, y - r - len], 4, 26), 0.45);
  });

/** A rounded head with elbowed antennae, small mandibles and a hanging lichen beard. */
const head = (x: number, y: number, rr: number, rot: number, ant: XY[][]) => [
  ...ant.flatMap((pts) => jointLeg('second', pts, 5.5)),
  sub(tuft('accent', [x - rr * 0.1, y + rr * 0.5], [x - rr * 0.4, y + rr + 30], 4, rr * 1.1), 0.45),
  el('base', x, y, rr, rr * 0.86, rot),
  sub(el('second', x + rr * 0.55, y + rr * 0.55, rr * 0.5, rr * 0.32, rot), 0.45),
  ...claws(
    'extra',
    [
      [x + rr * 0.8, y + rr * 0.5],
      [x + rr * 0.6, y + rr * 0.78],
    ],
    12,
    40,
    0.5,
  ),
];

const crawl: Seg[] = [
  [-98, -44, 16, -10],
  [-78, -50, 21, -8],
  [-56, -54, 25, -5],
  [-32, -56, 27, -2],
  [-8, -57, 27, 0],
  [16, -59, 27, -6],
  [38, -66, 26, -18],
  [56, -82, 24, -36],
  [68, -102, 22, -52],
];

const usnipede = form({
  id: 'usnipede',
  family,
  plan: 'myriapod',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc('legsF', 'legBF', 1, ...farLegs(crawl)),
    px('lichen', 'body', 2, { surface: 'fur', role: 'hook' }, ...lichen(crawl, [1, 3, 5], 26)),
    px('body', 'body', 3, shell, core(crawl), ...plates(crawl)),
    pc('legs', 'legFN', 4, ...legs(crawl)),
    pc(
      'head',
      'head',
      5,
      ...head(84, -122, 26, -30, [
        [
          [84, -142],
          [92, -170],
          [114, -182],
        ],
        [
          [98, -136],
          [116, -156],
          [124, -150],
        ],
      ]),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [90, -128],
      [104, -124],
    ],
    size: 20,
  },
  head: [84, -122],
  mouth: [106, -104],
  center: [-10, -56],
  motion: motion('slither', 'strike', 0.6, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'bushy pale lichen tufts on its plates and a hanging lichen beard',
  dx: -4,
});

/** A small flowering shrub rooted on a plate: a woody stem, a fan of leaves and pink flowers. */
const shrub = (x: number, y: number, s: number) => [
  ca('second', x, y, x, y - s * 0.55, 5.5, 5),
  ...feathers('base', [x, y - s * 0.5], -160, -20, 4, s * 0.75, s * 0.32, { line: 0.45 }),
  sub(ci('extra', x - s * 0.5, y - s * 0.95, 8), 0.4),
  sub(ci('extra', x + s * 0.2, y - s * 1.22, 8), 0.4),
];

const rear: Seg[] = [
  [-104, -42, 15, -8],
  [-84, -48, 20, -8],
  [-62, -52, 24, -4],
  [-38, -54, 26, 0],
  [-14, -56, 27, 4],
  [8, -62, 27, 16],
  [24, -80, 26, 34],
  [32, -100, 25, 60],
  [36, -126, 23, 80],
  [44, -150, 21, 70],
];

const usnigrove = form({
  id: 'usnigrove',
  family,
  plan: 'myriapod',
  cls: 'm',
  palette: grovePal,
  surface: 'chitin',
  pieces: [
    px('lichen', 'body', 2, { surface: 'fur', role: 'feature' }, ...lichen(rear, [5], 24)),
    px('body', 'body', 3, shell, core(rear), ...plates(rear)),
    px(
      'shrubs',
      'body',
      4,
      { surface: 'matte', role: 'hook' },
      ...shrub(-64, -72, 56),
      ...shrub(-16, -78, 64),
    ),
    pc('legs', 'legFN', 5, ...legs(rear)),
    pc(
      'head',
      'head',
      6,
      ...head(60, -170, 26, -10, [
        [
          [60, -190],
          [66, -214],
          [90, -230],
        ],
        [
          [74, -184],
          [96, -204],
          [112, -200],
        ],
      ]),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [66, -176],
      [80, -174],
    ],
    size: 20,
  },
  head: [60, -170],
  mouth: [82, -152],
  center: [-20, -48],
  motion: motion('slither', 'strike', 0.45, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'small shrubs with pink flowers rooted on its back plates as it rears up',
});

export default {
  provenance: provenance('content/families/usnipede/brief.ts', 'P12', 1),
  arts: [usnipede, usnigrove],
} satisfies FormArtModule;
