import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, ln, motion, pa, pc, po, provenance, rr } from '../../art/plans/kit';

const family = 'shagling';
const palette = { base: '#D9A464', second: '#F6E7C8', accent: '#5D7697', extra: '#5A3E2E' };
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

/** A slate ridge: a staircase rising towards the head, from x0 in `steps` treads of width w and rise h. */
function ridge(x0: number, yBase: number, yTop0: number, steps: number, w: number, h: number) {
  const d: number[] = [x0, yBase];
  for (let i = 0; i < steps; i++) d.push(x0 + i * w, yTop0 - i * h, x0 + (i + 1) * w, yTop0 - i * h);
  d.push(x0 + steps * w, yBase);
  return po('accent', ...d);
}

/** A leg tapering to a hoof. */
const leg = (x1: number, y1: number, x2: number, r1: number, r2: number) => [
  ca('base', x1, y1, x2, -20, r1, r2),
  rr('extra', x2, -10, r2 * 2 + 6, 20, 7),
];

const shagling = form({
  id: 'shagling',
  family,
  plan: 'quadruped',
  cls: 's',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...leg(28, -40, 30, 14, 11), ...leg(-60, -40, -60, 14, 11)),
    pc('ridge', 'crest', 2, ridge(-62, -100, -142, 2, 44, 24)),
    pc('tail', 'tail1', 2, lf('base', -90, -92, -114, -66, 24, -4)),
    pc('legs', 'legFN', 3, ...leg(46, -40, 50, 15, 12), ...leg(-42, -40, -46, 15, 12)),
    pc(
      'body',
      'body',
      4,
      pa('base', wool('C-104 -86 -84 -122 -36 -124C6 -128 44 -126 62 -92L68 -38', -96, 68, -38, 6)),
    ),
    pc('ear', 'earN', 5, lf('base', 40, -136, 8, -120, 24, 6)),
    pc(
      'head',
      'head',
      6,
      ci('base', 66, -104, 56),
      el('second', 100, -82, 30, 24),
      lf('base', 40, -150, 100, -154, 36, -10),
      ln('M96 -66Q105 -61 114 -67'),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [70, -110],
      [96, -112],
    ],
    size: 26,
  },
  head: [68, -110],
  mouth: [110, -76],
  center: [-14, -86],
  motion: mo,
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a small two-step slate ridge growing out of the wool',
  k: 0.94,
  dx: -4,
});

const ledgehorn = form({
  id: 'ledgehorn',
  family,
  plan: 'quadruped',
  cls: 'm',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...leg(34, -90, 36, 16, 11), ...leg(-70, -90, -72, 16, 11)),
    pc('ridge', 'crest', 2, ridge(-98, -124, -156, 3, 44, 24)),
    pc('tail', 'tail1', 2, lf('base', -104, -126, -126, -94, 24, -4)),
    pc('legs', 'legFN', 3, ...leg(52, -90, 60, 17, 12), ...leg(-48, -90, -54, 17, 12)),
    pc(
      'body',
      'body',
      4,
      pa('base', wool('C-112 -120 -100 -146 -60 -148C-10 -154 40 -160 64 -126L72 -82', -108, 72, -82, 7)),
    ),
    pc('horn', 'earN', 5, pa('second', 'M66 -150C56 -190 88 -210 120 -200C96 -192 84 -176 90 -146Z')),
    pc(
      'head',
      'head',
      6,
      ci('base', 84, -126, 40),
      el('second', 110, -108, 24, 20),
      ln('M106 -95Q113 -91 120 -96'),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [86, -132],
      [106, -134],
    ],
    size: 21,
  },
  head: [84, -126],
  mouth: [118, -96],
  center: [-14, -120],
  motion: mo,
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a three-step slate ridge and back-swept horns',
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
    pc('legsF', 'legFF', 1, ...leg(40, -80, 40, 22, 17), ...leg(-82, -80, -82, 22, 17)),
    pc('ridge', 'crest', 2, ridge(-116, -110, -140, 4, 44, 30)),
    pc('tail', 'tail1', 2, lf('base', -112, -118, -128, -84, 24, -4)),
    pc('legs', 'legFN', 3, ...leg(60, -80, 62, 23, 18), ...leg(-58, -80, -60, 23, 18)),
    pc(
      'body',
      'body',
      4,
      pa('base', wool('C-124 -116 -110 -136 -84 -138C-34 -146 28 -180 72 -150L90 -66', -118, 90, -66, 8)),
    ),
    pc('horn', 'earN', 5, pa('second', 'M80 -118C58 -172 100 -206 130 -186C104 -178 90 -156 100 -112Z')),
    pc(
      'head',
      'head',
      6,
      ci('base', 98, -96, 36),
      el('second', 118, -78, 21, 18),
      ln('M114 -66Q120 -62 127 -66'),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [100, -102],
      [118, -104],
    ],
    size: 21,
  },
  head: [98, -96],
  mouth: [124, -66],
  center: [-14, -120],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a four-step slate staircase forms the whole back',
  k: 0.86,
  dx: -6,
});

export default {
  provenance: provenance('content/families/shagling/brief.ts'),
  arts: [shagling, ledgehorn, tierback],
} satisfies FormArtModule;
