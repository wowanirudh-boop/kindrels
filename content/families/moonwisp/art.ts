import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  earLeaf,
  el,
  form,
  ln,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'moonwisp';
/** Pale periwinkle fur, moon-white mist (ghost cue), moon-gold glow rings, indigo ear insides. */
const palette = { base: '#A9B4E0', second: '#EEF0FB', accent: '#FFE28A', extra: '#4B4A8E' };

/** A long finger from (x, y) to (tx, ty) ending in a round disc pad. */
const finger = (x: number, y: number, tx: number, ty: number) => [
  sub(ca('base', x, y, tx, ty, 6, 5.8)),
  sub(ci('second', tx, ty, 7), 0.4),
];

/** A tattered mist shin: a strand fading from the knee into ragged points. */
const mist = (kx: number, ky: number, ex: number, ey: number, w: number) =>
  tuft('second', [kx, ky], [ex, ey], 3, w);

const moonwisp = form({
  id: 'moonwisp',
  family,
  plan: 'hopper',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      {},
      pa(
        'base',
        tube([
          [-20, -72, 8],
          [-54, -70, 7],
          [-80, -54, 6.5],
          [-90, -30, 6.5],
        ]),
      ),
      sub(tuft('second', [-90, -36], [-118, -2], 3, 22), 0.45),
    ),
    px('legsF', 'legBF', 1, {}, el('base', -24, -62, 30, 22, -30), mist(-10, -48, -56, -4, 24)),
    px(
      'armF',
      'legFF',
      2,
      {},
      ca('base', -6, -120, 4, -92, 9, 8),
      ...finger(4, -92, 20, -110),
      ...finger(6, -90, 26, -100),
    ),
    px(
      'body',
      'body',
      3,
      {},
      el('base', 4, -96, 40, 50, 6),
      mk(el('second', 22, -92, 20, 34, 6)),
      sub(tuft('base', [6, -128], [24, -112], 4, 40), 0.45),
      sub(tuft('base', [-30, -96], [-46, -82], 3, 26), 0.45),
    ),
    px(
      'leg',
      'legBN',
      4,
      {},
      el('base', 2, -60, 40, 26, -28),
      lw('M-26 -48Q0 -40 30 -66', 0.6),
      mist(20, -50, -24, -2, 28),
    ),
    px(
      'arm',
      'legFN',
      5,
      {},
      ca('base', 30, -118, 40, -84, 11, 9),
      ...finger(40, -84, 62, -112),
      ...finger(42, -82, 70, -98),
      ...finger(42, -80, 68, -82),
    ),
    px(
      'ears',
      'earF',
      2,
      {},
      ...earLeaf('base', 'extra', [-16, -196], [-60, -248], 40, -6),
      ...earLeaf('base', 'extra', [44, -204], [82, -250], 40, 6),
    ),
    px(
      'head',
      'head',
      6,
      {},
      el('base', 20, -168, 46, 46),
      mk(el('second', 21, -162, 38, 36)),
      sub(tuft('base', [20, -206], [24, -226], 3, 34), 0.45),
      sub(tuft('base', [-12, -136], [-30, -116], 4, 30), 0.45),
      sub(tuft('base', [50, -136], [64, -118], 4, 26), 0.45),
      ...muzzle('base', 22, -140, 11, 8, { nose: 'extra', mouth: false }),
      ln('M14 -130Q22 -126 30 -130'),
    ),
    px(
      'rings',
      'head',
      7,
      { role: 'hook' },
      sub(ci('second', -10, -172, 31), 0.3),
      sub(ci('second', 52, -172, 31), 0.3),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [
      [-10, -172],
      [52, -172],
    ],
    size: 46,
    iris: 'accent',
  },
  head: [14, -170],
  mouth: [26, -132],
  center: [4, -96],
  motion: motion('hover', 'pounce', 0.45, 0.04),
  anatomy: ['legs', 'jaws', 'hands', 'tail', 'floating'],
  hook: 'twin enormous glowing moon eyes ringed in moon-white halos',
  batch: 'P09',
  k: 0.92,
  dx: 6,
});

export default {
  provenance: provenance('content/families/moonwisp/brief.ts', 'P09', 1),
  arts: [moonwisp],
} satisfies FormArtModule;
