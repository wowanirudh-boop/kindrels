import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, el, form, ln, lw, motion, pa, pc, po, provenance, px, rr, sub } from '../../art/plans/kit';

const family = 'kizzcap';
/** Chartreuse cap, a slate stem and hyphae, cyan sparks, olive pits and gills. */
const palette = { base: '#C9D23A', second: '#56606E', accent: '#7FE6F4', extra: '#7F8A26' };
type XY = [number, number];

/** Morel pits: staggered rows of tall hexagonal olive cells; the chartreuse between them reads as ridges. */
function pits(rows: { y: number; xs: number[]; w: number; h: number }[], bow: number): Prim[] {
  return rows.flatMap(({ y, xs, w, h }, r) =>
    xs.map((x, i) => {
      // Rows bow down towards the rim; sizes vary a little so the net looks grown, not stamped.
      const j = ((i * 7 + r * 3) % 5) - 2;
      const [cy, ww, hh] = [y + (x / 100) ** 2 * bow + j, w + j * 0.6, h + ((i + r) % 3) * 1.5];
      return sub(
        po(
          'extra',
          x - ww,
          cy - hh * 0.45,
          x + j,
          cy - hh,
          x + ww,
          cy - hh * 0.5,
          x + ww * 0.9,
          cy + hh * 0.5,
          x - j * 0.5,
          cy + hh,
          x - ww,
          cy + hh * 0.45,
        ),
        0.45,
      );
    }),
  );
}

/** A cap: a domed or conical top curve, closed by a wavy (scalloped) rim from right to left. */
function cap(top: string, x0: number, x1: number, y: number, n: number): string {
  let d = top;
  const s = (x1 - x0) / n;
  for (let i = n - 1; i >= 0; i--)
    d += `Q${Math.round(x0 + s * (i + 0.5))} ${y + 12} ${Math.round(x0 + s * i)} ${y}`;
  return `${d}Z`;
}

/** A spark: a small four-point star, a sub-part with a fine seam. */
const spark = (x: number, y: number, r: number) =>
  sub(
    po(
      'accent',
      x,
      y - r,
      x + r * 0.3,
      y - r * 0.3,
      x + r,
      y,
      x + r * 0.3,
      y + r * 0.3,
      x,
      y + r,
      x - r * 0.3,
      y + r * 0.3,
      x - r,
      y,
      x - r * 0.3,
      y - r * 0.3,
    ),
    0.4,
  );

/** A zigzag of electricity (a mitred polyline tube) in the accent slot. */
function zig(pts: XY[], w: number): Prim {
  const L: number[] = [];
  const R: number[] = [];
  pts.forEach(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)] as XY;
    const [bx, by] = pts[Math.min(pts.length - 1, i + 1)] as XY;
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const nx = (-(by - ay) / l) * (w / 2);
    const ny = ((bx - ax) / l) * (w / 2);
    L.push(Math.round(x + nx), Math.round(y + ny));
    R.unshift(Math.round(y - ny));
    R.unshift(Math.round(x - nx));
  });
  return sub(po('accent', ...L, ...R), 0.45);
}

/** The gill skirt under the cap rim: olive, with radial gill seams. */
const gills = (cx: number, y: number, w: number, n: number): Prim[] => [
  pa('extra', `M${cx - w} ${y}Q${cx} ${y + 26} ${cx + w} ${y}Z`),
  ...Array.from({ length: n }, (_, i) => {
    const x = cx - w * 0.7 + (w * 1.4 * i) / (n - 1);
    return lw(`M${Math.round(x)} ${y + 2}L${Math.round(cx + (x - cx) * 0.7)} ${y + 14}`, 0.6);
  }),
];

/** A hypha arm: a slate strand from the stem with a forked tip. */
const arm = (a: XY, b: XY, f1: XY, f2: XY): Prim[] => [
  ca('second', a[0], a[1], b[0], b[1], 8, 7),
  sub(ca('second', b[0], b[1], f1[0], f1[1], 6.5, 6), 0.45),
  sub(ca('second', b[0], b[1], f2[0], f2[1], 6.5, 6), 0.45),
];

/** A stubby root foot with two root toes splaying on the ground. */
const foot = (x: number, w: number, dir: 1 | -1): Prim[] => [
  el('second', x, -12, w, 12),
  sub(ca('second', x + dir * w * 0.6, -8, x + dir * (w + 16), -6, 6.5, 6), 0.45),
  sub(ca('second', x - dir * w * 0.5, -7, x - dir * (w + 8), -6, 6, 6), 0.45),
];

const kizzcap = form({
  id: 'kizzcap',
  family,
  plan: 'fungus',
  cls: 'xs',
  palette,
  pieces: [
    pc('feet', 'legFN', 1, ...foot(-34, 24, -1), ...foot(36, 24, 1)),
    pc('armF', 'armF', 1, ...arm([-34, -84], [-66, -96], [-84, -110], [-82, -86])),
    px(
      'stem',
      'body',
      2,
      { surface: 'matte' },
      rr('second', 2, -66, 90, 112, 36),
      ln('M14 -46Q24 -40 34 -46'),
    ),
    pc('armN', 'armN', 3, ...arm([38, -74], [70, -62], [92, -72], [86, -48])),
    px(
      'gills',
      'crest',
      3,
      { surface: 'matte' },
      ...gills(0, -126, 96, 6),
      zig(
        [
          [-50, -118],
          [-62, -104],
          [-48, -98],
          [-60, -84],
        ],
        12,
      ),
      zig(
        [
          [56, -118],
          [68, -104],
          [56, -96],
          [70, -84],
        ],
        12,
      ),
    ),
    px(
      'cap',
      'crest',
      4,
      { surface: 'glossy', role: 'hook' },
      pa('base', cap('M-104 -124Q-104 -200 -40 -224Q0 -238 40 -224Q104 -200 104 -124', -104, 104, -124, 7)),
      ...pits(
        [
          { y: -142, xs: [-78, -48, -18, 12, 42, 72], w: 10, h: 12 },
          { y: -170, xs: [-63, -33, -3, 27, 57], w: 10, h: 12 },
          { y: -198, xs: [-34, -4, 26], w: 10, h: 11 },
        ],
        14,
      ),
    ),
    pc(
      'spores',
      'crest',
      5,
      sub(ci('accent', -8, -230, 9), 0.4),
      spark(22, -236, 14),
      sub(ci('accent', -28, -222, 7), 0.4),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [4, -84],
      [32, -86],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [16, -84],
  mouth: [24, -44],
  center: [0, -80],
  motion: motion('sway', 'slam', 0.45, 0.035),
  anatomy: ['legs', 'hands', 'roots'],
  hook: 'a chartreuse honeycomb-pitted morel cap over sparking gills',
  k: 0.93,
});

const kizzmorel = form({
  id: 'kizzmorel',
  family,
  plan: 'fungus',
  cls: 'm',
  palette,
  pieces: [
    pc('feet', 'legFN', 1, ...foot(-30, 24, -1), ...foot(34, 24, 1)),
    pc('armF', 'armF', 1, ...arm([-26, -96], [-64, -116], [-86, -136], [-90, -106])),
    px(
      'stem',
      'body',
      2,
      { surface: 'matte' },
      rr('second', 2, -62, 76, 104, 30),
      ln('M12 -42Q22 -36 32 -42'),
    ),
    pc('armN', 'armN', 3, ...arm([34, -84], [72, -70], [98, -84], [92, -50])),
    px(
      'gills',
      'crest',
      3,
      { surface: 'matte' },
      ...gills(0, -110, 80, 5),
      zig(
        [
          [-46, -104],
          [-60, -92],
          [-44, -86],
          [-58, -72],
        ],
        16,
      ),
    ),
    px(
      'cap',
      'crest',
      4,
      { surface: 'glossy', role: 'hook' },
      pa(
        'base',
        cap(
          'M-84 -112C-94 -170 -66 -232 -6 -256C4 -260 12 -258 20 -252C80 -222 96 -170 84 -112',
          -84,
          84,
          -112,
          6,
        ),
      ),
      ...pits(
        [
          { y: -130, xs: [-58, -30, -2, 26, 54], w: 8.5, h: 10.5 },
          { y: -156, xs: [-44, -16, 12, 40], w: 8.5, h: 10.5 },
          { y: -182, xs: [-30, -2, 26], w: 8.5, h: 10.5 },
          { y: -208, xs: [-16, 12], w: 8, h: 10 },
        ],
        10,
      ),
    ),
    px(
      'cracks',
      'crest',
      5,
      { surface: 'gel', role: 'feature' },
      zig(
        [
          [-74, -146],
          [-56, -176],
          [-70, -192],
          [-44, -226],
          [-16, -246],
        ],
        13,
      ),
      zig(
        [
          [72, -142],
          [54, -168],
          [70, -184],
          [44, -220],
        ],
        13,
      ),
      spark(4, -262, 18),
      spark(-28, -250, 11),
      spark(34, -248, 12),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [6, -84],
      [30, -86],
    ],
    size: 22,
    iris: 'accent',
    lidFill: 'second',
  },
  head: [16, -84],
  mouth: [22, -42],
  center: [0, -100],
  motion: motion('sway', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'hands', 'roots'],
  hook: 'a tall pitted morel cap split by lightning-crack seams, crowned with spark spore crests',
  k: 0.85,
});

export default {
  provenance: provenance('content/families/kizzcap/brief.ts', 'P07', 1),
  arts: [kizzcap, kizzmorel],
} satisfies FormArtModule;
