import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, ln, mk, motion, pa, pc, provenance } from '../../art/plans/kit';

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
      ci('extra', -92, -196, 13),
      ci('extra', 96, -186, 11),
      ci('extra', -110, -160, 9),
    ),
    pc(
      'flames',
      'crest',
      1,
      pa(
        'accent',
        'M-66 -132Q-82 -184 -46 -214Q-40 -182 -18 -176Q-18 -224 8 -252Q28 -214 24 -180Q40 -190 54 -218Q80 -178 66 -132Z',
      ),
      mk(pa('second', 'M-22 -150Q-24 -186 6 -222Q30 -186 24 -150Z')),
    ),
    pc('arms', 'legFN', 2, ca('base', -78, -78, -112, -56, 17, 14), ca('base', 78, -84, 112, -66, 17, 14)),
    pc('bubbles', 'tail1', 2, ci('base', -84, -24, 24), ci('base', 88, -20, 20)),
    pc(
      'body',
      'body',
      3,
      pa('base', 'M-92 0C-108 -70 -76 -168 0 -168C76 -168 108 -70 92 0Z'),
      mk(el('second', 14, -40, 64, 42)),
      mk(pa('extra', 'M12 -100Q34 -96 58 -102Q54 -74 34 -74Q16 -74 12 -100Z')),
      mk(ci('extra', -56, -60, 11)),
    ),
  ],
  eyes: {
    style: 'oval',
    at: [
      [10, -126],
      [54, -128],
    ],
    size: 34,
    iris: 'extra',
  },
  head: [30, -120],
  mouth: [34, -92],
  center: [0, -84],
  k: 0.92,
  motion: motion('pulse', 'slam', 0.4, 0.04),
  anatomy: ['noLegs', 'hands'],
  hook: 'a boiling sulphur body with a crown of fire, a violet steaming mouth and stubby arms',
});

export default {
  provenance: provenance('content/families/brimbub/brief.ts'),
  arts: [brimbub, brimboil],
} satisfies FormArtModule;
