import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'drippoda';
/** Violet plates, dark plum underside and legs, ice-blue frost and icicles, acid-green venom. */
const palette = { base: '#8E5CC2', second: '#3A2752', accent: '#A8E6F5', extra: '#B5E04A' };
type Seg = [number, number, number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Unit tangent and upward normal of the body at segment i. */
function frame(s: Seg[], i: number) {
  const a = s[Math.max(0, i - 1)] as Seg;
  const b = s[Math.min(s.length - 1, i + 1)] as Seg;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const tx = (b[0] - a[0]) / l;
  const ty = (b[1] - a[1]) / l;
  return { tx, ty, nx: ty, ny: -tx };
}

/** The underside tube and the tergite plates, each with an ice-blue frost rim showing behind it. */
function plates(s: Seg[]): Prim[] {
  const out: Prim[] = [pa('second', tube(s.map(([x, y, rx]) => [x, y + 4, rx * 0.7])))];
  s.forEach(([x, y, rx, ry], i) => {
    const { tx, ty } = frame(s, i);
    const ang = r1((Math.atan2(ty, tx) * 180) / Math.PI);
    out.push(sub(el('accent', r1(x - tx * 5), r1(y - ty * 5 - 2), rx, ry, ang), 0.45));
    out.push(sub(el('base', r1(x + tx * 2), r1(y + ty * 2), rx - 2, ry - 2, ang), 0.5));
  });
  return out;
}

/** One faceted icicle per plate, leaning back, `len` long (scaled by `grow` along the body). */
function spines(s: Seg[], len: number, grow = 0): Prim[] {
  return s.map(([x, y, , ry], i) => {
    const { tx, ty, nx, ny } = frame(s, i);
    const l = len * (1 + grow * (i / (s.length - 1) - 0.5));
    const bx = x + nx * (ry - 6);
    const by = y + ny * (ry - 6);
    return lf(
      'accent',
      r1(bx),
      r1(by),
      r1(bx + nx * l - tx * l * 0.35),
      r1(by + ny * l - ty * l * 0.35),
      12,
      0,
    );
  });
}

/** Legs: a jointed near leg per plate (feet on the ground, or reaching forward when raised). */
function legs(s: Seg[], r: number, near: boolean, hooks = 1): Prim[] {
  return s.flatMap(([x, y, , ry], i) => {
    if (!near) return [ca('second', x - 4, y + ry * 0.6, x - 18, y < -70 ? y + 26 : -8, 5.5, 5)];
    if (y < -70)
      return jointLeg(
        'second',
        [
          [x + 2, y + ry * 0.5],
          [x + 20, y + ry * 0.5 + 10],
          [x + 34, y + ry * 0.5 + 22],
        ],
        r,
      );
    return jointLeg(
      'second',
      [
        [x, y + ry * 0.55],
        [x + 12, y + ry * 0.55 + 6],
        [x + 22, -5],
      ],
      r,
      i % hooks === 0 ? { hook: 'accent' } : {},
    );
  });
}

/** A venom drop hanging from a fang tip. */
const drop = (x: number, y: number, r: number) =>
  sub(
    pa(
      'extra',
      `M${x} ${y - r * 2}C${x + r * 1.4} ${y - r * 0.2} ${x + r} ${y + r} ${x} ${y + r}C${x - r} ${y + r} ${x - r * 1.4} ${y - r * 0.2} ${x} ${y - r * 2}Z`,
    ),
    0.4,
  );

/** Flat head with frosted brow, two curved fangs and a venom drop; short or icicle antennae. */
function head(x: number, y: number, r: number, rot: number, ant: [number, number][], icy: boolean): Prim[] {
  const fx = x + r * 0.7;
  const fy = y + r * 0.55;
  return [
    ...ant.map(([ax, ay], i) =>
      pa(
        icy ? 'accent' : 'second',
        tube([
          [x + r * (0.3 - i * 0.3), y - r * 0.6, 6],
          [r1(x + (ax - x) * 0.35), r1(y + (ay - y) * 0.75), 5.5],
          [r1(x + (ax - x) * 0.75), r1(ay - r * 0.25), 5.2],
          [ax, ay, 5],
        ]),
      ),
    ),
    el('base', x, y, r * 1.15, r * 0.85, rot),
    ...claws('second', [[fx, fy]], r * 0.75, 70, 0.6),
    ...claws('second', [[fx - r * 0.35, fy + 2]], r * 0.7, 80, 0.6),
    drop(r1(fx + r * 0.05), r1(fy + r * 0.95), 6.5),
    lw(
      `M${r1(x - r * 0.9)} ${r1(y + r * 0.1)}Q${r1(x - r * 0.3)} ${r1(y + r * 0.55)} ${r1(x + r * 0.5)} ${r1(y + r * 0.45)}`,
      0.6,
    ),
  ];
}

/** Two tail cerci at the rear plate. */
const cerci = (x: number, y: number, l: number) => [
  lf('second', x, y, x - l, y - l * 0.45, 11, 3),
  lf('second', x, y + 4, x - l * 1.05, y + l * 0.15, 11, -3),
];

function centipede(
  s: Seg[],
  spineLen: number,
  grow: number,
  h: { at: [number, number]; r: number; rot: number; ant: [number, number][]; icy: boolean; hooks?: number },
) {
  const last = s[0] as Seg;
  return [
    pc('legsF', 'legBF', 1, ...legs(s, 6, false)),
    pc('tail', 'tail1', 2, ...cerci(last[0] - last[2] * 0.5, last[1], 18)),
    px('spines', 'crest', 2, { surface: 'glossy', role: 'hook' }, ...spines(s, spineLen, grow)),
    px('body', 'body', 3, {}, ...plates(s)),
    pc('legs', 'legFN', 4, ...legs(s, 5.6, true, h.hooks ?? 1)),
    px('head', 'head', 5, {}, ...head(h.at[0], h.at[1], h.r, h.rot, h.ant, h.icy)),
  ];
}

const drippoda = form({
  id: 'drippoda',
  family,
  plan: 'myriapod',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: centipede(
    [
      [-84, -32, 14, 12],
      [-60, -38, 17, 15],
      [-34, -42, 19, 17],
      [-6, -44, 20, 18],
      [22, -48, 20, 18],
      [48, -56, 19, 17],
    ],
    26,
    0,
    {
      at: [78, -76],
      r: 24,
      rot: -18,
      ant: [
        [124, -100],
        [108, -122],
      ],
      icy: false,
    },
  ),
  eyes: {
    style: 'bead',
    at: [
      [82, -84],
      [98, -88],
    ],
    size: 20,
  },
  head: [78, -76],
  mouth: [100, -56],
  center: [-14, -42],
  motion: motion('slither', 'strike', 0.6, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a short row of stubby icicle spines on frost-rimmed violet plates',
  batch: 'p03',
  dx: -10,
});

const driprime = form({
  id: 'driprime',
  family,
  plan: 'myriapod',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: centipede(
    [
      [-90, -30, 13, 11],
      [-68, -38, 16, 14],
      [-45, -46, 18, 16],
      [-21, -48, 19, 17],
      [3, -46, 20, 18],
      [27, -50, 20, 18],
      [46, -68, 19, 17],
    ],
    34,
    0.3,
    {
      at: [66, -98],
      r: 24,
      rot: -30,
      ant: [
        [118, -126],
        [98, -148],
      ],
      icy: false,
      hooks: 2,
    },
  ),
  eyes: {
    style: 'bead',
    at: [
      [70, -108],
      [86, -114],
    ],
    size: 20,
  },
  head: [66, -98],
  mouth: [86, -76],
  center: [-14, -48],
  motion: motion('slither', 'strike', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'long icicle spines on frost-rimmed violet plates, the head raised',
  batch: 'p03',
  dx: -4,
});

const drimelash = form({
  id: 'drimelash',
  family,
  plan: 'myriapod',
  cls: 'l',
  palette,
  surface: 'chitin',
  pieces: centipede(
    [
      [-88, -26, 12, 10],
      [-70, -30, 15, 13],
      [-48, -34, 17, 15],
      [-24, -38, 19, 17],
      [0, -42, 20, 18],
      [22, -52, 20, 18],
      [36, -72, 19, 17],
      [46, -96, 18, 16],
    ],
    46,
    0.2,
    {
      at: [70, -118],
      r: 24,
      rot: -20,
      ant: [
        [120, -136],
        [112, -160],
      ],
      icy: true,
      hooks: 2,
    },
  ),
  eyes: {
    style: 'bead',
    at: [
      [74, -128],
      [90, -132],
    ],
    size: 21,
  },
  head: [70, -118],
  mouth: [90, -96],
  center: [-14, -60],
  motion: motion('slither', 'strike', 0.5, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a long lash of frost-rimmed plates rearing up, with the longest icicle spines and icicle antennae',
  batch: 'p03',
  dx: -6,
});

export default {
  provenance: provenance('content/families/drippoda/brief.ts', 'p03', 1),
  arts: [drippoda, driprime, drimelash],
} satisfies FormArtModule;
