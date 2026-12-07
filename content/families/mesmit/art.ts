import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  lf,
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

const family = 'mesmit';
/** Emerald back, gold breast and sparks, magenta gorget and crest, a dark bill and feet. */
const palette = { base: '#1C9C84', second: '#F7DD6E', accent: '#D2387F', extra: '#2E2B3F' };
const gloss = { surface: 'glossy' } as const;

/** A hover wing: a covert leaf with primaries fanning out past it, raised over the back. */
const wing = (x: number, y: number, a0: number, a1: number, n: number, len: number, w: number) => {
  const am = ((a0 + a1) / 2) * (Math.PI / 180);
  return [
    ...feathers('base', [x, y], a0, a1, n, len, w, { shrink: 0.12 }),
    sub(lf('base', x + 4, y, x + Math.cos(am) * len * 0.55, y + Math.sin(am) * len * 0.55, w * 1.5, 4), 0.5),
  ];
};

/**
 * The lightning gorget: a throat bib from the bill base down the chest, its lower edge cut into
 * zig-zag points that stand out past the breast, with a gold zig-zag spark across it.
 */
const gorget = (x: number, y: number, s: number) => {
  const P = (u: number, v: number) => `${Math.round(x + u * s)} ${Math.round(y + v * s)}`;
  return [
    pa(
      'accent',
      `M${P(2, -2)}Q${P(8, 8)} ${P(8, 16)}L${P(20, 32)}L${P(6, 30)}L${P(10, 50)}L${P(-4, 36)}L${P(-8, 54)}L${P(-18, 36)}L${P(-30, 46)}L${P(-32, 26)}Q${P(-30, 8)} ${P(-20, 0)}Q${P(-8, -6)} ${P(2, -2)}Z`,
    ),
    mk(
      pa(
        'second',
        `M${P(-30, 24)}L${P(-16, 8)}L${P(-8, 20)}L${P(4, 6)}L${P(12, 16)}L${P(4, 26)}L${P(-6, 34)}L${P(-14, 24)}L${P(-26, 38)}Z`,
      ),
    ),
  ];
};

/** A needle bill from (x, y), `len` long, tilted `ang` degrees (negative points up), with a gape seam. */
const bill = (x: number, y: number, len: number, r: number, ang = 3) => {
  const c = Math.cos((ang * Math.PI) / 180);
  const sn = Math.sin((ang * Math.PI) / 180);
  const X = (u: number) => Math.round(x + c * u);
  const Y = (u: number) => Math.round(y + sn * u);
  return [
    ca('extra', x, y, X(len), Y(len), r, 6.5),
    lw(`M${X(2)} ${Y(2) + 1}L${X(len * 0.55)} ${Y(len * 0.55) + 1}`, 0.6),
  ];
};

/** Tucked feet: two short dark shanks with curled toes under the belly. */
const feet = (x: number, y: number) => [
  ca('extra', x, y, x + 6, y + 16, 6),
  ca('extra', x + 6, y + 16, x + 18, y + 18, 6),
  ca('extra', x + 16, y - 2, x + 24, y + 12, 6),
  ca('extra', x + 24, y + 12, x + 36, y + 12, 6),
];

/** Perching feet on the ground: two dark shanks, forward toes and a hind toe. */
const perch = (x: number) => [ca('extra', x, -30, x + 2, -8, 6), ca('extra', x - 10, -6, x + 16, -6, 6)];

/** Stage 1 perches: an upright round fledgling with folded wings, a stub tail and a short bill. */
const mesmit = form({
  batch: 'P09',
  id: 'mesmit',
  family,
  plan: 'avian',
  cls: 'xs',
  palette,
  pieces: [
    pc('feet', 'legFN', 1, ...perch(-18), ...perch(8)),
    px('tail', 'tail1', 1, gloss, ...feathers('base', [-36, -56], 116, 146, 3, 46, 20)),
    px(
      'body',
      'body',
      2,
      { ...gloss, belly: { fill: 'second', depth: 0.45 } },
      el('base', -6, -80, 48, 56, -12),
    ),
    px(
      'wing',
      'wingN',
      3,
      gloss,
      lf('base', -4, -110, -50, -38, 34, -6),
      ...feathers('base', [-30, -64], 112, 128, 2, 36, 16),
      sub(lf('base', -2, -108, -30, -70, 26, -4), 0.5),
    ),
    px(
      'head',
      'head',
      4,
      gloss,
      ci('base', 20, -144, 46),
      ...feathers('accent', [0, -178], -150, -120, 2, 30, 16),
      sub(el('second', -2, -140, 9, 7), 0.4),
    ),
    pc('bill', 'jaw', 5, ...bill(56, -146, 46, 6)),
    px('gorget', 'crest', 6, { ...gloss, role: 'hook' }, ...gorget(48, -126, 1.05)),
  ],
  eyes: {
    style: 'round',
    at: [
      [26, -154],
      [44, -156],
    ],
    size: 28,
  },
  head: [20, -144],
  mouth: [102, -144],
  center: [-6, -80],
  motion: motion('bob', 'swoop', 0.8, 0.04),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a small jagged magenta gorget on a round perched fledgling',
  k: 1.12,
  dx: -4,
});

/**
 * Stage 2 flies the shuttle display: the body levels out, both wings sweep back in a blur, the
 * gorget flares wide past the cheeks and the tail opens into a broad fan.
 */
const mesmerhum = form({
  batch: 'P09',
  id: 'mesmerhum',
  family,
  plan: 'avian',
  cls: 's',
  palette,
  pieces: [
    px('wingF', 'wingF', 1, gloss, ...wing(-24, -138, -164, -132, 4, 104, 22)),
    px(
      'tail',
      'tail1',
      1,
      { ...gloss, role: 'feature' },
      ...feathers('base', [-62, -104], 118, 186, 5, 64, 24, { shrink: 0.05 }),
      ...feathers('extra', [-62, -104], 126, 178, 3, 30, 16),
    ),
    pc('feet', 'legFN', 2, ...feet(-8, -90)),
    px(
      'body',
      'body',
      3,
      { ...gloss, belly: { fill: 'second', depth: 0.4 } },
      el('base', -14, -112, 70, 38, -12),
    ),
    px(
      'head',
      'head',
      4,
      gloss,
      ci('base', 44, -138, 38),
      ...feathers('accent', [22, -166], -170, -140, 3, 44, 16),
      sub(el('second', 24, -134, 8, 6), 0.4),
    ),
    pc('bill', 'jaw', 5, ...bill(76, -144, 62, 6, -6)),
    px('gorget', 'crest', 6, { ...gloss, role: 'hook' }, ...gorget(70, -122, 1.35)),
    px('wing', 'wingN', 7, gloss, ...wing(-6, -128, -146, -108, 4, 112, 24)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [50, -148],
      [66, -150],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [44, -138],
  mouth: [138, -150],
  center: [-14, -112],
  motion: motion('hover', 'swoop', 0.8, 0.035),
  anatomy: ['beak', 'wings', 'legs', 'tail'],
  hook: 'a flared lightning gorget and a fanned tail in a level display dive',
  k: 0.88,
  dx: -4,
});

/** Racket streamers: two long bare tail shafts curving back, each ending in a magenta vane. */
const streamers = (lines: [number, number, number][][]) =>
  lines.flatMap((l) => {
    const [ex, ey] = l[l.length - 1] as [number, number, number];
    return [
      pa('base', tube(l)),
      sub(lf('accent', ex + 8, ey, ex - 36, ey - 4, 32, 3), 0.5),
      lw(`M${ex + 2} ${ey}L${ex - 20} ${ey - 3}`, 0.6),
    ];
  });

/** The halo fan: magenta crest feathers radiating round the head, a gold inner ring, a spark eye-mark. */
const halo = (x: number, y: number) => [
  ...feathers('accent', [x, y], -196, -24, 8, 66, 22),
  ...feathers('second', [x, y], -190, -30, 7, 46, 20),
  sub(
    po(
      'second',
      x - 8,
      y - 96,
      x - 2,
      y - 82,
      x + 12,
      y - 76,
      x - 2,
      y - 70,
      x - 8,
      y - 56,
      x - 14,
      y - 70,
      x - 28,
      y - 76,
      x - 14,
      y - 82,
    ),
    0.5,
  ),
  sub(ci('extra', x - 8, y - 76, 7), 0.4),
];

/**
 * Stage 3 hangs upright in a hovering display: both wings raised high over the back, the halo crest
 * open, and two long racket streamers hanging from a short tail.
 */
const mesmeray = form({
  batch: 'P09',
  id: 'mesmeray',
  family,
  plan: 'avian',
  cls: 'm',
  palette,
  pieces: [
    px('halo', 'crest', 2, { surface: 'glossy', role: 'feature' }, ...halo(20, -222)),
    px('wingF', 'wingF', 1, gloss, ...wing(-6, -180, -96, -56, 4, 116, 24)),
    px(
      'streamers',
      'tail2',
      1,
      { role: 'feature' },
      ...streamers([
        [
          [-22, -96, 7.5],
          [-50, -74, 7.5],
          [-92, -62, 7.5],
          [-132, -70, 7.5],
        ],
        [
          [-14, -92, 7.5],
          [-36, -50, 7.5],
          [-76, -30, 7.5],
          [-112, -34, 7.5],
        ],
      ]),
    ),
    pc('feet', 'legFN', 2, ca('extra', 8, -96, 16, -78, 7), ca('extra', 16, -78, 30, -76, 7)),
    px('tail', 'tail1', 2, gloss, ...feathers('base', [-18, -96], 90, 150, 4, 52, 24)),
    px(
      'body',
      'body',
      3,
      { ...gloss, belly: { fill: 'second', depth: 0.42 } },
      el('base', -4, -140, 50, 70, -14),
    ),
    px('head', 'head', 4, gloss, ci('base', 22, -218, 38), sub(el('second', 4, -212, 10, 7), 0.4)),
    pc('bill', 'jaw', 5, ...bill(54, -222, 74, 7, 4)),
    px('gorget', 'eyes', 6, { ...gloss, role: 'hook' }, ...gorget(50, -200, 1.3)),
    px('wing', 'wingN', 7, gloss, ...wing(-12, -174, -158, -116, 4, 128, 26)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [28, -226],
      [44, -228],
    ],
    size: 25,
    iris: 'extra',
  },
  head: [22, -218],
  mouth: [128, -218],
  center: [-4, -142],
  motion: motion('hover', 'swoop', 0.8, 0.035),
  anatomy: ['beak', 'wings', 'legs', 'tail'],
  hook: 'a lightning gorget under a halo fan, wings raised high over two racket streamers',
  k: 0.79,
  dx: 8,
  dy: 17,
});

export default {
  provenance: provenance('content/families/mesmit/brief.ts', 'P09', 2),
  arts: [mesmit, mesmerhum, mesmeray],
} satisfies FormArtModule;
