import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lf,
  limb,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'tektibun';
const batch = 'P14';
/** Night-indigo crust, cream face, molten orange seams and flame, deep navy pits. */
const palette = { base: '#2F3A66', second: '#F2E6D8', accent: '#FF8A3A', extra: '#1E2240' };
/** Tektiforge: cooled meteoric iron. */
const iron = { ...palette, base: '#6E7480' };
const crust = { surface: 'stone' } as const;

/** A crust plate (sub-part over the body, its gaps show the molten layer). */
const plate = (...pts: number[]) => sub(po('base', ...pts), 0.5);
/** A crater pit. */
const pit = (x: number, y: number, r: number) => sub(ci('extra', x, y, r), 0.4);

/** A stubby clawed foot. */
const foot = (x: number, t: number, top = -44) =>
  limb({
    hip: [x, top],
    knee: [x + 4, top * 0.55],
    ankle: [x + 2, -12],
    thigh: t,
    shin: t * 0.78,
    fill: 'base',
    foot: 'paw',
    footFill: 'extra',
    toes: 3,
    claws: 'second',
    footLen: t * 2.5,
  });

/** A little clawed forepaw reaching forward from the body. */
const forepaw = (x: number, y: number, ex: number, ey: number, t: number) => [
  ca('base', x, y, ex, ey, t, t * 0.85),
  sub(el('second', ex + 4, ey + 2, t * 1.1, t * 0.85), 0.45),
  ...claws(
    'second',
    [
      [ex + t * 0.9, ey - 2],
      [ex + t * 0.7, ey + t * 0.6],
    ],
    t * 0.9,
    20,
    0.35,
  ),
];

/** A comet-tail flame streaming back and up: three S-curved tongues, with a hot cream core. */
const flame = (s: number, x0: number, y0: number) => {
  const P = (x: number, y: number) => `${Math.round(x0 + x * s)} ${Math.round(y0 + y * s)}`;
  return [
    pa(
      'accent',
      `M${P(20, -36)}C${P(-10, -70)} ${P(-40, -60)} ${P(-66, -112)}C${P(-60, -80)} ${P(-64, -70)} ${P(-56, -62)}C${P(-80, -70)} ${P(-100, -66)} ${P(-118, -84)}C${P(-104, -56)} ${P(-86, -44)} ${P(-70, -38)}C${P(-90, -36)} ${P(-104, -20)} ${P(-110, -2)}C${P(-80, -14)} ${P(-40, 0)} ${P(12, 18)}Z`,
    ),
    sub(
      pa(
        'second',
        `M${P(6, -16)}C${P(-16, -44)} ${P(-36, -40)} ${P(-50, -72)}C${P(-50, -50)} ${P(-62, -40)} ${P(-74, -26)}C${P(-40, -24)} ${P(-20, -8)} ${P(2, 4)}Z`,
      ),
      0.4,
    ),
  ];
};

const tektibun = form({
  id: 'tektibun',
  family,
  batch,
  plan: 'round',
  cls: 's',
  palette,
  surface: 'stone',
  pieces: [
    px('tail', 'tail1', 1, { surface: 'matte', role: 'hook' }, ...flame(0.8, -46, -118)),
    px('footF', 'legBN', 2, crust, ...foot(-34, 15)),
    px(
      'body',
      'body',
      3,
      crust,
      ci('base', 0, -96, 80),
      el('accent', -22, -126, 56, 34, -18),
      plate(-82, -118, -70, -152, -42, -170, -30, -140, -54, -116),
      plate(-24, -146, -34, -174, -4, -180, 22, -166, 6, -142),
      plate(-84, -106, -48, -110, -34, -86, -64, -66, -84, -84),
      plate(14, -140, 30, -170, 58, -162, 66, -134, 36, -124),
      plate(-42, -108, -12, -134, 12, -118, -6, -94, -34, -90),
      pit(-56, -140, 7),
      pit(6, -158, 6),
      pit(-62, -90, 6),
      sub(el('second', 40, -92, 44, 42, -4), 0.5),
      sub(pa('extra', 'M46 -82L82 -84Q70 -48 46 -82Z'), 0.5),
      lw('M28 -40Q40 -30 56 -34', 0.6),
    ),
    px('foot', 'legFN', 4, crust, ...foot(34, 16)),
    px('paw', 'armN', 5, crust, ...forepaw(46, -50, 72, -38, 12)),
  ],
  eyes: {
    style: 'round',
    at: [
      [22, -122],
      [60, -124],
    ],
    size: 44,
  },
  head: [34, -110],
  mouth: [62, -66],
  center: [0, -96],
  k: 1,
  dx: 12,
  motion: motion('bob', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'claws', 'tail'],
  hook: 'a comet-tail flame streaming back and up from a round pitted crust body',
});

const tektiflare = form({
  id: 'tektiflare',
  family,
  batch,
  plan: 'round',
  cls: 'm',
  palette,
  surface: 'stone',
  pieces: [
    px(
      'mane',
      'tail1',
      1,
      { surface: 'matte', role: 'hook' },
      pa(
        'accent',
        'M40 -150C20 -210 -20 -220 -40 -236C-36 -214 -40 -204 -44 -196C-70 -214 -90 -220 -112 -226C-98 -204 -90 -194 -84 -184C-104 -188 -118 -186 -128 -192C-116 -168 -104 -160 -94 -154C-110 -150 -122 -140 -128 -124C-100 -124 -80 -120 -60 -110Z',
      ),
      sub(
        pa(
          'second',
          'M20 -150C0 -190 -30 -196 -50 -212C-48 -192 -60 -182 -86 -172C-70 -152 -50 -140 -30 -130Z',
        ),
        0.4,
      ),
    ),
    px('footF', 'legBN', 2, crust, ...foot(-40, 18, -54)),
    px(
      'body',
      'body',
      3,
      crust,
      el('base', 0, -102, 86, 82),
      el('accent', -22, -132, 52, 34, -18),
      plate(-86, -120, -104, -160, -62, -164, -36, -140, -58, -114),
      plate(-34, -150, -56, -196, -16, -188, 16, -170, 2, -146),
      plate(-88, -106, -50, -110, -36, -84, -66, -64, -86, -84),
      plate(12, -146, 30, -184, 64, -164, 76, -136, 38, -128),
      plate(-44, -112, -12, -138, 12, -122, -6, -96, -34, -92),
      pit(-62, -142, 7),
      pit(-6, -168, 7),
      pit(-64, -88, 6),
      sub(el('second', 44, -100, 46, 44, -4), 0.5),
      sub(pa('extra', 'M50 -88L90 -90Q76 -52 50 -88Z'), 0.5),
      lw('M-20 -40Q0 -28 24 -34', 0.6),
    ),
    px('foot', 'legFN', 4, crust, ...foot(40, 19, -54)),
    px('paw', 'armN', 5, crust, ...forepaw(52, -58, 82, -44, 14)),
  ],
  eyes: {
    style: 'round',
    at: [
      [26, -126],
      [66, -128],
    ],
    size: 44,
  },
  head: [40, -116],
  mouth: [70, -76],
  center: [0, -102],
  k: 0.96,
  dx: 4,
  motion: motion('bob', 'pounce', 0.5, 0.04),
  anatomy: ['legs', 'claws', 'tail'],
  hook: 'crust plates lifting on the back under a long four-tongued comet mane streaming from the crown',
});

/** A cooled iron tail vane with a dark inner edge. */
const vane = (x0: number, y0: number, x1: number, y1: number, w: number, bend: number) => [
  lf('base', x0, y0, x1, y1, w, bend),
  sub(lf('extra', x0 + (x1 - x0) * 0.3, y0 + (y1 - y0) * 0.3, x1, y1, w * 0.45, bend), 0.4),
];

const tektiforge = form({
  id: 'tektiforge',
  family,
  batch,
  plan: 'round',
  cls: 'm',
  palette: iron,
  surface: 'metal',
  pieces: [
    px(
      'vanes',
      'tail1',
      1,
      { role: 'hook' },
      ...vane(-66, -138, -116, -216, 32, -8),
      ...vane(-80, -114, -130, -162, 30, -4),
      ...vane(-84, -88, -130, -100, 26, 4),
    ),
    pc('footF', 'legBN', 2, ...foot(-42, 20, -52)),
    pc(
      'body',
      'body',
      3,
      el('base', 0, -98, 86, 82),
      sub(po('base', -60, -160, -20, -180, 30, -174, 10, -150, -40, -142), 0.5),
      lw('M-74 -136L-34 -66', 0.6),
      lw('M-46 -148L-6 -78', 0.6),
      lw('M-82 -86L-46 -148', 0.6),
      lw('M-54 -62L-16 -128', 0.6),
      lw('M-84 -98L-2 -98', 0.6),
      lw('M-70 -126L-20 -126', 0.6),
      pit(-70, -62, 6),
      sub(el('second', 46, -100, 44, 40, -4), 0.5),
      sub(pa('extra', 'M54 -86L94 -88Q80 -56 54 -86Z'), 0.5),
      sub(pa('base', 'M4 -130Q50 -176 108 -132Q106 -116 96 -118Q52 -146 12 -118Z'), 0.5),
    ),
    pc('foot', 'legFN', 4, ...foot(42, 21, -52)),
    pc('paw', 'armN', 5, ...forepaw(54, -52, 84, -40, 15)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [32, -120],
      [70, -122],
    ],
    size: 34,
    iris: 'accent',
  },
  head: [44, -106],
  mouth: [74, -64],
  center: [0, -98],
  k: 0.98,
  dx: 2,
  motion: motion('bob', 'slam', 0.4, 0.03),
  anatomy: ['legs', 'claws', 'tail'],
  hook: 'the comet tail cooled into three swept iron vanes behind a smooth etched iron ball with a heavy brow plate',
});

export default {
  provenance: provenance('content/families/tektibun/brief.ts', batch, 1),
  arts: [tektibun, tektiflare, tektiforge],
} satisfies FormArtModule;
