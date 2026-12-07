import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'quillumen';
/** Ivory-gold plumage, slate legs, bill and flight feathers, gold light in the crest, a navy bill tip. */
const palette = { base: '#F1E3B0', second: '#56688A', accent: '#FFC23A', extra: '#2E3A56' };

/** A stilt leg: a shank with ring scales below a backward ankle, and three long front toes and a hind toe. */
const leg = (
  hip: [number, number],
  ank: [number, number],
  foot: [number, number],
  rings: boolean,
  up = 0,
  d = 1,
) => {
  const [fx, fy] = foot;
  const out = [
    ca('second', hip[0], hip[1], ank[0], ank[1], 8.5, 7),
    ca('second', ank[0], ank[1], fx, fy, 7.5, 7),
    ca('second', fx, fy, fx + 48 * d, fy + up, 7, 7),
    ca('second', fx, fy, fx + 32 * d, fy + 4 + up * 1.3, 7, 7),
    ca('second', fx, fy, fx - 24 * d, fy + 2 - up * 0.3, 7, 7),
  ];
  if (rings)
    for (let i = 1; i <= 4; i++) {
      const t = i / 5;
      const x = ank[0] + (fx - ank[0]) * t;
      const y = ank[1] + (fy - ank[1]) * t;
      out.push(lw(`M${x - 7} ${y - 1}L${x + 7} ${y + 1}`, 0.6));
    }
  return out;
};

const quillumen = form({
  id: 'quillumen',
  family,
  plan: 'wader',
  cls: 'colossal',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...leg([-10, -140], [30, -104], [40, -62], false, 22)),
    pc('tail', 'tail1', 2, ...feathers('second', [-70, -148], 160, 182, 3, 58, 24, { line: 0.4 })),
    px(
      'crest',
      'crest',
      3,
      { surface: 'glossy', role: 'hook' },
      pa('accent', 'M54 -254L-56 -192Q-90 -262 -24 -320Z'),
      ...feathers('accent', [54, -254], 146, 220, 5, 118, 17, { line: 0.4 }),
      ...feathers('base', [54, -254], 138, 232, 6, 94, 24, { line: 0.45 }),
      lw('M16 -226Q10 -264 30 -284', 0.7),
      lw('M-12 -220Q-20 -274 6 -310', 0.7),
    ),
    px(
      'body',
      'body',
      4,
      { surface: 'fur' },
      el('base', -20, -158, 58, 32, -16),
      sub(tuft('base', [26, -176], [36, -132], 5, 26), 0.45),
    ),
    pc('legs', 'legFN', 5, ...leg([4, -140], [16, -84], [4, -10], true)),
    px(
      'wing',
      'wingN',
      6,
      { surface: 'fur', role: 'feature' },
      ...feathers('second', [-24, -166], 162, 182, 4, 104, 22, { line: 0.4 }),
      ...feathers('base', [-4, -170], 160, 186, 4, 80, 28, { line: 0.45 }),
      sub(lf('base', 14, -172, -44, -156, 40, -6), 0.5),
      lw('M6 -172Q-14 -160 -36 -158', 0.6),
    ),
    px(
      'head',
      'head',
      7,
      { surface: 'fur' },
      pa(
        'base',
        tube([
          [20, -170, 15],
          [56, -198, 11],
          [44, -228, 10],
          [60, -250, 12],
        ]),
      ),
      ci('base', 66, -252, 18),
      po('second', 74, -264, 146, -246, 74, -240),
      sub(po('extra', 120, -252, 146, -246, 120, -242), 0.45),
      lw('M80 -251L138 -246', 0.8),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [64, -258],
      [78, -259],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [66, -252],
  mouth: [146, -246],
  center: [-18, -158],
  motion: motion('bob', 'strike', 0.25, 0.02),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a crest of long plumes fanned like a lighthouse lens, with gold light rays between them',
  k: 0.72,
  dx: -4,
  dy: -2,
});

export default {
  provenance: provenance('content/families/quillumen/brief.ts', 'P07', 1),
  arts: [quillumen],
} satisfies FormArtModule;
