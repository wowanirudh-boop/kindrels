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

/** A strong upright hind leg: big haunch, bent knee, clawed foot. */
const hind = (hip: [number, number], knee: [number, number], ankle: [number, number], t: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.7,
    fill: 'base',
    foot: 'paw',
    footFill: 'extra',
    toes: 3,
    claws: 'second',
    footLen: t * 2.3,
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
        'M40 -190C10 -236 -40 -230 -80 -230C-62 -216 -60 -212 -56 -204C-90 -208 -110 -202 -128 -212C-112 -188 -96 -180 -84 -174C-104 -170 -118 -160 -128 -150C-104 -146 -88 -146 -76 -142C-96 -128 -108 -116 -116 -98C-80 -108 -60 -112 -40 -120Z',
      ),
      sub(
        pa(
          'second',
          'M20 -186C-10 -214 -40 -214 -70 -214C-50 -196 -60 -180 -78 -166C-56 -160 -40 -150 -30 -140Z',
        ),
        0.4,
      ),
    ),
    px('legF', 'legBN', 2, crust, ...hind([-20, -66], [-2, -38], [-14, -14], 22)),
    px(
      'body',
      'body',
      3,
      crust,
      el('base', 8, -112, 68, 86, -8),
      el('accent', -18, -146, 46, 46, -14),
      plate(-58, -140, -68, -178, -38, -200, -22, -172, -42, -142),
      plate(-12, -182, -4, -212, 28, -208, 34, -182, 10, -168),
      plate(-62, -116, -36, -126, -28, -98, -50, -78, -66, -96),
      plate(-14, -152, 8, -160, 14, -130, -6, -116, -24, -128),
      plate(14, -162, 34, -170, 30, -140, 12, -130),
      plate(-26, -112, 0, -110, 4, -92, -20, -86, -32, -96),
      plate(-44, -140, -24, -134, -30, -112, -44, -114),
      pit(-46, -176, 7),
      pit(12, -190, 6),
      pit(-50, -98, 6),
      sub(el('second', 48, -128, 40, 38, -4), 0.5),
      sub(pa('extra', 'M54 -112L90 -114Q78 -82 54 -112Z'), 0.5),
      lw('M-10 -40Q14 -30 40 -38', 0.6),
    ),
    px('leg', 'legFN', 4, crust, ...hind([30, -62], [48, -36], [40, -14], 23)),
    px('paw', 'armN', 5, crust, ...forepaw(56, -84, 84, -70, 13)),
  ],
  eyes: {
    style: 'round',
    at: [
      [30, -146],
      [68, -148],
    ],
    size: 42,
  },
  head: [46, -136],
  mouth: [72, -102],
  center: [8, -112],
  k: 1,
  dx: 2,
  motion: motion('bob', 'pounce', 0.5, 0.04),
  anatomy: ['legs', 'claws', 'tail'],
  hook: 'a long four-tongued comet mane streaming far behind an upright crust body whose plates lift apart over molten seams',
});

/** A low forged fin along the back: base from a to b, tip swept back, with a dark quench edge. */
const fin = (a: [number, number], b: [number, number], tip: [number, number]) => [
  po('base', a[0], a[1], b[0], b[1], tip[0], tip[1]),
  sub(
    po(
      'extra',
      (a[0] + tip[0]) / 2,
      (a[1] + tip[1]) / 2,
      (a[0] + b[0] * 2 + tip[0] * 3) / 6,
      (a[1] + b[1] * 2 + tip[1] * 3) / 6,
      tip[0],
      tip[1],
    ),
    0.4,
  ),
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
      'fins',
      'tail1',
      1,
      { role: 'hook' },
      ...fin([-10, -178], [18, -176], [-26, -208]),
      ...fin([-50, -156], [-24, -172], [-72, -188]),
      ...fin([-76, -122], [-58, -146], [-102, -150]),
      lf('base', -60, -74, -122, -40, 30, 6),
      sub(lf('extra', -96, -54, -122, -40, 14, 3), 0.45),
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
