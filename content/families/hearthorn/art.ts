import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  earLeaf,
  form,
  lf,
  limb,
  ln,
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

const family = 'hearthorn';
/** Flame red-orange coat, ash-dark mask, band and hooves, ember-gold horn tips, pale ash muzzle. */
const palette = { base: '#D2502E', second: '#3B2A2C', accent: '#FFC23D', extra: '#F1D9BF' };
type XY = [number, number];

const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, haunch = true) =>
  limb({ hip, knee, ankle, thigh, shin, fill: 'base', foot: 'hoof', footFill: 'second', haunch });

/** A long straight horn: a tapering ringed capsule with a glowing ember tip. */
function horn(x0: number, y0: number, x1: number, y1: number, rings: number[]) {
  const at = (t: number): XY => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
  const len = Math.hypot(x1 - x0, y1 - y0);
  const nx = (-(y1 - y0) / len) * 8;
  const ny = ((x1 - x0) / len) * 8;
  const [tx, ty] = at(0.84);
  return [
    ca('second', x0, y0, x1, y1, 8.5, 6),
    sub(lf('accent', tx, ty, x1 + (x1 - x0) * 0.1, y1 + (y1 - y0) * 0.1, 12, 0), 0.4),
    ...rings.map((t) => {
      const [x, y] = at(t);
      return lw(
        `M${Math.round(x - nx)} ${Math.round(y - ny)}Q${Math.round(x + 3)} ${Math.round(y - 2)} ${Math.round(x + nx)} ${Math.round(y + ny)}`,
        0.6,
      );
    }),
  ];
}

const hearthorn = form({
  id: 'hearthorn',
  family,
  plan: 'ungulate',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('hornF', 'crest', 1, ...horn(78, -206, -4, -262, [0.24, 0.48])),
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([36, -104], [30, -60], [34, -16], 10, 8.5),
      ...leg([-66, -106], [-86, -62], [-78, -16], 14, 8.5, false),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ca('base', -96, -134, -112, -100, 8, 6),
      sub(lf('second', -110, -106, -121, -64, 17, -3), 0.45),
      sub(lf('accent', -118, -78, -122, -60, 12, -1), 0.4),
    ),
    px(
      'body',
      'body',
      3,
      {
        belly: { fill: 'extra', depth: 0.24 },
        marking: { kind: 'spots', fill: 'accent', n: 7, size: 0.065, seed: 3, area: [0.04, 0.1, 0.66, 0.56] },
      },
      pa(
        'base',
        'M-104 -126C-102 -156 -64 -164 -16 -158C24 -154 50 -170 72 -146C88 -126 80 -96 54 -88C14 -80 -40 -82 -74 -90C-98 -96 -106 -110 -104 -126Z',
      ),
      sub(
        pa('second', 'M-92 -104C-60 -118 0 -116 50 -110C58 -106 56 -100 48 -98C0 -100 -50 -98 -86 -96Z'),
        0.4,
      ),
      lw('M46 -140Q56 -120 52 -106', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([54, -104], [70, -62], [64, -16], 10, 9, false),
      ...leg([-56, -120], [-70, -64], [-58, -16], 14, 9, false),
    ),
    px(
      'head',
      'head',
      5,
      { surface: 'fur' },
      ca('base', 40, -128, 92, -176, 23, 19),
      pa(
        'base',
        'M70 -194C84 -220 120 -214 136 -184C148 -164 146 -140 128 -136C108 -134 88 -150 76 -166C68 -176 66 -186 70 -194Z',
      ),
      mk(
        pa(
          'second',
          'M90 -212C106 -210 122 -196 126 -176C128 -164 122 -154 112 -150L104 -158C110 -170 106 -186 86 -200Z',
        ),
      ),
      ...muzzle('extra', 134, -150, 17, 14, { nose: 'second', rot: 50 }),
      ln('M106 -144Q116 -140 124 -136'),
    ),
    pc('ear', 'earN', 6, ...earLeaf('base', 'extra', [80, -188], [48, -176], 22, 3)),
    px(
      'hornN',
      'crest',
      7,
      { role: 'hook', surface: 'glossy' },
      ...horn(86, -206, -20, -234, [0.2, 0.42, 0.62]),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [112, -180],
      [127, -176],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [108, -176],
  mouth: [136, -142],
  center: [-12, -120],
  motion: motion('breathe', 'lunge', 0.4, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'two long, straight, ringed horns laid back over the spine with ember-gold tips',
  k: 0.85,
  dx: -8,
});

export default {
  provenance: provenance('content/families/hearthorn/brief.ts', 'P06', 1),
  arts: growingStages([hearthorn], ['pulsebriar', 18, 0.9279, 5, 0, 'm'], ['heartsprig', 0, 1, -4, 0, 'xs']),
} satisfies FormArtModule;
