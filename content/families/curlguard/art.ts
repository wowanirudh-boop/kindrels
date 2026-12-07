import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, ln, lw, motion, pa, pc, provenance, px } from '../../art/plans/kit';

const family = 'curlguard';
/** Rust-red forged scales, cream skin, steel claws (the metal cue), a brass nose. */
const palette = { base: '#A8473C', second: '#F0DDBE', accent: '#A9BCCB', extra: '#E8B040' };
const plates = { surface: 'glossy' } as const;

/** A row of overlapping scales: a scalloped line from (x0, y0) to (x1, y1) with `n` scallops. */
function scales(x0: number, y0: number, x1: number, y1: number, n: number, depth: number): string {
  let d = `M${x0} ${y0}`;
  for (let i = 1; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const y = y0 + ((y1 - y0) * i) / n;
    const mx = x0 + ((x1 - x0) * (i - 0.5)) / n;
    const my = y0 + ((y1 - y0) * (i - 0.5)) / n;
    d += `Q${Math.round(mx)} ${Math.round(my + depth)} ${Math.round(x)} ${Math.round(y)}`;
  }
  return d;
}

/** A scaled forearm end with three long steel digging claws curving down and forward. */
const paw = (x: number, y: number, r: number) => [
  lf('accent', x, y - r * 0.5, x + r * 1.7, y + r * 0.3, r * 0.62, 5),
  lf('accent', x - r * 0.1, y, x + r * 1.5, y + r * 0.95, r * 0.62, 5),
  lf('accent', x - r * 0.3, y + r * 0.45, x + r * 1.1, y + r * 1.5, r * 0.62, 5),
  ci('base', x, y, r * 0.8),
];

const curlguard = form({
  id: 'curlguard',
  family,
  plan: 'biped',
  cls: 's',
  palette,
  surface: 'matte',
  pieces: [
    pc('feet', 'legFN', 1, el('second', -50, -12, 30, 12), el('second', 18, -12, 30, 12)),
    px(
      'tail',
      'tail1',
      1,
      { ...plates, role: 'feature' },
      pa('base', 'M-80 -60C-130 -80 -128 -170 -70 -184C-96 -150 -96 -100 -50 -76Z'),
    ),
    px(
      'body',
      'body',
      2,
      plates,
      ci('base', -16, -96, 86),
      lw(scales(-84, -150, -30, -176, 3, 14), 0.8),
      lw(scales(-100, -96, -24, -132, 4, 14), 0.8),
      lw(scales(-92, -40, -10, -70, 4, 14), 0.8),
    ),
    px(
      'head',
      'head',
      3,
      plates,
      ci('base', 50, -132, 54),
      el('second', 74, -116, 36, 38),
      ca('second', 90, -110, 120, -102, 18, 12),
      ci('extra', 122, -102, 10),
      lf('base', 30, -170, 100, -160, 26, -6),
      ln('M94 -90Q102 -86 110 -90'),
    ),
    px(
      'fists',
      'armN',
      4,
      { ...plates, role: 'hook' },
      ca('base', 34, -86, 64, -74, 17, 15),
      ...paw(70, -72, 20),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [60, -142],
      [84, -146],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [50, -132],
  mouth: [118, -100],
  center: [-16, -96],
  motion: motion('bob', 'slam', 0.5, 0.03),
  anatomy: ['hands', 'legs', 'tail', 'claws'],
  hook: 'a ball of overlapping forged scales with a clawed paw raised in guard',
  k: 0.94,
  dx: -2,
});

const platefist = form({
  id: 'platefist',
  family,
  plan: 'biped',
  cls: 'm',
  palette,
  surface: 'matte',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      plates,
      ca('base', -40, -62, -100, -26, 20, 10),
      lw(scales(-50, -70, -96, -40, 2, 10), 0.7),
    ),
    px(
      'armF',
      'armF',
      1,
      { ...plates, role: 'feature' },
      ca('base', -14, -172, 30, -150, 17, 15),
      ca('base', 30, -150, 62, -178, 16, 14),
      ...paw(68, -182, 20),
    ),
    pc('legF', 'legBN', 2, ca('base', -30, -88, -40, -26, 22, 15), el('second', -40, -12, 28, 11)),
    px(
      'body',
      'body',
      3,
      plates,
      el('base', -6, -124, 58, 76),
      lw(scales(-56, -176, 30, -184, 4, 14), 0.8),
      lw(scales(-62, -128, 40, -130, 5, 14), 0.8),
      lw(scales(-56, -80, 36, -82, 4, 14), 0.8),
    ),
    pc('legN', 'legFN', 4, ca('base', 18, -88, 32, -26, 24, 17), el('second', 46, -12, 32, 11)),
    px(
      'head',
      'head',
      5,
      plates,
      ci('base', 10, -206, 38),
      el('second', 32, -196, 24, 20),
      ca('second', 40, -194, 66, -190, 13, 9),
      ci('extra', 68, -190, 8),
      lf('base', -10, -232, 46, -224, 20, -4),
      ln('M40 -180Q48 -177 56 -181'),
    ),
    px(
      'armN',
      'armN',
      6,
      { ...plates, role: 'hook' },
      ca('base', 16, -166, 40, -112, 21, 18),
      ca('base', 40, -112, 90, -134, 19, 17),
      lw(scales(36, -130, 84, -148, 2, 8), 0.7),
      ...paw(96, -136, 24),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [14, -210],
      [32, -212],
    ],
    size: 19,
    iris: 'extra',
  },
  head: [10, -206],
  mouth: [62, -180],
  center: [0, -124],
  k: 0.95,
  dx: -4,
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['hands', 'legs', 'tail', 'claws'],
  hook: 'two huge scale-plated forearms with steel digging claws, raised in a guard',
});

export default {
  provenance: provenance('content/families/curlguard/brief.ts', 'pilot-a-v2', 4),
  arts: [curlguard, platefist],
} satisfies FormArtModule;
