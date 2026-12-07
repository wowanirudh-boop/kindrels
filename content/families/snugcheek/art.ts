import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  el,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'snugcheek';
/** Warm cream fur, cinnamon back and tail, wheat-gold grain, dark eye stripe and nose. */
const palette = { base: '#EBD6B3', second: '#B5784A', accent: '#E8B347', extra: '#5A3C34' };
const fur = { surface: 'fur' } as const;

/** A round ear with a cinnamon inner ear. */
const ear = (cx: number, cy: number, rx: number, ry: number, rot: number) => [
  el('base', cx, cy, rx, ry, rot),
  mk(el('second', cx + 3, cy + 3, rx * 0.62, ry * 0.62, rot)),
];

/** Grain kernels peeking from a pouch or held in the paws. */
const kernels = (pts: [number, number, number][]) =>
  pts.map(([x, y, a]) =>
    sub(
      lf(
        'accent',
        x,
        y,
        Math.round(x + Math.cos((a * Math.PI) / 180) * 20),
        Math.round(y + Math.sin((a * Math.PI) / 180) * 20),
        13,
        2,
      ),
      0.4,
    ),
  );

/** A fluffy tail through [x, y, r] points with a fluff tuft at the tip and fur seams. */
const tail = (
  pts: [number, number, number][],
  tip: [number, number],
  dir: [number, number],
  spread: number,
) => [pa('second', tube(pts)), sub(tuft('second', tip, dir, 3, spread), 0.45)];

const snugcheek = form({
  id: 'snugcheek',
  family,
  plan: 'round',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      { ...fur, role: 'feature' },
      ...tail(
        [
          [-56, -40, 18],
          [-92, -86, 24],
          [-96, -146, 28],
          [-66, -190, 28],
          [-26, -204, 24],
        ],
        [-34, -200],
        [8, -222],
        46,
      ),
      lw('M-80 -100Q-94 -140 -70 -172', 0.6),
    ),
    pc('earF', 'earF', 2, ...ear(4, -176, 26, 30, 20)),
    pc(
      'feet',
      'legBN',
      3,
      el('base', -34, -12, 26, 12),
      el('base', 40, -12, 28, 12),
      lw('M58 -20L60 -4', 0.6),
      lw('M48 -22L50 -4', 0.6),
    ),
    px(
      'body',
      'body',
      4,
      fur,
      ci('base', 0, -94, 82),
      mk(
        pa('second', 'M-82 -94C-82 -150 -44 -180 6 -176C-30 -150 -44 -110 -40 -60C-60 -52 -80 -66 -82 -94Z'),
      ),
    ),
    pc('ear', 'earN', 5, ...ear(44, -168, 26, 30, 34)),
    px(
      'cheek',
      'head',
      6,
      { ...fur, role: 'hook' },
      el('base', 66, -74, 50, 44, 8),
      sub(tuft('base', [52, -40], [50, -22], 3, 36), 0.45),
      ...kernels([
        [104, -92, 30],
        [96, -88, 70],
      ]),
    ),
    px(
      'face',
      'head',
      7,
      fur,
      sub(el('base', 94, -110, 24, 17, 10), 0.5),
      sub(el('extra', 114, -108, 9, 7.5), 0.4),
      lw('M108 -98Q100 -94 92 -98', 0.6),
    ),
    pc(
      'paws',
      'legFN',
      8,
      sub(el('base', 30, -38, 14, 11, -20), 0.5),
      sub(el('base', 52, -30, 14, 11, -10), 0.5),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [42, -116],
      [72, -114],
    ],
    size: 32,
  },
  head: [40, -110],
  mouth: [96, -90],
  center: [0, -94],
  motion: motion('bob', 'pounce', 0.5, 0.04),
  anatomy: ['legs', 'tail', 'jaws', 'hands'],
  hook: 'a huge round cheek pouch stuffed with grain on a cream ball of fur, a cinnamon tail curled over the back',
  batch: 'P13',
  k: 0.94,
  dx: -4,
});

const stashcheek = form({
  id: 'stashcheek',
  family,
  plan: 'round',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      { ...fur, role: 'feature' },
      ...tail(
        [
          [-66, -52, 20],
          [-108, -124, 30],
          [-86, -212, 36],
          [-10, -248, 36],
          [70, -228, 30],
          [112, -192, 22],
        ],
        [114, -190],
        [126, -150],
        40,
      ),
      lw('M-92 -128Q-96 -184 -62 -214', 0.6),
      lw('M-20 -228Q24 -232 54 -214', 0.6),
    ),
    pc('earF', 'earF', 2, ...ear(0, -176, 24, 28, 14)),
    pc('cheekF', 'head', 3, el('base', 116, -96, 30, 34, 0)),
    pc(
      'feet',
      'legBN',
      3,
      el('base', -40, -13, 30, 13),
      el('base', 36, -13, 30, 13),
      lw('M56 -22L58 -4', 0.6),
      lw('M44 -24L46 -4', 0.6),
    ),
    px('body', 'body', 4, fur, ci('base', -4, -98, 86)),
    pc('ear', 'earN', 5, ...ear(40, -170, 24, 28, 30)),
    px(
      'cheek',
      'head',
      6,
      { ...fur, role: 'hook' },
      el('base', 66, -64, 56, 48, 8),
      sub(tuft('base', [50, -24], [48, -8], 3, 36), 0.45),
      ...kernels([
        [112, -92, 30],
        [104, -86, 70],
      ]),
    ),
    px(
      'face',
      'head',
      7,
      fur,
      sub(el('base', 98, -118, 24, 17, 10), 0.5),
      sub(el('extra', 118, -116, 9, 7.5), 0.4),
      lw('M112 -106Q104 -102 96 -106', 0.6),
    ),
    pc(
      'paws',
      'legFN',
      8,
      sub(el('base', 108, -64, 13, 16, 10), 0.5),
      sub(el('base', 100, -40, 13, 16, 10), 0.5),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [46, -130],
      [76, -128],
    ],
    size: 30,
  },
  head: [44, -118],
  mouth: [108, -100],
  center: [0, -98],
  motion: motion('bob', 'slam', 0.45, 0.035),
  anatomy: ['legs', 'tail', 'jaws', 'hands'],
  hook: 'both grain-stuffed cheeks bulging past the face, paws pressed to them, under a tail as big as the body arching overhead',
  batch: 'P13',
  k: 0.8,
  dx: -2,
});

export default {
  provenance: provenance('content/families/snugcheek/brief.ts', 'P13', 1),
  arts: [snugcheek, stashcheek],
} satisfies FormArtModule;
