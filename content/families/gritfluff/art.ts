import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'gritfluff';
/** Sand-gold down and plumage, umber speckle and belly band, slate beak and breast, cream face. */
const palette = { base: '#E0A82E', second: '#4A2E22', accent: '#7C93A8', extra: '#F5ECD2' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];

/** A short feathered leg with an umber foot of three short toes. */
const leg = (hip: XY, ankle: XY, r: number) => [
  ca('base', hip[0], hip[1], ankle[0], ankle[1], r, r * 0.8),
  sub(el('second', ankle[0] + r * 0.6, -r * 0.75, r * 1.6, r * 0.7), 0.5),
  lw(`M${ankle[0] + r * 0.2} ${-r * 1.1}L${ankle[0] + r * 0.3} 0`, 0.6),
  lw(`M${ankle[0] + r * 1.1} ${-r * 1.1}L${ankle[0] + r * 1.2} 0`, 0.6),
];

/** A short stout cone beak with a seam, tip at (x, y). */
const beak = (x: number, y: number, s: number) => [
  sub(po('accent', x - 22 * s, y - 12 * s, x, y + 1 * s, x - 22 * s, y + 11 * s), 0.5),
  lw(`M${x - 20 * s} ${y + 1 * s}L${x - 3 * s} ${y + 1 * s}`, 0.6),
];

const gritfluff = form({
  id: 'gritfluff',
  family,
  plan: 'round',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    pc('legF', 'legBN', 1, ...leg([-30, -34], [-34, -12], 11)),
    px(
      'wingF',
      'earF',
      2,
      { ...fur, role: 'hook' },
      ...feathers('base', [-24, -134], 230, 258, 3, 84, 28, { shrink: 0.25 }),
    ),
    px(
      'body',
      'body',
      3,
      {
        ...fur,
        marking: { kind: 'spots', fill: 'second', n: 12, size: 0.05, seed: 3, area: [0, 0, 1, 0.62] },
      },
      pa(
        'base',
        'M-96 -58C-100 -122 -54 -164 0 -164C56 -164 92 -128 92 -72C92 -36 72 -14 40 -14L-64 -14C-86 -16 -96 -34 -96 -58Z',
      ),
      sub(tuft('base', [-92, -66], [-122, -54], 3, 30), 0.45),
      sub(tuft('base', [-84, -112], [-114, -122], 3, 28), 0.45),
    ),
    pc('legN', 'legFN', 4, ...leg([22, -34], [26, -12], 12)),
    px(
      'head',
      'head',
      5,
      fur,
      ci('base', 52, -150, 46),
      sub(tuft('base', [36, -190], [26, -222], 3, 28), 0.45),
      mk(pa('extra', 'M56 -170C78 -176 98 -164 98 -146C98 -126 80 -116 62 -120C70 -134 66 -152 56 -170Z')),
      mk(pa('second', 'M30 -186C40 -194 56 -196 66 -192C56 -186 44 -184 30 -186Z')),
      ...beak(118, -142, 1),
    ),
    px(
      'wing',
      'earN',
      6,
      { ...fur, role: 'hook' },
      ...feathers('base', [-8, -104], 176, 206, 3, 124, 34, { shrink: 0.3, bend: -4 }),
      lw('M-30 -110Q-70 -116 -110 -110', 0.7),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [66, -154],
      [84, -156],
    ],
    size: 22,
  },
  head: [52, -150],
  mouth: [112, -140],
  center: [-4, -88],
  motion: motion('bob', 'pounce', 0.6, 0.04),
  anatomy: ['legs', 'beak', 'wings'],
  hook: 'stubby downy wing nubs held out from a round gravel-speckled down ball',
  batch: 'P05',
  k: 0.92,
  dx: 6,
});

const gritgrouse = form({
  id: 'gritgrouse',
  family,
  plan: 'round',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'wingF',
      'earF',
      0,
      fur,
      ...feathers('base', [6, -118], 236, 262, 3, 120, 30, { shrink: 0.2, bend: 4 }),
    ),
    pc('legF', 'legBN', 1, ...leg([-26, -46], [-30, -14], 13)),
    px(
      'tail',
      'legBN',
      2,
      fur,
      lf('base', -60, -96, -168, -126, 34, 4),
      sub(lf('second', -120, -112, -168, -126, 16, 2), 0.45),
      ca('second', -150, -122, -196, -146, 9, 8),
    ),
    px(
      'body',
      'body',
      3,
      {
        ...fur,
        belly: { fill: 'second', depth: 0.22 },
        marking: { kind: 'spots', fill: 'second', n: 9, size: 0.07, seed: 5, area: [0, 0, 0.8, 0.5] },
      },
      pa(
        'base',
        'M-108 -104C-96 -134 -40 -140 20 -132C70 -126 104 -110 104 -78C104 -46 72 -30 20 -30L-40 -30C-84 -32 -112 -60 -108 -104Z',
      ),
    ),
    pc('legN', 'legFN', 4, ...leg([16, -48], [20, -14], 14)),
    px(
      'head',
      'head',
      5,
      fur,
      ca('base', 60, -104, 92, -150, 30, 26),
      ci('base', 98, -164, 30),
      mk(
        pa(
          'extra',
          'M96 -178C114 -180 128 -170 128 -156C128 -140 112 -136 100 -140C106 -152 104 -166 96 -178Z',
        ),
      ),
      lw('M66 -132Q90 -118 114 -132', 1.2),
      ...beak(150, -160, 1.05),
    ),
    px(
      'wing',
      'earN',
      6,
      { ...fur, role: 'hook' },
      ...feathers('base', [30, -112], 212, 252, 4, 156, 36, { shrink: 0.25, bend: -6 }),
      lw('M14 -134Q-10 -170 -36 -206', 0.7),
      lw('M6 -120Q-30 -140 -66 -160', 0.7),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [104, -170],
      [122, -172],
    ],
    size: 29,
  },
  head: [98, -164],
  mouth: [146, -160],
  center: [-10, -84],
  motion: motion('bob', 'slam', 0.45, 0.03),
  anatomy: ['legs', 'beak', 'wings', 'tail'],
  hook: 'one long pointed wing raised half-open, a needle pin tail swept up behind, a dark water-soaked belly band',
  batch: 'P05',
  k: 0.66,
  dx: 12,
});

export default {
  provenance: provenance('content/families/gritfluff/brief.ts', 'P05', 2),
  arts: growingStages([gritfluff, gritgrouse], ['gritruff', 4, 0.9996, 0, 0, 's']),
} satisfies FormArtModule;
