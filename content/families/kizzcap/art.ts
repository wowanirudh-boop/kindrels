import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, el, form, ln, lw, motion, pa, pc, po, provenance, px, rr, sub } from '../../art/plans/kit';

const family = 'kizzcap';
/** Chartreuse cap, a slate stem and hyphae, cyan sparks, olive pits and gills. */
const palette = { base: '#C9D23A', second: '#56606E', accent: '#7FE6F4', extra: '#7F8A26' };
type XY = [number, number];

/** Morel pits: staggered rows of rounded olive cells; the chartreuse between them reads as ridges. */
function pits(rows: { y: number; xs: number[]; w: number; h: number }[]): Prim[] {
  return rows.flatMap(({ y, xs, w, h }) => xs.map((x) => sub(el('extra', x, y, w, h), 0.45)));
}

/** A spark: a small four-point star, a sub-part with a fine seam. */
const spark = (x: number, y: number, r: number) =>
  sub(po('accent', x, y - r, x + r * 0.3, y - r * 0.3, x + r, y, x + r * 0.3, y + r * 0.3, x, y + r, x - r * 0.3, y + r * 0.3, x - r, y, x - r * 0.3, y - r * 0.3), 0.4);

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
  ca('second', a[0], a[1], b[0], b[1], 7, 6),
  sub(ca('second', b[0], b[1], f1[0], f1[1], 5.5, 5), 0.45),
  sub(ca('second', b[0], b[1], f2[0], f2[1], 5.5, 5), 0.45),
];

/** A stubby root foot with two root toes splaying on the ground. */
const foot = (x: number, w: number, dir: 1 | -1): Prim[] => [
  el('second', x, -12, w, 12),
  sub(ca('second', x + dir * w * 0.6, -8, x + dir * (w + 16), -5, 6, 5), 0.45),
  sub(ca('second', x - dir * w * 0.5, -7, x - dir * (w + 8), -5, 5.5, 5), 0.45),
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
    px('stem', 'body', 2, { surface: 'matte' }, rr('second', 2, -66, 90, 112, 36), ln('M14 -46Q24 -40 34 -46')),
    pc('armN', 'armN', 3, ...arm([38, -74], [70, -62], [92, -72], [86, -48])),
    px('gills', 'crest', 3, { surface: 'matte' }, ...gills(0, -126, 96, 6), zig([[-50, -118], [-60, -104], [-48, -100], [-58, -86]], 10), zig([[56, -118], [66, -104], [56, -98], [68, -86]], 10)),
    px(
      'cap',
      'crest',
      4,
      { surface: 'glossy', role: 'hook' },
      pa('base', 'M-104 -124Q-104 -200 -40 -224Q0 -238 40 -224Q104 -200 104 -124Q0 -112 -104 -124Z'),
      ...pits([
        { y: -144, xs: [-74, -40, -4, 32, 68], w: 13, h: 9 },
        { y: -170, xs: [-56, -22, 14, 50], w: 13, h: 10 },
        { y: -196, xs: [-36, 0, 34], w: 12, h: 9 },
      ]),
    ),
    pc('spores', 'crest', 5, sub(ci('accent', -8, -230, 9), 0.4), spark(22, -236, 14), sub(ci('accent', -28, -222, 7), 0.4)),
  ],
  eyes: { style: 'round', at: [[4, -84], [32, -86]], size: 26, iris: 'accent' },
  head: [16, -84],
  mouth: [24, -44],
  center: [0, -80],
  motion: motion('sway', 'slam', 0.45, 0.035),
  anatomy: ['legs', 'hands', 'roots'],
  hook: 'a chartreuse honeycomb-pitted morel cap over sparking gills',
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
    px('stem', 'body', 2, { surface: 'matte' }, rr('second', 2, -66, 76, 112, 30), ln('M12 -44Q22 -38 32 -44')),
    pc('armN', 'armN', 3, ...arm([34, -84], [72, -70], [98, -84], [92, -50])),
    px('gills', 'crest', 3, { surface: 'matte' }, ...gills(0, -120, 64, 5), zig([[-36, -112], [-46, -100], [-36, -96], [-46, -84]], 10)),
    px(
      'cap',
      'crest',
      4,
      { surface: 'glossy', role: 'hook' },
      pa('base', 'M-70 -118C-80 -170 -60 -230 -8 -256C2 -260 10 -258 18 -252C66 -222 82 -170 70 -118Q0 -108 -70 -118Z'),
      ...pits([
        { y: -134, xs: [-48, -18, 14, 46], w: 11, h: 9 },
        { y: -158, xs: [-36, -4, 28], w: 11, h: 9 },
        { y: -182, xs: [-46, -18, 12, 40], w: 10, h: 9 },
        { y: -206, xs: [-28, 2, 28], w: 10, h: 8 },
        { y: -228, xs: [-12, 14], w: 9, h: 7 },
      ]),
    ),
    px(
      'cracks',
      'crest',
      5,
      { surface: 'gel', role: 'feature' },
      zig([[-62, -150], [-48, -176], [-62, -192], [-40, -226], [-14, -246]], 11),
      zig([[60, -146], [46, -168], [60, -182], [36, -214]], 11),
      spark(4, -262, 18),
      spark(-28, -250, 11),
      spark(34, -248, 12),
    ),
  ],
  eyes: { style: 'keen', at: [[6, -84], [30, -86]], size: 22, iris: 'accent', lidFill: 'second' },
  head: [16, -84],
  mouth: [22, -42],
  center: [0, -100],
  motion: motion('sway', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'hands', 'roots'],
  hook: 'a tall pitted morel cap split by lightning-crack seams, crowned with spark spore crests',
  k: 0.9,
});

export default {
  provenance: provenance('content/families/kizzcap/brief.ts', 'P07', 1),
  arts: [kizzcap, kizzmorel],
} satisfies FormArtModule;
