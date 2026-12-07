import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, ln, mk, motion, pa, pc, po, provenance, tube } from '../../art/plans/kit';

const family = 'narwee';
const palette = { base: '#4F8FBF', second: '#EAF4F7', accent: '#7FE0F5' };

const narwee = form({
  id: 'narwee',
  family,
  plan: 'swimmer',
  cls: 's',
  palette,
  pieces: [
    pc('fluke', 'tail2', 1, po('base', -70, -64, -114, -100, -100, -62, -114, -22)),
    pc(
      'tusk',
      'crest',
      1,
      ca('accent', 54, -108, 108, -150, 13, 5),
      ln('M72 -128L80 -114'),
      ln('M88 -140L94 -128'),
    ),
    pc('body', 'body', 2, el('base', -4, -74, 84, 70), mk(el('second', 16, -26, 74, 34))),
    pc('fin', 'wingN', 3, lf('base', -6, -46, -42, -12, 30, 6)),
    pc('face', 'head', 4, ln('M54 -56Q64 -49 75 -56')),
  ],
  eyes: {
    style: 'round',
    at: [
      [36, -90],
      [62, -92],
    ],
    size: 28,
  },
  head: [40, -80],
  mouth: [70, -54],
  center: [-4, -74],
  motion: motion('swim', 'lunge', 0.5, 0.04),
  anatomy: ['fins', 'tail', 'noLegs', 'horns'],
  hook: 'a short grooved ice tusk on a round whale calf',
});

const spirewhal = form({
  id: 'spirewhal',
  family,
  plan: 'swimmer',
  cls: 'xl',
  palette,
  pieces: [
    pc('fluke', 'tail2', 1, po('base', -104, -128, -126, -186, -96, -160, -70, -184, -84, -126)),
    pc(
      'spire',
      'crest',
      2,
      po('accent', 60, -130, 76, -140, 104, -212, 96, -238, 78, -218, 48, -144),
      ln('M62 -136L88 -214'),
    ),
    pc(
      'body',
      'body',
      3,
      pa(
        'base',
        tube([
          [-92, -124, 14],
          [-82, -82, 26],
          [-50, -56, 40],
          [0, -48, 46],
          [50, -60, 48],
          [80, -92, 44],
        ]),
      ),
      ci('base', 80, -92, 44),
      mk(el('second', 20, -14, 96, 30, -4)),
    ),
    pc('fin', 'wingN', 4, lf('base', 14, -48, -26, -6, 32, 8)),
    pc('face', 'head', 5, ln('M96 -64Q106 -58 117 -64')),
  ],
  eyes: {
    style: 'round',
    at: [
      [78, -100],
      [100, -102],
    ],
    size: 22,
  },
  head: [80, -92],
  mouth: [112, -62],
  center: [0, -60],
  motion: motion('swim', 'slam', 0.3, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'horns'],
  hook: 'a tall faceted ice spire rising from the brow',
  k: 0.96,
  dx: -2,
});

export default {
  provenance: provenance('content/families/narwee/brief.ts'),
  arts: [narwee, spirewhal],
} satisfies FormArtModule;
