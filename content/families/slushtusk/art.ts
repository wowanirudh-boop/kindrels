import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, el, form, limb, lw, motion, pa, po, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'slushtusk';
/** Frost-pale fur, deep navy paddle, feet and waterline, white faceted ice. */
const palette = { base: '#BFE3EE', second: '#213A5C', accent: '#F4FCFF' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const r1 = (v: number) => Math.round(v);

/** The paddle tail's frame: raised behind the rump, leaning back by `TILT` degrees. */
const TC: XY = [-128, -186];
const TILT = -32;
const rot = ([x, y]: XY): XY => {
  const a = (TILT * Math.PI) / 180;
  return [r1(TC[0] + x * Math.cos(a) - y * Math.sin(a)), r1(TC[1] + x * Math.sin(a) + y * Math.cos(a))];
};

/** One hexagonal ice scale on the paddle (local x, y, radius), with a bevelled top facet. */
function hexScale(x: number, y: number, r: number): Prim[] {
  const pts: number[] = [];
  const top: number[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    pts.push(...rot([x + Math.cos(a) * r, y + Math.sin(a) * r * 0.86]));
    top.push(...rot([x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.42 - r * 0.28]));
  }
  return [sub(po('base', ...pts), 0.45), sub(po('accent', ...top), 0.3)];
}

/** The paddle tail: a broad navy oval on a short thick root, its face tiled with hexagonal ice scales. */
function paddle(): Prim[] {
  const rx = 40;
  const ry = 70;
  const outline: string[] = [];
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI * 2) / 24;
    const k = Math.sin(a) > 0.7 ? 0.92 : 1;
    const [x, y] = rot([Math.cos(a) * rx * k, Math.sin(a) * ry]);
    outline.push(`${i ? 'L' : 'M'}${x} ${y}`);
  }
  const out: Prim[] = [
    ca('second', -84, -112, rot([0, 56])[0], rot([0, 56])[1], 18, 14),
    pa('second', `${outline.join('')}Z`),
  ];
  const r = 14;
  for (let row = -2; row <= 2; row++) {
    const y = row * r * 1.62;
    const xs = row % 2 ? [-r * 1.05, r * 1.05] : row === 0 ? [-r * 2, 0, r * 2] : [0];
    for (const x of xs) out.push(...hexScale(x, y, r));
  }
  return out;
}

/** A chisel incisor of faceted ice from the gum to the cutting edge, with a ridge seam. */
function incisor(x: number, y: number, len: number, w: number): Prim[] {
  return [
    pa(
      'accent',
      `M${x - w / 2} ${y}L${x + w / 2} ${y - 2}C${x + w / 2 + 6} ${y + len * 0.4} ${x + w / 2 + 6} ${y + len * 0.8} ${x + w / 2 + 4} ${y + len}L${x - w / 2 + 2} ${y + len - 7}C${x - w / 2 + 2} ${y + len * 0.6} ${x - w / 2} ${y + len * 0.3} ${x - w / 2} ${y}Z`,
    ),
    lw(`M${x + 1} ${y + 4}Q${x + 5} ${y + len * 0.5} ${x + 4} ${y + len - 6}`, 0.6),
  ];
}

/** A hind leg: a heavy haunch on a huge webbed navy foot with toe seams. */
const hind = (hip: XY, knee: XY, ankle: XY, t: number) => [
  ...limb({ hip, knee, ankle, thigh: t, shin: t * 0.6, fill: 'base', foot: 'none' }),
  sub(
    pa(
      'second',
      `M${ankle[0] - 12} ${ankle[1] - 6}C${ankle[0] + 10} ${ankle[1] - 10} ${ankle[0] + 40} ${ankle[1] - 4} ${ankle[0] + 58} ${ankle[1] + 12}L${ankle[0] + 58} ${ankle[1] + 18}L${ankle[0] - 16} ${ankle[1] + 18}Z`,
    ),
    0.5,
  ),
  lw(`M${ankle[0] + 22} ${ankle[1] + 4}L${ankle[0] + 26} ${ankle[1] + 17}`, 0.6),
  lw(`M${ankle[0] + 38} ${ankle[1] + 6}L${ankle[0] + 42} ${ankle[1] + 17}`, 0.6),
];

/** A short fore leg on a small clawed hand. */
const fore = (hip: XY, knee: XY, ankle: XY, t: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t * 0.8,
    shin: t * 0.8,
    fill: 'base',
    foot: 'paw',
    footFill: 'second',
    toes: 3,
    claws: 'accent',
  });

const slushtusk = form({
  id: 'slushtusk',
  family,
  plan: 'quadruped',
  surface: 'fur',
  cls: 'xl',
  palette,
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      fur,
      ...fore([80, -76], [88, -42], [90, -16], 17),
      ...hind([-50, -80], [-36, -44], [-44, -18], 21),
    ),
    px('tail', 'tail1', 2, { surface: 'glossy', role: 'hook' }, ...paddle()),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'second', depth: 0.2 } },
      pa(
        'base',
        'M-96 -86C-104 -130 -80 -168 -38 -178C4 -186 40 -166 70 -148C90 -136 104 -122 110 -104L100 -46C68 -34 14 -30 -36 -32C-70 -34 -92 -50 -96 -86Z',
      ),
      lw('M-20 -172Q-6 -140 -14 -108', 0.6),
      sub(tuft('base', [72, -146], [50, -96], 4, 46), 0.45),
    ),
    px(
      'legs',
      'legFN',
      4,
      fur,
      ...fore([96, -72], [104, -38], [106, -16], 18),
      ...hind([-30, -78], [-14, -42], [-22, -18], 22),
    ),
    px(
      'head',
      'head',
      5,
      fur,
      el('base', 92, -134, 15, 14),
      sub(el('second', 92, -134, 9, 8), 0.4),
      pa(
        'base',
        'M76 -136C92 -152 126 -148 146 -126C160 -112 172 -96 172 -82C172 -68 160 -62 144 -62C120 -62 96 -72 84 -90C74 -104 70 -124 76 -136Z',
      ),
      sub(el('base', 154, -82, 20, 16, -10), 0.5),
      sub(el('second', 166, -92, 11, 9), 0.4),
      lw('M136 -66Q148 -70 158 -68', 0.7),
      lw('M98 -110Q104 -92 114 -82', 0.5),
    ),
    px(
      'incisors',
      'jaw',
      6,
      { surface: 'glossy', role: 'feature' },
      ...incisor(147, -68, 28, 11),
      ...incisor(157, -69, 30, 12),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [118, -122],
      [134, -120],
    ],
    size: 28,
    iris: 'second',
  },
  head: [124, -104],
  mouth: [156, -68],
  center: [-10, -110],
  k: 0.66,
  dx: 4,
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'jaws', 'tail', 'claws', 'fins'],
  hook: 'a raised paddle tail of deep navy tiled with hexagonal ice scales behind a colossal hunched beaver',
  batch: 'P13',
});

export default {
  provenance: provenance('content/families/slushtusk/brief.ts', 'P13', 2),
  arts: [slushtusk],
} satisfies FormArtModule;
