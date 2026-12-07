import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, motion, pa, pc, po, provenance } from '../../art/plans/kit';

const family = 'shagling';
const palette = { base: '#8A6A4F', second: '#D9C7A3', accent: '#6F7C85' };
const mo = motion('breathe', 'lunge', 0.4, 0.03);

/** Wool body: a back line from tail to shoulder, then a scalloped fringe back along the belly. */
function wool(back: string, x0: number, x1: number, y: number, tufts: number): string {
  const step = (x1 - x0) / tufts;
  let d = `M${x0} ${y}${back}`;
  for (let i = tufts - 1; i >= 0; i--) {
    const x = x0 + i * step;
    d += `Q${x + step / 2} ${y + 26} ${x} ${y}`;
  }
  return `${d}Z`;
}

/** A slate ledge: a flat-topped trapezoid. */
const ledge = (x: number, y: number, w: number) =>
  po('accent', x - w / 2, y, x + w / 2, y, x + w / 2 - 6, y + 24, x - w / 2 + 6, y + 24);

const shagling = form({
  id: 'shagling',
  family,
  plan: 'quadruped',
  cls: 's',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ca('base', 26, -48, 26, -14, 14), ca('base', -66, -48, -66, -14, 14)),
    pc('legs', 'legFN', 2, ca('base', 44, -48, 44, -15, 15), ca('base', -46, -48, -46, -15, 15)),
    pc('tail', 'tail1', 2, lf('base', -104, -104, -122, -64, 22, -4)),
    pc('body', 'body', 3, pa('base', wool('C-114 -118 -96 -140 -60 -140L-24 -140L-16 -158L52 -158C72 -150 80 -120 80 -56', -110, 80, -56, 7))),
    pc('ledge', 'crest', 4, ledge(18, -168, 76)),
    pc('ear', 'earN', 5, lf('base', 52, -116, 22, -96, 20, 4)),
    pc('head', 'head', 6, ci('base', 76, -98, 44), el('second', 98, -78, 26, 21)),
  ],
  eyes: { style: 'round', at: [[78, -108], [100, -110]], size: 20 },
  head: [76, -98],
  mouth: [112, -74],
  center: [-14, -96],
  motion: mo,
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'one slate ledge on a woolly back',
  k: 0.92,
  dx: 4,
});

const ledgehorn = form({
  id: 'ledgehorn',
  family,
  plan: 'quadruped',
  cls: 'm',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ca('base', 34, -80, 34, -14, 15), ca('base', -70, -80, -70, -14, 15)),
    pc('legs', 'legFN', 2, ca('base', 54, -80, 54, -16, 16), ca('base', -50, -80, -50, -16, 16)),
    pc('tail', 'tail1', 2, lf('base', -112, -128, -126, -84, 22, -4)),
    pc('body', 'body', 3, pa('base', wool('C-118 -150 -104 -158 -88 -158L-30 -158L-22 -182L56 -182C80 -170 88 -130 88 -78', -112, 88, -78, 7))),
    pc('ledges', 'crest', 4, ledge(-60, -166, 66), ledge(17, -190, 84)),
    pc('horn', 'earN', 5, pa('second', 'M70 -146C60 -184 90 -206 120 -196C98 -190 86 -172 92 -142Z')),
    pc('head', 'head', 6, ci('base', 84, -118, 40), el('second', 106, -100, 23, 19)),
  ],
  eyes: { style: 'round', at: [[86, -128], [106, -130]], size: 20 },
  head: [84, -118],
  mouth: [118, -96],
  center: [-14, -120],
  motion: mo,
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'two stepped slate ledges and back-swept horns',
  k: 0.9,
  dx: -2,
});

const tierback = form({
  id: 'tierback',
  family,
  plan: 'quadruped',
  cls: 'l',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ca('base', 36, -80, 36, -16, 17), ca('base', -78, -80, -78, -16, 17)),
    pc('legs', 'legFN', 2, ca('base', 58, -80, 58, -18, 18), ca('base', -56, -80, -56, -18, 18)),
    pc('tail', 'tail1', 2, lf('base', -116, -120, -126, -80, 22, -4)),
    pc(
      'body',
      'body',
      3,
      pa('base', wool('C-120 -150 -112 -156 -100 -156L-66 -156L-58 -180L-16 -180L-8 -204L44 -204C76 -200 92 -170 92 -78', -116, 92, -78, 8)),
    ),
    pc('ledges', 'crest', 4, ledge(-86, -164, 58), ledge(-37, -188, 54), ledge(18, -212, 66)),
    pc('horn', 'earN', 5, pa('second', 'M72 -118C50 -168 90 -204 126 -190C98 -180 84 -158 98 -114Z')),
    pc('head', 'head', 6, ci('base', 90, -96, 38), el('second', 110, -78, 21, 18)),
  ],
  eyes: { style: 'round', at: [[92, -104], [110, -106]], size: 20 },
  head: [90, -96],
  mouth: [120, -74],
  center: [-14, -120],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'three stepped slate terraces along the back',
  k: 0.9,
  dx: -4,
});

export default {
  provenance: provenance('content/families/shagling/brief.ts'),
  arts: [shagling, ledgehorn, tierback],
} satisfies FormArtModule;
