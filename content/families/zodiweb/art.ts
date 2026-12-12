import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { carapace, fangs, type XY } from '../../art/plans/arachnid';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, el, form, lf, lw, mk, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'zodiweb';
const batch = 'art2-d';
/** Deep petrol-blue night chitin, pale gold silk and web disc, bright gold eyes, stars and bolts; ink far legs. */
const palette = { base: '#25587A', second: '#EBD9A0', accent: '#FFCF4A', extra: '#162A3E' };
const rd = (v: number) => Math.round(v * 10) / 10;
const R = (v: number) => rd(Math.max(5.6, v));

/**
 * A jointed spider leg through hip, knee, ankle and foot: a thick femur, a knee cap, a tapering
 * tibia and a pointed tarsus. Near legs carry two pale gold bands; far legs are dark ink.
 */
function sLeg(pts: XY[], r: number, near: boolean): Prim[] {
  const f = near ? 'base' : 'extra';
  const [h, k, a, t] = pts as [XY, XY, XY, XY];
  const bend = t[0] >= a[0] ? -0.18 : 0.18;
  const out: Prim[] = [
    ca(f, h[0], h[1], k[0], k[1], R(r * 1.05), R(r * 0.9)),
    sub(ca(f, k[0], k[1], a[0], a[1], R(r * 0.86), R(r * 0.7)), 0.45),
    sub(lf(f, a[0], a[1], t[0], t[1], R(Math.max(12, r * 1.6)), bend), 0.45),
  ];
  if (near) {
    const p = (u: number): XY => [rd(k[0] + (a[0] - k[0]) * u), rd(k[1] + (a[1] - k[1]) * u)];
    const [p0, p1] = [p(0.18), p(0.42)];
    out.push(sub(ca('second', p0[0], p0[1], p1[0], p1[1], R(r * 0.92), R(r * 0.84)), 0.45));
    out.push(sub(ci(f, k[0], k[1], R(r * 1.02)), 0.45));
  }
  return out;
}
const legs = (set: XY[][], r: number, near: boolean): Prim[] => set.flatMap((p) => sLeg(p, r, near));

/**
 * The abdomen: a plump ink-blue oval carrying a pale gold orb-web disc (spokes and one ring),
 * the family mark.
 */
function abdomen(c: XY, rx: number, ry: number, tilt: number, d: XY, dr: number): Prim[] {
  const spokes = [0, 60, 120].map((a) => {
    const t = (a * Math.PI) / 180;
    const [u, v] = [Math.cos(t) * dr * 0.92, Math.sin(t) * dr * 0.92];
    return lw(`M${rd(d[0] - u)} ${rd(d[1] - v)}L${rd(d[0] + u)} ${rd(d[1] + v)}`, 0.55);
  });
  const ring = (q: number) =>
    lw(
      `M${rd(d[0] - q)} ${rd(d[1])}Q${rd(d[0] - q)} ${rd(d[1] - q)} ${rd(d[0])} ${rd(d[1] - q)}Q${rd(d[0] + q)} ${rd(d[1] - q)} ${rd(d[0] + q)} ${rd(d[1])}Q${rd(d[0] + q)} ${rd(d[1] + q)} ${rd(d[0])} ${rd(d[1] + q)}Q${rd(d[0] - q)} ${rd(d[1] + q)} ${rd(d[0] - q)} ${rd(d[1])}`,
      0.5,
    );
  return [
    el('base', c[0], c[1], rx, ry, tilt),
    mk(ci('second', d[0], d[1], dr)),
    ...spokes,
    ring(dr * 0.4),
    ring(dr * 0.74),
  ];
}

/** Round dots as one path (gold star beads). */
const dots = (pts: XY[], r: number): Prim =>
  pa(
    'accent',
    pts
      .map(
        ([x, y]) =>
          `M${rd(x - r)} ${rd(y)}Q${rd(x - r)} ${rd(y - r)} ${rd(x)} ${rd(y - r)}Q${rd(x + r)} ${rd(y - r)} ${rd(x + r)} ${rd(y)}Q${rd(x + r)} ${rd(y + r)} ${rd(x)} ${rd(y + r)}Q${rd(x - r)} ${rd(y + r)} ${rd(x - r)} ${rd(y)}Z`,
      )
      .join(''),
  );

/** A sharp-cornered band of half-width `h` along a polyline (a lightning bolt), as one path. */
function bolt(pts: XY[], h: number): string {
  const L: string[] = [];
  const Rr: string[] = [];
  pts.forEach(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)] as XY;
    const [bx, by] = pts[Math.min(pts.length - 1, i + 1)] as XY;
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const [nx, ny] = [-(by - ay) / len, (bx - ax) / len];
    const k = i === 0 || i === pts.length - 1 ? 0.9 : 1.25;
    L.push(`${rd(x + nx * h * k)} ${rd(y + ny * h * k)}`);
    Rr.unshift(`${rd(x - nx * h * k)} ${rd(y - ny * h * k)}`);
  });
  return `M${L.join('L')}L${Rr.join('L')}Z`;
}

/**
 * The net: a square of pale gold silk threads, its edges bowed in under tension and crossed
 * corner to corner, a gold star bead where the threads cross.
 */
function net(tl: XY, tr: XY, br: XY, bl: XY): Prim[] {
  const P = (u: number, v: number): XY => [
    rd((1 - v) * ((1 - u) * tl[0] + u * tr[0]) + v * ((1 - u) * bl[0] + u * br[0])),
    rd((1 - v) * ((1 - u) * tl[1] + u * tr[1]) + v * ((1 - u) * bl[1] + u * br[1])),
  ];
  const c = P(0.5, 0.5);
  const edge = (a: XY, b: XY) => {
    const m: XY = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    return sub(
      pa(
        'second',
        tube([
          [a[0], a[1], 5.6],
          [rd(m[0] + (c[0] - m[0]) * 0.2), rd(m[1] + (c[1] - m[1]) * 0.2), 5.6],
          [b[0], b[1], 5.6],
        ]),
      ),
      0.4,
    );
  };
  const s = (a: XY, b: XY) => sub(ca('second', a[0], a[1], b[0], b[1], 5.6, 5.6), 0.4);
  return [
    edge(tl, tr),
    edge(tr, br),
    edge(br, bl),
    edge(bl, tl),
    s(P(0.08, 0.08), P(0.92, 0.92)),
    s(P(0.92, 0.08), P(0.08, 0.92)),
    sub(dots([c], 11), 0.4),
  ];
}

/* Zodiweb: a spiderling crouched on short thick legs held in pairs, a big head with two huge eyes. */
const zodiweb = form({
  id: 'zodiweb',
  family,
  plan: 'arachnid',
  cls: 'xs',
  surface: 'chitin',
  palette,
  batch,
  dx: -20,
  k: 1.12,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        [
          [
            [40, -60],
            [62, -106],
            [82, -70],
            [90, -6],
          ],
          [
            [10, -60],
            [-14, -106],
            [-40, -72],
            [-52, -6],
          ],
        ],
        6,
        false,
      ),
    ),
    pc(
      'legsB',
      'legBN',
      2,
      ...legs(
        [
          [
            [20, -48],
            [-4, -94],
            [-24, -56],
            [-40, 0],
          ],
          [
            [12, -52],
            [-22, -98],
            [-50, -60],
            [-70, 0],
          ],
        ],
        7.4,
        true,
      ),
    ),
    px(
      'abdomen',
      'tail1',
      3,
      { role: 'hook', surface: 'glossy' },
      ...abdomen([-30, -96], 38, 34, -24, [-36, -104], 22),
    ),
    pc(
      'body',
      'body',
      4,
      ...carapace('base', 30, -62, 34, 26, -10),
      ...fangs('base', 'extra', 62, -42, 0.9, 16),
    ),
    pc(
      'legsN',
      'legFN',
      5,
      ...legs(
        [
          [
            [50, -56],
            [76, -102],
            [98, -64],
            [112, 0],
          ],
          [
            [42, -50],
            [60, -98],
            [80, -58],
            [94, 0],
          ],
        ],
        7.4,
        true,
      ),
    ),
  ],
  eyes: {
    style: 'wide',
    lid: 0.15,
    at: [
      [46, -78],
      [63, -72],
    ],
    size: 32,
    iris: 'accent',
  },
  head: [54, -72],
  mouth: [64, -30],
  center: [-8, -70],
  motion: motion('sway', 'pounce', 0.5, 0.02),
  anatomy: ['legs', 'jaws'],
  hook: 'a plump ink-blue abdomen marked with a pale gold orb-web disc, two huge gold eyes forward',
});

/* Zodispin: rears on its hind legs, the front four legs spreading a square star-beaded net. */
const zodispin = form({
  id: 'zodispin',
  family,
  plan: 'arachnid',
  cls: 'm',
  surface: 'chitin',
  palette,
  batch,
  k: 0.95,
  dx: -6,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        [
          [
            [18, -132],
            [52, -204],
            [96, -218],
            [122, -190],
          ],
          [
            [28, -108],
            [84, -136],
            [118, -120],
            [126, -96],
          ],
          [
            [-4, -100],
            [-30, -146],
            [-62, -80],
            [-78, -6],
          ],
        ],
        6,
        false,
      ),
    ),
    pc(
      'legsB',
      'legBN',
      1.5,
      ...legs(
        [
          [
            [4, -96],
            [-20, -140],
            [-30, -70],
            [-40, 0],
          ],
          [
            [-6, -92],
            [-50, -130],
            [-86, -60],
            [-100, 0],
          ],
        ],
        7.6,
        true,
      ),
    ),
    px('net', 'crest', 2, { role: 'feature' }, ...net([58, -206], [122, -190], [126, -96], [62, -82])),
    px(
      'abdomen',
      'tail1',
      3,
      { role: 'hook', surface: 'glossy' },
      ...abdomen([-46, -70], 50, 42, 24, [-50, -80], 26),
    ),
    pc(
      'body',
      'body',
      4,
      ...carapace('base', 16, -118, 32, 24, -50),
      ...fangs('base', 'extra', 40, -100, 0.9, 16),
    ),
    pc(
      'legsN',
      'legFN',
      5,
      ...legs(
        [
          [
            [10, -128],
            [14, -190],
            [40, -216],
            [58, -206],
          ],
          [
            [22, -102],
            [52, -122],
            [70, -104],
            [62, -82],
          ],
        ],
        7.6,
        true,
      ),
    ),
  ],
  eyes: {
    style: 'wide',
    lid: 0.15,
    at: [
      [24, -142],
      [39, -128],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [30, -132],
  mouth: [44, -84],
  center: [-10, -100],
  motion: motion('sway', 'pounce', 0.45, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'rears on its hind legs, two huge eyes over a square gold-beaded net spread in its front legs',
});

/* Zodivolt: stretched long and low, front legs reaching, a gold bolt across its web disc. */
const zodivolt = form({
  id: 'zodivolt',
  family,
  plan: 'arachnid',
  cls: 'm',
  surface: 'chitin',
  palette,
  batch,
  k: 0.98,
  dx: -6,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        [
          [
            [48, -84],
            [62, -146],
            [94, -170],
            [110, -150],
          ],
          [
            [10, -66],
            [-22, -112],
            [-56, -74],
            [-74, -6],
          ],
        ],
        6,
        false,
      ),
    ),
    pc(
      'legsB',
      'legBN',
      1.5,
      ...legs(
        [
          [
            [22, -56],
            [0, -104],
            [-20, -56],
            [-34, 0],
          ],
          [
            [12, -60],
            [-26, -108],
            [-64, -64],
            [-86, 0],
          ],
        ],
        7.6,
        true,
      ),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { role: 'hook', surface: 'glossy' },
      pa(
        'accent',
        bolt(
          [
            [-86, -100],
            [-100, -116],
            [-92, -124],
            [-104, -142],
          ],
          6,
        ),
      ),
      pa(
        'accent',
        bolt(
          [
            [-88, -96],
            [-104, -100],
            [-100, -90],
            [-114, -86],
          ],
          6,
        ),
      ),
      ...abdomen([-36, -84], 58, 36, -16, [-44, -94], 26),
      mk(
        pa(
          'accent',
          bolt(
            [
              [-90, -76],
              [-72, -98],
              [-52, -76],
              [-30, -100],
              [-8, -78],
              [12, -96],
            ],
            7,
          ),
        ),
      ),
    ),
    pc(
      'body',
      'body',
      3,
      ...carapace('base', 40, -66, 32, 22, -4),
      ...fangs('base', 'extra', 70, -50, 0.9, 16),
    ),
    pc(
      'legsN',
      'legFN',
      4,
      ...legs(
        [
          [
            [54, -78],
            [76, -140],
            [110, -160],
            [126, -138],
          ],
          [
            [46, -62],
            [78, -102],
            [102, -60],
            [114, 0],
          ],
        ],
        7.6,
        true,
      ),
    ),
  ],
  eyes: {
    style: 'wide',
    lid: 0.15,
    at: [
      [56, -82],
      [71, -76],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [62, -74],
  mouth: [72, -34],
  center: [0, -64],
  motion: motion('breathe', 'pounce', 0.5, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'stretched long and low, front legs reaching, a gold zigzag bolt across its web-marked abdomen',
});

export default {
  provenance: provenance('content/families/zodiweb/brief.ts', batch, 3),
  arts: growingStages([zodiweb, zodispin, zodivolt], ['zodisilken', 0, 1, -1, 0, 'm']),
} satisfies FormArtModule;
