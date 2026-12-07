import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'brookskip';
/** Slate-blue velvet, a white side stripe, aqua water, near-black eyelets and fangs. */
const palette = { base: '#3E5E7A', second: '#EEF1E6', accent: '#7FD0DD', extra: '#1E2B39' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/**
 * A thin tapered leg through `pts` (hip, knee, …, foot): body-coloured femur and tibia, a dark
 * tip segment, and pale bands at the joints of the near legs (raft-spider banding).
 */
const leg = (pts: XY[], r: number) => {
  const n = pts.length - 1;
  const out = pts.slice(1).map((b, i) => {
    const a = pts[i] as XY;
    const ra = Math.max(5.1, r - 0.3 * i);
    const seg = ca(
      i === n - 1 && n > 2 ? 'extra' : 'base',
      a[0],
      a[1],
      b[0],
      b[1],
      r1(ra),
      r1(Math.max(5.05, ra - 0.3)),
    );
    return i === 0 ? seg : sub(seg, 0.45);
  });
  if (n > 2) for (const [x, y] of pts.slice(1, n)) out.push(sub(ci('second', x, y, 6), 0.4));
  return out;
};

/** A hair fringe along the leg segment a→b, sticking out `len` on one side (`side` flips it). */
const fringe = (a: XY, b: XY, len: number, n: number, side: 1 | -1) => {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const nx = (-(b[1] - a[1]) / l) * side;
  const ny = ((b[0] - a[0]) / l) * side;
  return sub(tuft('base', [r1(mx), r1(my)], [r1(mx + nx * len), r1(my + ny * len)], n, r1(l * 0.78)), 0.45);
};

/** A flat water dimple under a foot. */
const dimple = (x: number, w: number) => sub(el('accent', x, -5.5, w, 5.5), 0.45);

/** A closed ellipse path; `rev` reverses the winding (cuts a hole in the ring). */
function ellPath(cx: number, cy: number, rx: number, ry: number, rev = false): string {
  const k = 0.5523;
  const P = (x: number, y: number) => `${r1(x)} ${r1(y)}`;
  const s = rev ? -1 : 1;
  const q: number[][] = [
    [cx + rx, cy + s * k * ry, cx + k * rx, cy + s * ry, cx, cy + s * ry],
    [cx - k * rx, cy + s * ry, cx - rx, cy + s * k * ry, cx - rx, cy],
    [cx - rx, cy - s * k * ry, cx - k * rx, cy - s * ry, cx, cy - s * ry],
    [cx + k * rx, cy - s * ry, cx + rx, cy - s * k * ry, cx + rx, cy],
  ];
  let d = `M${P(cx + rx, cy)}`;
  for (const [a = 0, b = 0, c = 0, e = 0, f = 0, g = 0] of q) d += `C${P(a, b)} ${P(c, e)} ${P(f, g)}`;
  return `${d}Z`;
}

/** Chelicerae under the face: two jaws with dark curved fangs. */
const jaws = (x: number, y: number, s: number) => [
  sub(ca('base', x, y, x + s * 0.2, y + s, s * 0.5, s * 0.42), 0.5),
  sub(ca('base', x + s * 0.75, y - s * 0.1, x + s, y + s * 0.95, s * 0.5, s * 0.42), 0.5),
  ...claws(
    'extra',
    [
      [x + s * 0.3, y + s * 1.1],
      [x + s * 1.05, y + s * 1.05],
    ],
    s * 0.8,
    150,
    -0.45,
  ),
];

/** Three small dark eyelets in a row above the main eyes (the rest of the eight). */
const eyelets = (pts: XY[]) => pts.map(([x, y]) => sub(ci('extra', x, y, 5.5), 0.4));

const brookskip = form({
  id: 'brookskip',
  family,
  batch: 'P01',
  plan: 'arachnid',
  cls: 'xs',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsFF',
      'legFF',
      1,
      ...leg(
        [
          [34, -50],
          [62, -92],
          [88, -6],
        ],
        5.4,
      ),
      ...leg(
        [
          [24, -48],
          [40, -84],
          [52, -6],
        ],
        5.4,
      ),
    ),
    pc(
      'legsBF',
      'legBF',
      1,
      ...leg(
        [
          [-8, -48],
          [-26, -84],
          [-40, -6],
        ],
        5.4,
      ),
      ...leg(
        [
          [-20, -50],
          [-52, -92],
          [-80, -6],
        ],
        5.4,
      ),
    ),
    px(
      'abdomen',
      'body',
      2,
      { surface: 'fur' },
      el('base', -44, -46, 44, 32, 8),
      mk(lf('second', -86, -40, -4, -30, 14, 5)),
      sub(el('base', -84, -56, 9, 8, 8), 0.45),
      lw('M-28 -74Q-40 -66 -56 -72', 0.6),
      lw('M-46 -78Q-58 -70 -72 -74', 0.6),
    ),
    pc(
      'legsBN',
      'legBN',
      3,
      ...leg(
        [
          [-6, -38],
          [-34, -78],
          [-56, -50],
          [-68, -6],
        ],
        5.6,
      ),
      ...leg(
        [
          [-16, -44],
          [-40, -134],
          [-76, -76],
          [-94, -6],
        ],
        5.6,
      ),
      fringe([-40, -134], [-80, -72], 11, 4, 1),
      dimple(-68, 9),
      dimple(-94, 9),
    ),
    px(
      'legsFN',
      'legFN',
      4,
      { role: 'hook' },
      ...leg(
        [
          [28, -38],
          [58, -78],
          [80, -50],
          [90, -6],
        ],
        5.6,
      ),
      ...leg(
        [
          [38, -46],
          [58, -134],
          [92, -76],
          [106, -6],
        ],
        5.6,
      ),
      fringe([58, -134], [98, -72], 11, 4, -1),
      dimple(90, 9),
      dimple(106, 9),
    ),
    px(
      'head',
      'head',
      5,
      {},
      el('base', 24, -50, 42, 38),
      mk(lf('second', -16, -34, 58, -24, 13, 6)),
      ...eyelets([
        [14, -80],
        [28, -86],
        [43, -86],
      ]),
    ),
    pc(
      'mouth',
      'jaw',
      6,
      ...jaws(54, -28, 13),
      ...leg(
        [
          [60, -32],
          [80, -40],
          [90, -16],
        ],
        5.2,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [36, -58],
      [60, -60],
    ],
    size: 30,
  },
  head: [26, -54],
  mouth: [60, -16],
  center: [-10, -46],
  dx: -4,
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a big-headed spiderling with a white side stripe, standing low on eight long banded, hair-fringed legs that dimple the water',
});

const brookweaver = form({
  id: 'brookweaver',
  family,
  batch: 'P01',
  plan: 'arachnid',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    px(
      'ripples',
      'root',
      0,
      { surface: 'gel', role: 'feature' },
      pa('accent', `${ellPath(0, -20, 114, 20)}${ellPath(0, -23, 88, 6, true)}`),
      lw('M-70 -34Q0 -44 70 -34', 0.6),
    ),
    pc(
      'legsFF',
      'legFF',
      1,
      ...leg(
        [
          [38, -62],
          [66, -108],
          [94, -18],
        ],
        5.4,
      ),
      ...leg(
        [
          [28, -60],
          [46, -100],
          [58, -18],
        ],
        5.4,
      ),
    ),
    pc(
      'legsBF',
      'legBF',
      1,
      ...leg(
        [
          [-10, -60],
          [-30, -100],
          [-44, -18],
        ],
        5.4,
      ),
      ...leg(
        [
          [-22, -62],
          [-60, -108],
          [-88, -18],
        ],
        5.4,
      ),
    ),
    px(
      'abdomen',
      'body',
      2,
      { surface: 'fur' },
      el('base', -48, -62, 58, 36, 10),
      mk(lf('second', -106, -58, -4, -40, 15, 6)),
      sub(el('base', -104, -76, 9, 8, 10), 0.45),
      lw('M-24 -92Q-38 -82 -54 -88', 0.6),
      lw('M-46 -96Q-60 -86 -76 -92', 0.6),
      lw('M-68 -94Q-80 -86 -94 -90', 0.6),
    ),
    pc(
      'legsBN',
      'legBN',
      3,
      ...leg(
        [
          [-8, -50],
          [-38, -94],
          [-62, -64],
          [-74, -18],
        ],
        5.6,
      ),
      ...leg(
        [
          [-20, -58],
          [-48, -152],
          [-84, -88],
          [-108, -18],
        ],
        5.6,
      ),
      fringe([-38, -94], [-62, -64], 10, 4, 1),
      fringe([-48, -152], [-84, -88], 11, 5, 1),
      fringe([-84, -88], [-108, -18], 10, 4, 1),
    ),
    px(
      'legsFN',
      'legFN',
      4,
      { role: 'hook' },
      ...leg(
        [
          [34, -50],
          [64, -94],
          [88, -64],
          [98, -18],
        ],
        5.6,
      ),
      ...leg(
        [
          [44, -58],
          [68, -152],
          [100, -88],
          [114, -18],
        ],
        5.6,
      ),
      fringe([64, -94], [88, -64], 10, 4, -1),
      fringe([68, -152], [100, -88], 11, 5, -1),
      fringe([100, -88], [114, -18], 10, 4, -1),
    ),
    px(
      'head',
      'head',
      5,
      {},
      el('base', 30, -62, 38, 32),
      mk(lf('second', -8, -46, 62, -38, 13, 5)),
      ...eyelets([
        [20, -86],
        [34, -92],
        [49, -92],
      ]),
    ),
    pc(
      'mouth',
      'jaw',
      6,
      ...jaws(56, -38, 13),
      ...leg(
        [
          [62, -46],
          [86, -56],
          [96, -32],
        ],
        5.2,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [44, -70],
      [65, -71],
    ],
    size: 24,
  },
  head: [34, -64],
  mouth: [64, -32],
  center: [-14, -62],
  motion: motion('breathe', 'pounce', 0.45, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a white-striped raft spider low on long banded, fringed legs, drumming a ring of ripples around itself',
});

export default {
  provenance: provenance('content/families/brookskip/brief.ts', 'P01', 1),
  arts: [brookskip, brookweaver],
} satisfies FormArtModule;
