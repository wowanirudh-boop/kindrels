import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lf,
  limb,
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
  tuft,
} from '../../art/plans/kit';

const family = 'loamsnout';
const batch = 'P08';
/** Rufous velvet, pale buff belly, nose, palms and tail, orange-yellow incisors and claws, dark loam. */
const palette = { base: '#B8602F', second: '#F4D2B6', accent: '#F2A52A', extra: '#4A3024' };
/** The vent branch keeps the rufous hide; its spine blisters turn acid green and the pouches sulphur. */
const leach = { base: '#B8602F', second: '#F4D2B6', accent: '#A9C93A', extra: '#E9D44C' };
const fur = { surface: 'fur', belly: { fill: 'second', depth: 0.3 } } as const;
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/**
 * A pocket-gopher head: a blunt skull and muzzle, a pink nose, a small round ear, two long ochre
 * incisors and the cheek pouch (the hook, with the incisors) bulging below the jaw, its mouth packed with clods
 * (`clod` slot) and inflated by `p`.
 */
function gopher(
  hx: number,
  hy: number,
  hr: number,
  p: number,
  clod: 'accent' | 'extra',
  z: number,
  tooth: 'accent' | 'extra' = 'accent',
) {
  const X = (f: number) => r1(hx + hr * f);
  const Y = (f: number) => r1(hy + hr * f);
  const R = (f: number, min = 5.5) => r1(Math.max(min, hr * f));
  const pw = hr * 0.78 * p;
  const ph = hr * 0.62 * p;
  const pcx = hx + hr * 0.15;
  const pcy = hy + hr * 0.55 + ph * 0.45;
  return [
    px(
      'head',
      'head',
      z,
      { surface: 'fur', role: 'hook' },
      ci('base', X(-0.5), Y(-0.78), R(0.3, 8)),
      el('base', hx, hy, R(1.05), R(0.88), -6),
      sub(el('base', X(0.82), Y(0.18), R(0.58), R(0.46), 8), 0.5),
      sub(el('second', X(1.3), Y(0.02), R(0.19, 7), R(0.16, 7)), 0.4),
      lw(`M${X(-0.55)} ${Y(-0.1)}Q${X(-0.3)} ${Y(0.2)} ${X(-0.45)} ${Y(0.5)}`, 0.6),
    ),
    px(
      'pouch',
      'head',
      z + 1,
      { surface: 'fur', role: 'hook' },
      el('base', r1(pcx), r1(pcy), r1(pw), r1(ph), -8),
      sub(rr(tooth, X(1.16), Y(0.8), R(0.36, 12), R(0.74, 16), R(0.08, 2)), 0.5),
      lw(`M${X(1.16)} ${Y(0.48)}L${X(1.16)} ${Y(1.14)}`, 0.6),
      sub(el('second', r1(pcx + pw * 0.58), r1(pcy - ph * 0.4), R(0.3 * p, 8), R(0.2 * p, 7), -20), 0.45),
      sub(el(clod, r1(pcx + pw * 0.62), r1(pcy - ph * 0.42), R(0.22 * p, 7), R(0.16 * p, 6), -20), 0.45),
      sub(
        po(
          clod,
          r1(pcx + pw * 0.3),
          r1(pcy - ph * 0.6),
          r1(pcx + pw * 0.5),
          r1(pcy - ph * 0.95),
          r1(pcx + pw * 0.78),
          r1(pcy - ph * 0.6),
        ),
        0.45,
      ),
      lw(
        `M${r1(pcx - pw * 0.6)} ${r1(pcy - ph * 0.3)}Q${r1(pcx - pw * 0.1)} ${r1(pcy + ph * 0.5)} ${r1(pcx + pw * 0.6)} ${r1(pcy + ph * 0.2)}`,
        0.6,
      ),
    ),
  ];
}

/**
 * A spade hand: a furred forearm from shoulder to wrist, a pink palm reaching on along `ang`
 * (degrees), a finger seam and `n` ochre claws raking further along `ang`.
 */
function hand(
  sh: XY,
  wr: XY,
  t: number,
  pw: number,
  ph: number,
  ang: number,
  n: number,
  cl: number,
  elbow?: XY,
) {
  const a = (ang * Math.PI) / 180;
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const cx = wr[0] + ux * pw * 0.6;
  const cy = wr[1] + uy * pw * 0.6;
  const out = elbow
    ? [
        ca('base', sh[0], sh[1], elbow[0], elbow[1], t * 1.15, t),
        sub(ca('base', elbow[0], elbow[1], wr[0], wr[1], t, t * 0.85), 0.5),
        lw(
          `M${r1(elbow[0] - t * 0.6)} ${r1(elbow[1] - t * 0.5)}Q${r1(elbow[0] - t * 0.9)} ${r1(elbow[1] + t * 0.2)} ${r1(elbow[0] - t * 0.3)} ${r1(elbow[1] + t * 0.8)}`,
          0.6,
        ),
      ]
    : [ca('base', sh[0], sh[1], wr[0], wr[1], t, t * 0.85)];
  out.push(
    sub(el('second', r1(cx), r1(cy), pw, ph, ang), 0.5),
    lw(
      `M${r1(cx - ux * pw * 0.5)} ${r1(cy - uy * pw * 0.5)}L${r1(cx + ux * pw * 0.6)} ${r1(cy + uy * pw * 0.6)}`,
      0.6,
    ),
  );
  const pts: XY[] = [];
  if (ang < 20) {
    // Planted on the ground: claws in a row along the front of the sole, raking down and forward.
    for (let i = 0; i < 3; i++) pts.push([r1(cx + pw * (0.25 + 0.45 * i)), r1(cy + ph * (0.1 + 0.2 * i))]);
    out.push(...claws('accent', pts, cl * 0.85, 38, 0.4));
    return out;
  }
  for (let i = 0; i < n; i++) {
    const off = (i / Math.max(1, n - 1) - 0.5) * ph * 1.3;
    pts.push([r1(cx + ux * pw * 0.8 - uy * off), r1(cy + uy * pw * 0.8 + ux * off)]);
  }
  out.push(...claws('accent', pts, cl, ang + 15, 0.35));
  return out;
}

const hind = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, clawed = true) =>
  limb({
    hip,
    knee,
    ankle,
    thigh,
    shin,
    fill: 'base',
    foot: 'sole',
    footFill: 'second',
    footLen: 32,
    toes: 3,
    ...(clawed ? { claws: 'accent' as const } : {}),
  });

/** Velvet nap: short soft strokes. */
const nap = (pts: XY[]) => pts.map(([x, y]) => lw(`M${x - 10} ${y}Q${x} ${y - 7} ${x + 10} ${y + 2}`, 0.6));

/** A tail: a short, near-naked pink tail. */
const tail = (a: XY, b: XY, t: number) => pc('tail', 'tail1', 2, ca('second', a[0], a[1], b[0], b[1], t, 7));

/** Earth packed in the shoulder fur: velvet locks with ochre clods and dark stones caught in them. */
const ruff = (locks: [XY, XY, number][], clods: number[][], stones: [number, number, number][]) =>
  px(
    'ruff',
    'body',
    4,
    { surface: 'stone' },
    ...locks.map(([b, t, w]) => sub(tuft('base', b, t, 3, w), 0.45)),
    ...clods.map((c) => sub(po('extra', ...c), 0.5)),
    ...stones.map(([x, y, r]) => sub(el('second', x, y, r, r * 0.75, -20), 0.45)),
  );

const loamsnout = form({
  id: 'loamsnout',
  family,
  batch,
  plan: 'quadruped',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    pc('handF', 'legFF', 1, ...hand([2, -104], [30, -98], 13, 14, 11, -30, 3, 14)),
    tail([-62, -20], [-96, -14], 13),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -18, -72, 58, 66, -18),
      ...nap([
        [-40, -106],
        [-50, -66],
        [-14, -40],
      ]),
      ln('M18 -118Q28 -90 22 -58'),
    ),
    pc('foot', 'legBN', 4, ...hind([-36, -50], [-8, -40], [-4, -14], 26, 14)),
    ...gopher(30, -146, 44, 1.25, 'extra', 6),
    pc('hand', 'legFN', 9, ...hand([8, -88], [40, -80], 15, 15, 12, -20, 4, 15)),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [43, -159],
      [63, -158],
    ],
    size: 22,
    iris: 'extra',
    lid: 0.1,
  },
  head: [30, -146],
  mouth: [81, -111],
  center: [-18, -72],
  motion: motion('bob', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'bulging loam-stuffed cheek pouches and orange incisors on a big-headed pup sitting up, spade hands at its chest',
  k: 1.04,
  dx: 6,
});

const loambore = form({
  id: 'loambore',
  family,
  batch,
  plan: 'quadruped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('footF', 'legBF', 1, ...hind([-84, -90], [-104, -56], [-124, -16], 17, 14)),
    pc('handF', 'legFF', 1, ...hand([40, -70], [62, -30], 15, 16, 12, 15, 3, 16)),
    tail([-92, -114], [-102, -166], 12),
    px(
      'body',
      'body',
      3,
      fur,
      pa(
        'base',
        'M-98 -94C-110 -130 -82 -150 -40 -140C6 -132 48 -104 70 -70L58 -40Q10 -46 -30 -62Q-80 -74 -98 -94Z',
      ),
      ...nap([
        [-70, -124],
        [-30, -120],
        [-50, -92],
        [6, -96],
      ]),
      ln('M-60 -74Q-20 -60 20 -52'),
      ln('M30 -116Q42 -94 36 -70'),
    ),
    pc('foot', 'legBN', 4, ...hind([-64, -92], [-82, -52], [-104, -16], 22, 15)),
    ...gopher(80, -62, 30, 1, 'extra', 6),
    pc('hand', 'legFN', 7, ...hand([52, -62], [80, -30], 17, 18, 13, 12, 4, 18)),
    px(
      'mound',
      'body',
      8,
      { surface: 'stone' },
      pa('extra', 'M74 0Q78 -22 98 -30Q112 -34 122 -26Q136 -14 134 0Z'),
      sub(po('extra', 104, -34, 116, -44, 124, -32), 0.5),
      sub(el('second', 112, -12, 8, 6, -10), 0.45),
      lw('M88 -12Q102 -20 120 -18', 0.6),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [89, -72],
      [104, -71],
    ],
    size: 22,
    iris: 'extra',
    lid: 0.25,
    tilt: 0.2,
  },
  head: [80, -62],
  mouth: [114, -38],
  center: [-20, -96],
  motion: motion('breathe', 'lunge', 0.45, 0.035),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a stretched digger, rump high, spade paws driven into a mound, cheek pouch and incisors just above it',
  k: 0.85,
  dx: -2,
});

const loamhulk = form({
  id: 'loamhulk',
  family,
  batch,
  plan: 'quadruped',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc('handF', 'legFF', 1, ...hand([-26, -140], [-14, -40], 26, 24, 16, 8, 4, 26)),
    pc('footF', 'legBF', 1, ...hind([-98, -54], [-90, -34], [-104, -16], 17, 14, false)),
    tail([-108, -56], [-128, -44], 13),
    px(
      'body',
      'body',
      3,
      fur,
      pa(
        'base',
        'M-112 -22C-124 -60 -100 -96 -60 -120C-30 -180 30 -206 60 -170C76 -150 74 -120 62 -96L40 -40Q-20 -26 -112 -22Z',
      ),
      ...nap([
        [-84, -76],
        [-56, -52],
      ]),
      ln('M-58 -116Q-46 -80 -36 -44'),
      ln('M-74 -40Q-50 -30 -20 -34'),
    ),
    ruff(
      [
        [[-56, -140], [-74, -162], 24],
        [[-18, -178], [-28, -202], 26],
        [[30, -182], [40, -204], 24],
      ],
      [
        [-48, -146, -44, -164, -32, -168, -24, -176, -10, -166, -12, -152, -28, -140],
        [-6, -180, 0, -194, 14, -196, 22, -206, 34, -194, 26, -180, 10, -172],
        [40, -170, 46, -184, 58, -180, 70, -172, 66, -158, 54, -160, 44, -154],
      ],
      [[-2, -170, 8]],
    ),
    pc('foot', 'legBN', 5, ...hind([-76, -56], [-62, -34], [-76, -16], 22, 15)),
    pc('hand', 'legFN', 5, ...hand([10, -140], [30, -40], 28, 26, 17, 8, 4, 32, [-10, -92])),
    ...gopher(78, -92, 34, 1.35, 'extra', 6),
  ],
  eyes: {
    style: 'stern',
    at: [
      [88, -102],
      [104, -101],
    ],
    size: 22,
    iris: 'extra',
    lid: 0.2,
  },
  head: [78, -92],
  mouth: [117, -65],
  center: [-20, -100],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'huge loam-packed cheek pouches and orange incisors held low between shovel forelimbs, under a ruff of packed earth',
  k: 0.83,
  dx: -2,
});

/** The leached hide: an acid crust with ragged edges and lumpy sulphur blisters set into it. */
const crust = (d: string, lumps: [number, number, number, number, number][], drips: XY[]) =>
  px(
    'crust',
    'body',
    4,
    { surface: 'gel' },
    pa('accent', d),
    ...lumps.map(([x, y, rx, ry, rot]) => sub(el('extra', x, y, rx, ry, rot), 0.45)),
    ...drips.map(([x, y]) => sub(lf('accent', x, y - 4, x + 2, y + 22, 14), 0.45)),
    lw('M-60 -128Q-30 -140 0 -138', 0.6),
  );

const leachmaul = form({
  id: 'leachmaul',
  family,
  batch,
  plan: 'quadruped',
  cls: 'l',
  palette: leach,
  surface: 'fur',
  pieces: [
    pc('handF', 'legFF', 1, ...hand([30, -100], [66, -34], 22, 22, 15, 8, 4, 24)),
    pc('footF', 'legBF', 1, ...hind([-96, -60], [-112, -40], [-122, -16], 17, 14, false)),
    tail([-98, -84], [-112, -168], 12),
    px(
      'body',
      'body',
      3,
      fur,
      pa('base', 'M-112 -30C-126 -80 -98 -126 -52 -134C0 -142 50 -122 74 -86L64 -36Q0 -22 -112 -30Z'),
      ...nap([
        [-86, -60],
        [-56, -50],
        [-20, -62],
      ]),
      ln('M-90 -40Q-50 -30 -10 -36'),
    ),
    crust(
      'M-96 -110C-88 -150 30 -162 62 -110L54 -104Q42 -116 30 -106Q14 -118 -2 -108Q-22 -120 -40 -110Q-58 -122 -76 -110Q-90 -116 -96 -110Z',
      [
        [-70, -130, 8, 8, 0],
        [-40, -144, 10, 10, 0],
        [-6, -150, 10, 10, 0],
        [26, -140, 9, 9, 0],
      ],
      [[-22, -112]],
    ),
    pc('foot', 'legBN', 5, ...hind([-76, -62], [-94, -40], [-104, -16], 22, 15)),
    pc('hand', 'legFN', 5, ...hand([44, -96], [86, -32], 24, 24, 16, 8, 4, 28)),
    ...gopher(94, -80, 32, 1.35, 'extra', 6, 'extra'),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [104, -90],
      [118, -89],
    ],
    size: 23,
    iris: 'accent',
    lid: 0.3,
    tilt: 0.3,
  },
  head: [94, -80],
  mouth: [131, -54],
  center: [-30, -80],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a long, low crawler, head thrust out with sulphur-stuffed cheek pouches, its back leached into a ridge of acid blisters',
  k: 0.86,
  dx: -4,
});

export default {
  provenance: provenance('content/families/loamsnout/brief.ts', 'T23d', 3),
  arts: [loamsnout, loambore, loamhulk, leachmaul],
} satisfies FormArtModule;
