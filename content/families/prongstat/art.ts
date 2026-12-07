import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  claws,
  el,
  form,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'prongstat';
/** Lemon spines, warm umber skin and fur, a cream face, cyan static at the spine tips. */
const palette = { base: '#E8D04A', second: '#7A5136', accent: '#3CCBEA', extra: '#F3E4C4' };
const r = (v: number) => Math.round(v);
const fur = { surface: 'fur' } as const;

/**
 * A spine coat: the ellipse (cx, cy, rx, ry) from angle a0 to a1 (degrees, screen frame, 0 =
 * right, -90 = up) carries `n` spines `len` long, swept back by `sweep`. Each spine kinks once
 * near the tip like a spark. Returns the coat outline, the spark tips (a mark) and spine seams.
 */
function coat(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  a0: number,
  a1: number,
  n: number,
  len: number,
) {
  const P = (a: number): [number, number] => {
    const t = (a * Math.PI) / 180;
    return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)];
  };
  const step = (a1 - a0) / n;
  let d = '';
  let tips = '';
  let seams = '';
  for (let i = 0; i < n; i++) {
    const am = a0 + step * (i + 0.5);
    const f = P(a0 + step * i);
    const b = P(a0 + step * (i + 1));
    const t = (am * Math.PI) / 180;
    const sw = (step < 0 ? 1 : -1) * 0.55;
    let ux = Math.cos(t) - Math.sin(t) * sw;
    let uy = Math.sin(t) + Math.cos(t) * sw;
    const ul = Math.hypot(ux, uy);
    ux /= ul;
    uy /= ul;
    const mx = (f[0] + b[0]) / 2;
    const my = (f[1] + b[1]) / 2;
    const L = len * (0.8 + 0.4 * Math.sin((Math.PI * (i + 0.5)) / n));
    const h = Math.hypot(b[0] - f[0], b[1] - f[1]) / 2;
    const nx = (f[0] - b[0]) / (2 * h);
    const ny = (f[1] - b[1]) / (2 * h);
    const Q = (s: number, o: number) =>
      `${r(mx + ux * L * s + nx * h * o)} ${r(my + uy * L * s + ny * h * o)}`;
    d += `${i ? 'L' : 'M'}${r(f[0])} ${r(f[1])}L${Q(0.55, 0.1)}L${Q(0.66, 0.62)}L${Q(1, -0.35)}L${Q(0.5, -0.75)}L${r(b[0])} ${r(b[1])}`;
    tips += `M${Q(0.62, 0.7)}L${Q(1.05, -0.35)}L${Q(0.6, -0.95)}L${Q(0.7, -0.1)}Z`;
    if (i % 2 === 0 && i > 0) seams += `M${Q(-0.6, 0.2)}L${Q(0.2, 0.05)}`;
  }
  return { d, tips, seams };
}

/** A small clawed paw seen from the front: pad, two toe seams and cream claws. */
const paw = (x: number, y: number, rx: number, ry: number, dir = 1) => [
  sub(el('second', x, y, rx, ry), 0.5),
  ...claws(
    'extra',
    [
      [x + dir * rx * 0.7, y - ry * 0.3],
      [x + dir * rx * 0.85, y + ry * 0.35],
    ],
    12,
    dir === 1 ? 20 : 160,
    dir * 0.3,
  ),
];

/* Stage 1: a hedgehog rolled almost shut; the snout, a round ear and three paws peek out. */
const c1 = coat(-8, -92, 76, 76, -8, -226, 12, 38);
const prongstat = form({
  id: 'prongstat',
  family,
  plan: 'round',
  cls: 'xs',
  palette,
  surface: 'matte',
  pieces: [
    pc('footB', 'legBN', 1, ...paw(-42, -14, 22, 13, -1)),
    px(
      'spines',
      'body',
      2,
      { role: 'hook', surface: 'glossy' },
      pa('base', `${c1.d}Q-50 -8 0 -12Q70 -14 76 -100Z`),
      mk(pa('accent', c1.tips)),
      lw(c1.seams, 0.6),
      lw('M-60 -96Q-40 -140 4 -150M-44 -60Q-16 -112 36 -122', 0.7),
    ),
    px(
      'belly',
      'body',
      3,
      fur,
      el('second', 46, -50, 44, 40, -20),
      lw('M20 -28Q36 -40 58 -36M8 -70Q18 -60 30 -60', 0.6),
    ),
    pc('ear', 'earN', 4, ci('second', 46, -112, 15), mk(ci('extra', 48, -110, 8))),
    px(
      'face',
      'head',
      5,
      fur,
      pa(
        'second',
        'M30 -96C44 -118 84 -112 104 -88C116 -76 126 -70 128 -62C120 -52 100 -46 80 -44C52 -40 26 -58 30 -96Z',
      ),
      mk(pa('extra', 'M60 -60C76 -66 104 -72 124 -64C114 -52 92 -48 70 -48Z')),
      ...muzzle('extra', 112, -64, 16, 9, { nose: 'second', rot: 12, mouth: false }),
      lw('M84 -52Q96 -50 106 -54', 0.7),
    ),
    pc('paws', 'legFN', 6, ...paw(64, -14, 22, 13), ...paw(96, -36, 17, 12)),
  ],
  eyes: {
    style: 'round',
    at: [
      [66, -84],
      [88, -84],
    ],
    size: 24,
  },
  head: [70, -78],
  mouth: [116, -56],
  center: [-8, -98],
  motion: motion('bob', 'pounce', 0.55, 0.05),
  anatomy: ['legs', 'claws'],
  hook: 'a rolled ball of lemon spines with lightning-kinked, cyan-tipped points',
  k: 0.9,
  dx: -2,
});

/* Stage 2: half-uncurled and rearing on its hind legs; a crown of tall spark spines over the head. */
const c2 = coat(-16, -120, 74, 92, -40, -232, 12, 38);
const crown = coat(34, -162, 40, 26, -60, -170, 4, 44);
const prongstorm = form({
  id: 'prongstorm',
  family,
  plan: 'round',
  cls: 'm',
  palette,
  surface: 'matte',
  pieces: [
    pc(
      'legF',
      'legBN',
      1,
      ...limb({
        hip: [-6, -48],
        knee: [10, -26],
        ankle: [2, -10],
        thigh: 20,
        shin: 12,
        fill: 'second',
        foot: 'paw',
        footLen: 40,
        claws: 'extra',
      }),
    ),
    px(
      'spines',
      'body',
      2,
      { role: 'hook', surface: 'glossy' },
      pa('base', `${c2.d}Q-96 -40 -60 -30Q0 -30 40 -90Z`),
      mk(pa('accent', c2.tips)),
      lw(c2.seams, 0.6),
      lw('M-80 -110Q-58 -160 -10 -176M-66 -70Q-36 -126 14 -140', 0.7),
    ),
    px(
      'crest',
      'crest',
      3,
      { role: 'feature', surface: 'glossy' },
      pa('base', `${crown.d}Z`),
      mk(pa('accent', crown.tips)),
    ),
    px(
      'body',
      'body',
      4,
      fur,
      pa('second', 'M-30 -40C-34 -90 0 -140 40 -150C70 -140 74 -100 60 -66C50 -36 20 -20 -6 -22Z'),
      mk(pa('extra', 'M40 -150C64 -136 70 -100 58 -68C48 -42 24 -26 8 -24C30 -60 40 -100 40 -150Z')),
      lw('M-4 -60Q12 -70 30 -66M-8 -92Q10 -102 34 -96', 0.6),
    ),
    pc(
      'legN',
      'legFN',
      5,
      ...limb({
        hip: [-28, -52],
        knee: [-6, -30],
        ankle: [-14, -10],
        thigh: 24,
        shin: 13,
        fill: 'second',
        foot: 'paw',
        footLen: 46,
        claws: 'extra',
      }),
    ),
    pc('ear', 'earN', 6, ci('second', 34, -172, 14), sub(ci('extra', 37, -170, 7), 0.4)),
    px(
      'face',
      'head',
      7,
      fur,
      pa(
        'second',
        'M16 -168C34 -194 82 -186 102 -162C114 -150 128 -142 132 -132C122 -122 100 -118 80 -118C50 -118 14 -136 16 -168Z',
      ),
      mk(pa('extra', 'M56 -134C78 -142 108 -146 128 -136C116 -124 92 -120 66 -122Z')),
      ...muzzle('extra', 116, -134, 16, 9, { nose: 'second', rot: 10, mouth: false }),
      lw('M84 -124Q98 -122 108 -126', 0.7),
    ),
    pc(
      'arms',
      'legFF',
      8,
      el('second', 70, -92, 22, 11, -30),
      ...paw(92, -104, 15, 11),
      el('second', 56, -70, 22, 11, -20),
      ...paw(78, -80, 15, 11),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [56, -158],
      [80, -158],
    ],
    size: 24,
    lid: 0.15,
  },
  head: [64, -152],
  mouth: [120, -126],
  center: [-10, -110],
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['legs', 'claws'],
  hook: 'a crown of tall cyan-tipped spark spines over a half-uncurled spiny back',
  k: 0.88,
  dx: -4,
});

export default {
  provenance: provenance('content/families/prongstat/brief.ts', 'pilot-b', 1),
  arts: [prongstat, prongstorm],
} satisfies FormArtModule;
