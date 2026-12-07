import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  feathers,
  form,
  lf,
  ln,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'gizzchick';
/** Dusky mauve plumage, rose bare skin, a toxic-violet ruff, a bone-cream beak and talons. */
const palette = { base: '#5E4A5C', second: '#E8939C', accent: '#9B4FD8', extra: '#EFE3C8' };
type XY = [number, number];
const down = { surface: 'fur' } as const;

/** A bare rose leg with three toes and bone talons. */
function leg(hip: XY, foot: XY, r: number, L: number) {
  const [x, y] = foot;
  return [
    ca('second', hip[0], hip[1], x, y, r, r * 0.8),
    sub(lf('second', x, y, x + L, y + 2, 12, 0), 0.5),
    sub(lf('second', x, y + 1, x + L * 0.75, y + 5, 12, 0), 0.5),
    sub(lf('second', x, y, x - L * 0.45, y + 3, 12, 0), 0.5),
    ...claws(
      'extra',
      [
        [x + L, y + 2],
        [x + L * 0.75, y + 5],
      ],
      10,
      30,
      0.3,
    ),
  ];
}

/** The ruff: a collar of lobed violet feathers with drip-bulb tips. */
function ruff(c: XY, rx: number, ry: number, n: number, drips: XY[], back: XY) {
  return [
    tuft('accent', [c[0] - rx * 0.5, c[1] - ry * 0.2], back, 3, ry * 1.6),
    el('accent', c[0], c[1], rx, ry, -10),
    sub(
      tuft('accent', [c[0] - rx * 0.2, c[1] + ry * 0.3], [c[0] - rx * 0.05, c[1] + ry * 1.55], n, rx * 1.7),
      0.45,
    ),
    ...drips.map(([x, y]) => sub(ci('accent', x, y, 6.5), 0.4)),
  ];
}

/** Bare head with a hooked bone beak, a nostril seam and a rose wattle ending in a bulb. */
function head(neck: [number, number, number][], c: XY, r: number, s: number) {
  const [x, y] = c;
  return [
    pa('second', tube(neck)),
    ci('second', x, y, r),
    pa(
      'extra',
      `M${x + r * 0.6} ${y - r * 0.5}C${x + r * 1.4 * s} ${y - r * 0.7} ${x + r * 2 * s} ${y - r * 0.1} ${x + r * 1.85 * s} ${y + r * 0.6}C${x + r * 1.6 * s} ${y + r * 0.25} ${x + r * 1.2} ${y + r * 0.35} ${x + r * 0.7} ${y + r * 0.35}Z`,
    ),
    ln(`M${x + r * 0.85} ${y + r * 0.1}Q${x + r * 1.3} ${y + r * 0.16} ${x + r * 1.6 * s} ${y + r * 0.1}`),
    lw(`M${x + r * 0.95} ${y - r * 0.3}L${x + r * 1.2} ${y - r * 0.3}`, 0.8),
    sub(lf('second', x + r * 0.55, y + r * 0.45, x + r * 0.5, y + r * 1.35, r * 0.5, 2), 0.45),
    sub(ci('second', x + r * 0.5, y + r * 1.4, Math.max(6, r * 0.3)), 0.45),
  ];
}

/** A layered wing: coverts over a fan of primaries and a row of secondaries. */
function wing(root: XY, tip: XY, w: number, prim: [number, number, number, number]) {
  const a = (Math.atan2(tip[1] - root[1], tip[0] - root[0]) * 180) / Math.PI;
  const m: XY = [root[0] + (tip[0] - root[0]) * 0.55, root[1] + (tip[1] - root[1]) * 0.55];
  return [
    ...feathers('base', m, a + prim[0], a + prim[1], prim[2], prim[3], w * 0.42, { shrink: 0.25 }),
    lf(
      'base',
      root[0],
      root[1],
      Math.round(root[0] + (tip[0] - root[0]) * 0.8),
      Math.round(root[1] + (tip[1] - root[1]) * 0.8),
      w,
      -8,
    ),
    sub(lf('extra', root[0] + 8, root[1] + 8, Math.round(m[0]), Math.round(m[1]) + 6, w * 0.34, -4), 0.45),
    lw(
      `M${root[0] + 4} ${root[1] - 6}Q${Math.round(m[0] + 10)} ${Math.round(m[1] - 14)} ${Math.round(m[0] - 6)} ${Math.round(m[1] - 10)}`,
      0.7,
    ),
  ];
}

/** A half-open wing: secondaries hanging from the arm, finger primaries fanning from the wrist, coverts on top. */
function spread(
  sh: XY,
  wr: XY,
  w: number,
  fing: [number, number, number, number],
  sec: [number, number, number, number],
) {
  const mid: XY = [Math.round((sh[0] + wr[0]) / 2), Math.round((sh[1] + wr[1]) / 2)];
  return [
    ...feathers('base', mid, sec[0], sec[1], sec[2], sec[3], 24, { shrink: 0.1 }),
    ...feathers('base', wr, fing[0], fing[1], fing[2], fing[3], 18, { shrink: 0.2, bend: 3 }),
    lf('base', sh[0], sh[1], wr[0], wr[1], w, -10),
    sub(lf('extra', sh[0] - 6, sh[1] + 8, wr[0] + 10, wr[1] + 14, w * 0.34, -6), 0.45),
    lw(`M${sh[0] - 4} ${sh[1] - 8}Q${mid[0]} ${mid[1] - 16} ${wr[0] + 8} ${wr[1] - 2}`, 0.7),
  ];
}

const gizzchick = form({
  id: 'gizzchick',
  family,
  batch: 'P05',
  plan: 'avian',
  cls: 's',
  palette,
  pieces: [
    pc('legs', 'legFN', 1, ...leg([-26, -50], [-30, -12], 9, 30), ...leg([14, -50], [14, -12], 9, 32)),
    pc('tail', 'tail1', 1, ...feathers('base', [-64, -92], 160, 196, 3, 44, 20)),
    px(
      'body',
      'body',
      2,
      down,
      el('base', -8, -96, 62, 58),
      sub(tuft('base', [-60, -120], [-82, -100], 3, 28), 0.45),
    ),
    px('wing', 'wingN', 3, down, ...wing([-12, -116], [-64, -66], 34, [-10, 12, 3, 38])),
    px(
      'ruff',
      'crest',
      4,
      { ...down, role: 'hook' },
      ...ruff(
        [40, -134],
        34,
        20,
        4,
        [
          [22, -102],
          [50, -100],
        ],
        [-2, -178],
      ),
    ),
    px(
      'head',
      'head',
      5,
      { surface: 'matte' },
      ...head(
        [
          [36, -138, 18],
          [50, -160, 20],
        ],
        [54, -170],
        34,
        0.8,
      ),
      sub(tuft('base', [40, -198], [30, -216], 3, 26), 0.45),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [60, -178],
      [78, -180],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [54, -170],
  mouth: [106, -158],
  center: [-8, -96],
  motion: motion('bob', 'swoop', 0.55, 0.04),
  anatomy: ['beak', 'wings', 'legs', 'claws'],
  hook: 'a small toxic-violet ruff collar with drip-bulb tips under a bare rose head',
  dx: -6,
});

const gizzcondor = form({
  id: 'gizzcondor',
  family,
  batch: 'P05',
  plan: 'avian',
  cls: 'l',
  palette,
  pieces: [
    px(
      'wingF',
      'wingF',
      0,
      down,
      ...spread([-4, -150], [-20, -206], 38, [240, 280, 3, 54], [150, 170, 2, 40]),
    ),
    pc('tail', 'tail1', 1, ...feathers('base', [-60, -80], 150, 176, 4, 58, 22, { shrink: 0.15 })),
    pc(
      'legs',
      'legFN',
      2,
      ...leg([-26, -60], [-30, -12], 11, 36),
      ...leg([8, -60], [10, -12], 11, 38),
      sub(tuft('base', [-28, -84], [-30, -46], 3, 30), 0.45),
      sub(tuft('base', [6, -84], [8, -46], 3, 30), 0.45),
    ),
    px('body', 'body', 3, down, el('base', -18, -104, 64, 46, -14)),
    px('wing', 'wingN', 4, down, ...spread([2, -132], [-84, -186], 54, [192, 244, 5, 70], [116, 146, 4, 64])),
    px(
      'ruff',
      'crest',
      5,
      { ...down, role: 'hook' },
      ...ruff(
        [40, -146],
        36,
        24,
        5,
        [
          [16, -112],
          [38, -106],
          [60, -112],
        ],
        [14, -194],
      ),
    ),
    px(
      'head',
      'head',
      6,
      { surface: 'matte' },
      ...head(
        [
          [44, -156, 13],
          [60, -174, 11],
          [72, -182, 12],
        ],
        [80, -186],
        26,
        1.05,
      ),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [82, -192],
      [96, -193],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [80, -186],
  mouth: [126, -172],
  center: [-16, -112],
  motion: motion('bob', 'swoop', 0.35, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'claws'],
  hook: 'a great toxic-violet ruff with drip bulbs at the base of a bare rose neck; huge layered wings held half-open',
  k: 0.84,
  dx: 6,
});

export default {
  provenance: provenance('content/families/gizzchick/brief.ts', 'P05', 1),
  arts: [gizzchick, gizzcondor],
} satisfies FormArtModule;
