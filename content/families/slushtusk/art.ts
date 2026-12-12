import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, el, form, limb, lw, motion, pa, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'slushtusk';
/** Deep steel-teal fur, navy paddle, feet, muzzle and waterline, white and pale-cyan faceted ice. */
const palette = { base: '#3D6C7E', second: '#1B2E4A', accent: '#F4FCFF', extra: '#A9DCEA' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const r1 = (v: number) => Math.round(v);

/** The paddle tail's frame: raised behind the rump, leaning back by `TILT` degrees. */
const TC: XY = [-130, -182];
const TILT = -34;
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
  return [sub(po('extra', ...pts), 0.45), sub(po('accent', ...top), 0.3)];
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
    ca('second', -100, -100, rot([0, 56])[0], rot([0, 56])[1], 18, 14),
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

/** The paired chisel incisors: one broad faceted ice block with a centre seam and bevel facets. */
function incisors(x: number, y: number, w: number, len: number): Prim[] {
  return [
    po(
      'accent',
      x - w / 2,
      y,
      x + w / 2,
      y - 3,
      x + w / 2 + 2,
      y + len - 6,
      x + w / 2 - 4,
      y + len,
      x - w / 2 + 1,
      y + len - 4,
    ),
    lw(`M${x} ${y - 1}L${x + 1} ${y + len - 2}`, 0.7),
  ];
}

/** A rising shard of frozen spray (base corners and tip) with a pale facet on its near face. */
function shard(a: XY, b: XY, tip: XY): Prim[] {
  const m: XY = [r1((a[0] + b[0]) / 2), r1((a[1] + b[1]) / 2)];
  return [po('accent', ...a, ...tip, ...b), sub(po('extra', ...m, ...tip, ...b), 0.35)];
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
      ...fore([88, -80], [98, -44], [100, -16], 22),
      ...hind([-66, -80], [-52, -44], [-60, -18], 24),
    ),
    px('tail', 'tail1', 2, { surface: 'glossy', role: 'hook' }, ...paddle()),
    px(
      'spray',
      'body',
      2.5,
      { surface: 'glossy', role: 'feature' },
      ...shard([2, -160], [22, -166], [-4, -210]),
      ...shard([22, -170], [46, -176], [30, -238]),
      ...shard([46, -176], [68, -170], [74, -226]),
      ...shard([66, -164], [86, -154], [104, -194]),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'second', depth: 0.22 } },
      pa(
        'base',
        'M-112 -80C-116 -118 -96 -146 -58 -150C-22 -154 2 -170 38 -178C72 -184 98 -164 112 -134C120 -116 122 -96 118 -76L108 -44C70 -32 10 -30 -42 -32C-82 -34 -108 -50 -112 -80Z',
      ),
    ),
    px(
      'legs',
      'legFN',
      4,
      fur,
      ...fore([108, -76], [118, -40], [120, -16], 24),
      ...hind([-44, -78], [-28, -42], [-36, -18], 26),
    ),
    px(
      'head',
      'head',
      5,
      fur,
      el('base', 104, -140, 14, 13),
      pa(
        'base',
        'M88 -140C104 -152 128 -146 148 -132C166 -120 186 -100 198 -88C204 -76 196 -62 180 -60L134 -62C112 -64 96 -76 88 -94C82 -110 80 -128 88 -140Z',
      ),
      sub(
        pa(
          'second',
          'M168 -96C182 -100 200 -94 202 -80C204 -68 194 -60 180 -60C170 -62 164 -70 164 -80C164 -88 164 -92 168 -96Z',
        ),
        0.5,
      ),
      sub(pa('base', 'M120 -138C134 -146 152 -138 160 -124L150 -118C142 -128 130 -132 120 -130Z'), 0.5),
      lw('M140 -66Q156 -70 166 -66', 0.7),
    ),
    px('incisors', 'jaw', 6, { surface: 'glossy', role: 'feature' }, ...incisors(180, -62, 22, 20)),
  ],
  eyes: {
    style: 'stern',
    at: [[142, -116]],
    size: 30,
    iris: 'extra',
    lid: 0.35,
    tilt: 0.3,
  },
  head: [140, -104],
  mouth: [180, -62],
  center: [-6, -110],
  k: 0.6,
  dx: 2,
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'jaws', 'tail', 'claws', 'fins'],
  hook: 'a raised paddle tail of deep navy tiled with hexagonal ice scales behind a colossal hunched beaver',
  batch: 'P13',
});

export default {
  provenance: provenance('content/families/slushtusk/brief.ts', 'P13', 2),
  arts: growingStages([slushtusk], ['snowtusk', 19, 1, -9, 0, 'm'], ['slushcalf', 18, 0.9768, -1, 0, 'xs']),
} satisfies FormArtModule;
