import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, claws, el, form, lw, motion, pa, provenance, px, sub } from '../../art/plans/kit';

const family = 'hobcap';
/** Pale ghost-mint cap and stem, grey-green gills and feet, lavender wisps, luminous mint glow. */
const palette = { base: '#CFE8C8', second: '#7C9A88', accent: '#9F8BD6', extra: '#8EF2C4' };
const mo = motion('sway', 'slam', 0.35, 0.03);
const r = Math.round;
type S = 'base' | 'second' | 'accent' | 'extra';
type XY = [number, number];

/** A tapering wisp from (x, y) along angle `a` (radians) that swings by `turn` and back. */
function wisp(x: number, y: number, a: number, len: number, turn: number, w = 7, fill: S = 'accent') {
  const at = (d: number, ang: number, o: XY): XY => [o[0] + Math.cos(ang) * d, o[1] + Math.sin(ang) * d];
  const n = a + Math.PI / 2;
  const c1 = at(len * 0.45, a, [x, y]);
  const c2 = at(len * 0.4, a + turn, c1);
  const tip = at(len * 0.35, a + turn * 0.2, c2);
  const off = (p: XY, k: number) => `${r(p[0] + Math.cos(n) * k)} ${r(p[1] + Math.sin(n) * k)}`;
  return sub(
    pa(fill, `M${off([x, y], w)}C${off(c1, w * 0.9)} ${off(c2, w * 0.55)} ${off(tip, 0)}C${off(c2, -w * 0.45)} ${off(c1, -w * 0.9)} ${off([x, y], -w)}Z`),
    0.45,
  );
}

/** Gill lines on the cap underside: from the stem top `t` out to each rim point. */
const gills = (t: XY, ...rim: XY[]) =>
  rim.map(([x, y]) => lw(`M${x} ${y - 3}L${r(x + (t[0] - x) * 0.12)} ${y + 14}`, 0.55));

/** A stubby foot: a sole pad with two toe seams and small claws at the front. */
const foot = (x: number, w: number): Prim[] => [
  sub(el('second', x, -12, w, 13), 0.5),
  lw(`M${r(x + w * 0.35)} -22Q${r(x + w * 0.42)} -12 ${r(x + w * 0.35)} -2`, 0.6),
  lw(`M${r(x + w * 0.65)} -20Q${r(x + w * 0.72)} -12 ${r(x + w * 0.65)} -3`, 0.6),
  ...claws('second', [[r(x + w * 0.88), -10]], 11, 10, 0.2),
];

/** A fibrous arm from the shoulder to a hand with three short fingers. */
const arm = (a: XY, b: XY, rr: number, fingers: number): Prim[] => [
  ca('base', a[0], a[1], b[0], b[1], rr, rr * 0.8),
  sub(ci('base', b[0], b[1], rr * 1.05), 0.5),
  ...Array.from({ length: fingers }, (_, i) =>
    sub(ci('second', b[0] + Math.sign(b[0] - a[0]) * (rr * 0.6 - i * 6), b[1] + rr * 0.75, 5.5), 0.45),
  ),
];

const hobcap = form({
  id: 'hobcap',
  family,
  plan: 'fungus',
  cls: 'xs',
  palette,
  surface: 'matte',
  pieces: [
    px('feet', 'legFN', 1, {}, ...foot(-24, 26), ...foot(28, 28)),
    px(
      'stem',
      'body',
      2,
      {},
      ...arm([-26, -86], [-52, -64], 11, 2),
      pa('base', 'M-34 -16C-48 -56 -46 -130 -16 -168L34 -172C56 -120 56 -56 42 -16C24 -4 -18 -4 -34 -16Z'),
      lw('M-22 -36Q-28 -66 -20 -96', 0.6),
      lw('M-6 -24Q-10 -46 -6 -66', 0.55),
      lw('M18 -80Q28 -76 34 -82', 0.8),
      ...arm([38, -76], [60, -54], 11, 3),
    ),
    px(
      'cap',
      'crest',
      3,
      { role: 'hook', surface: 'glossy' },
      wisp(-90, -184, 2.6, 52, -1.0, 7, 'base'),
      wisp(-98, -154, 2.1, 58, 1.0, 7),
      wisp(-78, -158, 1.8, 50, -0.9, 7, 'base'),
      wisp(-56, -162, 1.6, 40, 0.9, 6),
      pa('base', 'M100 -178C96 -206 60 -234 10 -234C-40 -234 -84 -200 -100 -150C-70 -150 -40 -158 -10 -164C30 -170 70 -176 100 -178Z'),
      sub(pa('second', 'M-100 -150C-70 -150 -40 -158 -10 -164C30 -170 70 -176 100 -178C76 -190 40 -192 6 -188C-30 -182 -70 -166 -100 -150Z'), 0.45),
      ...gills([10, -150], [-70, -164], [-40, -174], [-8, -180], [26, -184], [60, -184]),
      lw('M-30 -226Q14 -212 72 -218', 0.6),
    ),
  ],
  eyes: { style: 'round', at: [[14, -106], [38, -104]], size: 28 },
  head: [20, -100],
  mouth: [28, -82],
  center: [0, -90],
  k: 0.92,
  dx: 10,
  motion: mo,
  anatomy: ['legs', 'hands'],
  hook: 'a lopsided funnel cap whose back rim frays into tapering lavender wisps',
});

export default {
  provenance: provenance('content/families/hobcap/brief.ts', 'P06', 1),
  arts: [hobcap],
} satisfies FormArtModule;
