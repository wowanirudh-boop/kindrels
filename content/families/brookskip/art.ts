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

/** A leg: jointed segments through `pts` (hip, knee, …, foot). */
const leg = (pts: XY[], r: number) => {
  const out = pts.slice(1).map((b, i) => {
    const a = pts[i] as XY;
    const r0 = Math.max(5.6, r * (1 - 0.1 * i));
    const seg = ca('base', a[0], a[1], b[0], b[1], r1(r0), r1(Math.max(5.6, r0 * 0.88)));
    return i === 0 ? seg : sub(seg, 0.45);
  });
  // Near legs (four joints) get knee caps over the joints.
  if (pts.length > 3)
    for (const [x, y] of pts.slice(1, 3)) out.push(sub(ci('base', x, y, r1(r * 1.12)), 0.45));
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
          [36, -70],
          [72, -124],
          [100, -8],
        ],
        5.5,
      ),
      ...leg(
        [
          [26, -70],
          [42, -116],
          [52, -8],
        ],
        5.5,
      ),
    ),
    pc(
      'legsBF',
      'legBF',
      1,
      ...leg(
        [
          [-8, -70],
          [-22, -118],
          [-32, -8],
        ],
        5.5,
      ),
      ...leg(
        [
          [-20, -70],
          [-62, -128],
          [-84, -8],
        ],
        5.5,
      ),
    ),
    px(
      'abdomen',
      'body',
      2,
      { surface: 'fur' },
      el('base', -48, -62, 46, 36, 8),
      mk(lf('second', -92, -56, -6, -44, 15, 5)),
      sub(el('base', -90, -72, 9, 8, 8), 0.45),
      lw('M-30 -92Q-42 -84 -58 -90', 0.6),
      lw('M-48 -96Q-60 -88 -74 -92', 0.6),
    ),
    pc(
      'legsBN',
      'legBN',
      3,
      ...leg(
        [
          [-6, -52],
          [-26, -114],
          [-46, -62],
          [-58, -8],
        ],
        6,
      ),
      ...leg(
        [
          [-16, -58],
          [-54, -152],
          [-88, -80],
          [-102, -8],
        ],
        6,
      ),
      fringe([-54, -152], [-88, -80], 12, 4, 1),
      dimple(-58, 11),
      dimple(-102, 11),
    ),
    px(
      'legsFN',
      'legFN',
      4,
      { role: 'hook' },
      ...leg(
        [
          [30, -54],
          [56, -112],
          [74, -62],
          [84, -8],
        ],
        6,
      ),
      ...leg(
        [
          [40, -62],
          [76, -150],
          [106, -78],
          [118, -8],
        ],
        6,
      ),
      fringe([76, -150], [106, -78], 12, 4, -1),
      fringe([106, -78], [118, -8], 10, 4, -1),
      dimple(84, 11),
      dimple(118, 11),
    ),
    px(
      'head',
      'head',
      5,
      {},
      el('base', 24, -66, 46, 42),
      mk(lf('second', -18, -50, 60, -38, 14, 6)),
      ...eyelets([
        [14, -98],
        [28, -104],
        [44, -104],
      ]),
    ),
    pc(
      'mouth',
      'jaw',
      6,
      ...jaws(56, -34, 14),
      ...leg(
        [
          [62, -42],
          [84, -52],
          [94, -28],
        ],
        5.6,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [36, -74],
      [62, -76],
    ],
    size: 32,
  },
  head: [26, -70],
  mouth: [62, -30],
  center: [-10, -62],
  k: 0.94,
  dx: -9,
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a big-headed spiderling with a white side stripe, standing on eight long hair-fringed legs that dimple the water',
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
      pa('accent', `${ellPath(0, -20, 116, 20)}${ellPath(0, -23, 90, 6, true)}`),
      lw('M-70 -34Q0 -44 70 -34', 0.6),
    ),
    pc(
      'legsFF',
      'legFF',
      1,
      ...leg(
        [
          [40, -84],
          [76, -150],
          [104, -18],
        ],
        5.5,
      ),
      ...leg(
        [
          [30, -84],
          [44, -142],
          [56, -18],
        ],
        5.5,
      ),
    ),
    pc(
      'legsBF',
      'legBF',
      1,
      ...leg(
        [
          [-10, -84],
          [-26, -144],
          [-38, -18],
        ],
        5.5,
      ),
      ...leg(
        [
          [-22, -84],
          [-68, -154],
          [-92, -18],
        ],
        5.5,
      ),
    ),
    px(
      'abdomen',
      'body',
      2,
      { surface: 'fur' },
      el('base', -50, -82, 60, 40, 10),
      mk(lf('second', -110, -78, -4, -58, 16, 6)),
      sub(el('base', -108, -96, 9, 8, 10), 0.45),
      lw('M-26 -116Q-40 -106 -56 -112', 0.6),
      lw('M-48 -120Q-62 -110 -78 -116', 0.6),
      lw('M-70 -118Q-82 -110 -96 -114', 0.6),
    ),
    pc(
      'legsBN',
      'legBN',
      3,
      ...leg(
        [
          [-8, -70],
          [-28, -146],
          [-50, -84],
          [-62, -18],
        ],
        6,
      ),
      ...leg(
        [
          [-20, -76],
          [-60, -180],
          [-94, -100],
          [-110, -18],
        ],
        6.5,
      ),
      fringe([-28, -146], [-50, -84], 11, 4, 1),
      fringe([-60, -180], [-94, -100], 12, 5, 1),
      fringe([-94, -100], [-110, -18], 10, 4, 1),
    ),
    px(
      'legsFN',
      'legFN',
      4,
      { role: 'hook' },
      ...leg(
        [
          [36, -70],
          [62, -146],
          [80, -84],
          [90, -18],
        ],
        6,
      ),
      ...leg(
        [
          [46, -78],
          [84, -180],
          [110, -100],
          [124, -18],
        ],
        6.5,
      ),
      fringe([62, -146], [80, -84], 11, 4, -1),
      fringe([84, -180], [110, -100], 12, 5, -1),
      fringe([110, -100], [124, -18], 10, 4, -1),
    ),
    px(
      'head',
      'head',
      5,
      {},
      el('base', 32, -82, 40, 33),
      mk(lf('second', -8, -66, 64, -58, 13, 5)),
      ...eyelets([
        [22, -106],
        [36, -112],
        [51, -112],
      ]),
    ),
    pc(
      'mouth',
      'jaw',
      6,
      ...jaws(58, -58, 14),
      ...leg(
        [
          [64, -66],
          [90, -78],
          [100, -52],
        ],
        5.6,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [46, -90],
      [67, -91],
    ],
    size: 24,
  },
  head: [36, -84],
  mouth: [66, -52],
  center: [-14, -80],
  k: 0.96,
  dx: -4,
  motion: motion('breathe', 'pounce', 0.45, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a white-striped raft spider on high-arched fringed legs, drumming a ring of ripples around itself',
});

export default {
  provenance: provenance('content/families/brookskip/brief.ts', 'P01', 1),
  arts: [brookskip, brookweaver],
} satisfies FormArtModule;
