import type { FormArtModule, Prim } from '../../../src/contracts/art';
import type { PieceOpts } from '../../art/plans/kit';
import {
  ca,
  ci,
  el,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'oozeskip';
type XY = [number, number];
type P3 = [number, number, number];
type S = 'base' | 'second' | 'accent' | 'extra';
/** Olive skin, pale mud cream, blue sail spots (water), an orange sail rim. */
const palette = { base: '#8FA05A', second: '#E6D6A8', accent: '#3B8FE0', extra: '#E86A3C' };
/** Sulphur branch: lichen olive-grey, pale mineral, sulphur crystals, poison violet. */
const crust = { base: '#7B8560', second: '#D8D0B4', accent: '#E6D33A', extra: '#8C5AA8' };
const r = Math.round;

/**
 * The sail dorsal fin from the rear base `a` up to the top `t` and down to the front base `b`: a rim
 * in `rim`, the membrane inset over it, fin rays and spots.
 */
function sail(a: XY, t: XY, b: XY, rim: S, spot: S, spots: XY[]): Prim[] {
  const d = (dy: number) =>
    `M${a[0]} ${a[1]}C${r(a[0] - 8)} ${r(t[1] + 30 + dy)} ${r(t[0] - 24)} ${r(t[1] + dy)} ${t[0]} ${t[1] + dy}C${r(t[0] + 30)} ${r(t[1] + dy)} ${r(b[0] + 4)} ${r(b[1] - 30)} ${b[0]} ${b[1]}Z`;
  const rays: Prim[] = [0.25, 0.5, 0.75].map((f) => {
    const x = r(a[0] + (b[0] - a[0]) * f);
    const y = r(a[1] + (b[1] - a[1]) * f);
    return lw(`M${x} ${y}L${r(x + (t[0] - x) * 0.85 + 6 * (f - 0.5))} ${r(y + (t[1] + 10 - y) * 0.85)}`, 0.6);
  });
  return [pa(rim, d(0)), mk(pa('base', d(9))), ...rays, ...spots.map(([x, y]) => mk(ci(spot, x, y, 6)))];
}

/** A muscular pectoral fin: an arm lobe from shoulder to wrist and a rayed fan pressed on the ground. */
function pect(s: XY, w: XY, toX: number, rad: number, fill: S = 'base'): Prim[] {
  return [
    ca(fill, s[0], s[1], w[0], w[1], rad, rad * 0.8),
    sub(lf(fill, w[0] - 4, w[1], toX, -6, rad * 1.9, -3), 0.5),
    lw(`M${w[0] + 4} ${w[1] - 2}L${r(toX - 6)} ${-8}`, 0.6),
  ];
}

/** A rounded tail fin fanning back from the tail tip, with two rays. */
const tailFin = (x: number, y: number, len: number, w: number, lift: number) => [
  lf('base', x + 6, y, x - len, y - lift, w, 0),
  lw(`M${x} ${y}L${x - len + 8} ${y - lift - w * 0.18}`, 0.6),
  lw(`M${x} ${y}L${x - len + 8} ${y - lift + w * 0.2}`, 0.6),
];

/** Bulging eye mounds on top of the head. */
const bulbs = (a: XY, b: XY, rad: number) => [
  sub(ci('base', a[0], a[1], rad), 0.5),
  sub(ci('base', b[0], b[1], rad), 0.5),
];

/** The body tube with a lateral line running from the tail towards the gill. */
const body = (pts: P3[]): Prim[] => {
  const [a, b, c] = [pts[1], pts[2], pts[3]] as [P3, P3, P3];
  return [
    pa('base', tube(pts)),
    lw(`M${a[0]} ${a[1] - 2}Q${b[0]} ${b[1] - b[2] * 0.15} ${c[0]} ${r(c[1] - c[2] * 0.2)}`, 0.6),
  ];
};
/** The low second dorsal fin running back to the tail. */
const dorsal2 = (a: XY, b: XY, w: number) => [sub(lf('base', a[0], a[1], b[0], b[1], w, -3), 0.5)];
/** A wide fish mouth with a lip fold at the corner. */
const mouth = (x: number, y: number, s: number) => [
  lw(`M${x} ${y}Q${r(x - s * 0.4)} ${r(y + s * 0.45)} ${r(x - s)} ${r(y + s * 0.2)}`, 0.9),
  lw(
    `M${r(x - s * 0.96)} ${r(y + s * 0.08)}Q${r(x - s * 1.1)} ${r(y + s * 0.24)} ${r(x - s * 0.96)} ${r(y + s * 0.38)}`,
    0.6,
  ),
];
const skin = (n: number, fill: S = 'accent'): PieceOpts => ({
  surface: 'glossy',
  belly: { fill: 'second', depth: 0.3 },
  marking: { kind: 'spots', fill, n, size: 0.06, seed: 4, area: [0.1, 0.1, 0.85, 0.55] },
});

const oozeskip = form({
  id: 'oozeskip',
  family,
  plan: 'pinniped',
  cls: 'xs',
  palette,
  surface: 'glossy',
  pieces: [
    pc('pectF', 'legFF', 1, ...pect([18, -36], [30, -14], 56, 9)),
    pc('tail', 'tail1', 1, ...tailFin(-98, -22, 30, 28, 8), ...dorsal2([-64, -46], [-100, -26], 14)),
    px(
      'sail',
      'body',
      2,
      { role: 'hook' },
      ...sail([-66, -46], [-38, -134], [12, -88], 'extra', 'accent', [
        [-44, -102],
        [-24, -90],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      skin(5),
      ...body([
        [-102, -20, 8],
        [-78, -28, 18],
        [-44, -40, 30],
        [-6, -52, 38],
        [24, -56, 40],
      ]),
    ),
    px(
      'head',
      'head',
      4,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.34 } },
      el('base', 54, -58, 54, 42, -6),
      ...bulbs([42, -98], [70, -100], 17),
      ...mouth(102, -50, 34),
      lw('M18 -84Q32 -58 20 -28', 0.7),
    ),
    pc('pect', 'legFN', 5, ...pect([38, -34], [54, -14], 86, 11), sub(el('base', -30, -12, 16, 8, -10), 0.5)),
  ],
  eyes: {
    style: 'round',
    at: [
      [44, -102],
      [74, -100],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [52, -64],
  mouth: [98, -46],
  center: [-14, -44],
  motion: motion('bob', 'pounce', 0.55, 0.04),
  anatomy: ['fins', 'jaws', 'tail'],
  hook: 'a spotted sail fin over a chubby body, with bulging eyes on top of the head',
});

const oozegill = form({
  id: 'oozegill',
  family,
  plan: 'pinniped',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc('pectF', 'legFF', 1, ...pect([24, -56], [40, -22], 66, 9)),
    pc('tail', 'tail1', 1, ...tailFin(-102, -18, 24, 34, 12), ...dorsal2([-60, -50], [-104, -26], 16)),
    px(
      'sail',
      'body',
      2,
      { role: 'hook' },
      ...sail([-70, -44], [-46, -178], [12, -100], 'extra', 'accent', [
        [-50, -142],
        [-34, -118],
        [-18, -96],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      skin(6),
      ...body([
        [-108, -18, 8],
        [-82, -26, 18],
        [-46, -40, 30],
        [-8, -58, 38],
        [22, -78, 40],
      ]),
    ),
    px(
      'gills',
      'head',
      4,
      { role: 'feature' },
      sub(tuft('accent', [26, -100], [-4, -112], 3, 34), 0.5),
      sub(tuft('accent', [22, -70], [-6, -64], 3, 30), 0.5),
    ),
    px(
      'head',
      'head',
      5,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.34 } },
      el('base', 56, -88, 48, 38, -16),
      ...bulbs([46, -124], [72, -130], 16),
      ...mouth(102, -86, 32),
      lw('M24 -114Q40 -88 30 -58', 0.7),
    ),
    pc(
      'pect',
      'legFN',
      6,
      ...pect([42, -60], [64, -22], 100, 11),
      sub(el('base', -34, -10, 16, 8, -10), 0.5),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [46, -126],
      [72, -132],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [56, -90],
  mouth: [100, -82],
  center: [-14, -50],
  motion: motion('bob', 'pounce', 0.5, 0.035),
  anatomy: ['fins', 'jaws', 'tail'],
  hook: 'a tall spotted sail fin and a reared head with bulging top eyes and blue gill frills',
});

const oozebarrow = form({
  id: 'oozebarrow',
  family,
  plan: 'pinniped',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    pc('pectF', 'legFF', 1, ...pect([30, -48], [50, -20], 80, 12)),
    pc('tail', 'tail1', 1, ...tailFin(-106, -30, 22, 40, 16), ...dorsal2([-66, -66], [-108, -38], 18)),
    px(
      'sail',
      'body',
      2,
      { role: 'hook' },
      ...sail([-92, -54], [-52, -214], [24, -112], 'extra', 'accent', [
        [-60, -170],
        [-44, -142],
        [-24, -122],
        [-72, -120],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      skin(6),
      ...body([
        [-110, -30, 10],
        [-86, -40, 24],
        [-48, -56, 42],
        [-4, -68, 50],
        [30, -74, 50],
      ]),
    ),
    px(
      'mud',
      'body',
      4,
      {
        surface: 'matte',
        role: 'feature',
        marking: { kind: 'dapples', fill: 'base', n: 4, size: 0.18, seed: 2 },
      },
      pa(
        'second',
        'M-114 0Q-108 -22 -88 -18Q-76 -34 -56 -22Q-40 -36 -18 -24Q2 -36 22 -22Q42 -30 54 -14Q78 -22 92 -8Q104 -10 108 0Z',
      ),
    ),
    px(
      'head',
      'head',
      5,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.38 } },
      el('base', 62, -80, 56, 46, -4),
      ...bulbs([52, -122], [82, -122], 18),
      ...mouth(116, -72, 52),
      lw('M22 -112Q40 -82 26 -46', 0.7),
      sub(tuft('accent', [24, -96], [-6, -88], 3, 30), 0.5),
    ),
    pc('pect', 'legFN', 6, ...pect([48, -50], [74, -18], 112, 14)),
  ],
  eyes: {
    style: 'round',
    at: [
      [52, -124],
      [82, -124],
    ],
    size: 24,
    iris: 'accent',
    lid: 0.25,
  },
  head: [62, -82],
  mouth: [110, -66],
  center: [-20, -64],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['fins', 'jaws', 'tail'],
  hook: 'a huge spotted sail over a heavy wide-mouthed fish-beast wallowing in a mud mound',
  k: 0.94,
});

/** A sulphur crystal cluster: angular shards rising from a base point. */
const shards = (x: number, y: number, h: number, lean = 0) => [
  sub(po('accent', x - 8, y, x - 4 + lean - 6, y - h * 0.7, x + lean, y - h, x + 8, y), 0.45),
  sub(po('accent', x + 2, y, x + 10 + lean, y - h * 0.6, x + 14, y), 0.45),
];

const oozecrust = form({
  id: 'oozecrust',
  family,
  plan: 'pinniped',
  cls: 'm',
  palette: crust,
  surface: 'stone',
  pieces: [
    pc('pectF', 'legFF', 1, ...pect([24, -40], [38, -16], 64, 10)),
    pc('tail', 'tail1', 1, ...tailFin(-100, -20, 22, 34, 10), ...dorsal2([-70, -46], [-104, -26], 16)),
    px(
      'sail',
      'body',
      2,
      { role: 'hook' },
      ...sail([-88, -40], [-50, -146], [16, -86], 'second', 'extra', [
        [-56, -110],
        [-34, -98],
        [-14, -86],
      ]),
      ...shards(-80, -112, 36, -12),
      ...shards(-56, -140, 56, -2),
      ...shards(-28, -140, 48, 8),
      ...shards(-4, -116, 34, 12),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'stone', belly: { fill: 'second', depth: 0.3 } },
      ...body([
        [-104, -20, 9],
        [-80, -28, 20],
        [-44, -40, 32],
        [-4, -52, 40],
        [26, -58, 42],
      ]),
      lw('M-60 -38L-40 -24L-16 -34', 0.7),
    ),
    px(
      'head',
      'head',
      4,
      { surface: 'stone', belly: { fill: 'second', depth: 0.32 } },
      el('base', 60, -64, 56, 42, -4),
      sub(po('second', 22, -82, 38, -100, 60, -98, 54, -80, 34, -72), 0.45),
      ...bulbs([52, -102], [80, -104], 17),
      ...mouth(112, -56, 38),
      lw('M22 -88Q38 -60 24 -30', 0.7),
    ),
    pc('pect', 'legFN', 5, ...pect([42, -36], [60, -14], 98, 12), sub(el('base', -34, -9, 16, 8, -10), 0.5)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [52, -104],
      [80, -106],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [60, -66],
  mouth: [110, -52],
  center: [-14, -56],
  motion: motion('breathe', 'slam', 0.4, 0.03),
  anatomy: ['fins', 'jaws', 'tail'],
  hook: 'a sail fin crusted with sulphur crystals and violet poison spots, eyes bulging on top',
});

export default {
  provenance: provenance('content/families/oozeskip/brief.ts', 'P10', 1),
  arts: [oozeskip, oozegill, oozebarrow, oozecrust],
} satisfies FormArtModule;
