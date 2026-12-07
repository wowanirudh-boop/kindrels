import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  feathers,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'yonderwing';
/** Sky-teal plumage, cloud-white face and breast, horn-gold beak and legs, storm-navy feather bands. */
const palette = { base: '#5FA8C8', second: '#EEF6F8', accent: '#E8B04A', extra: '#2B3F66' };

/** A tail streamer: a long curved feather with a shaft, its tip banded in storm navy. */
const streamer = (x1: number, y1: number, x2: number, y2: number, w: number, bend: number): Prim[] => [
  sub(lf('base', x1, y1, x2, y2, w, bend), 0.45),
  sub(lf('extra', x1 + (x2 - x1) * 0.74, y1 + (y2 - y1) * 0.74, x2, y2, w * 0.8, bend * 0.25), 0.4),
  lw(
    `M${x1} ${y1}Q${(x1 + x2) / 2 + bend * 0.4} ${(y1 + y2) / 2 + bend * 0.6} ${x1 + (x2 - x1) * 0.72} ${y1 + (y2 - y1) * 0.72}`,
    0.6,
  ),
];

/** A scaly bird leg: feathered thigh, horn-gold shank and toes, storm-navy talons. */
const leg = (hip: [number, number], knee: [number, number], ankle: [number, number]) => [
  ...limb({
    hip,
    knee,
    ankle,
    thigh: 20,
    shin: 11,
    fill: 'accent',
    foot: 'sole',
    footLen: 40,
    toes: 3,
    claws: 'extra',
    haunch: false,
  }),
  sub(tuft('base', [hip[0] - 4, hip[1] - 8], [knee[0] - 4, knee[1] + 6], 3, 34), 0.45),
];

const yonderwing = form({
  id: 'yonderwing',
  family,
  plan: 'avian',
  batch: 'p15',
  cls: 'xl',
  palette,
  surface: 'fur',
  pieces: [
    // The far wing, raised behind the body.
    pc(
      'wingF',
      'wingF',
      1,
      pa('base', 'M6 -150Q-6 -206 -26 -236Q-50 -206 -76 -176Q-52 -168 -30 -146Z'),
      lw('M-24 -226L-40 -184', 0.6),
    ),
    px(
      'tail',
      'tail1',
      1,
      { role: 'hook' },
      ...streamer(-8, -92, -120, -100, 24, 12),
      ...streamer(-12, -74, -126, -66, 24, 12),
      ...streamer(-8, -56, -116, -30, 24, 12),
    ),
    pc('legF', 'legFN', 2, ...leg([-4, -60], [-16, -38], [-10, -16])),
    px(
      'body',
      'body',
      3,
      {},
      el('base', 6, -104, 50, 64, 24),
      mk(el('second', 30, -100, 26, 48, 22)),
      lw('M22 -128Q32 -122 42 -128', 0.7),
      lw('M18 -104Q30 -96 42 -104', 0.7),
      lw('M16 -80Q28 -72 38 -80', 0.7),
      ca('base', 34, -142, 52, -172, 26, 24),
      mk(ca('second', 46, -140, 62, -168, 12, 12)),
    ),
    pc('leg', 'legFN', 4, ...leg([18, -58], [12, -36], [22, -16])),
    px(
      'wing',
      'wingN',
      5,
      { role: 'feature' },
      // Arm up to the wing bend, the hand sweeping back, primaries trailing down.
      pa(
        'base',
        'M30 -150Q22 -196 -4 -222Q-60 -210 -116 -168Q-100 -156 -84 -160Q-80 -142 -60 -140Q-52 -124 -30 -126Q2 -128 30 -150Z',
      ),
      ...feathers('base', [-20, -186], 170, 140, 3, 70, 20, { shrink: 0.3 }),
      sub(pa('extra', 'M-80 -188Q-100 -178 -116 -168Q-100 -156 -84 -160Q-82 -174 -80 -188Z'), 0.4),
      sub(pa('base', 'M28 -150Q20 -190 -2 -212Q-30 -196 -40 -168Q-8 -176 28 -150Z'), 0.45),
      lw('M-30 -186L-70 -146', 0.6),
      lw('M-14 -178L-40 -130', 0.6),
      ...claws(
        'accent',
        [
          [-2, -220],
          [-10, -216],
        ],
        14,
        -40,
        0.35,
      ),
    ),
    px(
      'crest',
      'crest',
      6,
      { role: 'feature' },
      ...feathers('base', [54, -204], 196, 236, 4, 76, 18, { shrink: 0.4, bend: -8 }),
      ...feathers('second', [56, -206], 204, 228, 2, 50, 12, { shrink: 0.2, bend: -6 }),
    ),
    px(
      'head',
      'head',
      7,
      {},
      ci('base', 66, -186, 30),
      mk(el('second', 74, -176, 22, 18)),
      sub(tuft('base', [48, -164], [40, -148], 3, 24), 0.45),
    ),
    px(
      'beak',
      'jaw',
      8,
      { surface: 'glossy' },
      pa('accent', 'M86 -200Q112 -204 118 -182Q120 -166 108 -160Q110 -172 100 -176Q92 -172 86 -170Z'),
      lw('M88 -182Q100 -182 108 -176', 0.7),
      sub(el('accent', 90, -196, 8, 6), 0.4),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [66, -192],
      [84, -194],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [66, -186],
  mouth: [112, -170],
  center: [6, -104],
  k: 0.96,
  dx: 2,
  dy: -2,
  motion: motion('bob', 'swoop', 0.3, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
  hook: 'long layered sky-teal tail streamers banded in storm navy, behind an ancient bird with clawed fingers on its wing bend',
});

export default {
  provenance: provenance('content/families/yonderwing/brief.ts', 'p15', 1),
  arts: [yonderwing],
} satisfies FormArtModule;
