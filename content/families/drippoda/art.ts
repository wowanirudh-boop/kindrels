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

/**
 * The underside tube and the tergite plates, each with an ice-blue frost rim showing behind it;
 * with `bands`, every second raised plate carries a broad acid-green warning band.
 */
function plates(s: Seg[], bands = false): Prim[] {
  const out: Prim[] = [pa('second', tube(s.map(([x, y, rx]) => [x, y + 4, rx * 0.7])))];
  s.forEach(([x, y, rx, ry], i) => {
    const { tx, ty } = frame(s, i);
    const ang = r1((Math.atan2(ty, tx) * 180) / Math.PI);
    out.push(sub(el('accent', r1(x - tx * 5), r1(y - ty * 5 - 2), rx, ry, ang), 0.45));
    out.push(sub(el('base', r1(x + tx * 2), r1(y + ty * 2), rx - 2, ry - 2, ang), 0.5));
    if (bands && i % 2 === 1 && y < -60)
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
      r1(10 + len * 0.16),
      0,
    );
  });
}

/**
 * Legs: a jointed near leg per plate. Plates on the ground plant their feet; raised plates reach
 * their legs out from the underside, which faces forward once the body stands upright.
 */
function legs(s: Seg[], r: number, near: boolean, hooks = 1): Prim[] {
  return s.flatMap(([x, y, , ry], i) => {
    const { tx, ty, nx, ny } = frame(s, i);
    const raised = y < -70;
    // Far legs on raised plates hide behind the upright body: draw only the planted ones.
    if (!near) return raised ? [] : [ca('second', x - 4, y + ry * 0.6, x - 18, -8, 5.5, 5)];
    if (raised) {
      const b: [number, number] = [r1(x - nx * ry * 0.55), r1(y - ny * ry * 0.55)];
      const k: [number, number] = [r1(b[0] - nx * 20 + tx * 6), r1(b[1] - ny * 20 + ty * 6)];
      const f: [number, number] = [r1(k[0] - nx * 16 - tx * 12), r1(k[1] - ny * 16 - ty * 12)];
      return jointLeg('second', [b, k, f], r, i % 2 === 0 ? { hook: 'accent' } : {});
    }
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
  h: {
    at: [number, number];
    r: number;
    rot: number;
    ant: [number, number][];
    icy: boolean;
    hooks?: number;
    bands?: boolean;
  },
) {
  const last = s[0] as Seg;
  return [
    pc('legsF', 'legBF', 1, ...legs(s, 6, false)),
    pc('tail', 'tail1', 2, ...cerci(last[0] - last[2] * 0.5, last[1], 18)),
    px('spines', 'crest', 2, { surface: 'glossy', role: 'hook' }, ...spines(s, spineLen, grow)),
    px('body', 'body', 3, {}, ...plates(s, h.bands)),
    pc('legs', 'legFN', 4, ...legs(s, 5.6, true, h.hooks ?? 1)),
    px('head', 'head', 5, {}, ...head(h.at[0], h.at[1], h.r, h.rot, h.ant, h.icy)),
  ];
}

/** Stage 1: a short low grub-like centipede, big head lowered to the ground, nosing forward. */
const drippoda = form({
  id: 'drippoda',
  family,
  plan: 'myriapod',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: centipede(
    [
      [-92, -44, 13, 11],
      [-70, -46, 16, 14],
      [-46, -46, 18, 16],
      [-20, -44, 20, 18],
      [6, -40, 20, 18],
      [30, -36, 19, 17],
    ],
    22,
    0,
    {
      at: [60, -46],
      r: 28,
      rot: 14,
      ant: [
        [110, -66],
        [100, -92],
      ],
      icy: false,
    },
  ),
  eyes: {
    style: 'bead',
    at: [
      [62, -56],
      [80, -54],
    ],
    size: 23,
  },
  head: [60, -46],
  mouth: [84, -24],
  center: [-30, -44],
  motion: motion('slither', 'strike', 0.6, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a short row of stubby icicle spines on frost-rimmed violet plates',
  batch: 'p03',
  dx: 2,
  dy: -4,
});

/** Stage 2: seven plates rolling in a deep wave, the front plates lifting the head off the ground. */
const driprime = form({
  id: 'driprime',
  family,
  plan: 'myriapod',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: centipede(
    [
      [-96, -30, 13, 11],
      [-76, -46, 16, 14],
      [-54, -56, 18, 16],
      [-30, -50, 19, 17],
      [-6, -38, 20, 18],
      [18, -40, 20, 18],
      [38, -60, 19, 17],
    ],
    34,
    0.3,
    {
      at: [56, -94],
      r: 24,
      rot: -34,
      ant: [
        [104, -126],
        [86, -150],
      ],
      icy: false,
      hooks: 2,
    },
  ),
  eyes: {
    style: 'bead',
    at: [
      [58, -106],
      [74, -112],
    ],
    size: 20,
  },
  head: [56, -94],
  mouth: [78, -72],
  center: [-30, -46],
  motion: motion('slither', 'strike', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'long icicle spines on frost-rimmed violet plates, the head raised',
  batch: 'p03',
  dx: 8,
});

/**
 * Stage 3: rearing up in a tall S. The rear plates grip the ground, the front half stands upright
 * with its legs reaching forward, the head bows over the top to strike; warning bands on alternate
 * plates.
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
      [-88, -58, 14, 12],
      [-84, -32, 17, 15],
      [-58, -26, 19, 17],
      [-30, -42, 21, 19],
      [-12, -78, 23, 21],
      [-14, -108, 23, 21],
      [-6, -136, 22, 20],
      [12, -160, 21, 19],
    ],
    52,
    0.2,
    {
      at: [40, -176],
      r: 27,
      rot: 4,
      ant: [
        [114, -186],
        [104, -212],
      ],
      icy: true,
      hooks: 2,
      bands: true,
    },
  ),
  eyes: {
    style: 'bead',
    at: [
      [44, -187],
      [61, -187],
    ],
    size: 21,
  },
  head: [40, -176],
  mouth: [64, -152],
  center: [-14, -80],
  motion: motion('slither', 'strike', 0.5, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a long lash of frost-rimmed plates rearing up, with the longest icicle spines and icicle antennae',
  batch: 'p03',
  dx: -1,
});

export default {
  provenance: provenance('content/families/drippoda/brief.ts', 'p03', 1),
  arts: [drippoda, driprime, drimelash],
} satisfies FormArtModule;
