import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, ln, lw, motion, pa, pc, po, provenance, px } from '../../art/plans/kit';

const family = 'shagling';
/** Oat wool, a charcoal face and legs, slate ledges, amber horn. */
const palette = { base: '#E8DBC0', second: '#4A3F3C', accent: '#5D7697', extra: '#C99A52' };
const mo = motion('breathe', 'lunge', 0.4, 0.03);
const fur = { surface: 'fur' } as const;

/** Wool body: a back line from tail to shoulder, then a scalloped fringe back along the belly. */
function wool(back: string, x0: number, x1: number, y: number, tufts: number): string {
  const step = (x1 - x0) / tufts;
  let d = `M${x0} ${y}${back}`;
  for (let i = tufts - 1; i >= 0; i--) {
    const x = x0 + i * step;
    d += `Q${x + step / 2} ${y + 24} ${x} ${y}`;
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

/** A slender cannon bone on a cloven hoof: knee (x1, y1) to fetlock, then the hoof. */
const shank = (x1: number, y1: number, x2: number, r1: number, r2: number) => [
  ca('second', x1, y1, x2, -16, r1, r2),
  po('extra', x2 - r2 - 3, 0, x2 - r2 + 1, -16, x2 + r2 + 1, -16, x2 + r2 + 5, 0),
];

const shagling = form({
  id: 'shagling',
  family,
  plan: 'ungulate',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legFF', 1, ...shank(30, -50, 32, 10, 8), ...shank(-60, -50, -62, 10, 8)),
    px('ridge', 'crest', 2, { surface: 'stone', role: 'hook' }, ridge(-58, -100, -140, 2, 42, 22)),
    pc('tail', 'tail1', 2, lf('base', -92, -96, -116, -70, 22, -4)),
    pc('legs', 'legFN', 3, ...shank(48, -50, 50, 11, 8), ...shank(-42, -50, -44, 11, 8)),
    px(
      'body',
      'body',
      4,
      fur,
      pa('base', wool('C-104 -88 -84 -122 -36 -124C6 -128 44 -126 62 -92L68 -42', -96, 68, -42, 6)),
    ),
    pc('ear', 'earN', 5, lf('second', 38, -128, 6, -112, 22, 6)),
    px(
      'head',
      'head',
      6,
      fur,
      ci('base', 64, -100, 50),
      el('second', 94, -86, 32, 30, -10),
      el('base', 108, -74, 18, 14),
      lf('base', 36, -146, 104, -134, 34, -12),
      ln('M104 -62Q111 -58 118 -63'),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [78, -102],
      [100, -104],
    ],
    size: 24,
    iris: 'extra',
    lidFill: 'second',
  },
  head: [68, -104],
  mouth: [112, -66],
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
  plan: 'ungulate',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legFF', 1, ...shank(36, -92, 38, 11, 8), ...shank(-72, -92, -74, 11, 8)),
    px('ridge', 'crest', 2, { surface: 'stone', role: 'hook' }, ridge(-98, -124, -156, 3, 44, 24)),
    pc('tail', 'tail1', 2, lf('base', -104, -126, -126, -96, 22, -4)),
    pc(
      'legs',
      'legFN',
      3,
      ca('second', 52, -98, 84, -74, 12, 9),
      ca('second', 84, -74, 96, -48, 9, 8),
      po('extra', 90, -48, 104, -50, 108, -36, 92, -36),
      ...shank(-50, -92, -54, 12, 8),
    ),
    px(
      'body',
      'body',
      4,
      fur,
      pa('base', wool('C-112 -116 -100 -142 -60 -150C-14 -160 36 -190 70 -160L72 -84', -108, 72, -84, 7)),
    ),
    px(
      'horn',
      'earN',
      5,
      { surface: 'glossy', role: 'feature' },
      pa('extra', 'M74 -192C62 -232 96 -254 130 -244C106 -236 94 -220 98 -188Z'),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      ci('base', 92, -168, 36),
      el('second', 114, -154, 24, 24, -20),
      el('base', 126, -140, 14, 11),
      ln('M122 -132Q128 -128 134 -133'),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [100, -172],
      [118, -174],
    ],
    size: 21,
    iris: 'extra',
    lidFill: 'second',
  },
  head: [94, -170],
  mouth: [130, -136],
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
  plan: 'ungulate',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legFF', 1, ...shank(40, -82, 40, 16, 12), ...shank(-82, -82, -82, 16, 12)),
    px('ridge', 'crest', 2, { surface: 'stone', role: 'hook' }, ridge(-116, -110, -140, 4, 44, 30)),
    pc('tail', 'tail1', 2, lf('base', -112, -118, -128, -84, 24, -4)),
    pc('legs', 'legFN', 3, ...shank(60, -82, 62, 17, 13), ...shank(-58, -82, -60, 17, 13)),
    px(
      'body',
      'body',
      4,
      fur,
      pa('base', wool('C-124 -116 -110 -136 -84 -142C-34 -156 30 -170 76 -128L90 -70', -118, 90, -70, 8)),
    ),
    px(
      'horn',
      'earN',
      7,
      { surface: 'glossy', role: 'feature' },
      pa('extra', 'M104 -112C56 -124 38 -58 84 -36C92 -50 82 -60 82 -72C82 -88 94 -96 108 -94Z'),
      lw('M70 -100Q60 -80 68 -60', 0.7),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      ci('base', 108, -74, 36),
      el('second', 126, -58, 24, 22, -24),
      el('base', 138, -44, 14, 11),
      ln('M134 -36Q140 -32 146 -36'),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [112, -80],
      [130, -82],
    ],
    size: 23,
    iris: 'extra',
    lidFill: 'second',
  },
  head: [110, -72],
  mouth: [142, -38],
  center: [-14, -120],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a four-step slate staircase forms the whole back; head lowered behind hooked horns',
  k: 0.84,
  dx: -8,
});

export default {
  provenance: provenance('content/families/shagling/brief.ts', 'pilot-a-v2', 4),
  arts: [shagling, ledgehorn, tierback],
} satisfies FormArtModule;
