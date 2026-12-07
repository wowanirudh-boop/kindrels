import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, ln, mk, motion, pa, pc, provenance, rr } from '../../art/plans/kit';

const family = 'curlguard';
const palette = { base: '#5B6770', second: '#D8B48A', accent: '#E0A23A' };

const curlguard = form({
  id: 'curlguard',
  family,
  plan: 'biped',
  cls: 's',
  palette,
  pieces: [
    pc('feet', 'legFN', 1, el('second', -44, -14, 32, 14), el('second', 34, -14, 32, 14)),
    pc(
      'body',
      'body',
      2,
      ci('base', -8, -112, 94),
      ln('M-34 -198Q-112 -130 -60 -34'),
      ln('M14 -204Q-62 -132 -6 -20'),
    ),
    pc('tail', 'tail1', 3, pa('base', 'M-86 -150C-96 -230 30 -250 70 -176C40 -196 -30 -214 -56 -142Z'), ci('accent', 68, -178, 14)),
    pc('head', 'head', 4, el('second', 62, -112, 42, 46), ca('second', 72, -98, 116, -88, 22, 10)),
    pc('fists', 'armN', 5, rr('accent', 52, -56, 26, 34, 10), ci('second', 74, -58, 24), ci('second', 40, -46, 22)),
  ],
  eyes: { style: 'round', at: [[70, -122], [92, -124]], size: 20 },
  head: [64, -112],
  mouth: [118, -86],
  center: [-8, -112],
  motion: motion('bob', 'slam', 0.5, 0.03),
  anatomy: ['hands', 'legs', 'tail', 'claws'],
  hook: 'a plated ball with only a face and two fists showing',
});

const platefist = form({
  id: 'platefist',
  family,
  plan: 'biped',
  cls: 'm',
  palette,
  pieces: [
    pc('tail', 'tail1', 1, ca('base', -30, -56, -104, -16, 30, 14)),
    pc('armF', 'armF', 1, ca('base', -6, -150, -36, -104, 14), ci('base', -44, -84, 32)),
    pc('legF', 'legBN', 2, ca('base', -18, -70, -26, -18, 18)),
    pc(
      'body',
      'body',
      3,
      el('base', 0, -122, 56, 72),
      mk(el('second', 34, -112, 30, 56)),
      ln('M-30 -180Q-60 -124 -32 -66'),
      ln('M0 -190Q-30 -124 -2 -56'),
    ),
    pc('legN', 'legFN', 4, ca('base', 16, -70, 20, -19, 19)),
    pc('head', 'head', 5, ca('second', 34, -182, 100, -170, 20, 9), ci('base', 14, -198, 36), mk(el('second', 40, -184, 30, 28))),
    pc('armN', 'armN', 6, ca('base', 30, -152, 54, -110, 16), rr('base', 72, -88, 92, 84, 28, -8), mk(rr('accent', 110, -92, 24, 110, 4, -8))),
  ],
  eyes: { style: 'keen', at: [[30, -200], [50, -202]], size: 18 },
  head: [14, -198],
  mouth: [96, -178],
  center: [0, -122],
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['hands', 'legs', 'tail', 'claws'],
  hook: 'huge plated fists with brass knuckle bands',
  k: 0.96,
  dx: -6,
});

export default {
  provenance: provenance('content/families/curlguard/brief.ts'),
  arts: [curlguard, platefist],
} satisfies FormArtModule;
