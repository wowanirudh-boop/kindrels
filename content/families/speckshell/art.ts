import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, claws, el, form, lw, motion, pa, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'speckshell';
/** Meteoric-iron indigo shell, dusty lavender skin, silver-white star dots and claws. */
const palette = { base: '#3B2F6E', second: '#8E86B8', accent: '#E6E9F5' };
const skin = { surface: 'matte' } as const;

/** A cluster of three pale star dots. */
const stars = (x: number, y: number, r: number) => [
  sub(ci('accent', x, y, r), 0.35),
  sub(ci('accent', x + r * 2.1, y - r * 1.1, r * 0.8), 0.35),
  sub(ci('accent', x + r * 0.7, y + r * 1.9, r * 0.8), 0.35),
];

/** A thumbprint pit on the meteoric iron: a pale rim ring round a dark hollow. */
const pit = (x: number, y: number, r: number) => [
  sub(ci('second', x, y, r), 0.4),
  sub(ci('base', x + r * 0.1, y + r * 0.12, r * 0.64), 0.4),
];

/** A stumpy scaled tortoise leg: a column with a scale seam and silver claws. */
const leg = (x: number, top: number, w: number) => [
  ca('second', x, top, x + 2, -w * 1.1 - 2, w, w * 1.1),
  sub(el('second', x + 4, -11, w * 1.25, 10), 0.5),
  lw(`M${x - w * 0.6} ${top + 16}Q${x} ${top + 22} ${x + w * 0.6} ${top + 16}`, 0.6),
  ...claws(
    'accent',
    [
      [x + w * 0.9, -15],
      [x + w * 0.3, -14],
    ],
    11,
    0,
    0.3,
  ),
];

const speckshell = form({
  id: 'speckshell',
  family,
  plan: 'shelled',
  cls: 's',
  palette,
  pieces: [
    px('legsF', 'legFF', 1, skin, ...leg(30, -40, 15), ...leg(-80, -40, 15)),
    px(
      'head',
      'head',
      2,
      skin,
      ca('second', 56, -58, 86, -88, 22, 24),
      el('second', 98, -96, 32, 26, -10),
      sub(po('second', 112, -82, 132, -88, 124, -74), 0.4),
      lw('M104 -82Q116 -80 128 -84', 0.8),
      lw('M66 -70Q72 -58 80 -52', 0.6),
    ),
    pc('tail', 'tail1', 2, po('second', -100, -40, -130, -26, -98, -24)),
    px('legs', 'legFN', 3, skin, ...leg(54, -40, 17), ...leg(-58, -40, 17)),
    // Hook: a meteoric-iron dome with ringed thumbprint pits and pale star-dot clusters.
    px(
      'shell',
      'body',
      4,
      { surface: 'stone', role: 'hook' },
      pa('base', 'M-112 -34C-118 -212 92 -216 82 -34Z'),
      ...pit(-34, -112, 24),
      ...pit(34, -118, 15),
      ...pit(-88, -70, 13),
      ...stars(-84, -116, 7.5),
      ...stars(-6, -76, 7.5),
      ...stars(44, -84, 7.5),
      lw('M-58 -146Q-30 -158 0 -156', 0.7),
      sub(
        pa(
          'base',
          'M-116 -46L86 -46L86 -32Q76 -18 62 -28Q50 -18 38 -28Q26 -18 14 -28Q2 -18 -10 -28Q-22 -18 -34 -28Q-46 -18 -58 -28Q-70 -18 -82 -28Q-94 -18 -106 -28Q-116 -20 -116 -32Z',
        ),
        0.55,
      ),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [92, -105],
      [112, -107],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [98, -96],
  mouth: [124, -84],
  center: [-14, -90],
  motion: motion('breathe', 'slam', 0.3, 0.02),
  anatomy: ['shell', 'legs'],
  hook: 'a meteoric-iron shell with ringed thumbprint pits and pale star-dot clusters',
  surface: 'matte',
  batch: 'P13',
  k: 0.86,
  dx: -8,
});

/**
 * Half of a tilted orbit ring round (cx, cy): a band `t` thick along the ellipse (rx, ry), the
 * front (lower) half or the back (upper) half, as a polyline path.
 */
function orbit(cx: number, cy: number, rx: number, ry: number, t: number, tilt: number, front: boolean) {
  const a = (tilt * Math.PI) / 180;
  const pt = (u: number, sx: number, sy: number) => {
    const x = Math.cos(u) * sx;
    const y = Math.sin(u) * sy;
    return `${Math.round(cx + x * Math.cos(a) - y * Math.sin(a))} ${Math.round(cy + x * Math.sin(a) + y * Math.cos(a))}`;
  };
  const n = 16;
  const o: string[] = [];
  const i: string[] = [];
  for (let k = 0; k <= n; k++) {
    const u = ((front ? 0 : 180) + (180 * k) / n) * (Math.PI / 180);
    o.push(pt(u, rx, ry));
    i.unshift(pt(u, rx - t, ry - t * 0.75));
  }
  return `M${o.join('L')}L${i.join('L')}Z`;
}

const sphereback = form({
  id: 'sphereback',
  family,
  plan: 'shelled',
  cls: 'l',
  palette,
  pieces: [
    px('ringB', 'body', 0, { surface: 'metal' }, pa('accent', orbit(-14, -136, 124, 34, 20, -12, false))),
    px('legsF', 'legFF', 1, skin, ...leg(24, -70, 19), ...leg(-82, -70, 19)),
    px(
      'head',
      'head',
      2,
      skin,
      ca('second', 50, -94, 96, -142, 26, 26),
      el('second', 118, -150, 38, 30, -12),
      sub(po('second', 136, -134, 162, -142, 150, -124), 0.4),
      lw('M128 -134Q142 -130 156 -136', 0.8),
      lw('M60 -110Q70 -96 82 -90', 0.6),
      lw('M70 -128Q80 -116 92 -110', 0.6),
    ),
    pc('tail', 'tail1', 2, po('second', -94, -62, -122, -44, -90, -44)),
    px('legs', 'legFN', 3, skin, ...leg(50, -70, 22), ...leg(-56, -70, 22)),
    // Hook: the shell risen into a near-sphere of meteoric iron, pitted and star-dotted.
    px(
      'shell',
      'body',
      4,
      { surface: 'stone', role: 'hook' },
      pa('base', 'M-108 -66C-130 -150 -84 -232 -10 -232C64 -232 96 -150 76 -66C60 -44 -92 -44 -108 -66Z'),
      ...pit(-44, -176, 24),
      ...pit(30, -190, 15),
      ...pit(-88, -110, 14),
      ...pit(40, -96, 14),
      ...stars(-80, -200, 8.5),
      ...stars(-6, -124, 8.5),
      ...stars(50, -150, 8.5),
      ...stars(-58, -88, 8.5),
      sub(
        pa(
          'base',
          'M-104 -70L72 -70L72 -56Q62 -42 48 -52Q36 -42 22 -52Q10 -42 -4 -52Q-16 -42 -30 -52Q-42 -42 -56 -52Q-68 -42 -82 -52Q-94 -42 -104 -54Z',
        ),
        0.55,
      ),
    ),
    // The orbit ridge: a silver ring round the sphere, the front half over it.
    px(
      'ring',
      'body',
      5,
      { surface: 'metal', role: 'feature' },
      pa('accent', orbit(-14, -136, 124, 34, 20, -12, true)),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [112, -160],
      [134, -162],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [118, -150],
  mouth: [154, -136],
  center: [-14, -136],
  motion: motion('breathe', 'slam', 0.25, 0.02),
  anatomy: ['shell', 'legs', 'claws'],
  hook: 'a near-spherical meteoric-iron shell, pitted and star-dotted, circled by a silver orbit ring',
  surface: 'matte',
  batch: 'P13',
  k: 0.78,
  dx: -10,
});

export default {
  provenance: provenance('content/families/speckshell/brief.ts', 'P13', 1),
  arts: growingStages([speckshell, sphereback], ['speckplate', 18, 0.9887, 15, 0, 'm']),
} satisfies FormArtModule;
