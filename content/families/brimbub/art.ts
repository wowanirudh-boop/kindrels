import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, ln, lw, mk, motion, pa, provenance, px, sub } from '../../art/plans/kit';

const family = 'brimbub';
const gel = { surface: 'gel' } as const;
const palette = { base: '#EDB82E', second: '#FFF6D6', accent: '#E2552B', extra: '#8E4FB0' };

/** A teardrop flame with its tip at (x, y), height h, leaning by `lean`. */
const flamePath = (x: number, y: number, h: number, lean: number) =>
  `M${x - h * 0.28} ${y + h}C${x - h * 0.4} ${y + h * 0.5} ${x - lean * 0.2} ${y + h * 0.3} ${x} ${y}C${x + lean + h * 0.3} ${y + h * 0.4} ${x + h * 0.4} ${y + h * 0.7} ${x + h * 0.28} ${y + h}Z`;
/** A flame with a pale inner core as a sub-part. */
const flame = (x: number, y: number, h: number, lean: number) => [
  pa('accent', flamePath(x, y, h, lean)),
  sub(pa('second', flamePath(x + h * 0.02, y + h * 0.42, h * 0.55, lean * 0.5)), 0.4),
];

/** A floating bubble inside the gel: a pale ring with a glint. */
const bubble = (x: number, y: number, r: number) => sub(ci('second', x, y, r), 0.4);

const brimbub = form({
  id: 'brimbub',
  family,
  plan: 'blob',
  surface: 'gel',
  cls: 'xs',
  palette,
  pieces: [
    px(
      'fumes',
      'crest',
      1,
      gel,
      ci('extra', -84, -150, 14),
      ci('extra', -104, -116, 10),
      ci('extra', -70, -190, 11),
      bubble(-86, -154, 6),
    ),
    px('flame', 'crest', 1, { ...gel, role: 'feature' }, ...flame(4, -230, 66, 10)),
    px(
      'bubbleB',
      'tail1',
      2,
      { ...gel, role: 'hook' },
      ci('base', -52, -50, 50),
      bubble(-64, -64, 12),
      bubble(-40, -34, 7),
    ),
    px('bubbleF', 'legFN', 2, { ...gel, role: 'hook' }, ci('base', 56, -40, 40), bubble(66, -52, 9)),
    px(
      'body',
      'body',
      3,
      gel,
      ci('base', 2, -92, 82),
      mk(el('second', 18, -50, 56, 34)),
      bubble(-50, -128, 9),
      bubble(-60, -100, 6),
      ca('base', 64, -76, 84, -64, 13, 11),
      ln('M24 -72Q37 -60 50 -72'),
      lw('M62 -72Q70 -68 74 -62', 0.6),
    ),
  ],
  eyes: {
    style: 'oval',
    at: [
      [10, -106],
      [46, -108],
    ],
    size: 36,
    iris: 'extra',
  },
  head: [10, -100],
  mouth: [38, -66],
  center: [0, -80],
  motion: motion('pulse', 'slam', 0.6, 0.05),
  anatomy: ['noLegs'],
  hook: 'a cluster of three sulphur bubbles with a flame curl on top',
});

/** A stubby gel arm with three finger nubs. */
const arm = (x1: number, y1: number, x2: number, y2: number, d: 1 | -1) => [
  ca('base', x1, y1, x2, y2, 17, 14),
  sub(ci('base', x2 + d * 10, y2 - 10, 8), 0.45),
  sub(ci('base', x2 + d * 14, y2 + 2, 8), 0.45),
  sub(ci('base', x2 + d * 8, y2 + 12, 7.5), 0.45),
];

const brimboil = form({
  id: 'brimboil',
  family,
  plan: 'blob',
  surface: 'gel',
  cls: 'm',
  palette,
  pieces: [
    px(
      'fumes',
      'crest',
      1,
      gel,
      ci('extra', -92, -196, 13),
      ci('extra', 96, -186, 11),
      ci('extra', -110, -160, 9),
      bubble(98, -190, 6),
    ),
    px(
      'flames',
      'crest',
      1,
      { ...gel, role: 'hook' },
      pa(
        'accent',
        'M-66 -132Q-82 -184 -46 -214Q-40 -182 -18 -176Q-18 -224 8 -252Q28 -214 24 -180Q40 -190 54 -218Q80 -178 66 -132Z',
      ),
      sub(pa('accent', 'M-56 -140Q-66 -170 -44 -192Q-36 -166 -22 -160Z'), 0.45),
      sub(pa('accent', 'M56 -140Q66 -170 52 -196Q38 -170 30 -160Z'), 0.45),
      sub(pa('second', 'M-22 -150Q-24 -186 6 -222Q30 -186 24 -150Z'), 0.45),
    ),
    px('arms', 'legFN', 2, gel, ...arm(-78, -78, -112, -56, -1), ...arm(78, -84, 112, -66, 1)),
    px(
      'bubbles',
      'tail1',
      2,
      { ...gel, role: 'feature' },
      ci('base', -84, -24, 24),
      ci('base', 88, -20, 20),
      bubble(-90, -30, 7),
    ),
    px(
      'body',
      'body',
      3,
      gel,
      pa('base', 'M-92 0C-108 -70 -76 -168 0 -168C76 -168 108 -70 92 0Z'),
      mk(el('second', 14, -40, 64, 42)),
      mk(pa('extra', 'M12 -100Q34 -96 58 -102Q54 -74 34 -74Q16 -74 12 -100Z')),
      bubble(-56, -120, 10),
      bubble(-66, -90, 6),
      bubble(-40, -60, 7),
      lw('M18 -100Q36 -108 54 -104', 0.8),
    ),
  ],
  eyes: {
    style: 'oval',
    at: [
      [10, -126],
      [54, -128],
    ],
    size: 34,
    iris: 'extra',
  },
  head: [30, -120],
  mouth: [34, -92],
  center: [0, -84],
  k: 0.89,
  motion: motion('pulse', 'slam', 0.4, 0.04),
  anatomy: ['noLegs', 'hands'],
  hook: 'a boiling sulphur body with a crown of fire, a violet steaming mouth and stubby arms',
});

export default {
  provenance: provenance('content/families/brimbub/brief.ts', 'pilot-a-v3', 2),
  arts: [brimbub, brimboil],
} satisfies FormArtModule;
