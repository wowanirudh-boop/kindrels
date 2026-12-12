import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, el, form, jointLeg, lw, motion, pa, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'tapermoth';
/** Ivory fur and wings, candle-white plumes and glow, lamp-gold flames, smoke-grey rings and legs. */
const palette = { base: '#D9CAA8', second: '#FFF8E6', accent: '#F2B33D', extra: '#6A6258' };

/** A candle-flame eyespot: a smoke ring, a pale halo and a gold flame. */
function eyespot(x: number, y: number, s: number, rot: number) {
  const f = (dx: number, dy: number) => `${Math.round(x + dx * s)} ${Math.round(y + dy * s)}`;
  return [
    sub(el('extra', x, y, 21 * s, 17 * s, rot), 0.45),
    sub(el('second', x, y + 2 * s, 15 * s, 12 * s, rot), 0.4),
    sub(
      pa(
        'accent',
        `M${f(0, 11)}C${f(-11, 6)} ${f(-8, -6)} ${f(2, -17)}C${f(4, -6)} ${f(11, 4)} ${f(0, 11)}Z`,
      ),
      0.4,
    ),
  ];
}

/** A plumed antenna: a feather with a comb of barbs on both sides, from (x0, y0) to (x1, y1). */
function plume(x0: number, y0: number, x1: number, y1: number, w: number, n = 5) {
  const L = Math.hypot(x1 - x0, y1 - y0);
  const ux = (x1 - x0) / L;
  const uy = (y1 - y0) / L;
  const P = (t: number, o: number) =>
    `${Math.round(x0 + ux * t * L - uy * o)} ${Math.round(y0 + uy * t * L + ux * o)}`;
  let a = `M${P(0, 3)}`;
  let b = '';
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1);
    const h = w * Math.sin(Math.PI * (0.25 + 0.75 * t)) + 3;
    a += `L${P(t + 0.06, h)}L${P(t + 0.02, h * 0.45)}`;
    b = `L${P(t + 0.02, -h * 0.45)}L${P(t + 0.06, -h)}${b}`;
  }
  return [pa('second', `${a}L${P(1, 0)}${b}L${P(0, -3)}Z`), lw(`M${P(0.04, 0)}L${P(0.92, 0)}`, 0.6)];
}

const tapermoth = form({
  id: 'tapermoth',
  family,
  plan: 'moth',
  cls: 'm',
  palette,
  surface: 'fur',
  batch: 'P14',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      { surface: 'matte' },
      pa('base', 'M14 -118C8 -176 40 -222 80 -222Q96 -208 86 -190Q90 -172 72 -162Q52 -140 22 -110Z'),
      lw('M18 -122Q40 -168 74 -206', 0.6),
      ...eyespot(62, -182, 0.7, -50),
    ),
    px(
      'legs',
      'legFN',
      2,
      { surface: 'matte' },
      ...jointLeg(
        'extra',
        [
          [16, -96],
          [34, -82],
          [40, -60],
        ],
        5,
        { hook: 'extra' },
      ),
      ...jointLeg(
        'extra',
        [
          [4, -92],
          [14, -72],
          [8, -52],
        ],
        5,
      ),
    ),
    px(
      'glow',
      'body',
      3,
      { surface: 'glossy', role: 'feature' },
      tuft('accent', [-14, -50], [-30, -12], 5, 40),
      sub(tuft('second', [-15, -48], [-25, -24], 3, 20), 0.4),
    ),
    px(
      'body',
      'body',
      4,
      {},
      ca('base', -2, -100, -14, -50, 20, 14),
      ci('base', 10, -114, 25),
      lw('M-22 -82Q-8 -76 12 -84', 0.6),
      lw('M-26 -68Q-12 -62 6 -70', 0.6),
      sub(tuft('second', [-6, -128], [-30, -128], 4, 30), 0.45),
    ),
    px(
      'wing',
      'wingN',
      5,
      { surface: 'matte', role: 'hook' },
      pa(
        'base',
        'M-4 -104Q-60 -118 -112 -110Q-126 -94 -114 -78Q-114 -60 -96 -54Q-84 -36 -64 -44Q-30 -60 -6 -92Z',
      ),
      lw('M-8 -100Q-60 -102 -104 -92', 0.6),
      lw('M-8 -96Q-50 -76 -74 -52', 0.6),
      sub(el('extra', -84, -80, 14, 12, -20), 0.45),
      sub(ci('accent', -84, -80, 7), 0.4),
      sub(
        pa(
          'base',
          'M2 -118C-20 -170 -70 -224 -112 -214Q-130 -200 -122 -180Q-132 -164 -118 -150Q-114 -134 -96 -128Q-60 -114 -8 -102Z',
        ),
        0.6,
      ),
      lw('M-4 -114Q-50 -164 -104 -204', 0.6),
      lw('M-4 -110Q-62 -142 -120 -164', 0.6),
      lw('M-4 -106Q-50 -122 -102 -134', 0.6),
      lw('M-100 -204Q-112 -196 -112 -182Q-118 -166 -108 -156Q-102 -142 -88 -138', 0.6),
      ...eyespot(-78, -170, 1, -30),
    ),
    px(
      'head',
      'head',
      6,
      {},
      ...plume(38, -146, 86, -196, 12),
      ...plume(26, -150, 34, -210, 11),
      ci('base', 36, -132, 22),
      sub(tuft('second', [18, -122], [40, -94], 5, 46), 0.45),
    ),
  ],
  eyes: {
    style: 'wide',
    at: [
      [34, -136],
      [50, -134],
    ],
    size: 20,
    iris: 'extra',
  },
  head: [36, -132],
  mouth: [52, -122],
  center: [-10, -110],
  motion: motion('hover', 'swoop', 0.6, 0.04),
  anatomy: ['wings', 'floating'],
  hook: 'candle-flame eyespots on broad scalloped wings, with a glowing taper tuft at the tail',
  k: 1.02,
  dx: 4,
  dy: 4,
});

export default {
  provenance: provenance('content/families/tapermoth/brief.ts', 'P14', 1),
  arts: growingStages([tapermoth], ['waxflutter', 1, 1, 15, 5, 'm'], ['taperlit', 17, 1, 12, 5, 'xs']),
} satisfies FormArtModule;
