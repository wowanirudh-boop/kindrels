import type { FormArtModule } from '../../../src/contracts/art';
import { ca, claws, el, form, lw, mk, motion, pa, pc, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'gleamole';
/** Saturated gold fur, deep sienna claws and soles, a teal sheen, a pink nose shield. */
const palette = { base: '#E0A82E', second: '#8A3F1E', accent: '#2FB5A8', extra: '#F29AA0' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];

/** A stout digging arm: forearm, a broad palm and a fan of big curved claws around `ang` degrees. */
const arm = (s: XY, p: XY, r: number, n: number, len: number, ang: number) => {
  const out = [
    ca('base', s[0], s[1], p[0], p[1], r * 1.15, r),
    sub(el('base', p[0], p[1], r * 1.2, r * 0.85, ang - 90), 0.5),
    lw(
      `M${p[0] - r * 1.1} ${p[1] - r * 0.4}Q${p[0] - r * 0.7} ${p[1] + r * 0.2} ${p[0] - r * 0.9} ${p[1] + r * 0.8}`,
      0.7,
    ),
  ];
  const a = (ang * Math.PI) / 180;
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1) - 0.5;
    const off = t * r * 1.5;
    const at: XY = [
      p[0] + Math.cos(a) * r * 0.5 - Math.sin(a) * off,
      p[1] + Math.sin(a) * r * 0.5 + Math.cos(a) * off,
    ];
    out.push(...claws('second', [at], len * (1 - Math.abs(t) * 0.3), ang + t * 30, 0.3));
  }
  return out;
};

/** The snout and its nose shield: a leathery pink wedge plate with ridges, tip at (x, y). */
const snout = (x: number, y: number, s: number) => [
  ca('base', x - 52 * s, y - 6 * s, x - 14 * s, y + 6 * s, 22 * s, 15 * s),
  sub(
    pa(
      'extra',
      `M${x - 40 * s} ${y - 22 * s}C${x - 20 * s} ${y - 24 * s} ${x - 2 * s} ${y - 14 * s} ${x + 6 * s} ${y + 2 * s}C${x} ${y + 12 * s} ${x - 12 * s} ${y + 16 * s} ${x - 24 * s} ${y + 14 * s}C${x - 32 * s} ${y + 2 * s} ${x - 36 * s} ${y - 10 * s} ${x - 40 * s} ${y - 22 * s}Z`,
    ),
    0.55,
  ),
  lw(`M${x - 30 * s} ${y - 20 * s}Q${x - 24 * s} ${y - 4 * s} ${x - 18 * s} ${y + 12 * s}`, 0.6),
  lw(`M${x - 18 * s} ${y - 18 * s}Q${x - 12 * s} ${y - 4 * s} ${x - 8 * s} ${y + 10 * s}`, 0.6),
  lw(`M${x - 22 * s} ${y + 22 * s}Q${x - 36 * s} ${y + 26 * s} ${x - 50 * s} ${y + 18 * s}`, 0.8),
];

const gleamole = form({
  id: 'gleamole',
  family,
  plan: 'round',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    pc('armF', 'legFF', 1, ...arm([30, -72], [70, -46], 15, 3, 32, 50)),
    pc(
      'feet',
      'legBN',
      2,
      sub(el('second', -40, -11, 30, 11), 0.5),
      sub(el('second', 30, -11, 26, 11), 0.5),
      lw('M-18 -18L-16 -4', 0.7),
      lw('M-28 -19L-26 -3', 0.7),
      lw('M50 -18L52 -4', 0.7),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      pa(
        'base',
        'M-88 -70C-94 -150 -40 -192 10 -190C66 -188 98 -146 96 -92C94 -46 70 -18 26 -18L-50 -18C-78 -22 -88 -44 -88 -70Z',
      ),
      sub(tuft('base', [-74, -146], [-100, -160], 3, 30), 0.45),
      sub(tuft('base', [-86, -86], [-110, -80], 3, 28), 0.45),
      sub(tuft('base', [0, -184], [-4, -208], 3, 34), 0.45),
      lw('M-56 -150Q-40 -160 -24 -156', 0.7),
      lw('M-58 -108Q-42 -118 -26 -114', 0.7),
      lw('M-22 -134Q-6 -144 10 -140', 0.7),
      lw('M-40 -66Q-24 -74 -8 -70', 0.7),
    ),
    px('head', 'head', 5, fur, ...snout(122, -104, 1)),
    px('arm', 'legFN', 6, { ...fur, role: 'hook' }, ...arm([40, -86], [82, -64], 20, 3, 46, 40)),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [48, -128],
      [70, -130],
    ],
    size: 20,
    iris: 'accent',
    lid: 0.35,
  },
  head: [56, -118],
  mouth: [110, -84],
  center: [0, -100],
  motion: motion('bob', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'claws'],
  hook: 'stout forelimbs held up with big curved digging claws, under a pink leathery nose shield',
  batch: 'P05',
  k: 0.96,
  dx: -6,
});

const gleamburrow = form({
  id: 'gleamburrow',
  family,
  plan: 'round',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    px('armF', 'legFF', 1, { ...fur, role: 'hook' }, ...arm([30, -104], [62, -150], 18, 3, 40, -28)),
    pc(
      'feet',
      'legBN',
      2,
      sub(el('second', -84, -11, 28, 11), 0.5),
      lw('M-62 -18L-60 -4', 0.7),
      lw('M-72 -19L-70 -3', 0.7),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      pa(
        'base',
        'M-112 -40C-118 -110 -72 -156 -14 -156C40 -156 82 -128 94 -86C102 -50 84 -16 46 -16L-90 -16C-106 -18 -112 -28 -112 -40Z',
      ),
      sub(tuft('base', [-100, -100], [-126, -112], 3, 32), 0.45),
      sub(tuft('base', [-108, -54], [-128, -44], 3, 24), 0.45),
      mk(pa('accent', 'M-92 -104C-66 -144 -6 -156 44 -136C0 -128 -46 -118 -92 -104Z')),
      mk(pa('accent', 'M-74 -78C-44 -100 2 -108 46 -100C6 -90 -34 -84 -74 -78Z')),
      lw('M-86 -124Q-56 -146 -20 -146', 0.7),
      lw('M-40 -56Q-20 -64 0 -60', 0.7),
      lw('M-86 -60Q-68 -68 -50 -64', 0.7),
    ),
    px('head', 'head', 5, fur, ...snout(136, -96, 1.1)),
    px('arm', 'legFN', 6, { ...fur, role: 'hook' }, ...arm([0, -88], [58, -60], 24, 3, 46, 60)),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [58, -118],
      [80, -120],
    ],
    size: 21,
    iris: 'accent',
    lid: 0.4,
  },
  head: [60, -96],
  mouth: [124, -70],
  center: [-10, -80],
  motion: motion('breathe', 'slam', 0.4, 0.03),
  anatomy: ['legs', 'claws'],
  hook: 'huge shovel claws, one arm raised mid-stroke, under a pink nose shield, teal sheen on the back',
  batch: 'P05',
  k: 0.88,
  dx: -2,
});

export default {
  provenance: provenance('content/families/gleamole/brief.ts', 'P05', 1),
  arts: [gleamole, gleamburrow],
} satisfies FormArtModule;
