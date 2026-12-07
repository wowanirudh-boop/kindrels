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
    pc('tail', 'tail1', 1, ca('base', -30, -52, -110, -18, 26, 12)),
    pc('armF', 'armF', 1, ca('base', -24, -164, -50, -110, 16, 13), rr('base', -54, -80, 62, 56, 20)),
    pc('legF', 'legBN', 2, ca('base', -22, -64, -26, -18, 20, 16), el('second', -20, -10, 26, 10)),
    pc(
      'body',
      'body',
      3,
      pa('base', 'M-58 -188C-20 -206 40 -204 62 -184L44 -70C30 -48 -36 -48 -48 -70Z'),
      mk(el('second', 18, -110, 28, 52)),
      ln('M-30 -186Q-50 -130 -32 -70'),
      ln('M2 -196Q-18 -130 -2 -58'),
    ),
    pc('legN', 'legFN', 4, ca('base', 16, -66, 22, -18, 21, 17), el('second', 32, -10, 30, 10)),
    pc(
      'head',
      'head',
      5,
      ci('base', 18, -206, 34),
      mk(el('second', 34, -198, 22, 22)),
      ca('second', 44, -196, 70, -190, 14, 11),
      ci('extra', 72, -190, 10),
      ln('M50 -180Q57 -177 64 -180'),
    ),
    pc(
      'armN',
      'armN',
      6,
      ca('base', 40, -172, 64, -126, 19, 16),
      rr('base', 82, -88, 92, 84, 30, -6),
      mk(rr('accent', 118, -92, 30, 110, 4, -6)),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [26, -212],
      [44, -214],
    ],
    size: 20,
  },
  head: [18, -206],
  mouth: [72, -186],
  center: [0, -126],
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['hands', 'legs', 'tail', 'claws'],
  hook: 'one huge plated fist with red knuckle plates and a brass band',
  k: 0.92,
  dx: -4,
});

export default {
  provenance: provenance('content/families/curlguard/brief.ts'),
  arts: [curlguard, platefist],
} satisfies FormArtModule;
