import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { carapace, fangs, type XY } from '../../art/plans/arachnid';
import { ca, ci, el, form, lf, lw, mk, motion, pa, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'riftspin';
const batch = 'art2-d';
/** Slate stone chitin, pale quartz, electric cyan charge; dark slate far legs and geode rim. */
const palette = { base: '#66788F', second: '#E4EDF7', accent: '#3FE6F2', extra: '#3A4558' };
const rd = (v: number) => Math.round(v * 10) / 10;

/** A hexagonal quartz point from (x, y), `len` long and `w` wide, pointing at `ang` degrees. */
function crystal(x: number, y: number, len: number, w: number, ang: number, core = false): Prim[] {
  const a = (ang * Math.PI) / 180;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const F = (u: number, v: number): number[] => [rd(x + u * c - v * s), rd(y + u * s + v * c)];
  const h = w / 2;
  return [
    sub(po('second', ...F(0, -h), ...F(len * 0.7, -h), ...F(len, 0), ...F(len * 0.7, h), ...F(0, h)), 0.5),
    // The lit facet: the far half of the point in shadow is suggested by one ridge line.
    lw(`M${F(len * 0.7, -h).join(' ')}L${F(len * 0.84, 0).join(' ')}L${F(len * 0.12, 0).join(' ')}`, 0.55),
    ...(core
      ? [
          mk(
            po(
              'accent',
              ...F(len * 0.1, -h * 0.28),
              ...F(len * 0.62, -h * 0.2),
              ...F(len * 0.62, h * 0.25),
              ...F(len * 0.1, h * 0.3),
            ),
          ),
        ]
      : []),
  ];
}

/** A sharp zigzag band along `pts` (a crackle of charge), half-width `h`, as one marking. */
function crackle(pts: XY[], h: number): Prim {
  const L: string[] = [];
  const R: string[] = [];
  pts.forEach(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)] as XY;
    const [bx, by] = pts[Math.min(pts.length - 1, i + 1)] as XY;
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const [nx, ny] = [-(by - ay) / l, (bx - ax) / l];
    const k = i === 0 || i === pts.length - 1 ? 0.4 : 1.2;
    L.push(`${rd(x + nx * h * k)} ${rd(y + ny * h * k)}`);
    R.unshift(`${rd(x - nx * h * k)} ${rd(y - ny * h * k)}`);
  });
  return mk(pa('accent', `M${L.join('L')}L${R.join('L')}Z`));
}

/** A jagged ring polygon (the broken rim of the geode) around `c`. */
function jagged(c: XY, rx: number, ry: number, n: number, rot: number, dip = 0.78): number[] {
  const out: number[] = [];
  const t = (rot * Math.PI) / 180;
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI * i) / n;
    const f = i % 2 ? dip : 1;
    const u = Math.cos(a) * rx * f;
    const v = Math.sin(a) * ry * f;
    out.push(rd(c[0] + u * Math.cos(t) - v * Math.sin(t)), rd(c[1] + u * Math.sin(t) + v * Math.cos(t)));
  }
  return out;
}

/**
 * A jointed spider leg through hip, knee, ankle and foot: a thick femur, a knee cap, a tapering
 * tibia and a thin pointed tarsus. Near legs are slate with one pale quartz band below the knee;
 * far legs are dark slate, so the two sides separate.
 */
function sLeg(pts: XY[], r: number, near: boolean): Prim[] {
  const f = near ? 'base' : 'extra';
  const [h, k, a, t] = pts as [XY, XY, XY, XY];
  const R = (v: number) => rd(Math.max(5.2, v));
  const bend = t[0] >= a[0] ? -0.18 : 0.18;
  const out: Prim[] = [
    ca(f, h[0], h[1], k[0], k[1], R(r * 1.05), R(r * 0.9)),
    sub(ca(f, k[0], k[1], a[0], a[1], R(r * 0.86), R(r * 0.7)), 0.45),
    sub(lf(f, a[0], a[1], t[0], t[1], R(Math.max(11, r * 1.6)), bend), 0.45),
  ];
  if (near) {
    const p = (u: number): XY => [rd(k[0] + (a[0] - k[0]) * u), rd(k[1] + (a[1] - k[1]) * u)];
    const [p0, p1] = [p(0.16), p(0.38)];
    out.push(sub(ca('second', p0[0], p0[1], p1[0], p1[1], R(r * 0.92), R(r * 0.84)), 0.45));
    out.push(sub(ci(f, k[0], k[1], R(r * 1.02)), 0.45));
  }
  return out;
}
const legs = (set: XY[][], r: number, near: boolean): Prim[] => set.flatMap((p) => sLeg(p, r, near));

/** A short pedipalp in front of the fangs. */
const palps = (x: number, y: number, s: number): Prim[] => [
  sub(ca('base', x, y, rd(x + 12 * s), rd(y + 18 * s), rd(6.5 * s), 5.2), 0.5),
];

/* Riftspin: a spiderling hunched low, a big head-thorax and three small quartz points on a round abdomen. */
const riftspin = form({
  id: 'riftspin',
  family,
  plan: 'arachnid',
  cls: 's',
  surface: 'chitin',
  palette,
  batch,
  dx: -14,
  k: 1.04,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        [
          [
            [46, -56],
            [70, -100],
            [86, -64],
            [98, -6],
          ],
          [
            [34, -54],
            [44, -104],
            [56, -60],
            [68, -6],
          ],
          [
            [16, -54],
            [-12, -100],
            [-34, -62],
            [-52, -6],
          ],
          [
            [8, -56],
            [-22, -104],
            [-52, -72],
            [-70, -8],
          ],
        ],
        5.8,
        false,
      ),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { role: 'hook', surface: 'stone' },
      ...crystal(-28, -92, 36, 18, -68),
      ...crystal(-46, -96, 44, 20, -98),
      ...crystal(-66, -84, 30, 16, -132),
      el('base', -36, -64, 42, 38, -12),
      crackle(
        [
          [-72, -46],
          [-58, -58],
          [-44, -46],
          [-24, -60],
        ],
        6,
      ),
    ),
    pc(
      'body',
      'body',
      3,
      ...carapace('base', 32, -56, 36, 28, -8),
      ...palps(58, -48, 0.9),
      ...fangs('base', 'accent', 62, -38, 0.9, 18),
    ),
    pc(
      'legsN',
      'legBN',
      4,
      ...legs(
        [
          [
            [52, -48],
            [78, -92],
            [96, -50],
            [112, 0],
          ],
          [
            [40, -44],
            [54, -96],
            [68, -48],
            [84, 0],
          ],
          [
            [22, -42],
            [-4, -94],
            [-22, -46],
            [-38, 0],
          ],
          [
            [12, -46],
            [-28, -100],
            [-56, -50],
            [-80, 0],
          ],
        ],
        7.2,
        true,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [48, -70],
      [62, -66],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [54, -64],
  mouth: [64, -26],
  center: [-10, -64],
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a hunched slate spiderling with three pale quartz points on its round abdomen',
});

/* Riftweave: high on long arched legs, a bigger quartz crown on its abdomen and a cyan seam of charge. */
const riftweave = form({
  id: 'riftweave',
  family,
  plan: 'arachnid',
  cls: 'm',
  surface: 'chitin',
  palette,
  batch,
  dx: -8,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        [
          [
            [50, -100],
            [80, -166],
            [96, -112],
            [112, -8],
          ],
          [
            [38, -98],
            [50, -174],
            [62, -104],
            [76, -8],
          ],
          [
            [16, -96],
            [-22, -170],
            [-44, -104],
            [-62, -8],
          ],
          [
            [8, -98],
            [-30, -176],
            [-66, -126],
            [-88, -12],
          ],
        ],
        6,
        false,
      ),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { role: 'hook', surface: 'stone' },
      ...crystal(-20, -136, 42, 20, -54),
      ...crystal(-38, -146, 58, 22, -80),
      ...crystal(-60, -148, 66, 24, -104),
      ...crystal(-82, -136, 50, 20, -130),
      el('base', -48, -108, 54, 44, -18),
      crackle(
        [
          [-94, -90],
          [-78, -106],
          [-62, -90],
          [-42, -108],
          [-24, -94],
          [-6, -112],
        ],
        6,
      ),
    ),
    pc(
      'body',
      'body',
      3,
      ...carapace('base', 30, -100, 32, 23, -10),
      ...palps(54, -92, 0.95),
      ...fangs('base', 'accent', 60, -84, 0.9, 20),
    ),
    pc(
      'legsN',
      'legBN',
      4,
      ...legs(
        [
          [
            [54, -94],
            [86, -158],
            [106, -100],
            [122, 0],
          ],
          [
            [44, -90],
            [60, -166],
            [76, -90],
            [92, 0],
          ],
          [
            [20, -88],
            [-10, -166],
            [-30, -92],
            [-50, 0],
          ],
          [
            [10, -92],
            [-36, -170],
            [-70, -100],
            [-96, 0],
          ],
        ],
        7.6,
        true,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [44, -112],
      [58, -108],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [50, -106],
  mouth: [62, -64],
  center: [-14, -104],
  motion: motion('breathe', 'pounce', 0.5, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'stands high on long arched legs, a four-point quartz crown on its abdomen and a cyan seam of charge',
});

/* Riftloom: rears with its front legs raised; the abdomen is a split geode with a glowing cyan core. */
const G: XY = [-52, -116];
const riftloom = form({
  id: 'riftloom',
  family,
  plan: 'arachnid',
  cls: 'l',
  surface: 'chitin',
  palette,
  batch,
  k: 0.96,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        [
          [
            [36, -136],
            [48, -196],
            [84, -216],
            [98, -192],
          ],
          [
            [44, -114],
            [78, -160],
            [104, -150],
            [112, -122],
          ],
          [
            [18, -100],
            [-2, -160],
            [-14, -90],
            [-28, -6],
          ],
          [
            [8, -100],
            [-28, -160],
            [-72, -120],
            [-100, -8],
          ],
        ],
        6.4,
        false,
      ),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { role: 'hook', surface: 'stone' },
      el('base', -48, -96, 60, 54, -8),
      // The split: the abdomen cracked open along the top, a dark broken rim round a glowing
      // cyan core, and the quartz crown bursting out of it.
      sub(po('extra', ...jagged(G, 50, 30, 9, -14, 0.8)), 0.5),
      sub(po('accent', ...jagged(G, 40, 20, 9, -14, 0.82)), 0.45),
      ...crystal(-20, -128, 50, 22, -58, true),
      ...crystal(-38, -136, 66, 26, -84, true),
      ...crystal(-62, -132, 66, 26, -110),
      ...crystal(-84, -118, 48, 22, -138),
      crackle(
        [
          [-80, -80],
          [-92, -64],
          [-80, -54],
          [-88, -40],
        ],
        6,
      ),
      crackle(
        [
          [-18, -82],
          [-26, -64],
          [-12, -54],
          [-16, -38],
        ],
        6,
      ),
    ),
    pc(
      'body',
      'body',
      3,
      ...carapace('base', 30, -118, 33, 25, -30),
      ...palps(58, -112, 1),
      ...fangs('base', 'accent', 62, -104, 1, 20),
    ),
    pc(
      'legsN',
      'legBN',
      4,
      ...legs(
        [
          [
            [42, -140],
            [62, -204],
            [100, -226],
            [116, -200],
          ],
          [
            [52, -110],
            [90, -150],
            [116, -138],
            [124, -108],
          ],
          [
            [22, -98],
            [10, -156],
            [-4, -86],
            [-14, 0],
          ],
          [
            [12, -94],
            [-12, -138],
            [-36, -66],
            [-60, 0],
          ],
        ],
        8,
        true,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [46, -136],
      [59, -129],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [52, -128],
  mouth: [64, -78],
  center: [-20, -110],
  motion: motion('breathe', 'slam', 0.4, 0.02),
  anatomy: ['legs', 'jaws'],
  hook: 'rears with its front legs raised, its abdomen a split geode with a glowing cyan core and crackling seams',
});

export default {
  provenance: provenance('content/families/riftspin/brief.ts', batch, 3),
  arts: [riftspin, riftweave, riftloom],
} satisfies FormArtModule;
