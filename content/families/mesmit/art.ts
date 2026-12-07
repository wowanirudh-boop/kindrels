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

/** A needle bill: a dark tapering capsule with a gape seam. */
const bill = (x: number, y: number, len: number, r: number) => [
  ca('extra', x, y, x + len, y + len * 0.06, r, 6),
  lw(`M${x + 2} ${y + 1}L${x + len * 0.55} ${y + len * 0.04 + 1}`, 0.6),
];

/** Tucked feet: two short dark shanks with curled toes under the belly. */
const feet = (x: number, y: number) => [
  ca('extra', x, y, x + 6, y + 18, 6),
  ca('extra', x + 6, y + 18, x + 18, y + 20, 6),
  ca('extra', x + 16, y - 2, x + 24, y + 14, 6),
  ca('extra', x + 24, y + 14, x + 36, y + 14, 6),
];

const mesmit = form({
  batch: 'P09',
  id: 'mesmit',
  family,
  plan: 'avian',
  cls: 'xs',
  palette,
  pieces: [
    px('wingF', 'wingF', 1, gloss, ...wing(-28, -128, -166, -134, 4, 84, 22)),
    pc('feet', 'legFN', 2, ...feet(-12, -60)),
    px('tail', 'tail1', 2, gloss, ...feathers('base', [-50, -76], 108, 140, 3, 58, 22)),
    px(
      'body',
      'body',
      3,
      { ...gloss, belly: { fill: 'second', depth: 0.42 } },
      el('base', -16, -104, 62, 44, -52),
    ),
    px(
      'head',
      'head',
      4,
      gloss,
      ci('base', 22, -152, 44),
      ...feathers('accent', [-4, -186], -150, -112, 3, 36, 16),
      sub(el('second', 0, -146, 9, 7), 0.4),
    ),
    pc('bill', 'jaw', 5, ...bill(54, -156, 58, 6)),
    px('gorget', 'crest', 6, { ...gloss, role: 'hook' }, ...gorget(46, -138, 1)),
    px('wing', 'wingN', 7, gloss, ...wing(-16, -124, -140, -100, 4, 96, 24)),
  ],
  eyes: {
    style: 'round',
    at: [
      [26, -162],
      [44, -164],
    ],
    size: 26,
  },
  head: [22, -152],
  mouth: [120, -152],
  center: [-16, -104],
  motion: motion('hover', 'swoop', 0.8, 0.04),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a jagged magenta gorget crackling with yellow zig-zag sparks',
});

/** Racket streamers: two long bare tail shafts curving back, each ending in a magenta vane. */
const streamers = (lines: [number, number, number][][]) =>
  lines.flatMap((l) => {
    const [ex, ey] = l[l.length - 1] as [number, number, number];
    return [
      pa('base', tube(l)),
      sub(lf('accent', ex + 6, ey, ex - 24, ey + 6, 22, 3), 0.5),
      lw(`M${ex + 2} ${ey + 1}L${ex - 22} ${ey + 5}`, 0.6),
    ];
  });

/** The halo fan: magenta crest feathers radiating round the head, a gold inner ring, a spark eye-mark. */
const halo = (x: number, y: number) => [
  ...feathers('accent', [x, y], -196, -24, 8, 74, 22),
  ...feathers('second', [x, y], -190, -30, 7, 50, 20),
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
  sub(ci('extra', x - 8, y - 76, 6), 0.4),
];

const adult = (id: string, cls: 's' | 'm', fan: boolean) =>
  form({
    batch: 'P09',
    id,
    family,
    plan: 'avian',
    cls,
    palette,
    pieces: [
      ...(fan ? [px('halo', 'crest', 0, { surface: 'glossy', role: 'feature' }, ...halo(28, -178))] : []),
      px('wingF', 'wingF', 1, gloss, ...wing(-30, -146, -192, -164, 3, 86, 22)),
      px(
        'streamers',
        'tail2',
        1,
        { role: 'feature' },
        ...streamers([
          [
            [-40, -98, 6],
            [-62, -60, 6],
            [-80, -44, 6],
            [-96, -40, 6],
          ],
          [
            [-32, -94, 6],
            [-44, -52, 6],
            [-56, -26, 6],
            [-72, -16, 6],
          ],
        ]),
      ),
      pc('feet', 'legFN', 2, ...feet(2, -100)),
      px('tail', 'tail1', 2, gloss, ...feathers('base', [-42, -100], 112, 140, 3, 48, 20)),
      px(
        'body',
        'body',
        3,
        { ...gloss, belly: { fill: 'second', depth: 0.42 } },
        el('base', -4, -130, 66, 36, -52),
      ),
      px(
        'head',
        'head',
        4,
        gloss,
        ci('base', 30, -178, 36),
        ...(fan ? [] : feathers('accent', [6, -204], -160, -118, 3, 40, 16)),
        sub(el('second', 10, -172, 8, 6), 0.4),
      ),
      pc('bill', 'jaw', 5, ...bill(60, -182, 66, 6)),
      px('gorget', 'eyes', 6, { ...gloss, role: 'hook' }, ...gorget(52, -164, 1.2)),
      px('wing', 'wingN', 7, gloss, ...wing(-10, -150, -172, -134, 4, 104, 24)),
    ],
    eyes: {
      style: 'keen',
      at: [
        [36, -186],
        [52, -188],
      ],
      size: 22,
      iris: 'extra',
    },
    head: [30, -178],
    mouth: [124, -178],
    center: [-4, -130],
    motion: motion('hover', 'swoop', 0.8, 0.035),
    anatomy: ['beak', 'wings', 'legs', 'tail'],
    hook: fan
      ? 'a lightning gorget under a halo fan with a spark eye-mark'
      : 'a jagged lightning gorget over two racket streamers',
    k: fan ? 0.86 : 0.94,
    dx: fan ? 4 : -2,
  });

export default {
  provenance: provenance('content/families/mesmit/brief.ts', 'P09', 1),
  arts: [mesmit, adult('mesmerhum', 's', false), adult('mesmeray', 'm', true)],
} satisfies FormArtModule;
