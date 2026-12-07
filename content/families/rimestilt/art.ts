import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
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
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'rimestilt';
/** Snow-white plumage, slate-blue flight feathers, glacier-cyan frost facets, dark slate bill and legs. */
const palette = { base: '#E6F2F7', second: '#6F8DAE', accent: '#7AD3EE', extra: '#33404F' };
const down = { surface: 'fur' } as const;
type XY = [number, number];
const r = Math.round;

/**
 * A frost plume: a tapered leaf feather with a midrib whose outer third has frozen into faceted
 * ice: the tip keeps the feather's outline but its curved edges are cut into straight facets.
 */
function plume(x: number, y: number, tx: number, ty: number, w: number, bend: number): Prim[] {
  const l = Math.hypot(tx - x, ty - y);
  const [nx, ny] = [-(ty - y) / l, (tx - x) / l];
  /** A point at t along the feather, `side` 1/-1 on an edge, 0 on the midrib. */
  const E = (t: number, side: number) => {
    const k = 2 * t * (1 - t) * (side * w + bend) * (side ? 1 : 1);
    return [
      r(x + (tx - x) * t + nx * (side ? k : 2 * t * (1 - t) * bend)),
      r(y + (ty - y) * t + ny * (side ? k : 2 * t * (1 - t) * bend)),
    ];
  };
  return [
    sub(lf('base', x, y, tx, ty, w, bend), 0.45),
    sub(po('accent', ...E(0.58, 1), ...E(0.8, 1), ...E(1, 0), ...E(0.8, -1), ...E(0.58, -1)), 0.45),
    lw(
      `M${E(0.06, 0).join(' ')}Q${r((x + tx) / 2 + nx * bend)} ${r((y + ty) / 2 + ny * bend)} ${E(0.8, 0).join(' ')}`,
      0.6,
    ),
    lw(`M${E(0.6, 0).join(' ')}L${E(0.7, 0.45).join(' ')}`, 0.5),
  ];
}

/** A stilt leg: thigh, a backward-bending heel joint, a long shank and three splayed toes. */
function leg(hip: XY, heel: XY, foot: XY, near = true): Prim[] {
  const [fx] = foot;
  const out: Prim[] = [
    ca('second', hip[0], hip[1], heel[0], heel[1], 7, 6),
    sub(ca('second', heel[0], heel[1], fx, -8, 6, 6), 0.5),
    sub(lf('second', fx - 4, -6, fx + 34, -5, 12, 1), 0.45),
    sub(lf('second', fx, -6, fx - 22, -5, 12, -1), 0.45),
  ];
  if (near) out.push(lw(`M${heel[0] - 4} ${heel[1] + 14}L${heel[0] + 6} ${heel[1] + 12}`, 0.6));
  return out;
}

/** Head: skull, black eye stripe, a long dagger bill with a gape seam. */
const head = (x: number, y: number, s: number, bill: number): Prim[] => [
  ci('base', x, y, 19 * s),
  sub(lf('extra', x - 24 * s, y - 12 * s, x + 14 * s, y - 4 * s, 12, 0), 0.4),
  po(
    'extra',
    r(x + 8 * s),
    r(y - 8 * s),
    r(x + bill),
    r(y - 1 * s),
    r(x + 12 * s + bill),
    r(y + 4 * s),
    r(x + bill),
    r(y + 9 * s),
    r(x + 8 * s),
    r(y + 8 * s),
  ),
  lw(`M${r(x + 14 * s)} ${r(y + 1 * s)}L${r(x + 6 * s + bill * 0.8)} ${r(y + 2 * s)}`, 0.7),
];

/** A folded wing: slate coverts over primaries that trail to the tail. */
const wing = (x: number, y: number, tx: number, ty: number) => [
  lf('base', x, y, tx, ty, 40, -4),
  ...feathers(
    'second',
    [x - (x - tx) * 0.4, y + (ty - y) * 0.4 + 6],
    166,
    154,
    3,
    Math.abs(tx - x) * 0.7,
    18,
  ),
  lw(`M${r(x - 10)} ${r(y + 8)}Q${r((x + tx) / 2)} ${r((y + ty) / 2 + 16)} ${r(tx + 20)} ${r(ty + 4)}`, 0.6),
];

const rimestilt = form({
  id: 'rimestilt',
  family,
  plan: 'wader',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legFF', 1, ...leg([-18, -96], [-32, -54], [-16, -8], false)),
    pc('tail', 'tail1', 2, ...feathers('second', [-56, -112], 170, 150, 3, 44, 18)),
    px(
      'body',
      'body',
      3,
      { ...down, belly: { fill: 'base', depth: 0.3 } },
      el('base', -12, -116, 56, 38, -12),
    ),
    pc('legs', 'legFN', 4, ...leg([4, -94], [-6, -52], [12, -8])),
    px('wing', 'wingN', 5, down, ...wing(20, -128, -78, -98)),
    px(
      'neck',
      'head',
      6,
      down,
      pa(
        'base',
        tube([
          [26, -136, 17],
          [44, -156, 13],
          [34, -174, 12],
          [44, -190, 15],
        ]),
      ),
      ...head(50, -196, 1.1, 62),
    ),
    px(
      'crest',
      'crest',
      7,
      { ...down, role: 'hook' },
      ...plume(40, -206, -10, -228, 18, -6),
      ...plume(36, -200, -6, -192, 16, 6),
    ),
  ],
  eyes: {
    style: 'oval',
    at: [
      [52, -202],
      [64, -203],
    ],
    size: 18,
    iris: 'accent',
  },
  head: [50, -196],
  mouth: [110, -192],
  center: [-12, -116],
  k: 1,
  dx: -2,
  motion: motion('bob', 'strike', 0.4, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a hunched snow-white heron chick whose crest plumes end in hexagonal frost facets',
});

const rimeheron = form({
  id: 'rimeheron',
  family,
  plan: 'wader',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legFF', 1, ...leg([-18, -118], [-30, -66], [-18, -8], false)),
    px(
      'plumes',
      'tail1',
      2,
      { ...down, role: 'feature' },
      ...plume(-6, -172, -114, -186, 24, 22),
      ...plume(-14, -166, -124, -140, 24, 18),
      ...plume(-22, -158, -112, -100, 22, 12),
    ),
    pc('tail', 'tail1', 2, ...feathers('second', [-62, -132], 168, 152, 3, 40, 18)),
    px(
      'body',
      'body',
      3,
      { ...down, belly: { fill: 'base', depth: 0.3 } },
      el('base', -14, -140, 60, 36, -14),
    ),
    pc('legs', 'legFN', 4, ...leg([4, -116], [-4, -66], [14, -8])),
    px('wing', 'wingN', 5, down, ...wing(22, -154, -80, -126)),
    px(
      'neck',
      'head',
      6,
      down,
      pa(
        'base',
        tube([
          [28, -160, 16],
          [50, -182, 11],
          [36, -206, 11],
          [52, -228, 14],
        ]),
      ),
      ...head(60, -232, 1, 62),
      sub(tuft('base', [34, -168], [44, -128], 3, 24), 0.45),
    ),
    px(
      'crest',
      'crest',
      7,
      { ...down, role: 'hook' },
      ...plume(50, -242, 0, -258, 18, -6),
      ...plume(46, -236, -4, -222, 16, 6),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [62, -238],
      [74, -239],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [60, -232],
  mouth: [126, -228],
  center: [-14, -140],
  k: 0.88,
  dx: 2,
  motion: motion('bob', 'strike', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a tall heron with frost-faceted crest plumes and swept crescent aigrettes over its back',
});

export default {
  provenance: provenance('content/families/rimestilt/brief.ts', 'pilot-b', 1),
  arts: [rimestilt, rimeheron],
} satisfies FormArtModule;
