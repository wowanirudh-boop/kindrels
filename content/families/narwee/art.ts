import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, ln, lw, motion, pa, pc, po, provenance, px, tube } from '../../art/plans/kit';

const family = 'narwee';
/** Sea blue with a pale belly; the ice of tusk and spire in pale cyan. */
const palette = { base: '#4F8FBF', second: '#EAF4F7', accent: '#7FE0F5' };
const ice = { surface: 'glossy' } as const;

const narwee = form({
  id: 'narwee',
  family,
  plan: 'swimmer',
  cls: 's',
  palette,
  pieces: [
    pc('fluke', 'tail2', 1, po('base', -70, -64, -114, -100, -100, -62, -114, -22)),
    px(
      'tusk',
      'crest',
      1,
      { ...ice, role: 'hook' },
      ca('accent', 54, -108, 112, -154, 13, 5),
      lw('M70 -128L80 -114', 0.8),
      lw('M86 -140L94 -127', 0.8),
    ),
    px(
      'body',
      'body',
      2,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.34 } },
      el('base', -4, -74, 84, 70),
    ),
    px('fin', 'wingN', 3, { surface: 'glossy' }, lf('base', -6, -46, -44, -10, 30, 6)),
    pc('face', 'head', 4, ln('M54 -56Q64 -49 75 -56')),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [38, -90],
      [62, -92],
    ],
    size: 24,
    iris: 'accent',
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
    px(
      'spire',
      'crest',
      2,
      { ...ice, role: 'hook' },
      po('accent', 60, -130, 76, -140, 104, -212, 96, -238, 78, -218, 48, -144),
      lw('M62 -136L88 -214', 0.8),
      lw('M66 -170L84 -168', 0.7),
    ),
    px(
      'body',
      'body',
      3,
      {
        surface: 'glossy',
        belly: { fill: 'second', depth: 0.3 },
        marking: { kind: 'dapples', fill: 'second', n: 5, size: 0.07, seed: 4, area: [0.1, 0.1, 0.75, 0.55] },
      },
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
    ),
    px('fin', 'wingN', 4, { surface: 'glossy' }, lf('base', 14, -48, -26, -6, 32, 8)),
    pc('face', 'head', 5, ln('M96 -64Q106 -58 117 -64')),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [80, -100],
      [100, -102],
    ],
    size: 22,
    iris: 'accent',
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
  provenance: provenance('content/families/narwee/brief.ts', 'pilot-a-v2', 2),
  arts: [narwee, spirewhal],
} satisfies FormArtModule;
