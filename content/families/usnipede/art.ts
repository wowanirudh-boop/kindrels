import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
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
const palette = { base: '#9DB58A', second: '#6E8060', accent: '#DCE6C4', extra: '#A8643F' };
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
function legs(s: Seg[], knees = true): Prim[] {
  const out: Prim[] = [];
  s.slice(1, -1).forEach(([x, y, r], i) => {
    const top = y + r * 0.5;
    const swing = i % 2 ? 10 : -6;
    const reared = y + r < -40;
    const knee: XY = reared ? [x + 14, top + 8] : [x + 10 + swing * 0.3, top + 9];
    const foot: XY = reared ? [x + 20, top + 22] : [x + swing, -5];
    out.push(...jointLeg('second', [[x, top], knee, foot], 5, { knees }));
  });
  return out;
}

/** Far legs: thin jointed legs behind every other near leg, swinging the other way. */
const farLegs = (s: Seg[]) =>
  s
    .slice(1, -1)
    .filter(([, y, r], i) => i % 2 === 0 && y + r > -40)
    .flatMap(([x, y, r]) =>
      jointLeg(
        'second',
        [
          [x + 10, y + r * 0.3],
          [x + 22, y + r * 0.3 + 12],
          [x + 20, -5],
        ],
        5,
      ),
    );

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
  [-98, -42, 15, -8],
  [-80, -48, 20, -8],
  [-62, -52, 24, -4],
  [-38, -54, 26, 0],
  [-14, -56, 27, 4],
  [8, -62, 27, 12],
  [26, -74, 26, 30],
  [42, -90, 25, 45],
  [58, -104, 24, 40],
  [72, -114, 22, 30],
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
    pc('legs', 'legFN', 5, ...legs(rear, false)),
    pc(
      'head',
      'head',
      6,
      ...head(88, -128, 26, -20, [
        [
          [88, -148],
          [94, -178],
          [114, -194],
        ],
        [
          [102, -142],
          [118, -164],
          [124, -160],
        ],
      ]),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [94, -134],
      [108, -131],
    ],
    size: 20,
  },
  head: [88, -128],
  mouth: [110, -110],
  center: [-20, -48],
  motion: motion('slither', 'strike', 0.45, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'small shrubs with pink flowers rooted on its back plates as it rears up',
  dx: -6,
});

export default {
  provenance: provenance('content/families/usnipede/brief.ts', 'P12', 1),
  arts: growingStages([usnipede, usnigrove], ['usnicoil', 0, 0.9945, -5, 0, 'm']),
} satisfies FormArtModule;
