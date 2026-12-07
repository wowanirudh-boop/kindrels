import type { FormArtModule } from '../../../src/contracts/art';
import { ci, el, form, ln, mk, motion, pa, pc, provenance } from '../../art/plans/kit';

const family = 'brimbub';
const palette = { base: '#EDB82E', second: '#FFF6D6', accent: '#E2552B', extra: '#8E4FB0' };

/** A teardrop flame with its tip at (x, y), height h, leaning by `lean`. */
const flame = (x: number, y: number, h: number, lean: number) =>
  pa(
    'accent',
    `M${x - h * 0.28} ${y + h}C${x - h * 0.4} ${y + h * 0.5} ${x - lean * 0.2} ${y + h * 0.3} ${x} ${y}C${x + lean + h * 0.3} ${y + h * 0.4} ${x + h * 0.4} ${y + h * 0.7} ${x + h * 0.28} ${y + h}Z`,
  );

const brimbub = form({
  id: 'brimbub',
  family,
  plan: 'blob',
  cls: 'xs',
  palette,
  pieces: [
    pc(
      'fumes',
      'crest',
      1,
      ci('extra', -84, -150, 14),
      ci('extra', -104, -116, 10),
      ci('extra', -70, -190, 11),
    ),
    pc('flame', 'crest', 1, flame(4, -230, 66, 10)),
    pc('bubbleB', 'tail1', 2, ci('base', -52, -50, 50)),
    pc('bubbleF', 'legFN', 2, ci('base', 56, -40, 40)),
    pc(
      'body',
      'body',
      3,
      ci('base', 2, -92, 82),
      mk(el('second', 18, -50, 56, 34)),
      ln('M26 -70Q37 -61 49 -70'),
    ),
  ],
  eyes: {
    style: 'oval',
    at: [
      [10, -106],
      [46, -108],
    ],
    size: 36,
    iris: 'extra',
  },
  head: [10, -100],
  mouth: [38, -66],
  center: [0, -80],
  motion: motion('pulse', 'slam', 0.6, 0.05),
  anatomy: ['noLegs'],
  hook: 'a cluster of three sulphur bubbles with a flame curl on top',
});

const brimboil = form({
  id: 'brimboil',
  family,
  plan: 'blob',
  cls: 'm',
  palette,
  pieces: [
    pc(
      'fumes',
      'crest',
      1,
      ci('extra', -100, -150, 13),
      ci('extra', 104, -150, 11),
      ci('extra', 96, -186, 9),
    ),
    pc('flames', 'crest', 1, flame(-24, -234, 84, -10), flame(50, -226, 76, 10)),
    pc('bubbles', 'tail1', 2, ci('base', -60, -118, 36), ci('base', 12, -138, 44), ci('base', 74, -108, 32)),
    pc(
      'body',
      'body',
      3,
      pa('base', 'M-118 0C-122 -74 -80 -122 4 -122C82 -122 122 -74 118 0Z'),
      mk(el('second', 24, -20, 90, 40)),
      mk(ci('extra', -78, -50, 13)),
      mk(ci('extra', -54, -82, 9)),
      ln('M30 -40Q48 -30 68 -40'),
    ),
  ],
  eyes: {
    style: 'oval',
    at: [
      [26, -76],
      [64, -78],
    ],
    size: 32,
    iris: 'extra',
  },
  head: [40, -90],
  mouth: [46, -48],
  center: [0, -70],
  motion: motion('pulse', 'slam', 0.4, 0.04),
  anatomy: ['noLegs'],
  hook: 'a boiling sulphur dome crowned with bubbles and flames',
});

export default {
  provenance: provenance('content/families/brimbub/brief.ts'),
  arts: [brimbub, brimboil],
} satisfies FormArtModule;
