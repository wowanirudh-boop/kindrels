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
  sub(ca('base', x, y, tx, ty, 5.5, 5)),
  sub(ci('second', tx, ty, 7), 0.4),
];

/** A tattered mist shin: a strand fading from the knee into ragged points. */
const mist = (kx: number, ky: number, ex: number, ey: number, w: number) =>
  tuft('second', [kx, ky], [ex, ey], 4, w, false);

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
      pa('base', tube([[-24, -70, 7], [-62, -84, 6], [-88, -124, 5.5], [-92, -168, 5.5]])),
      sub(tuft('second', [-92, -160], [-102, -214], 5, 26), 0.45),
    ),
    px('legsF', 'legBF', 1, {}, el('base', -24, -62, 30, 22, -30), mist(-6, -48, -28, -6, 30)),
    px('armF', 'legFF', 2, {}, ca('base', -6, -120, 4, -92, 9, 8), ...finger(4, -92, 20, -110), ...finger(6, -90, 26, -100)),
    px(
      'body',
      'body',
      3,
      {},
      el('base', 4, -96, 40, 50, 6),
      mk(el('second', 22, -92, 20, 34, 6)),
      sub(tuft('base', [6, -128], [24, -112], 4, 40), 0.45),
    ),
    px('leg', 'legBN', 4, {}, el('base', 2, -60, 40, 26, -28), lw('M-26 -48Q0 -40 30 -66', 0.6), mist(24, -50, 14, -2, 34)),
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
      5,
      {},
      ...earLeaf('base', 'extra', [-16, -196], [-60, -248], 40, -6),
      ...earLeaf('base', 'extra', [44, -204], [82, -250], 40, 6),
    ),
    px(
      'head',
      'head',
      6,
      {},
      el('base', 14, -170, 54, 48),
      mk(el('second', 20, -166, 44, 38)),
      sub(tuft('base', [-34, -170], [-50, -150], 4, 34), 0.45),
      sub(tuft('base', [62, -170], [76, -150], 4, 30), 0.45),
      ...muzzle('base', 26, -140, 10, 7, { nose: 'extra', mouth: false }),
      ln('M18 -130Q26 -126 34 -130'),
    ),
    px(
      'rings',
      'eyes',
      7,
      { role: 'hook' },
      sub(ci('accent', -6, -170, 27), 0.5),
      sub(ci('accent', 50, -170, 27), 0.5),
    ),
  ],
  eyes: { style: 'wide', at: [[-6, -170], [50, -170]], size: 40, iris: 'accent' },
  head: [14, -170],
  mouth: [26, -132],
  center: [4, -96],
  motion: motion('hover', 'pounce', 0.45, 0.04),
  anatomy: ['legs', 'jaws', 'hands', 'tail', 'floating'],
  hook: 'twin enormous moon eyes ringed in glow',
  batch: 'P09',
  k: 0.92,
  dx: 6,
});

export default {
  provenance: provenance('content/families/moonwisp/brief.ts', 'P09', 1),
  arts: [moonwisp],
} satisfies FormArtModule;
