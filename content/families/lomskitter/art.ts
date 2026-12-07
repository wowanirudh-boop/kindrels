import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  hemBand,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  scaleRows,
  spadeClaws,
  sub,
  tuft,
} from '../../art/plans/kit';

type XY = [number, number];
const family = 'lomskitter';
/** Snow-white head and belly, a dark slate back and wings, lemon bill, ink wingtips and legs. */
const palette = { base: '#F2F5F8', second: '#4F5E70', accent: '#F2C230', extra: '#2A3242' };
/** Lomhollow keeps the white gull with the dark slate back, turf-dulled; violet-ink wingtips. */
const burrow = { base: '#F2F5F8', second: '#5A5E66', accent: '#F2C230', extra: '#463A5E' };
const down = { surface: 'fur' } as const;
const r1 = (v: number) => Math.round(v);
const P = (...v: number[]): XY[] => v.flatMap((x, i): XY[] => (i % 2 ? [] : [[x, v[i + 1] as number]]));

/** A webbed foot: three toes fanning from the ankle with two toe seams. */
const foot = (x: number, y: number, w: number, fill: 'extra' | 'accent' = 'extra') => [
  sub(po(fill, x - 4, y - 8, x + w, y - 3, x + w - 3, y + 5, x - w * 0.3, y + 5), 0.5),
  lw(`M${x + 2} ${y - 4}L${r1(x + w * 0.6)} ${y + 3}`, 0.7),
  lw(`M${x + 2} ${y - 5}L${r1(x + w * 0.85)} ${y - 1}`, 0.7),
];

/** A black leg: shin capsule and webbed foot on the ground. */
const leg = (hx: number, hy: number, ax: number, w: number, r = 8) => [
  ca('extra', hx, hy, ax, -8, r, r * 0.8),
  ...foot(ax - 6, -6, w),
];

/** The line's ink ear spot: a dark smudge behind the eye, on every stage. */
const earSpot = (x: number, y: number, r: number) => sub(el('extra', x, y, r, r * 0.8, -20), 0.35);

/** A slim gull bill from the face to a hooked tip, with the gape seam and a nostril. */
const bill = (x: number, y: number, len: number, h: number, down = 4) => [
  pa(
    'accent',
    `M${x} ${y - h}C${x + len * 0.5} ${y - h * 0.9} ${x + len * 0.9} ${y - h * 0.4} ${x + len} ${y + down}C${x + len * 0.8} ${y + h * 0.5} ${x + len * 0.4} ${y + h * 0.8} ${x} ${y + h * 0.7}Z`,
  ),
  lw(`M${x + 2} ${y + 1}Q${x + len * 0.5} ${y + 2} ${x + len * 0.92} ${y + down * 0.6}`, 0.8),
  lw(`M${x + len * 0.25} ${y - h * 0.4}L${x + len * 0.45} ${y - h * 0.35}`, 0.6),
];

/**
 * A folded wing from shoulder `s` to tip `t`: ink primaries fan past the tip, grey coverts over
 * their roots with a feather seam.
 */
function folded(s: XY, t: XY, w: number, ink = 'extra' as const) {
  const a = (Math.atan2(t[1] - s[1], t[0] - s[0]) * 180) / Math.PI;
  const len = Math.hypot(t[0] - s[0], t[1] - s[1]);
  const m: XY = [s[0] + (t[0] - s[0]) * 0.5, s[1] + (t[1] - s[1]) * 0.5];
  return [
    ...feathers(ink, m, a - 7, a + 5, 3, len * 0.55, w * 0.42),
    lf('second', s[0], s[1], r1(s[0] + (t[0] - s[0]) * 0.72), r1(s[1] + (t[1] - s[1]) * 0.72), w, -5),
    sub(lf('second', s[0] + 4, s[1] + 4, r1(m[0]), r1(m[1]), w * 0.66, -4), 0.5),
  ];
}

/**
 * An open crescent wing: a row of grey secondaries hanging from the arm (shoulder `s` to wrist
 * `wr`), the arm over their roots, and primaries fanning from the wrist between angles a0..a1:
 * grey feathers over longer ink ones, so only the tips are dipped in ink.
 */
function crescent(
  s: XY,
  wr: XY,
  a0: number,
  a1: number,
  plen: number,
  slen: number,
  trail: number,
  w: number,
) {
  const out = [];
  out.push(...feathers('extra', wr, a0, a1, 4, plen, w * 0.55, { shrink: 0.25 }));
  out.push(...feathers('second', wr, a0 + 2, a1 + 2, 4, plen * 0.8, w * 0.55, { shrink: 0.25 }));
  for (let i = 0; i < 4; i++) {
    const t = 0.15 + i * 0.24;
    const x = s[0] + (wr[0] - s[0]) * t;
    const y = s[1] + (wr[1] - s[1]) * t;
    const a = ((trail - i * 4) * Math.PI) / 180;
    out.push(
      sub(
        lf('second', r1(x), r1(y), r1(x + Math.cos(a) * slen), r1(y + Math.sin(a) * slen), w * 0.6, 0),
        0.45,
      ),
    );
  }
  out.push(lf('second', s[0], s[1], wr[0], wr[1], w, -10));
  return out;
}

/** Lomskitter: a downy chick hunkered low against the wind, head drawn into its shoulders. */
const lomskitter = form({
  id: 'lomskitter',
  family,
  plan: 'avian',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legFF', 1, ca('extra', -20, -30, -22, -8, 8, 6.5), ...foot(-28, -6, 28)),
    pc('tail', 'tail1', 1, ...feathers('base', [-84, -62], 168, 194, 3, 36, 18)),
    px(
      'body',
      'body',
      2,
      down,
      pa(
        'base',
        'M0 -132C52 -132 84 -102 82 -70C80 -36 50 -16 0 -16C-54 -16 -100 -34 -100 -70C-100 -106 -56 -132 0 -132Z',
      ),
      mk(el('second', -26, -96, 74, 34, -6)),
      lw('M-44 -30Q-34 -22 -22 -30', 0.6),
      lw('M-4 -26Q6 -18 18 -26', 0.6),
    ),
    px('tips', 'wingN', 3, { ...down, role: 'hook' }, ...folded([-4, -92], [-122, -84], 40)),
    pc('legs', 'legFN', 3, ca('extra', 22, -30, 26, -8, 8, 6.5), ...foot(20, -6, 30)),
    px(
      'head',
      'head',
      4,
      down,
      ci('base', 58, -112, 42),
      earSpot(40, -108, 10),
      sub(tuft('base', [52, -148], [42, -170], 3, 24), 0.5),
      sub(tuft('base', [84, -86], [96, -70], 3, 18), 0.5),
    ),
    px('bill', 'jaw', 5, { surface: 'glossy' }, ...bill(94, -106, 32, 9)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [66, -120],
      [86, -122],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [58, -112],
  mouth: [124, -102],
  center: [-8, -72],
  motion: motion('bob', 'swoop', 0.6, 0.04),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'stubby ink-dipped wingtips crossing past the tail',
  k: 0.92,
  dx: -6,
});

const lomgale = form({
  id: 'lomgale',
  family,
  plan: 'avian',
  cls: 'm',
  palette,
  pieces: [
    px(
      'wingF',
      'wingF',
      0,
      { role: 'hook' },
      ...crescent([-4, -116], [-44, -182], -168, -128, 82, 46, 176, 34),
    ),
    pc('legsF', 'legFF', 1, ...leg(-20, -46, -26, 34, 8.5)),
    pc('tail', 'tail1', 1, ...feathers('base', [-76, -86], 158, 182, 4, 56, 20, { shrink: 0.2 })),
    px(
      'body',
      'body',
      2,
      { belly: { fill: 'base', depth: 0.3 } },
      pa(
        'base',
        'M60 -150C80 -126 78 -84 52 -60C24 -36 -30 -42 -70 -68C-92 -82 -96 -98 -80 -106C-50 -126 0 -146 60 -150Z',
      ),
      mk(el('second', -20, -108, 66, 22, -14)),
    ),
    px('tips', 'wingN', 3, { role: 'hook' }, ...folded([-2, -104], [-134, -92], 32)),
    pc('legs', 'legFN', 3, ...leg(14, -48, 16, 36, 8.5)),
    px(
      'head',
      'head',
      4,
      down,
      pa('base', 'M44 -140C40 -176 52 -214 86 -216C114 -218 128 -198 124 -172C120 -152 100 -144 80 -136Z'),
      lw('M50 -162Q62 -146 86 -144', 0.6),
      earSpot(78, -186, 10),
      sub(tuft('base', [60, -208], [36, -214], 3, 18), 0.5),
    ),
    px('bill', 'jaw', 5, { surface: 'glossy' }, ...bill(118, -190, 46, 9, 6)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [96, -198],
      [110, -199],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [88, -186],
  mouth: [160, -184],
  center: [-10, -96],
  motion: motion('sway', 'swoop', 0.45, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a long crescent wing raised into the gale, its ink-dipped primaries fanned',
  k: 0.76,
  dx: -9,
});

const lomstack = form({
  id: 'lomstack',
  family,
  plan: 'avian',
  cls: 'l',
  palette,
  pieces: [
    px(
      'wingF',
      'wingF',
      0,
      { role: 'hook' },
      ...crescent([-10, -146], [-60, -218], -160, -124, 96, 50, 186, 38),
    ),
    pc('legsF', 'legFF', 1, ...leg(-24, -62, -30, 38, 9)),
    pc('tail', 'tail1', 1, ...feathers('base', [-80, -100], 155, 180, 5, 46, 22, { shrink: 0.3 })),
    px(
      'body',
      'body',
      2,
      { belly: { fill: 'base', depth: 0.3 } },
      pa(
        'base',
        'M76 -186C104 -158 100 -104 66 -80C30 -56 -40 -64 -86 -92C-106 -106 -106 -122 -90 -130C-52 -152 14 -190 76 -186Z',
      ),
      mk(el('second', -20, -132, 70, 22, -14)),
    ),
    px(
      'ruff',
      'body',
      3,
      down,
      ...scaleRows('base', 70, -140, 34, 50, 3, 20, { to: 'down', span: [0.1, 1] }),
    ),
    px('wing', 'wingN', 4, { role: 'hook' }, ...crescent([16, -150], [0, -236], -128, -92, 100, 50, 176, 40)),
    pc('legs', 'legFN', 4, ...leg(16, -64, 18, 40, 9)),
    px(
      'head',
      'head',
      5,
      down,
      pa('base', 'M56 -188C52 -222 70 -254 106 -256C136 -258 150 -236 146 -210C142 -188 120 -180 96 -174Z'),
      sub(tuft('base', [80, -246], [52, -250], 3, 22), 0.5),
      lw('M64 -200Q78 -186 104 -186', 0.6),
      earSpot(96, -222, 11),
    ),
    px('bill', 'jaw', 6, { surface: 'glossy' }, ...bill(140, -230, 48, 11, 8)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [116, -236],
      [132, -237],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [106, -222],
  mouth: [186, -222],
  center: [-6, -120],
  motion: motion('sway', 'swoop', 0.35, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'both crescent wings raised high in a wing-up display, the ink-dipped primaries long and swept',
  k: 0.7,
  dx: -10,
});

const lomhollow = form({
  id: 'lomhollow',
  family,
  plan: 'avian',
  cls: 'm',
  palette: burrow,
  surface: 'fur',
  pieces: [
    pc('tail', 'tail1', 1, ...feathers('base', [-78, -104], 168, 196, 3, 46, 20)),
    pc(
      'legsF',
      'legFF',
      1,
      ca('extra', -28, -64, -34, -12, 9, 8),
      ...foot(-46, -6, 38),
      hemBand('second', -80, 20, -22, 40, { jag: true, n: 5, h: 8 }),
    ),
    px(
      'body',
      'body',
      2,
      { belly: { fill: 'base', depth: 0.3 } },
      pa(
        'base',
        'M44 -164C80 -150 84 -96 60 -70C34 -46 -40 -48 -76 -78C-98 -96 -96 -126 -70 -144C-34 -168 14 -176 44 -164Z',
      ),
      // Terra cue: turf-burrow soil caked up the belly in jagged teeth.
      hemBand('second', -100, 90, -76, 40, { jag: true, n: 6, h: 14 }),
      lw('M-30 -62Q-20 -54 -8 -62', 0.6),
      lw('M10 -60Q20 -52 32 -60', 0.6),
    ),
    px(
      'tips',
      'wingN',
      3,
      { role: 'hook' },
      ...feathers('extra', [-40, -118], 164, 184, 3, 104, 22),
      lf('second', 40, -158, -80, -118, 58, -8),
      ...feathers('second', [10, -132], 158, 176, 3, 78, 22),
      ...feathers('second', [30, -142], 152, 170, 3, 52, 22),
    ),
    pc(
      'legs',
      'legFN',
      3,
      ca('extra', 26, -64, 30, -12, 10, 9),
      ...foot(18, -6, 42),
      hemBand('second', 0, 80, -22, 40, { jag: true, n: 5, h: 8 }),
      ...spadeClaws('second', [54, -10], 31, { n: 2, angle: 4, spread: 16 }),
    ),
    px(
      'head',
      'head',
      4,
      down,
      ca('base', 40, -150, 78, -150, 30, 28),
      el('base', 92, -150, 40, 36),
      earSpot(70, -144, 10),
      lw('M62 -124Q76 -116 96 -120', 0.6),
    ),
    px('bill', 'jaw', 5, { surface: 'glossy' }, ...bill(124, -146, 44, 10, 5)),
    px(
      'plumes',
      'crest',
      6,
      { role: 'feature' },
      lf('extra', 104, -166, 36, -196, 18, -8),
      sub(lf('extra', 96, -160, 30, -176, 16, -4), 0.5),
    ),
  ],
  eyes: { style: 'glow', at: P(94, -152, 112, -153), size: 26, iris: 'extra' },
  head: [92, -150],
  mouth: [162, -136],
  center: [-6, -106],
  motion: motion('breathe', 'lunge', 0.35, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'claws'],
  hook: 'violet-dipped primaries folded long past the tail under soil-brown wing rows',
  k: 0.77,
  dx: -4,
});

export default {
  provenance: provenance('content/families/lomskitter/brief.ts', 'P08', 1),
  arts: [lomskitter, lomgale, lomstack, lomhollow],
} satisfies FormArtModule;
