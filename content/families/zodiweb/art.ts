import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, carapace, fangs, type XY } from '../../art/plans/arachnid';
import { ca, el, form, lw, mk, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'zodiweb';
/** Dusky twig mauve-brown chitin, pale lilac net and leg bands, pale gold stars, eyes and lightning. */
const palette = { base: '#6A4E5E', second: '#E2D8F2', accent: '#F2D27E' };
const r1 = (v: number) => Math.round(v);

/** Round dots as one path (star beads on the net). */
const dots = (pts: XY[], r: number): Prim =>
  pa(
    'accent',
    pts
      .map(
        ([x, y]) =>
          `M${r1(x - r)} ${r1(y)}Q${r1(x - r)} ${r1(y - r)} ${r1(x)} ${r1(y - r)}Q${r1(x + r)} ${r1(y - r)} ${r1(x + r)} ${r1(y)}Q${r1(x + r)} ${r1(y + r)} ${r1(x)} ${r1(y + r)}Q${r1(x - r)} ${r1(y + r)} ${r1(x - r)} ${r1(y)}Z`,
      )
      .join(''),
  );

const leg = (pts: XY[], near = false) => aLeg('base', pts, near ? 6 : 5.4, near ? { band: 'second' } : {});

/** A long stick abdomen with a fine groove along it. */
const stick = (x: number, y: number, rx: number, ry: number, rot: number): Prim[] => {
  const a = (rot * Math.PI) / 180;
  const P = (u: number, v: number) =>
    `${r1(x + u * Math.cos(a) - v * Math.sin(a))} ${r1(y + u * Math.sin(a) + v * Math.cos(a))}`;
  return [
    el('base', x, y, rx, ry, rot),
    lw(`M${P(-rx * 0.85, 0)}Q${P(0, ry * 0.35)} ${P(rx * 0.8, -ry * 0.1)}`, 0.5),
  ];
};

/* Zodiweb: a small stick spider resting on the diagonal, its legs held in pairs in an X, two huge eyes forward. */
const zodiweb = form({
  id: 'zodiweb',
  family,
  plan: 'arachnid',
  cls: 'xs',
  surface: 'chitin',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg([
        [38, -112],
        [64, -160],
        [92, -186],
        [106, -220],
      ]),
      ...leg([
        [30, -106],
        [56, -96],
        [74, -56],
        [80, -5],
      ]),
      ...leg([
        [18, -98],
        [-12, -132],
        [-56, -146],
        [-92, -172],
      ]),
      ...leg([
        [12, -92],
        [-6, -60],
        [-60, -36],
        [-100, -5],
      ]),
    ),
    pc('abdomen', 'tail1', 2, ...stick(-34, -66, 66, 19, -26)),
    px(
      'body',
      'body',
      3,
      { role: 'hook' },
      ...carapace('base', 32, -104, 30, 17, -26),
      ...fangs('base', 'accent', 62, -112, 0.76, 14),
    ),
    pc(
      'legsN',
      'legBN',
      4,
      ...leg(
        [
          [46, -116],
          [76, -156],
          [104, -172],
          [120, -204],
        ],
        true,
      ),
      ...leg(
        [
          [36, -102],
          [66, -98],
          [88, -58],
          [96, -5],
        ],
        true,
      ),
      ...leg(
        [
          [22, -96],
          [-4, -122],
          [-50, -132],
          [-90, -152],
        ],
        true,
      ),
      ...leg(
        [
          [16, -90],
          [4, -52],
          [-48, -30],
          [-86, -5],
        ],
        true,
      ),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [
      [48, -128],
      [64, -120],
    ],
    size: 34,
    iris: 'accent',
  },
  head: [56, -118],
  mouth: [66, -96],
  center: [0, -100],
  motion: motion('sway', 'pounce', 0.5, 0.02),
  anatomy: ['legs', 'jaws'],
  hook: 'a stick-thin body with two huge forward eyes, its long legs held in pairs in an X',
});

/** The net: a square of pale lilac silk with a cross mesh, beaded with gold star dots. */
function net(tl: XY, tr: XY, br: XY, bl: XY): Prim[] {
  /** Bilinear point: u across (left to right), v down (top to bottom). */
  const P = (u: number, v: number): XY => [
    r1((1 - v) * ((1 - u) * tl[0] + u * tr[0]) + v * ((1 - u) * bl[0] + u * br[0])),
    r1((1 - v) * ((1 - u) * tl[1] + u * tr[1]) + v * ((1 - u) * bl[1] + u * br[1])),
  ];
  const c = P(0.5, 0.5);
  /** A bowed edge: its middle drawn in towards the centre, as silk under tension. */
  const edge = (a: XY, b: XY) => {
    const m: XY = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const k = 0.14;
    return sub(
      pa(
        'second',
        tube([
          [a[0], a[1], 5.2],
          [r1(m[0] + (c[0] - m[0]) * k), r1(m[1] + (c[1] - m[1]) * k), 5.2],
          [b[0], b[1], 5.2],
        ]),
      ),
      0.4,
    );
  };
  const s = (a: XY, b: XY) => sub(ca('second', a[0], a[1], b[0], b[1], 5.2, 5.2), 0.4);
  const t = [0.36, 0.64] as const;
  return [
    edge(tl, tr),
    edge(tr, br),
    edge(br, bl),
    edge(bl, tl),
    ...t.map((u) => s(P(u, 0.06), P(u, 0.94))),
    ...t.map((v) => s(P(0.06, v), P(0.94, v))),
    sub(
      dots([P(t[0], t[0]), P(t[1], t[0]), P(t[0], t[1]), P(t[1], t[1]), P(0.5, 0.02), P(0.98, 0.5)], 9),
      0.4,
    ),
  ];
}

/* Zodispin: hangs head-down from two threads, a square star-beaded net stretched between its front four legs. */
const zodispin = form({
  id: 'zodispin',
  family,
  plan: 'arachnid',
  cls: 'm',
  surface: 'chitin',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg([
        [6, -144],
        [40, -170],
        [56, -200],
        [50, -232],
      ]),
      ...leg([
        [8, -112],
        [40, -136],
        [62, -122],
        [36, -98],
      ]),
    ),
    pc('abdomen', 'tail1', 2, ...stick(0, -184, 46, 18, -90)),
    px('net', 'crest', 3, { role: 'feature' }, ...net([-84, -62], [36, -98], [104, -32], [-14, -8])),
    px(
      'body',
      'body',
      4,
      { role: 'hook' },
      ...carapace('base', 0, -124, 26, 16, 90),
      ...fangs('base', 'accent', 0, -104, 0.76, 12),
    ),
    pc(
      'legsN',
      'legBN',
      5,
      ...leg(
        [
          [-6, -144],
          [-40, -170],
          [-56, -200],
          [-50, -232],
        ],
        true,
      ),
      ...leg(
        [
          [-8, -112],
          [-62, -134],
          [-106, -98],
          [-84, -62],
        ],
        true,
      ),
      ...leg(
        [
          [-6, -100],
          [-40, -80],
          [-58, -36],
          [-14, -8],
        ],
        true,
      ),
      ...leg(
        [
          [6, -100],
          [94, -96],
          [118, -62],
          [104, -32],
        ],
        true,
      ),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [
      [-15, -110],
      [15, -110],
    ],
    size: 32,
    iris: 'accent',
  },
  head: [0, -110],
  mouth: [0, -92],
  center: [0, -130],
  dy: 3,
  motion: motion('sway', 'pounce', 0.45, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'hangs head-down, two huge eyes staring out over a square silk net held in its front four legs',
});

/** A sharp-cornered band of half-width `h` along a polyline (a lightning bolt), as one path. */
function bolt(pts: XY[], h: number): string {
  const L: string[] = [];
  const R: string[] = [];
  pts.forEach(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)] as XY;
    const [bx, by] = pts[Math.min(pts.length - 1, i + 1)] as XY;
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const [nx, ny] = [-(by - ay) / len, (bx - ax) / len];
    const k = i === 0 || i === pts.length - 1 ? 1 : 1.25;
    L.push(`${r1(x + nx * h * k)} ${r1(y + ny * h * k)}`);
    R.unshift(`${r1(x - nx * h * k)} ${r1(y - ny * h * k)}`);
  });
  return `M${L.join('L')}L${R.join('L')}Z`;
}

/* Zodivolt: stretched long and low, front leg pairs reaching forward, a lightning-striped abdomen with a forked spark. */
const zodivolt = form({
  id: 'zodivolt',
  family,
  plan: 'arachnid',
  cls: 'm',
  surface: 'chitin',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg([
        [56, -84],
        [78, -132],
        [96, -164],
        [104, -206],
      ]),
      ...leg([
        [40, -74],
        [58, -110],
        [82, -60],
        [90, -5],
      ]),
      ...leg([
        [24, -70],
        [0, -104],
        [-40, -60],
        [-60, -5],
      ]),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { role: 'feature', surface: 'glossy' },
      pa(
        'accent',
        bolt(
          [
            [-80, -66],
            [-98, -70],
            [-104, -54],
            [-116, -46],
          ],
          5.5,
        ),
      ),
      pa(
        'accent',
        bolt(
          [
            [-80, -68],
            [-100, -84],
            [-106, -78],
            [-118, -92],
          ],
          5.5,
        ),
      ),
      el('base', -20, -70, 64, 24, -2),
      mk(
        pa(
          'accent',
          bolt(
            [
              [-74, -66],
              [-54, -80],
              [-36, -62],
              [-16, -80],
              [2, -62],
              [24, -76],
            ],
            6,
          ),
        ),
      ),
    ),
    px(
      'body',
      'body',
      3,
      { role: 'hook' },
      ...carapace('base', 50, -74, 30, 17, -8),
      ...fangs('base', 'accent', 80, -70, 0.76, 14),
    ),
    pc(
      'legsN',
      'legBN',
      4,
      ...leg(
        [
          [64, -86],
          [88, -128],
          [104, -156],
          [110, -196],
        ],
        true,
      ),
      ...leg(
        [
          [48, -70],
          [70, -112],
          [98, -60],
          [104, -5],
        ],
        true,
      ),
      ...leg(
        [
          [30, -66],
          [14, -110],
          [-28, -56],
          [-46, -5],
        ],
        true,
      ),
      ...leg(
        [
          [22, -60],
          [-6, -36],
          [-60, -26],
          [-100, -5],
        ],
        true,
      ),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [
      [64, -90],
      [80, -82],
    ],
    size: 34,
    iris: 'accent',
  },
  head: [72, -80],
  mouth: [82, -56],
  center: [0, -80],
  motion: motion('breathe', 'pounce', 0.5, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'stretched long and low, two huge eyes forward and front legs reaching in pairs, a gold zigzag bolt down its abdomen',
});

export default {
  provenance: provenance('content/families/zodiweb/brief.ts', 'T23c', 2),
  arts: [zodiweb, zodispin, zodivolt],
} satisfies FormArtModule;
