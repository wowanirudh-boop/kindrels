import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  claws,
  el,
  form,
  jointLeg,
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
} from '../../art/plans/kit';

const family = 'drippoda';
/** Deep jade plates, ink underside and legs, frost-white rims and icicles, acid-yellow venom. */
const palette = { base: '#1F7F5C', second: '#1A2A30', accent: '#D4F1F8', extra: '#DDE63C' };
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
 * with `bands`, every second plate carries a broad acid-yellow warning band.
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

/**
 * One faceted icicle per plate: a sharp cone leaning back, `len` long (scaled by `grow` along
 * the body), with a facet line down its middle.
 */
function spines(s: Seg[], len: number, grow = 0): Prim[] {
  return s.flatMap(([x, y, , ry], i) => {
    const { tx, ty, nx, ny } = frame(s, i);
    const l = len * (1 + grow * (i / (s.length - 1) - 0.5));
    const w = 7 + len * 0.07;
    const bx = x + nx * (ry - 8);
    const by = y + ny * (ry - 8);
    const tip = [r1(bx + nx * l - tx * l * 0.18), r1(by + ny * l - ty * l * 0.18)] as const;
    return [
      po('accent', r1(bx - tx * w), r1(by - ty * w), ...tip, r1(bx + tx * w), r1(by + ty * w)),
      lw(`M${r1(bx + nx * 4)} ${r1(by + ny * 4)}L${r1((bx + tip[0]) / 2)} ${r1((by + tip[1]) / 2)}`, 0.6),
    ];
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
          [x - 24, -7],
        ],
        r * 0.9,
      );
    return jointLeg(
      'second',
      [
        [x + 2, hip],
        [x + 18, hip - 4],
        [x + 26, -7],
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

/** Flat head, two curved fangs and a venom drop; the final adds two icicle whips. */
function head(x: number, y: number, r: number, rot: number, ant: [number, number][], icy: boolean): Prim[] {
  const fx = x + r * 0.7;
  const fy = y + r * 0.55;
  return [
    ...ant.map(([ax, ay], i) =>
      pa(
        icy ? 'accent' : 'second',
        tube([
          [x + r * (0.55 - i * 0.3), y - r * 0.55, 8],
          [r1(x + (ax - x) * 0.3), r1(y + (ay - y) * 0.7), 7.6],
          [r1(x + (ax - x) * 0.7), r1(ay + (y - ay) * 0.1), 7.3],
          [ax, ay, 7.2],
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
const cerci = (x: number, y: number, l: number, up = 0, w = 12) => [
  lf('second', x, y, x - l * (1 - up * 0.5), y - l * (0.45 + up), w, 3),
  lf('second', x, y + 4, x - l * 1.05, y + l * (0.15 - up * 0.6), w, -3),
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
    leg?: number;
  },
) {
  const last = s[0] as Seg;
  const [cl, up] = h.cerci ?? [18, 0];
  return [
    pc('legsF', 'legBF', 1, ...legs(s, h.leg ?? 8, false)),
    pc('tail', 'tail1', 2, ...cerci(last[0] - last[2] * 0.5, last[1], cl, up, (h.leg ?? 8) * 1.5)),
    px('spines', 'crest', 2, { surface: 'glossy', role: 'hook' }, ...spines(s, spineLen, grow)),
    px('body', 'body', 3, {}, ...plates(s, h.bands)),
    pc('legs', 'legFN', 4, ...legs(s, h.leg ?? 8, true, h.hooks ?? 1)),
    px('head', 'head', 5, {}, ...head(h.at[0], h.at[1], h.r, h.rot, h.ant, h.icy)),
  ];
}

/** Stage 1: a short low centipede of five plates, big head held low, nosing forward. */
const drippoda = form({
  id: 'drippoda',
  family,
  plan: 'myriapod',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: centipede(
    [
      [-74, -44, 14, 12],
      [-50, -48, 17, 15],
      [-24, -50, 19, 17],
      [2, -50, 20, 18],
      [28, -48, 20, 18],
    ],
    36,
    0,
    {
      at: [60, -62],
      r: 30,
      rot: 10,
      ant: [],
      icy: false,
      cerci: [24, 0],
    },
  ),
  eyes: {
    style: 'bead',
    at: [
      [62, -73],
      [82, -71],
    ],
    size: 25,
  },
  head: [60, -62],
  mouth: [86, -40],
  center: [-20, -40],
  motion: motion('slither', 'strike', 0.6, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a short row of stubby icicle spines on frost-rimmed deep jade plates',
  batch: 'p03',
  dx: 4,
  dy: -2,
});

/**
 * Stage 2: seven plates; the rear four walk on the ground while the front third curves up off it,
 * holding the head high; the spines grow long.
 */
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
      [-80, -44, 17, 15],
      [-54, -46, 19, 17],
      [-28, -44, 20, 18],
      [-4, -50, 21, 19],
      [14, -74, 21, 19],
      [22, -104, 20, 18],
    ],
    40,
    0.3,
    {
      at: [44, -134],
      r: 28,
      rot: -30,
      ant: [],
      icy: false,
      hooks: 2,
      cerci: [28, 0.3],
    },
  ),
  eyes: {
    style: 'bead',
    at: [
      [46, -140],
      [63, -145],
    ],
    size: 24,
  },
  head: [44, -134],
  mouth: [72, -116],
  center: [-30, -46],
  motion: motion('slither', 'strike', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'long icicle spines on frost-rimmed deep jade plates, the front third curved up and the head held high',
  batch: 'p03',
  dx: 20,
});

/**
 * Stage 3: a long, low lash of seven plates hugging the ground in a shallow wave, the tail plates
 * lifted with long cerci, the head raised to strike; the longest spines, icicle antennae
 * reaching forward, and acid-yellow warning bands on alternate plates.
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
      [-112, -80, 17, 15],
      [-96, -56, 21, 19],
      [-70, -50, 24, 23],
      [-42, -50, 26, 25],
      [-14, -50, 26, 25],
      [14, -54, 26, 25],
      [40, -70, 25, 24],
    ],
    50,
    0.1,
    {
      at: [72, -104],
      r: 36,
      rot: -16,
      ant: [
        [150, -150],
        [132, -170],
      ],
      icy: true,
      hooks: 2,
      bands: true,
      cerci: [40, 0.8],
      leg: 10,
    },
  ),
  eyes: {
    style: 'bead',
    at: [
      [74, -120],
      [100, -125],
    ],
    size: 31,
  },
  head: [72, -104],
  mouth: [104, -76],
  center: [-30, -52],
  motion: motion('slither', 'strike', 0.5, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a long, low lash of frost-rimmed plates with the longest icicle spines, the head lifted on icicle whips, acid-yellow bands',
  batch: 'p03',
  k: 0.73,
  dx: 4,
});

export default {
  provenance: provenance('content/families/drippoda/brief.ts', 'p03', 1),
  arts: [drippoda, driprime, drimelash],
} satisfies FormArtModule;
