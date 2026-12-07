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
    pa(
      fill,
      `M${off([x, y], w)}C${off(c1, w * 0.9)} ${off(c2, w * 0.55)} ${off(tip, 0)}C${off(c2, -w * 0.45)} ${off(c1, -w * 0.9)} ${off([x, y], -w)}Z`,
    ),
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
    sub(ci('second', b[0] + Math.sign(b[0] - a[0]) * (rr * 0.6 - i * 6), b[1] + rr * 0.75, 6.5), 0.45),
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
      pa('base', 'M-34 -16C-48 -56 -46 -124 -16 -160L34 -164C56 -116 56 -56 42 -16C24 -4 -18 -4 -34 -16Z'),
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
      wisp(-104, -184, 2.6, 50, -1.0, 8, 'base'),
      wisp(-114, -148, 2.1, 52, 1.0, 8),
      wisp(-92, -152, 1.8, 54, -0.9, 7, 'base'),
      wisp(-66, -158, 1.6, 42, 0.9, 6.5),
      pa(
        'base',
        'M116 -172C112 -212 68 -246 8 -246C-52 -246 -100 -204 -116 -144C-82 -144 -46 -154 -10 -162C36 -168 80 -170 116 -172Z',
      ),
      sub(
        pa(
          'second',
          'M-116 -144C-82 -144 -46 -154 -10 -162C36 -168 80 -170 116 -172C88 -186 46 -190 6 -186C-36 -180 -82 -162 -116 -144Z',
        ),
        0.45,
      ),
      ...gills([10, -150], [-80, -160], [-46, -172], [-8, -180], [32, -184], [72, -182]),
      lw('M-34 -236Q16 -222 84 -228', 0.6),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [16, -110],
      [42, -108],
    ],
    size: 34,
  },
  head: [20, -100],
  mouth: [28, -82],
  center: [0, -90],
  k: 0.87,
  dx: 12,
  motion: mo,
  anatomy: ['legs', 'hands'],
  hook: 'a lopsided funnel cap whose back rim frays into tapering lavender wisps',
});

/** A small glowing cap on a short stalk (the Hobglimmer cluster), tipped by `tilt`, one wisp. */
function mini(x: number, y: number, w: number, tilt: number): Prim[] {
  const cx = x + tilt * 0.3;
  const cy = y - w * 0.9;
  const L = `${r(cx - w)} ${r(cy + tilt * 0.3)}`;
  const R = `${r(cx + w)} ${r(cy - tilt * 0.3)}`;
  return [
    ca('base', x, y, cx, cy, 7, 6),
    pa(
      'base',
      `M${L}C${r(cx - w)} ${r(cy - w * 1.15)} ${r(cx + w)} ${r(cy - w * 1.15)} ${R}Q${r(cx)} ${r(cy + w * 0.3)} ${L}Z`,
    ),
    sub(pa('second', `M${L}Q${r(cx)} ${r(cy + w * 0.3)} ${R}Q${r(cx)} ${r(cy - w * 0.12)} ${L}Z`), 0.4),
    wisp(r(cx - w), r(cy + tilt * 0.3), 2.3, w * 1.1, 0.9, 7),
  ];
}

const hobglimmer = form({
  id: 'hobglimmer',
  family,
  plan: 'fungus',
  cls: 'm',
  palette,
  pieces: [
    px('feet', 'legFN', 1, {}, ...foot(-28, 30), ...foot(34, 32)),
    px(
      'stem',
      'body',
      2,
      {},
      ...arm([-28, -136], [-72, -84], 13, 2),
      pa('base', 'M-40 -16C-58 -70 -50 -150 -22 -200L36 -204C62 -150 64 -70 48 -16C28 -2 -22 -2 -40 -16Z'),
      lw('M-24 -36Q-32 -80 -24 -130', 0.6),
      lw('M-8 -26Q-14 -56 -10 -84', 0.55),
      lw('M6 -150Q2 -176 8 -190', 0.55),
      lw('M22 -112Q32 -108 38 -114', 0.8),
      ...arm([40, -136], [92, -88], 13, 3),
    ),
    px(
      'cluster',
      'body',
      2.5,
      { role: 'feature', surface: 'glossy' },
      ...mini(-40, -118, 30, 10),
      ...mini(-46, -74, 24, 8),
    ),
    px(
      'cap',
      'crest',
      3,
      {
        role: 'hook',
        surface: 'glossy',
        marking: { kind: 'spots', fill: 'extra', n: 5, size: 0.06, seed: 5, area: [0.25, 0, 1, 0.7] },
      },
      wisp(-104, -214, 2.6, 46, -1.0, 8, 'base'),
      wisp(-118, -170, 2.2, 52, 1.0, 8),
      wisp(-104, -166, 1.9, 54, -1.0, 8, 'base'),
      wisp(-84, -172, 1.7, 50, 0.9, 7.5),
      wisp(-62, -178, 1.6, 40, -0.9, 7, 'base'),
      pa(
        'base',
        'M120 -196C118 -236 70 -254 6 -252C-56 -250 -104 -224 -120 -160C-86 -162 -48 -172 -12 -180C36 -188 84 -192 120 -196Z',
      ),
      sub(
        pa(
          'second',
          'M-120 -160C-86 -162 -48 -172 -12 -180C36 -188 84 -192 120 -196C92 -208 48 -210 6 -206C-38 -200 -86 -180 -120 -160Z',
        ),
        0.45,
      ),
      ...gills([10, -170], [-84, -176], [-50, -188], [-12, -198], [28, -202], [70, -202]),
      lw('M-40 -244Q14 -232 90 -238', 0.6),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [18, -144],
      [42, -142],
    ],
    size: 28,
  },
  head: [24, -136],
  mouth: [32, -116],
  center: [0, -110],
  k: 0.83,
  dx: 10,
  motion: mo,
  anatomy: ['legs', 'hands'],
  hook: 'a tall ghost fungus under a broad wisp-fringed cap, with a cluster of small glowing caps on its back',
});

export default {
  provenance: provenance('content/families/hobcap/brief.ts', 'P06', 1),
  arts: [hobcap, hobglimmer],
} satisfies FormArtModule;
