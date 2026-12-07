import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, feathers, form, lf, lw, motion, pa, pc, po, provenance, px, sub, tube, tuft } from '../../art/plans/kit';

const family = 'quillumen';
/** Ivory-gold plumage, slate legs, bill and flight feathers, gold light in the crest, a navy bill tip. */
const palette = { base: '#F1E3B0', second: '#56688A', accent: '#FFC23A', extra: '#2E3A56' };

/** A stilt leg: a shank with ring scales below a backward ankle, and three long front toes and a hind toe. */
const leg = (hip: [number, number], ank: [number, number], foot: [number, number], rings: boolean, up = 0, d = 1) => {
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
      pa('accent', 'M52 -240L-62 -176Q-96 -250 -30 -318Z'),
      ...feathers('accent', [52, -240], 146, 222, 5, 136, 17, { line: 0.4 }),
      ...feathers('base', [52, -240], 138, 234, 6, 100, 26, { line: 0.45 }),
      lw('M14 -212Q8 -250 28 -270', 0.7),
      lw('M-14 -206Q-22 -260 4 -296', 0.7),
    ),
    px(
      'body',
      'body',
      4,
      { surface: 'fur' },
      el('base', -18, -158, 66, 36, -16),
      sub(tuft('base', [34, -170], [44, -122], 5, 32), 0.45),
    ),
    pc('legs', 'legFN', 5, ...leg([4, -140], [16, -84], [4, -10], true)),
    px(
      'wing',
      'wingN',
      6,
      { surface: 'fur', role: 'feature' },
      ...feathers('second', [-24, -166], 162, 182, 4, 108, 24, { line: 0.4 }),
      ...feathers('base', [0, -172], 160, 186, 4, 86, 32, { line: 0.45 }),
      sub(lf('base', 32, -178, -40, -158, 48, -6), 0.5),
      lw('M20 -180Q-4 -164 -32 -160', 0.6),
    ),
    px(
      'head',
      'head',
      7,
      { surface: 'fur' },
      pa(
        'base',
        tube([
          [24, -172, 17],
          [56, -194, 12],
          [44, -218, 11],
          [58, -236, 13],
        ]),
      ),
      ci('base', 64, -238, 19),
      po('second', 72, -250, 144, -232, 72, -226),
      sub(po('extra', 118, -238, 144, -232, 118, -228), 0.45),
      lw('M78 -237L136 -232', 0.8),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [62, -244],
      [76, -245],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [64, -238],
  mouth: [146, -232],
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
