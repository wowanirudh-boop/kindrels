import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ci,
  el,
  form,
  lf,
  ln,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'bolidray';
/** Night indigo, pale star white, meteor gold, cyan star glow. */
const palette = { base: '#2E3A78', second: '#E6EAF7', accent: '#F6C453', extra: '#7FD8F2' };
const gloss = { surface: 'glossy' } as const;

/** A four-point star (a sub-part). */
const star = (x: number, y: number, s: number, fill: 'accent' | 'second' | 'extra' = 'accent') =>
  sub(
    po(
      fill,
      x,
      y - s,
      x + s * 0.3,
      y - s * 0.3,
      x + s,
      y,
      x + s * 0.3,
      y + s * 0.3,
      x,
      y + s,
      x - s * 0.3,
      y + s * 0.3,
      x - s,
      y,
      x - s * 0.3,
      y - s * 0.3,
    ),
    0.4,
  );

/** Constellation on the far wing: star dots joined by fine lines. */
const STARS: [number, number][] = [
  [-72, -186],
  [-44, -170],
  [-30, -190],
  [-4, -164],
  [-22, -140],
];
const P = (i: number) => `${STARS[i]?.[0]} ${STARS[i]?.[1]}`;
const constellation = [
  ...STARS.map(([x, y]) => sub(ci('extra', x, y, 6), 0.4)),
  lw(`M${P(0)}L${P(1)}L${P(2)}M${P(1)}L${P(3)}L${P(4)}`, 0.9),
];

/** The whip tail, running down and back from the body. */
const TAIL: [number, number, number][] = [
  [-50, -88, 10],
  [-74, -66, 7],
  [-92, -52, 6],
  [-108, -30, 5],
];

const bolidray = form({
  id: 'bolidray',
  family,
  plan: 'ray',
  cls: 'xl',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'trail',
      'tail2',
      1,
      { surface: 'gel', role: 'hook' },
      lf('accent', -54, -82, -130, -6, 54, 4),
      sub(lf('extra', -80, -56, -128, -10, 22, 2), 0.45),
      sub(lf('accent', -40, -96, -110, -58, 20, -10), 0.45),
      sub(lf('accent', -86, -36, -116, 0, 16, 8), 0.45),
      star(-112, -24, 15, 'second'),
      star(-70, -36, 9, 'second'),
    ),
    pc('tail', 'tail1', 2, pa('base', tube(TAIL)), lw('M-60 -80L-96 -46', 0.6)),
    px(
      'wingF',
      'wingF',
      3,
      { ...gloss, role: 'feature' },
      pa('base', 'M26 -166Q-26 -214 -104 -214Q-60 -156 -46 -108Q-6 -122 26 -166Z'),
      ...constellation,
    ),
    px(
      'body',
      'body',
      4,
      { ...gloss, belly: { fill: 'second', depth: 0.25 } },
      el('base', 0, -122, 74, 36, -35),
      mk(pa('second', 'M14 -152Q-6 -150 -18 -134Q2 -140 22 -138Z')),
      lw('M-40 -104Q-10 -130 40 -150', 0.6),
    ),
    px(
      'wing',
      'wingN',
      5,
      {
        ...gloss,
        marking: { kind: 'spots', fill: 'extra', n: 11, size: 0.055, seed: 3, area: [0, 0.1, 1, 1] },
      },
      pa('base', 'M54 -132Q74 -60 26 -6Q16 -50 -30 -84Q10 -96 54 -132Z'),
      lw('M44 -112Q50 -60 30 -22', 0.6),
      lw('M30 -104Q30 -72 18 -44', 0.6),
      lw('M14 -98Q8 -80 -2 -66', 0.6),
    ),
    px(
      'head',
      'head',
      6,
      gloss,
      el('base', 50, -152, 24, 36, -35),
      sub(pa('base', 'M44 -184Q74 -202 92 -190Q80 -186 72 -176Q62 -176 44 -184Z'), 0.5),
      sub(pa('second', 'M78 -136Q104 -134 114 -150Q100 -150 90 -160Q80 -150 78 -136Z'), 0.5),
      ln('M72 -176Q84 -166 90 -158'),
      lw('M60 -184Q74 -192 86 -190', 0.6),
      lw('M84 -144Q98 -144 108 -150', 0.6),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [48, -172],
      [74, -150],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [56, -158],
  mouth: [90, -168],
  center: [0, -122],
  motion: motion('swim', 'swoop', 0.3, 0.035),
  anatomy: ['fins', 'tail', 'floating', 'wings', 'jaws'],
  hook: 'a long whip tail that burns into a gold meteor trail behind a leaping indigo manta',
  k: 0.95,
  dx: 4,
  batch: 'P01',
});

export default {
  provenance: provenance('content/families/bolidray/brief.ts', 'P01', 1),
  arts: growingStages([bolidray], ['streakfin', 1, 0.9797, 4, 0, 'm'], ['coalskip', 18, 0.9868, 4, 0, 'xs']),
} satisfies FormArtModule;
