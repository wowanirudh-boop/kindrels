import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lf,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'blarecalf';
/** Slate-teal hide, silver-cream belly, muzzle and chest shield, aqua wet sheen, dark slate nose. */
const palette = { base: '#3F6E73', second: '#D9E3DE', accent: '#8ED6DE', extra: '#1F3436' };
const fur = { surface: 'fur' } as const;
const slick = { surface: 'glossy' } as const;

/** A flipper (leaf) with digit seams and dark nails at the tip. */
const flipper = (x1: number, y1: number, x2: number, y2: number, w: number, bend: number, nails = true) => {
  const out = [lf('base', x1, y1, x2, y2, w, bend)];
  const dx = x2 - x1;
  const dy = y2 - y1;
  const L = Math.hypot(dx, dy);
  const nx = -dy / L;
  const ny = dx / L;
  const at = (t: number, o: number): [number, number] => [
    Math.round(x1 + dx * t + nx * o * w),
    Math.round(y1 + dy * t + ny * o * w),
  ];
  const s = (o: number) => `M${at(0.45, o).join(' ')}L${at(0.86, o * 0.6).join(' ')}`;
  out.push(lw(`${s(-0.18)}${s(0.18)}`, 0.6));
  if (nails) {
    const a = (Math.atan2(dy, dx) * 180) / Math.PI;
    out.push(...claws('extra', [at(0.82, -0.12), at(0.84, 0.12)], 11, a, 0.2));
  }
  return out;
};

/** A wet-sheen streak (water cue): a long thin curve along the back. */
const sheen = (d: string) => mk(pa('accent', d));

/* Stage 1: a plump weaner pup propped on its fore flippers, round head, huge eyes. */
const blarecalf = form({
  id: 'blarecalf',
  family,
  plan: 'pinniped',
  cls: 's',
  palette,
  surface: 'matte',
  pieces: [
    pc('flipperF', 'legFF', 1, ...flipper(28, -48, 56, -8, 24, 4, false)),
    pc(
      'tail',
      'tail1',
      2,
      ...flipper(-96, -26, -134, -48, 26, 4, false),
      ...flipper(-96, -20, -136, -6, 24, -4, false),
    ),
    px(
      'body',
      'body',
      3,
      { ...slick, belly: { fill: 'second', depth: 0.32 } },
      pa(
        'base',
        tube([
          [-104, -22, 14],
          [-70, -40, 40],
          [-14, -56, 56],
          [38, -70, 50],
          [64, -98, 38],
        ]),
      ),
      sheen('M-86 -62Q-30 -114 32 -116Q-26 -94 -74 -52Z'),
      lw('M30 -112Q44 -98 44 -78M46 -92Q58 -84 62 -70', 0.6),
    ),
    px('flipper', 'legFN', 4, { role: 'feature' }, ...flipper(42, -64, 92, -12, 30, 6)),
    px(
      'head',
      'head',
      5,
      { ...fur, role: 'hook' },
      ci('base', 78, -124, 42),
      mk(el('second', 96, -104, 34, 22, -8)),
      ...muzzle('second', 106, -104, 24, 17, { nose: 'extra', rot: -6, mouth: false }),
      lw('M110 -94Q114 -90 120 -92', 0.7),
      lw('M116 -104L128 -108M118 -98L130 -96M116 -92L127 -86', 0.5),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [70, -134],
      [102, -134],
    ],
    size: 34,
  },
  head: [78, -124],
  mouth: [120, -96],
  center: [-14, -56],
  motion: motion('breathe', 'slam', 0.4, 0.03),
  anatomy: ['fins', 'jaws', 'tail', 'claws'],
  hook: 'a round furry pup head with huge dark eyes and fat whisker pads on a plump seal body',
  k: 0.88,
  dx: -2,
});

/* Stage 2: a bull rearing up to bellow: trunk-nose, chest shield folds, a massive body. */
const blarehorn = form({
  id: 'blarehorn',
  family,
  plan: 'pinniped',
  cls: 'l',
  palette,
  surface: 'matte',
  pieces: [
    pc('flipperF', 'legFF', 1, ...flipper(24, -60, 54, -12, 28, 4, false)),
    pc(
      'tail',
      'tail1',
      2,
      ...flipper(-110, -26, -150, -52, 30, 4, false),
      ...flipper(-110, -20, -150, -12, 26, -4, false),
    ),
    px(
      'body',
      'body',
      3,
      { ...slick, belly: { fill: 'second', depth: 0.22 } },
      pa(
        'base',
        tube([
          [-118, -22, 16],
          [-80, -46, 44],
          [-20, -70, 68],
          [26, -110, 60],
          [44, -158, 44],
        ]),
      ),
      sheen('M-104 -66Q-52 -128 2 -152Q-40 -106 -88 -56Z'),
      lw(
        'M-46 -120Q-30 -112 -26 -96M-10 -150Q4 -140 6 -124M-74 -92L-58 -104M-66 -84L-50 -96M20 -150L32 -160',
        0.6,
      ),
    ),
    px(
      'shield',
      'body',
      4,
      { role: 'feature', surface: 'stone' },
      pa('second', 'M48 -176C78 -168 96 -130 88 -96C80 -70 62 -60 50 -62C66 -96 64 -140 48 -176Z'),
      lw('M62 -160Q78 -156 88 -146M70 -134Q84 -128 92 -116M70 -108Q80 -102 88 -90', 0.8),
    ),
    pc('flipper', 'legFN', 5, ...flipper(40, -80, 100, -20, 34, 6)),
    px(
      'head',
      'head',
      6,
      { role: 'hook' },
      el('base', 54, -186, 36, 32, -20),
      pa('extra', 'M70 -198L106 -218L120 -166L74 -176Z'),
      sub(ca('base', 62, -202, 102, -216, 17, 12), 0.5),
      sub(ca('base', 62, -174, 114, -164, 14, 11), 0.5),
      ...claws(
        'second',
        [
          [104, -174],
          [90, -177],
        ],
        13,
        -100,
        0.2,
      ),
      pa(
        'base',
        tube([
          [66, -220, 12],
          [94, -238, 14],
          [118, -228, 15],
          [130, -204, 14],
          [128, -180, 12],
        ]),
      ),
      sub(el('extra', 126, -176, 9, 7, 70), 0.4),
      lw('M94 -244Q100 -236 94 -226M110 -240Q116 -232 108 -222M130 -218Q138 -210 128 -202', 0.7),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [38, -200],
      [60, -206],
    ],
    size: 24,
  },
  head: [62, -190],
  mouth: [96, -156],
  center: [-20, -64],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['fins', 'jaws', 'tail', 'claws'],
  hook: 'a huge drooping trunk-nose over a mouth thrown open to bellow, on a bull rearing chest-high',
  k: 0.8,
  dx: 4,
});

export default {
  provenance: provenance('content/families/blarecalf/brief.ts', 'pilot-b', 1),
  arts: growingStages([blarecalf, blarehorn], ['blarebell', 0, 1, 4, -1, 'm']),
} satisfies FormArtModule;
