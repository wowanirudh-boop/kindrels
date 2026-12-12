import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  limb,
  ln,
  lw,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'mournloom';
/** Deep indigo fur, dusty lilac face and palms, star-gold crystals (astra cue), violet facets. */
const palette = { base: '#3E3A70', second: '#A49CCB', accent: '#F4DC8C', extra: '#8F6BE8' };
const r1 = (v: number) => Math.round(v);
/** A crystal prism standing out of the back at (x, y), leaning `lean` degrees off vertical. */
function shard(at: [number, number], len: number, w: number, lean: number) {
  const [x, y] = at;
  const t = ((90 + lean) * Math.PI) / 180;
  const [ux, uy, nx, ny] = [Math.cos(t), -Math.sin(t), Math.sin(t), Math.cos(t)];
  const P = (u: number, v: number) => [r1(x + ux * u * len + nx * v * w), r1(y + uy * u * len + ny * v * w)];
  return [
    sub(po('accent', ...P(-0.15, -0.5), ...P(0.7, -0.5), ...P(1, 0), ...P(0.7, 0.5), ...P(-0.15, 0.5)), 0.5),
    sub(po('extra', ...P(0, 0), ...P(0.7, 0), ...P(1, 0), ...P(0.7, 0.5), ...P(0, 0.5)), 0.35),
  ];
}

/** A four-point star spark. */
const spark = (x: number, y: number, r: number) =>
  sub(
    po(
      'accent',
      x,
      y - r,
      x + r * 0.28,
      y - r * 0.28,
      x + r,
      y,
      x + r * 0.28,
      y + r * 0.28,
      x,
      y + r,
      x - r * 0.28,
      y + r * 0.28,
      x - r,
      y,
      x - r * 0.28,
      y - r * 0.28,
    ),
    0.4,
  );

/** A long arm ending in a curled fist that walks on its knuckles, with long hooked claws tucked back. */
const arm = (sx: number, sy: number, ex: number, ey: number, fx: number, r: number) => [
  ca('base', sx, sy, ex, ey, r, r * 0.85),
  sub(ca('base', ex, ey, fx, -r * 0.7, r * 0.85, r * 0.7), 0.5),
  sub(el('base', fx + 2, -r * 0.6, r * 0.95, r * 0.6), 0.5),
  ...claws(
    'second',
    [
      [fx + r * 0.7, -r * 1.2],
      [fx + r * 0.9, -r * 0.8],
    ],
    r * 1.3,
    -10,
    0.8,
  ),
  sub(tuft('base', [sx - r * 0.5, sy + 30], [sx - r * 1.4, sy + 46], 3, r * 1.2), 0.45),
];

/** Crystals erupting along the spine of the hump (centre H, radius HR): angle off vertical, length, width. */
const H: [number, number] = [-4, -140];
const HR = 60;
const at = (deg: number, r: number): [number, number] => {
  const t = (deg * Math.PI) / 180;
  return [r1(H[0] + Math.sin(t) * r), r1(H[1] - Math.cos(t) * r)];
};
const CR: [number, number, number][] = [
  [-80, 34, 24],
  [-50, 54, 28],
  [-18, 62, 30],
  [16, 40, 24],
];
const tips = CR.map(([d, l]) => {
  const [x, y] = at(d, HR - 8);
  const t = ((90 - d * 0.45) * Math.PI) / 180;
  return [r1(x + Math.cos(t) * (l + 8)), r1(y - Math.sin(t) * (l + 8))] as [number, number];
});
/** A glowing loom thread between two crystal tips. */
const thread = (i: number, j: number) => {
  const [a, b] = [tips[i] as [number, number], tips[j] as [number, number]];
  return sub(ca('accent', a[0], a[1], b[0], b[1], 6.2, 6.2), 0.4);
};

const mournloom = form({
  id: 'mournloom',
  family,
  plan: 'heavy',
  cls: 'colossal',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      {},
      ca('base', -90, -86, -116, -16, 24, 15),
      sub(tuft('base', [-112, -34], [-130, -8], 3, 22), 0.45),
    ),
    px(
      'legsF',
      'legBF',
      1,
      {},
      ...limb({
        hip: [-36, -92],
        knee: [-28, -50],
        ankle: [-40, -20],
        thigh: 23,
        shin: 21,
        fill: 'base',
        foot: 'paw',
        footFill: 'base',
        toes: 2,
      }),
    ),
    px('armF', 'legFF', 1, {}, ...arm(26, -128, 50, -66, 46, 22)),
    px(
      'body',
      'body',
      2,
      {},
      el('base', -20, -104, 94, 62),
      ci('base', -4, -140, 66),
      sub(tuft('base', [-70, -54], [-78, -22], 5, 66), 0.45),
      sub(tuft('base', [4, -48], [8, -22], 4, 50), 0.45),
      ...[-64, -34, 0, 34].map((d) => sub(tuft('base', at(d, 58), at(d, 80), 3, 30), 0.45)),
    ),
    px(
      'crystals',
      'body',
      3,
      { role: 'hook' },
      thread(0, 2),
      thread(1, 3),
      ...CR.flatMap(([d, l, w]) => shard(at(d, HR - 8), l + 8, w, -d * 0.45)),
      spark(tips[2]?.[0] ?? 0, (tips[2]?.[1] ?? 0) - 10, 15),
    ),
    px(
      'leg',
      'legBN',
      4,
      {},
      ...limb({
        hip: [-64, -92],
        knee: [-52, -50],
        ankle: [-64, -20],
        thigh: 26,
        shin: 24,
        fill: 'base',
        foot: 'paw',
        footFill: 'base',
        toes: 3,
        claws: 'second',
        footLen: 62,
      }),
    ),
    px(
      'head',
      'head',
      5,
      {},
      ca('base', 44, -140, 90, -124, 44, 36),
      el('base', 110, -106, 32, 52, -36),
      sub(
        pa('second', 'M94 -112C116 -128 146 -110 154 -80C158 -62 148 -50 132 -52C114 -54 96 -78 92 -98Z'),
        0.5,
      ),
      sub(el('base', 150, -74, 10, 8, -30), 0.4),
      ln('M122 -56Q138 -58 148 -64'),
      lw('M104 -90Q120 -80 132 -66', 0.6),
      sub(tuft('base', [90, -150], [126, -132], 4, 36), 0.45),
      sub(tuft('base', [70, -104], [78, -70], 4, 36), 0.45),
    ),
    px('arm', 'legFN', 6, {}, ...arm(50, -122, 80, -62, 78, 26)),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [110, -116],
      [128, -111],
    ],
    size: 26,
    iris: 'accent',
    tilt: -0.5,
  },
  head: [114, -112],
  mouth: [136, -70],
  center: [-14, -120],
  motion: motion('breathe', 'slam', 0.25, 0.02),
  anatomy: ['legs', 'jaws', 'claws', 'tail'],
  hook: 'a ridge of star-gold crystals erupting through the fur of the hunched back, joined tip to tip by glowing loom threads',
  batch: 'P09',
  k: 0.8,
  dx: -6,
});

export default {
  provenance: provenance('content/families/mournloom/brief.ts', 'P09', 1),
  arts: growingStages([mournloom], ['veilweft', 22, 0.937, 5, 0, 'm'], ['mournbud', 18, 0.9242, 7, 0, 'xs']),
} satisfies FormArtModule;
