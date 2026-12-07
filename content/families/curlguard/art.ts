import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, ln, mk, motion, pa, pc, provenance, rr } from '../../art/plans/kit';

const family = 'curlguard';
const palette = { base: '#6B86A6', second: '#F0DDBE', accent: '#E4553A', extra: '#F2B33D' };

const curlguard = form({
  id: 'curlguard',
  family,
  plan: 'biped',
  cls: 's',
  palette,
  pieces: [
    pc('feet', 'legFN', 1, el('second', -50, -12, 30, 12), el('second', 18, -12, 30, 12)),
    pc('tail', 'tail1', 1, pa('base', 'M-80 -60C-130 -80 -128 -170 -70 -184C-96 -150 -96 -100 -50 -76Z')),
    pc(
      'body',
      'body',
      2,
      ci('base', -16, -96, 86),
      ln('M-60 -170Q-110 -110 -70 -30'),
      ln('M-20 -180Q-74 -110 -30 -16'),
    ),
    pc(
      'head',
      'head',
      3,
      ci('base', 50, -132, 54),
      mk(el('second', 72, -118, 38, 42)),
      ca('second', 88, -112, 118, -104, 18, 13),
      ci('extra', 120, -104, 11),
      ln('M92 -92Q100 -88 108 -92'),
      ln('M46 -164L94 -154'),
    ),
    pc(
      'fists',
      'armN',
      4,
      ci('base', 62, -60, 24),
      ci('base', 98, -70, 21),
      mk(ci('accent', 82, -56, 18)),
      mk(ci('accent', 114, -66, 16)),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [58, -142],
      [82, -145],
    ],
    size: 26,
  },
  head: [50, -132],
  mouth: [118, -100],
  center: [-16, -96],
  motion: motion('bob', 'slam', 0.5, 0.03),
  anatomy: ['hands', 'legs', 'tail', 'claws'],
  hook: 'a plated ball with two red fists raised in guard',
  k: 0.94,
  dx: -2,
});

const platefist = form({
  id: 'platefist',
  family,
  plan: 'biped',
  cls: 'm',
  palette,
  pieces: [
    pc('tail', 'tail1', 1, ca('base', -40, -62, -94, -30, 18, 10)),
    pc(
      'armF',
      'armF',
      1,
      ca('base', -22, -176, 60, -170, 16, 14),
      rr('base', 94, -178, 48, 46, 16, -6),
      mk(rr('accent', 112, -180, 18, 42, 4, -6)),
    ),
    pc('legF', 'legBN', 2, ca('base', -30, -82, -42, -22, 20, 16), el('second', -40, -12, 26, 10)),
    pc(
      'body',
      'body',
      3,
      el('base', -6, -124, 56, 74),
      mk(el('second', 16, -118, 30, 48)),
      ln('M-44 -170Q-6 -150 40 -164'),
      ln('M-54 -128Q-8 -108 44 -124'),
    ),
    pc('legN', 'legFN', 4, ca('base', 18, -82, 34, -22, 22, 17), el('second', 46, -12, 30, 11)),
    pc(
      'head',
      'head',
      5,
      ci('base', 10, -206, 38),
      el('second', 40, -196, 24, 17),
      ci('extra', 62, -198, 9),
      ln('M38 -182Q46 -179 54 -183'),
      ln('M6 -228L32 -218'),
    ),
    pc(
      'armN',
      'armN',
      6,
      ca('base', 26, -160, 70, -120, 18, 15),
      rr('base', 96, -118, 56, 52, 18, -6),
      mk(rr('accent', 116, -120, 20, 48, 4, -6)),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [10, -210],
      [30, -212],
    ],
    size: 20,
  },
  head: [10, -206],
  mouth: [56, -184],
  center: [0, -124],
  k: 0.95,
  dx: -4,
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['hands', 'legs', 'tail', 'claws'],
  hook: 'two plated fists raised in guard, with red knuckle plates',
});

export default {
  provenance: provenance('content/families/curlguard/brief.ts'),
  arts: [curlguard, platefist],
} satisfies FormArtModule;
