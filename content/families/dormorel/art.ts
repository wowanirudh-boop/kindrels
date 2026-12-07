import type { FormArtModule } from '../../../src/contracts/art';
import {
  claws,
  el,
  form,
  lf,
  ln,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  rr,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'dormorel';
/** Honeycomb-tan cap, pale stem flesh, soil-brown pits and rootlets, a green sprout. */
const palette = { base: '#C9A46A', second: '#F1E4CB', accent: '#8A6440', extra: '#86B84E' };
type XY = [number, number];
type T = [number, number, number];

/** Rotates every point of a path string by `deg` about (px, py) (positive leans the top forward). */
function rot(d: string, deg: number, px: number, py: number): string {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return d.replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (_, xs: string, ys: string) => {
    const [x, y] = rotPt([Number(xs), Number(ys)], c, s, px, py);
    return `${x} ${y}`;
  });
}
const rotPt = ([x, y]: XY, c: number, s: number, px: number, py: number): XY => [
  Math.round(px + (x - px) * c - (y - py) * s),
  Math.round(py + (x - px) * s + (y - py) * c),
];

/** Pits of the stage-1 hood, hand-placed so they never line up: [x, y, size]. */
const PITS: [number, number, number][] = [
  [2, -224, 8],
  [24, -210, 9],
  [-18, -202, 11],
  [10, -190, 12],
  [40, -186, 9],
  [-42, -178, 9],
  [-14, -170, 13],
  [22, -162, 10],
  [50, -158, 12],
  [-52, -148, 10],
  [-26, -140, 12],
  [6, -138, 9],
  [32, -130, 13],
  [60, -132, 8],
  [-56, -122, 8],
  [-6, -118, 10],
];
const frac = (v: number) => v - Math.floor(v);

/**
 * A honeycombed morel hood (drawn upright, then leaned by `lean` degrees about its rim centre):
 * irregular five- and six-sided brown pits of varied size, so the tan ridges between them meet at
 * angles, over a soft lobed rim that overhangs the face like a brow. `map` places the stage-1 pit
 * layout on this hood.
 */
function cap(d: string, map: (p: XY) => XY, scale: number, lean = 0, pv: XY = [0, -100]) {
  const a = (lean * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const pits = PITS.map(([x0, y0, r0], i) => {
    const [x, y] = map([x0, y0]);
    const r = r0 * scale;
    const n = i % 3 === 0 ? 5 : 6;
    const q: number[] = [];
    for (let k = 0; k < n; k++) {
      const ang = (k / n) * Math.PI * 2 + frac(i * 0.37) * 1.2;
      const rr = r * (0.8 + 0.4 * frac(Math.sin(i * 12.9 + k * 7.3) * 43758));
      q.push(...rotPt([x + Math.cos(ang) * rr, y + Math.sin(ang) * rr * 1.3], c, s, pv[0], pv[1]));
    }
    return sub(po('accent', ...q), 0.4);
  });
  return px(
    'cap',
    'crest',
    4,
    { surface: 'matte', role: 'hook' },
    pa('base', rot(d, lean, pv[0], pv[1])),
    ...pits,
  );
}

/** A hood outline: a tall dome from the rim ends up to the tip, back along a lobed overhanging rim. */
const hood = (hw: number, top: number, rim: number, cx = 2) => {
  const L = cx - hw;
  const R = cx + hw;
  const lobe = (hw * 2) / 4;
  let d = `M${L} ${rim}Q${L - 10} ${rim - (rim - top) * 0.48} ${cx - hw * 0.55} ${rim - (rim - top) * 0.78}Q${cx - hw * 0.2} ${top} ${cx} ${top}Q${cx + hw * 0.25} ${top} ${cx + hw * 0.6} ${rim - (rim - top) * 0.78}Q${R + 12} ${rim - (rim - top) * 0.46} ${R} ${rim}`;
  for (let k = 1; k <= 4; k++) {
    const x1 = R - lobe * k;
    d += `Q${Math.round(x1 + lobe / 2)} ${rim + 16} ${Math.round(x1)} ${rim + (k < 4 ? 2 : 0)}`;
  }
  return `${d}Z`;
};

/** A root arm: a knobbly tube with root-node seams, ending in pale mycelium fingers. */
const rootArm = (pts: T[], fingerTip: XY, nodes: number[], spread = 2.4) => {
  const end = pts[pts.length - 1] as T;
  const out = [
    pa('second', tube(pts)),
    sub(tuft('second', [end[0], end[1]], fingerTip, 4, end[2] * spread), 0.45),
  ];
  for (const i of nodes) {
    const a = pts[i] as T;
    const b = pts[i + 1] as T;
    const x = (a[0] + b[0]) / 2;
    const y = (a[1] + b[1]) / 2;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = (-(b[1] - a[1]) / l) * a[2];
    const ny = ((b[0] - a[0]) / l) * a[2];
    out.push(
      lw(
        `M${Math.round(x + nx * 0.8)} ${Math.round(y + ny * 0.8)}L${Math.round(x - nx * 0.8)} ${Math.round(y - ny * 0.8)}`,
        0.6,
      ),
    );
  }
  return out;
};

/** A stubby rooty foot: a pale sole with two brown rootlets clawing into the soil. */
const foot = (x: number, w: number, dir: 1 | -1) => [
  sub(el('second', x, -11, w, 11), 0.5),
  ...claws(
    'accent',
    [
      [x + dir * w * 0.7, -11],
      [x + dir * w * 0.25, -8],
    ],
    13,
    dir === 1 ? 20 : 160,
    dir === 1 ? 0.25 : -0.25,
  ),
];

/** A two-leaf sprout at the cap tip. */
const sprout = (x: number, y: number, s: number) =>
  pc(
    'sprout',
    'crest',
    5,
    lf('extra', x, y + 4, x - s, y - s * 0.9, s * 0.6, -3),
    lf('extra', x, y + 4, x + s * 1.05, y - s * 0.75, s * 0.6, 3),
    lw(`M${x} ${y + 2}L${x + s * 0.65} ${y - s * 0.5}`, 0.6),
  );

const dormorel = form({
  id: 'dormorel',
  family,
  plan: 'fungus',
  cls: 's',
  palette,
  surface: 'matte',
  pieces: [
    pc(
      'armF',
      'armF',
      1,
      ...rootArm(
        [
          [-30, -70, 11],
          [-58, -56, 10],
          [-70, -34, 9],
        ],
        [-80, -8],
        [0],
      ),
    ),
    pc('feet', 'legFN', 2, ...foot(-26, 25, -1), ...foot(32, 27, 1)),
    px(
      'stem',
      'body',
      3,
      { surface: 'matte' },
      rr('second', 2, -62, 94, 114, 40),
      lw('M-32 -36Q-36 -24 -30 -14', 0.6),
      lw('M42 -40Q46 -28 40 -16', 0.6),
      ln('M0 -52Q12 -42 26 -50'),
      sub(el('accent', 13, -46, 8, 6.5), 0.45),
    ),
    cap(hood(70, -242, -110), (p) => p, 1),
    sprout(2, -242, 22),
    pc(
      'arm',
      'armN',
      6,
      ...rootArm(
        [
          [38, -66, 11],
          [64, -80, 10],
          [80, -102, 9],
        ],
        [92, -130],
        [0],
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [-10, -78],
      [30, -78],
    ],
    size: 40,
    iris: 'accent',
  },
  head: [10, -76],
  mouth: [13, -48],
  center: [2, -100],
  k: 0.86,
  motion: motion('sway', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'hands', 'roots'],
  hook: 'a tall honeycombed morel hood with a lobed brow rim over a pale stem body, one root arm waving',
  batch: 'p03',
});

const dorburrow = form({
  id: 'dorburrow',
  family,
  plan: 'fungus',
  cls: 'm',
  palette,
  surface: 'matte',
  pieces: [
    pc(
      'armF',
      'armF',
      1,
      ...rootArm(
        [
          [-40, -70, 12],
          [-74, -90, 11],
          [-92, -116, 10],
        ],
        [-98, -146],
        [0, 1],
      ),
    ),
    pc('feet', 'legFN', 2, ...foot(-56, 28, -1), ...foot(16, 30, 1)),
    px(
      'stem',
      'body',
      3,
      { surface: 'matte' },
      rr('second', -10, -64, 104, 124, 44, 12),
      lw('M-58 -44Q-62 -30 -56 -18', 0.6),
      lw('M30 -36Q32 -24 26 -14', 0.6),
      ln('M12 -50Q26 -40 40 -46'),
      sub(el('accent', 26, -43, 9, 7, 10), 0.45),
    ),
    cap(
      hood(80, -288, -114),
      ([x, y]) => [Math.round(2 + (x - 2) * 1.12), Math.round(-114 + (y + 110) * 1.33)],
      1.15,
      14,
      [2, -110],
    ),
    sprout(...rotPt([2, -288], Math.cos(0.244), Math.sin(0.244), 2, -110), 24),
    px(
      'soil',
      'legFF',
      5,
      { surface: 'matte' },
      pa('accent', 'M74 0Q78 -14 96 -16Q118 -18 134 -6L136 0Z'),
      sub(el('accent', 124, -26, 13, 10, -15), 0.45),
      lw('M90 -8Q100 -12 112 -8', 0.6),
    ),
    pc(
      'arm',
      'armN',
      6,
      ...rootArm(
        [
          [30, -52, 14],
          [70, -58, 12],
          [96, -34, 11],
        ],
        [106, -4],
        [0, 1],
      ),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [0, -78],
      [38, -72],
    ],
    size: 38,
    iris: 'accent',
  },
  head: [18, -72],
  mouth: [28, -44],
  center: [0, -110],
  k: 0.78,
  dx: -6,
  motion: motion('sway', 'slam', 0.3, 0.03),
  anatomy: ['legs', 'hands', 'roots'],
  hook: 'a taller, deeply pitted morel hood leaning forward as it digs into the soil with spread root fingers',
  batch: 'p03',
});

export default {
  provenance: provenance('content/families/dormorel/brief.ts', 'p03', 1),
  arts: [dormorel, dorburrow],
} satisfies FormArtModule;
