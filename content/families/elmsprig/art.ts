import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lf,
  limb,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  rr,
  sub,
} from '../../art/plans/kit';

const family = 'elmsprig';
/** Brown-grey fur tinged with moss, bark-brown rump shield and paws, elm-leaf green, fungus cream. */
const palette = { base: '#76765A', second: '#5A3B28', accent: '#7DB547', extra: '#E8D4A6' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A stocky digging leg: haunch, short shin, a bark-brown paw with cream claws. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, haunch = true) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.78,
    fill: 'base',
    foot: 'paw',
    footFill: 'second',
    claws: 'extra',
    toes: 3,
    footLen: t * 2.2,
    haunch,
  });

/** An elm leaf: a toothed-looking oval with a midrib. */
const leaf = (a: XY, b: XY, w: number, bend = 0): Prim[] => [
  sub(lf('accent', a[0], a[1], b[0], b[1], w, bend), 0.45),
  lw(`M${a[0]} ${a[1]}L${r1(a[0] + (b[0] - a[0]) * 0.75)} ${r1(a[1] + (b[1] - a[1]) * 0.75)}`, 0.6),
];

/** A cheek fringe: elm leaves fanning back from the jaw corner. */
const fringe = (at: XY, s: number, dir: 1 | -1 = 1): Prim[] => [
  ...leaf(at, [r1(at[0] - dir * 30 * s), r1(at[1] - 10 * s)], 15 * s, -3 * dir),
  ...leaf(at, [r1(at[0] - dir * 26 * s), r1(at[1] + 16 * s)], 14 * s, 3 * dir),
];

/** A small rounded wombat ear with an elm-leaf tip. */
const ear = (x: number, y: number, s: number, tilt: number): Prim[] => [
  el('base', x, y, 9 * s, 11 * s, tilt),
  sub(lf('accent', x, r1(y - 4 * s), r1(x - 8 * s), r1(y - 22 * s), 11 * s, -2), 0.45),
];

/**
 * The wombat head in profile: a blocky rounded-square skull, a broad flat bark nose pad, a short
 * mouth seam and a cream chin.
 */
const head = (x: number, y: number, s: number, rot = 0): Prim[] => [
  rr('base', x, y, 74 * s, 60 * s, 24 * s, rot),
  sub(el('extra', r1(x + 18 * s), r1(y + 20 * s), 20 * s, 9 * s, rot), 0.45),
  sub(rr('second', r1(x + 34 * s), r1(y + 2 * s), 18 * s, 24 * s, 8 * s, rot), 0.45),
  lw(`M${r1(x + 34 * s)} ${r1(y + 18 * s)}Q${r1(x + 24 * s)} ${r1(y + 24 * s)} ${r1(x + 12 * s)} ${r1(y + 20 * s)}`, 0.8),
];

/** An open elliptical arc from angle a0 to a1 (degrees, 0 = right, 90 = down) as cubic segments. */
function arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number): string {
  const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / 90));
  const step = ((a1 - a0) / n) * (Math.PI / 180);
  const k = (4 / 3) * Math.tan(step / 4);
  const P = (t: number): XY => [cx + rx * Math.cos(t), cy + ry * Math.sin(t)];
  const T = (t: number): XY => [-rx * Math.sin(t), ry * Math.cos(t)];
  let t = (a0 * Math.PI) / 180;
  const [x0, y0] = P(t);
  let d = `M${r1(x0)} ${r1(y0)}`;
  for (let i = 0; i < n; i++) {
    const t1 = t + step;
    const [ax, ay] = P(t);
    const [bx, by] = P(t1);
    const [tax, tay] = T(t);
    const [tbx, tby] = T(t1);
    d += `C${r1(ax + k * tax)} ${r1(ay + k * tay)} ${r1(bx - k * tbx)} ${r1(by - k * tby)} ${r1(bx)} ${r1(by)}`;
    t = t1;
  }
  return d;
}

/** Growth rings on the shield face: open arcs around (cx, cy), each gap turned a little. */
const rings = (cx: number, cy: number, rs: number[], sx = 1): Prim[] =>
  rs.map((r, i) => lw(arc(cx, cy, r * sx, r, 130 + i * 50, 430 + i * 50), 0.6));

/** A bracket fungus: a broad flat shelf jutting from the shield rim, a smaller one above it. */
const bracket = (x: number, y: number, w: number, dir: 1 | -1 = 1): Prim[] => {
  const shelf = (sx: number, sy: number, sw: number) =>
    sub(
      pa(
        'extra',
        `M${sx} ${r1(sy - sw * 0.2)}Q${r1(sx + dir * sw * 0.9)} ${r1(sy - sw * 0.6)} ${r1(sx + dir * sw * 1.15)} ${r1(sy + sw * 0.05)}Q${r1(sx + dir * sw * 0.6)} ${r1(sy + sw * 0.32)} ${sx} ${r1(sy + sw * 0.25)}Z`,
      ),
      0.45,
    );
  return [
    shelf(x - dir * 2, r1(y - w * 0.62), w * 0.7),
    shelf(x, y, w),
    lw(`M${r1(x + dir * 4)} ${r1(y + w * 0.08)}Q${r1(x + dir * w * 0.6)} ${r1(y - w * 0.1)} ${r1(x + dir * w * 1.0)} ${r1(y + w * 0.04)}`, 0.6),
  ];
};

/** A scalloped moss cap along the top of the shield. */
const moss = (cx: number, cy: number, rx: number, ry: number, n: number): Prim => {
  let d = `M${r1(cx - rx)} ${r1(cy)}Q${r1(cx - rx)} ${r1(cy - ry * 1.3)} ${cx} ${r1(cy - ry * 1.3)}Q${r1(cx + rx)} ${r1(cy - ry * 1.3)} ${r1(cx + rx)} ${r1(cy)}`;
  for (let i = n - 1; i >= 0; i--) {
    const x0 = cx - rx + ((i + 1) * 2 * rx) / n;
    const x1 = cx - rx + (i * 2 * rx) / n;
    d += `Q${r1((x0 + x1) / 2)} ${r1(cy + ry * 0.5)} ${r1(x1)} ${r1(cy)}`;
  }
  return sub(pa('accent', `${d}Z`), 0.45);
};

/* Elmsprig: a round cub digging, head and forepaws down in a scrape, rump up with a small bark disc. */
const elmsprig = form({
  id: 'elmsprig',
  family,
  batch: 'p16',
  plan: 'quadruped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([-40, -96], [-44, -52], [-42, -14], 16),
      ...leg([30, -52], [42, -32], [52, -14], 14),
    ),
    px(
      'body',
      'body',
      2,
      { ...fur, belly: { fill: 'extra', depth: 0.22 } },
      el('base', -12, -84, 66, 50, 30),
    ),
    px(
      'shield',
      'body',
      3,
      { surface: 'matte', role: 'hook' },
      el('second', -70, -112, 22, 34, 24),
      ...rings(-70, -112, [18], 0.62),
      moss(-62, -138, 18, 10, 3),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([-24, -92], [-30, -48], [-26, -14], 18),
      ...leg([44, -60], [58, -36], [70, -14], 16),
    ),
    pc(
      'mound',
      'root',
      5,
      pa('second', 'M70 0Q78 -26 104 -28Q130 -26 140 0Z'),
      sub(ci('second', 132, -40, 7), 0.45),
      sub(ci('second', 120, -54, 5.5), 0.45),
    ),
    px('fringe', 'head', 6, { surface: 'matte', role: 'feature' }, ...fringe([58, -40], 1.1)),
    px('ears', 'earN', 7, fur, ...ear(54, -82, 1.1, -30), ...ear(76, -86, 1, -10)),
    px('head', 'head', 8, fur, ...head(84, -54, 1.08, 18)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [80, -68],
      [100, -62],
    ],
    size: 20,
  },
  head: [84, -54],
  mouth: [118, -26],
  center: [-12, -84],
  motion: motion('breathe', 'lunge', 0.5, 0.035),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a small round bark disc on the raised rump of a digging cub',
  k: 1.0,
  dx: -16,
});

/* Elmbarrow: a low, plodding walker; the bark shield caps its rump, a fungus shelf on the rim. */
const elmbarrow = form({
  id: 'elmbarrow',
  family,
  batch: 'p16',
  plan: 'quadruped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([40, -54], [54, -32], [62, -14], 16),
      ...leg([-50, -58], [-40, -32], [-32, -14], 17),
    ),
    px(
      'body',
      'body',
      2,
      { ...fur, belly: { fill: 'extra', depth: 0.2 } },
      el('base', -4, -72, 70, 50, -4),
    ),
    px(
      'shield',
      'tail1',
      3,
      { surface: 'matte', role: 'hook' },
      el('second', -74, -76, 26, 54),
      ...rings(-74, -76, [38, 20], 0.5),
      moss(-72, -122, 24, 10, 3),
      ...bracket(-88, -62, 20, -1),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([22, -60], [16, -34], [6, -14], 18),
      ...leg([-44, -64], [-56, -36], [-60, -14], 19),
    ),
    px('fringe', 'head', 5, { surface: 'matte', role: 'feature' }, ...fringe([74, -84], 1.15)),
    px('ears', 'earN', 6, fur, ...ear(72, -134, 1.05, -28), ...ear(92, -138, 1, -8)),
    px('head', 'head', 7, fur, ...head(98, -102, 1.0, -8)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [94, -116],
      [114, -118],
    ],
    size: 20,
  },
  head: [98, -102],
  mouth: [134, -86],
  center: [-4, -72],
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a ringed bark shield capping the rump of a low, plodding walker',
  k: 0.93,
  dx: -14,
});

/*
 * Elmbastion: a massive wombat braced side-on with its huge ringed rump shield turned out to the
 * viewer, fungus shelves on the rim and a moss cap; its head looks back over the shoulder.
 */
const elmbastion = form({
  id: 'elmbastion',
  family,
  batch: 'p16',
  plan: 'quadruped',
  cls: 'xl',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([84, -80], [104, -44], [112, -14], 24, false),
      ...leg([-36, -60], [-56, -34], [-70, -14], 24, false),
    ),
    px(
      'body',
      'body',
      2,
      { ...fur, belly: { fill: 'extra', depth: 0.16 } },
      pa('base', 'M-40 -160Q-6 -214 54 -212Q122 -204 130 -140Q136 -76 112 -44L-20 -40Z'),
    ),
    pc(
      'legs',
      'legFN',
      3,
      ...leg([72, -84], [80, -44], [78, -14], 28),
      ...leg([-6, -64], [10, -36], [20, -14], 26),
    ),
    px(
      'shield',
      'tail1',
      4,
      { surface: 'matte', role: 'hook' },
      ci('base', -40, -116, 88),
      sub(ci('second', -40, -116, 76), 0.6),
      ...rings(-40, -114, [58, 40, 22]),
      moss(-40, -184, 56, 18, 5),
      ...bracket(26, -102, 28),
      ...bracket(22, -66, 22),
      ...bracket(-112, -84, 24, -1),
    ),
    px(
      'fringe',
      'head',
      5,
      { surface: 'matte', role: 'feature' },
      ...fringe([60, -206], 1.2),
      ...fringe([128, -206], 1.2, -1),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      el('base', 66, -254, 11, 13, -24),
      el('base', 122, -254, 11, 13, 24),
      rr('base', 94, -216, 80, 70, 28),
      sub(el('extra', 94, -192, 26, 14), 0.45),
      sub(rr('second', 94, -202, 32, 18, 8), 0.45),
      lw('M80 -184Q94 -178 108 -184', 0.8),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [78, -226],
      [110, -226],
    ],
    size: 24,
  },
  head: [94, -216],
  mouth: [94, -184],
  center: [-20, -116],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a huge ringed bark rump shield with fungus shelves and a moss cap, turned out to the viewer',
  k: 0.775,
  dx: -9,
  dy: -2,
});

export default {
  provenance: provenance('content/families/elmsprig/brief.ts', 'p16', 2),
  arts: [elmsprig, elmbarrow, elmbastion],
} satisfies FormArtModule;
