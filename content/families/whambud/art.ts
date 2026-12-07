import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  limb,
  lw,
  mk,
  motion,
  pa,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'whambud';
/** Burnt orange hide, cream bone dome and belly, dark rust back stripes and claws. */
const palette = { base: '#D2603A', second: '#F2E2C0', accent: '#7E2E22' };
const hide = { surface: 'matte' } as const;
const bone = { surface: 'stone' } as const;
type XY = [number, number];

/** A strong theropod leg: thick haunch, shin, a long three-toed sole with cream claws. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: Math.max(13, t * 0.5),
    fill: 'base',
    foot: 'sole',
    footLen: t * 1.9,
    toes: 3,
    claws: 'second',
  });

/** Skin-covered bony knobs (sub-parts) growing from the dome's rim, bulging out from the dome centre c. */
const knobs = (pts: XY[], r: number, c: XY) =>
  pts.map(([x, y]) =>
    sub(el('base', x, y, r * 1.35, r, Math.round((Math.atan2(y - c[1], x - c[0]) * 180) / Math.PI)), 0.45),
  );

/** A short arm with two cream claws. */
const arm = (s: XY, e: XY, t: number) => [
  ca('base', s[0], s[1], e[0], e[1], t, t * 0.8),
  ...claws(
    'second',
    [
      [e[0] + 2, e[1] + 2],
      [e[0] - 4, e[1] + 6],
    ],
    12,
    70,
    0.4,
  ),
];

const whambud = form({
  id: 'whambud',
  family,
  plan: 'theropod',
  cls: 's',
  palette,
  pieces: [
    px('legsF', 'legBF', 1, hide, ...leg([-30, -84], [-10, -50], [-30, -18], 20)),
    px(
      'tail',
      'tail1',
      1,
      hide,
      pa(
        'base',
        tube([
          [-40, -104, 28],
          [-86, -98, 19],
          [-130, -76, 9],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      2,
      {
        ...hide,
        belly: { fill: 'second', depth: 0.36 },
        marking: { kind: 'stripes', fill: 'accent', n: 3, size: 0.12, angle: -14, area: [0, 0, 0.7, 0.4] },
      },
      el('base', -16, -100, 54, 46, -10),
    ),
    px('legs', 'legBN', 3, hide, ...leg([-14, -86], [8, -48], [-10, -16], 25)),
    px('armF', 'armF', 3, hide, ...arm([30, -114], [44, -94], 8)),
    px(
      'head',
      'head',
      4,
      hide,
      ca('base', 14, -122, 46, -138, 28, 26),
      el('base', 72, -142, 46, 36, -6),
      sub(el('base', 108, -130, 20, 16, -8), 0.5),
      sub(el('base', 96, -118, 24, 11, -4), 0.45),
      lw('M124 -124Q110 -116 88 -120', 0.8),
      lw('M120 -140L124 -138', 0.6),
    ),
    px('arm', 'armN', 5, hide, ...arm([34, -110], [52, -88], 9)),
    px(
      'dome',
      'head',
      6,
      { ...bone, role: 'hook' },
      el('base', 56, -176, 50, 40, -14),
      mk(el('second', 48, -196, 42, 26, -14)),
      lw('M22 -188Q50 -204 82 -206', 0.8),
      lw('M34 -200Q52 -210 72 -212', 0.7),
      sub(el('base', 94, -158, 22, 9, -22), 0.5),
      ...knobs(
        [
          [12, -166],
          [22, -150],
          [40, -142],
        ],
        7,
        [56, -178],
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [80, -142],
      [102, -144],
    ],
    size: 34,
  },
  head: [70, -140],
  mouth: [118, -122],
  center: [-16, -100],
  k: 0.88,
  dx: 2,
  dy: -2,
  motion: motion('breathe', 'lunge', 0.5, 0.04),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a small bright-orange biped under a thick cream bone dome rimmed with knobs',
});

const whamdome = form({
  id: 'whamdome',
  family,
  plan: 'theropod',
  cls: 'l',
  palette,
  pieces: [
    px('legsF', 'legBF', 1, hide, ...leg([-40, -96], [-14, -56], [-40, -20], 26)),
    px(
      'tail',
      'tail1',
      1,
      hide,
      pa(
        'base',
        tube([
          [-50, -120, 34],
          [-100, -128, 22],
          [-136, -150, 10],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      2,
      {
        ...hide,
        belly: { fill: 'second', depth: 0.34 },
        marking: { kind: 'stripes', fill: 'accent', n: 4, size: 0.1, angle: -20, area: [0, 0, 0.75, 0.42] },
      },
      el('base', -20, -118, 64, 48, -6),
    ),
    px('legs', 'legBN', 3, hide, ...leg([-22, -100], [8, -56], [-16, -18], 32)),
    px('armF', 'armF', 3, hide, ...arm([34, -110], [50, -90], 9)),
    px(
      'head',
      'head',
      4,
      hide,
      ca('base', 18, -128, 66, -118, 34, 28),
      el('base', 96, -110, 40, 32, 18),
      sub(el('base', 126, -88, 22, 17, 40), 0.5),
      sub(el('base', 110, -86, 24, 11, 30), 0.45),
      lw('M136 -76Q120 -70 100 -82', 0.8),
    ),
    px('arm', 'armN', 5, hide, ...arm([38, -104], [56, -82], 10)),
    px(
      'spikes',
      'crest',
      3,
      { ...bone, role: 'feature' },
      pa('second', 'M30 -150L2 -164L32 -174Z'),
      pa('second', 'M38 -180L18 -208L52 -192Z'),
      pa('second', 'M64 -194L66 -228L86 -196Z'),
      pa('second', 'M96 -188L118 -212L114 -174Z'),
    ),
    px(
      'dome',
      'head',
      6,
      { ...bone, role: 'hook' },
      el('base', 72, -150, 52, 42, 14),
      mk(el('second', 64, -170, 46, 28, 14)),
      lw('M30 -170Q66 -196 108 -170', 0.9),
      lw('M42 -178Q68 -196 98 -182', 0.8),
      lw('M54 -186Q70 -196 88 -190', 0.7),
      sub(el('base', 112, -128, 20, 9, 6), 0.5),
      ...knobs(
        [
          [26, -136],
          [42, -124],
          [62, -118],
        ],
        7,
        [72, -152],
      ),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [100, -112],
      [120, -110],
    ],
    size: 30,
  },
  head: [96, -112],
  mouth: [132, -80],
  center: [-20, -118],
  k: 0.8,
  dx: 2,
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'charges head-down behind a heavy ringed bone dome crowned with spikes',
});

export default {
  provenance: provenance('content/families/whambud/brief.ts', 'p15', 1),
  arts: [whambud, whamdome],
} satisfies FormArtModule;
