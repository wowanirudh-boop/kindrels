import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  lf,
  lw,
  mk,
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
/** Snow-white plumage, dark slate-navy wings and tail, glacier-cyan frost facets, black cap, bill and legs. */
const palette = { base: '#F2F8FB', second: '#36506E', accent: '#5FD0F2', extra: '#1C232C' };
const batch = 'art2-d';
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

/** A stilt leg: a bony heel joint bending back, a long shank and three long splayed toes. */
function leg(hip: XY, heel: XY, foot: XY, t = 1, near = true): Prim[] {
  const [fx] = foot;
  const out: Prim[] = [
    ca('second', hip[0], hip[1], heel[0], heel[1], 7 * t, 6 * t),
    ca('second', heel[0], heel[1], fx, -7, 6 * t, 6 * t),
    sub(ci('second', heel[0], heel[1], 8 * t), 0.5),
    sub(lf('second', fx - 4, -6, fx + 30 * t, -5, 12 * t, 1), 0.45),
    sub(lf('second', fx, -6, fx - 18 * t, -5, 12 * t, -1), 0.45),
  ];
  if (near) out.push(lw(`M${heel[0] - 3} ${heel[1] + 12}L${heel[0] + 5} ${heel[1] + 10}`, 0.6));
  return out;
}

/** Rotates a point about (cx, cy) by `a` degrees (positive turns clockwise on screen). */
const rot = (cx: number, cy: number, a: number) => {
  const c = Math.cos((a * Math.PI) / 180);
  const n = Math.sin((a * Math.PI) / 180);
  return (x: number, y: number): [number, number] => [
    r(cx + (x - cx) * c - (y - cy) * n),
    r(cy + (x - cx) * n + (y - cy) * c),
  ];
};

/**
 * Head: a white skull under a black cap that runs back into the nape, a black eye mask and a
 * long dagger bill with a gape seam, all tipped by `a` degrees (positive aims the bill down).
 */
const head = (x: number, y: number, s: number, bill: number, a: number): Prim[] => {
  const R = rot(x, y, a);
  const L = (...p: number[]) => {
    const out: number[] = [];
    for (let i = 0; i < p.length; i += 2) out.push(...R(p[i] as number, p[i + 1] as number));
    return out;
  };
  const [c1, c2, c3, c4] = L(x - 26 * s, y - 6 * s, x + 12 * s, y - 13 * s);
  const [s1, t1, s2, t2] = L(x + 14 * s, y + 3 * s, x + 6 * s + bill * 0.8, y + 3 * s);
  return [
    ci('base', x, y, 19 * s),
    mk(lf('extra', c1 as number, c2 as number, c3 as number, c4 as number, 22 * s, -6 * s)),
    mk(
      po(
        'extra',
        ...L(x + 2 * s, y - 6 * s, x + 20 * s, y - 4 * s, x + 20 * s, y + 4 * s, x + 6 * s, y + 3 * s),
      ),
    ),
    po(
      'extra',
      ...L(
        x + 12 * s,
        y - 5 * s,
        x + bill,
        y + 1 * s,
        x + 10 * s + bill,
        y + 5 * s,
        x + bill,
        y + 8 * s,
        x + 12 * s,
        y + 9 * s,
      ),
    ),
    lw(`M${s1} ${t1}L${s2} ${t2}`, 0.7),
  ];
};

/** A folded wing: dark slate coverts over long primaries that trail past the tail. */
const wing = (x: number, y: number, tx: number, ty: number, w: number) => [
  lf('second', x, y, tx, ty, w, -4),
  ...feathers(
    'second',
    [x - (x - tx) * 0.5, y + (ty - y) * 0.5 + 4],
    166,
    152,
    3,
    Math.abs(tx - x) * 0.6,
    16,
  ),
  lw(`M${r(x - 8)} ${r(y + 6)}Q${r((x + tx) / 2)} ${r((y + ty) / 2 + 12)} ${r(tx + 18)} ${r(ty + 2)}`, 0.6),
];

const rimestilt = form({
  id: 'rimestilt',
  family,
  plan: 'wader',
  cls: 's',
  palette,
  surface: 'fur',
  batch,
  pieces: [
    pc('legsF', 'legFF', 1, ...leg([-14, -86], [-28, -50], [-20, -6], 1, false)),
    pc('tail', 'tail1', 2, ...feathers('second', [-40, -102], 200, 172, 3, 30, 16)),
    px(
      'body',
      'body',
      3,
      { ...down, belly: { fill: 'base', depth: 0.3 } },
      el('base', -6, -112, 40, 31, -28),
      sub(tuft('base', [18, -100], [16, -80], 3, 22), 0.45),
    ),
    pc('legs', 'legFN', 4, ...leg([2, -86], [-8, -48], [8, -6])),
    px('wing', 'wingN', 5, down, ...wing(16, -132, -46, -92, 28)),
    px('neck', 'head', 6, down, ca('base', 14, -126, 26, -160, 17, 13), ...head(30, -170, 1.1, 46, -6)),
    px(
      'crest',
      'crest',
      7,
      { ...down, role: 'hook' },
      ...plume(18, -184, -24, -206, 17, -6),
      ...plume(14, -178, -30, -182, 15, 4),
    ),
  ],
  eyes: {
    style: 'oval',
    at: [
      [33, -176],
      [45, -177],
    ],
    size: 18,
    iris: 'accent',
  },
  head: [30, -170],
  mouth: [80, -172],
  center: [-6, -112],
  k: 1.05,
  dy: -2,
  motion: motion('bob', 'strike', 0.4, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a gangly snow-white heron chick standing tall on thin black stilts, black-capped, whose crest plumes end in hexagonal frost facets',
});

const rimeheron = form({
  id: 'rimeheron',
  family,
  plan: 'wader',
  cls: 'm',
  palette,
  surface: 'fur',
  batch,
  pieces: [
    pc('legsF', 'legFF', 1, ...leg([-30, -128], [-52, -72], [-52, -6], 1.3, false)),
    px(
      'plumes',
      'tail1',
      2,
      { ...down, role: 'feature' },
      ...plume(-20, -160, -104, -236, 26, 20),
      ...plume(-30, -150, -144, -176, 24, 14),
    ),
    pc('tail', 'tail1', 2, ...feathers('second', [-70, -136], 176, 160, 3, 40, 18)),
    px('body', 'body', 3, { ...down, belly: { fill: 'base', depth: 0.3 } }, el('base', -14, -144, 62, 30, 6)),
    pc('legs', 'legFN', 4, ...leg([4, -126], [-4, -70], [34, -6], 1.3)),
    px('wing', 'wingN', 5, down, ...wing(28, -156, -92, -140, 34)),
    px(
      'neck',
      'head',
      6,
      down,
      pa(
        'base',
        tube([
          [24, -152, 16],
          [50, -182, 12],
          [82, -186, 11],
          [104, -164, 12],
          [112, -146, 13],
        ]),
      ),
      sub(tuft('base', [38, -156], [48, -122], 3, 24), 0.45),
      ...head(118, -136, 1.12, 60, 30),
    ),
    px(
      'crest',
      'crest',
      7,
      { ...down, role: 'hook' },
      ...plume(100, -152, 56, -198, 20, -8),
      ...plume(98, -142, 46, -164, 17, 4),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [118, -143],
      [130, -138],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [118, -136],
  mouth: [166, -100],
  center: [-14, -144],
  k: 0.74,
  dx: -10,
  dy: -2,
  motion: motion('bob', 'strike', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a tall stalking heron on long black stilts, neck thrust forward and bill aimed at the water, frost-faceted crest plumes and two crescent aigrettes raised over its back',
});

export default {
  provenance: provenance('content/families/rimestilt/brief.ts', batch, 2),
  arts: growingStages([rimestilt, rimeheron], ['rimecrane', 0, 0.9922, -5, 0, 'm']),
} satisfies FormArtModule;
