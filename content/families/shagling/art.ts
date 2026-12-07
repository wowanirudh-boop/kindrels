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
    pc(
      'legs',
      'legFN',
      3,
      ca('base', 52, -96, 90, -66, 17, 12),
      rr('extra', 98, -58, 30, 20, 7, -40),
      ...leg(-48, -90, -54, 17, 12),
    ),
    pc(
      'body',
      'body',
      4,
      pa('base', wool('C-112 -116 -100 -142 -60 -150C-14 -160 36 -190 70 -160L72 -82', -108, 72, -82, 7)),
    ),
    pc('horn', 'earN', 5, pa('second', 'M76 -194C66 -234 98 -254 130 -244C106 -236 94 -220 100 -190Z')),
    pc(
      'head',
      'head',
      6,
      ci('base', 94, -170, 40),
      el('second', 120, -152, 24, 20),
      ln('M116 -139Q123 -135 130 -140'),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [96, -176],
      [116, -178],
    ],
    size: 21,
  },
  head: [94, -170],
  mouth: [128, -140],
  center: [-14, -120],
  motion: mo,
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a three-step slate ridge and back-swept horns, rearing up to climb',
  k: 0.88,
  dx: -6,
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
      pa('base', wool('C-124 -116 -110 -136 -84 -142C-34 -156 30 -170 76 -128L90 -66', -118, 90, -66, 8)),
    ),
    pc(
      'horn',
      'earN',
      7,
      pa('second', 'M104 -110C56 -122 40 -58 84 -36C92 -50 82 -60 82 -72C82 -88 94 -94 108 -92Z'),
      ln('M72 -98Q62 -80 70 -60'),
    ),
    pc(
      'head',
      'head',
      6,
      ci('base', 110, -70, 38),
      el('second', 132, -50, 22, 18),
      ln('M128 -38Q134 -34 141 -38'),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [110, -76],
      [130, -78],
    ],
    size: 23,
  },
  head: [110, -70],
  mouth: [138, -38],
  center: [-14, -120],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a four-step slate staircase forms the whole back; head lowered behind hooked horns',
  k: 0.84,
  dx: -8,
});

export default {
  provenance: provenance('content/families/shagling/brief.ts'),
  arts: [shagling, ledgehorn, tierback],
} satisfies FormArtModule;
