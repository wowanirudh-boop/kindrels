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
function leg(hip: XY, heel: XY, foot: XY, near = true, t = 1): Prim[] {
  const [fx] = foot;
  const out: Prim[] = [
    ca('second', hip[0], hip[1], heel[0], heel[1], 7 * t, 6 * t),
    sub(ca('second', heel[0], heel[1], fx, -8, 6 * t, 6 * t), 0.5),
    sub(lf('second', fx - 4, -6, fx + 34, -5, 12 * t, 1), 0.45),
    sub(lf('second', fx, -6, fx - 22, -5, 12 * t, -1), 0.45),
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

/** Rotates a point about (cx, cy) by `a` degrees (positive turns clockwise on screen). */
const rot = (cx: number, cy: number, a: number) => {
  const c = Math.cos((a * Math.PI) / 180);
  const n = Math.sin((a * Math.PI) / 180);
  return (x: number, y: number): [number, number] => [
    r(cx + (x - cx) * c - (y - cy) * n),
    r(cy + (x - cx) * n + (y - cy) * c),
  ];
};

/** The head with its bill and eye stripe tipped down by `a` degrees, aimed at the water. */
const headDown = (x: number, y: number, s: number, bill: number, a: number): Prim[] => {
  const R = rot(x, y, a);
  const L = (...p: number[]) => {
    const out: number[] = [];
    for (let i = 0; i < p.length; i += 2) out.push(...R(p[i] as number, p[i + 1] as number));
    return out;
  };
  const [a1, b1, a2, b2] = L(x - 24 * s, y - 12 * s, x + 14 * s, y - 4 * s);
  const [s1, t1, s2, t2] = L(x + 14 * s, y + 1 * s, x + 6 * s + bill * 0.8, y + 2 * s);
  return [
    ci('base', x, y, 19 * s),
    sub(lf('extra', a1 as number, b1 as number, a2 as number, b2 as number, 14, 0), 0.4),
    po(
      'extra',
      ...L(
        x + 8 * s,
        y - 8 * s,
        x + bill,
        y - 1 * s,
        x + 12 * s + bill,
        y + 4 * s,
        x + bill,
        y + 9 * s,
        x + 8 * s,
        y + 8 * s,
      ),
    ),
    lw(`M${s1} ${t1}L${s2} ${t2}`, 0.7),
  ];
};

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
    pc('legsF', 'legFF', 1, ...leg([-20, -70], [-32, -40], [-20, -8], false)),
    pc('tail', 'tail1', 2, ...feathers('second', [-58, -100], 172, 150, 3, 36, 18)),
    px(
      'body',
      'body',
      3,
      { ...down, belly: { fill: 'base', depth: 0.3 } },
      el('base', -10, -100, 56, 44, -8),
      sub(tuft('base', [20, -76], [26, -58], 3, 26), 0.45),
    ),
    pc('legs', 'legFN', 4, ...leg([2, -70], [-8, -40], [8, -8])),
    px('wing', 'wingN', 5, down, ...wing(16, -112, -74, -90)),
    px('neck', 'head', 6, down, ca('base', 18, -112, 40, -138, 22, 19), ...head(46, -144, 1.22, 50)),
    px(
      'crest',
      'crest',
      7,
      { ...down, role: 'hook' },
      ...plume(36, -162, -8, -190, 18, -6),
      ...plume(32, -156, -16, -152, 16, 6),
    ),
  ],
  eyes: {
    style: 'oval',
    at: [
      [48, -151],
      [61, -152],
    ],
    size: 18,
    iris: 'accent',
  },
  head: [46, -144],
  mouth: [100, -140],
  center: [-10, -100],
  k: 1.12,
  dx: 2,
  dy: -2,
  motion: motion('bob', 'strike', 0.4, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a hunched, downy snow-white heron chick, neck tucked, whose crest plumes end in hexagonal frost facets',
});

const rimeheron = form({
  id: 'rimeheron',
  family,
  plan: 'wader',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legFF', 1, ...leg([-26, -122], [-44, -68], [-40, -8], false, 1.35)),
    px(
      'plumes',
      'tail1',
      2,
      { ...down, role: 'feature' },
      ...plume(-14, -156, -88, -222, 24, 18),
      ...plume(-22, -150, -120, -190, 24, 16),
      ...plume(-30, -144, -128, -146, 22, 12),
    ),
    pc('tail', 'tail1', 2, ...feathers('second', [-64, -134], 172, 156, 3, 40, 18)),
    px('body', 'body', 3, { ...down, belly: { fill: 'base', depth: 0.3 } }, el('base', -12, -140, 62, 34, 6)),
    pc('legs', 'legFN', 4, ...leg([2, -122], [-2, -68], [34, -8], true, 1.35)),
    px('wing', 'wingN', 5, down, ...wing(26, -150, -80, -138)),
    px(
      'neck',
      'head',
      6,
      down,
      pa(
        'base',
        tube([
          [22, -148, 17],
          [50, -172, 13],
          [80, -172, 12],
          [100, -148, 13],
          [108, -132, 14],
        ]),
      ),
      sub(tuft('base', [36, -150], [48, -116], 3, 26), 0.45),
      ...headDown(112, -126, 1.15, 62, 26),
    ),
    px(
      'crest',
      'crest',
      7,
      { ...down, role: 'hook' },
      ...plume(102, -146, 56, -196, 20, -8),
      ...plume(98, -138, 44, -166, 18, 4),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [114, -133],
      [127, -129],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [112, -126],
  mouth: [160, -96],
  center: [-12, -140],
  k: 0.78,
  dx: -12,
  dy: -2,
  motion: motion('bob', 'strike', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a tall stalking heron, neck thrust forward and bill aimed at the water, frost-faceted crest plumes and three crescent aigrettes raised over its back',
});

export default {
  provenance: provenance('content/families/rimestilt/brief.ts', 'pilot-b', 1),
  arts: [rimestilt, rimeheron],
} satisfies FormArtModule;
