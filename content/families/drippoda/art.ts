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
/** Glacier-teal plates, ink-blue underside and legs, frost-white rims and icicles, acid-green venom. */
const palette = { base: '#2F8C86', second: '#1C2B36', accent: '#D4F1F8', extra: '#B9E04A' };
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

/**
 * The underside tube and the tergite plates, each with a frost-white rim showing behind it;
 * with `bands`, every second plate carries a broad acid-green warning band.
 */
function plates(s: Seg[], bands = false): Prim[] {
  const out: Prim[] = [pa('second', tube(s.map(([x, y, rx]) => [x, y + 5, rx * 0.55])))];
  s.forEach(([x, y, rx, ry], i) => {
    const { tx, ty } = frame(s, i);
    const ang = r1((Math.atan2(ty, tx) * 180) / Math.PI);
    out.push(sub(el('accent', r1(x - tx * 4), r1(y - ty * 4 - 2), rx, ry, ang), 0.45));
    out.push(sub(el('base', r1(x + tx * 2), r1(y + ty * 2), rx - 1, ry - 1, ang), 0.5));
    if (bands && i % 2 === 1)
      out.push(sub(el('extra', r1(x + tx * 3), r1(y + ty * 3), r1(rx * 0.55), ry - 2, ang), 0.4));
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
      r1(10 + len * 0.1),
      0,
    );
  });
}

/**
 * Legs in a few clear pairs: every second plate that rests on the ground (counting from the
 * head) stands on an arched near leg stepping forward and a far leg angled back behind it, so
 * each pair reads as a V with open ground between the pairs. Lifted tail plates carry no legs.
 */
function legs(s: Seg[], r: number, near: boolean, hooks = 1): Prim[] {
  const n = s.length - 1;
  return s.flatMap(([x, y, , ry], i) => {
    if (y < -60 || (n - i) % 2 === 1) return [];
    const hip = y + ry * 0.4;
    if (!near)
      return jointLeg(
        'second',
        [
          [x - 2, hip],
          [x - 16, hip - 2],
          [x - 24, -8],
        ],
        r * 0.9,
      );
    return jointLeg(
      'second',
      [
        [x + 2, hip],
        [x + 18, hip - 4],
        [x + 26, -8],
      ],
      r,
      (n - i) % (2 * hooks) === 0 ? { hook: 'accent' } : {},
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

/** Flat head, two curved fangs and a venom drop; thin feelers reaching forward, or icicle whips. */
function head(x: number, y: number, r: number, rot: number, ant: [number, number][], icy: boolean): Prim[] {
  const fx = x + r * 0.7;
  const fy = y + r * 0.55;
  return [
    ...ant.map(([ax, ay], i) =>
      pa(
        icy ? 'accent' : 'second',
        tube([
          [x + r * (0.55 - i * 0.3), y - r * 0.55, 6],
          [r1(x + (ax - x) * 0.3), r1(y + (ay - y) * 0.7), 5.2],
          [r1(x + (ax - x) * 0.7), r1(ay + (y - ay) * 0.1), 5],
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
const cerci = (x: number, y: number, l: number, up = 0) => [
  lf('second', x, y, x - l * (1 - up * 0.5), y - l * (0.45 + up), 12, 3),
  lf('second', x, y + 4, x - l * 1.05, y + l * (0.15 - up * 0.6), 12, -3),
];

function centipede(
  s: Seg[],
  spineLen: number,
  grow: number,
  h: {
    at: [number, number];
    r: number;
    rot: number;
    ant: [number, number][];
    icy: boolean;
    hooks?: number;
    bands?: boolean;
    cerci?: [number, number];
  },
) {
  const last = s[0] as Seg;
  const [cl, up] = h.cerci ?? [18, 0];
  return [
    pc('legsF', 'legBF', 1, ...legs(s, 8, false)),
    pc('tail', 'tail1', 2, ...cerci(last[0] - last[2] * 0.5, last[1], cl, up)),
    px('spines', 'crest', 2, { surface: 'glossy', role: 'hook' }, ...spines(s, spineLen, grow)),
    px('body', 'body', 3, {}, ...plates(s, h.bands)),
    pc('legs', 'legFN', 4, ...legs(s, 8, true, h.hooks ?? 1)),
    px('head', 'head', 5, {}, ...head(h.at[0], h.at[1], h.r, h.rot, h.ant, h.icy)),
  ];
}

/** Stage 1: a short low centipede of five plates, big head lowered to the ground, nosing forward. */
const drippoda = form({
  id: 'drippoda',
  family,
  plan: 'myriapod',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: centipede(
    [
      [-80, -36, 14, 12],
      [-54, -40, 17, 15],
      [-26, -42, 19, 17],
      [2, -40, 20, 18],
      [30, -38, 20, 18],
    ],
    24,
    0,
    {
      at: [62, -42],
      r: 30,
      rot: 12,
      ant: [
        [112, -76],
        [100, -88],
      ],
      icy: false,
      cerci: [24, 0],
    },
  ),
  eyes: {
    style: 'bead',
    at: [
      [64, -53],
      [84, -51],
    ],
    size: 25,
  },
  head: [62, -42],
  mouth: [88, -20],
  center: [-20, -40],
  motion: motion('slither', 'strike', 0.6, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a short row of stubby icicle spines on frost-rimmed glacier-teal plates',
  batch: 'p03',
  dx: 4,
  dy: -2,
});

/** Stage 2: six plates in a low wave, the front plates lifting the head; the spines grow long. */
const driprime = form({
  id: 'driprime',
  family,
  plan: 'myriapod',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: centipede(
    [
      [-104, -40, 14, 12],
      [-78, -48, 17, 15],
      [-50, -50, 19, 17],
      [-22, -44, 20, 18],
      [6, -42, 21, 19],
      [32, -52, 21, 19],
    ],
    38,
    0.3,
    {
      at: [62, -82],
      r: 28,
      rot: -22,
      ant: [
        [116, -124],
        [102, -136],
      ],
      icy: false,
      hooks: 2,
      cerci: [28, 0.3],
    },
  ),
  eyes: {
    style: 'bead',
    at: [
      [64, -95],
      [83, -99],
    ],
    size: 23,
  },
  head: [62, -82],
  mouth: [88, -62],
  center: [-30, -46],
  motion: motion('slither', 'strike', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'long icicle spines on frost-rimmed glacier-teal plates, the head raised',
  batch: 'p03',
  dx: 12,
});

/**
 * Stage 3: a long, low lash of eight plates hugging the ground in a shallow wave, the tail plates
 * lifted with long cerci, the head raised to strike; the longest spines, long icicle antennae
 * swept back, and acid-green warning bands on alternate plates.
 */
const drimelash = form({
  id: 'drimelash',
  family,
  plan: 'myriapod',
  cls: 'l',
  palette,
  surface: 'chitin',
  pieces: centipede(
    [
      [-132, -78, 14, 12],
      [-114, -56, 17, 15],
      [-88, -46, 19, 17],
      [-60, -44, 21, 19],
      [-32, -46, 22, 20],
      [-4, -46, 22, 20],
      [24, -48, 22, 20],
      [50, -60, 21, 19],
    ],
    56,
    0.2,
    {
      at: [82, -94],
      r: 30,
      rot: -16,
      ant: [
        [150, -170],
        [128, -182],
      ],
      icy: true,
      hooks: 2,
      bands: true,
      cerci: [34, 0.7],
    },
  ),
  eyes: {
    style: 'bead',
    at: [
      [84, -107],
      [104, -110],
    ],
    size: 25,
  },
  head: [82, -94],
  mouth: [108, -72],
  center: [-30, -52],
  motion: motion('slither', 'strike', 0.5, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a long, low lash of frost-rimmed plates with the longest icicle spines, icicle antennae swept back and acid-green bands',
  batch: 'p03',
  dx: 14,
});

export default {
  provenance: provenance('content/families/drippoda/brief.ts', 'p03', 1),
  arts: [drippoda, driprime, drimelash],
} satisfies FormArtModule;
