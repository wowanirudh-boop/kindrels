import type { FormArtModule } from '../../../src/contracts/art';
import { el, form, lf, limb, ln, lw, mk, motion, pa, po, provenance, px, sub } from '../../art/plans/kit';

type XY = [number, number];
const family = 'hourshell';
/** Warm gold shell, umber skin, sun-white rim scutes, dark horn beak and claws. */
const palette = { base: '#E2B33C', second: '#7E5532', accent: '#FFF2C2', extra: '#5A3A22' };
const skin = { surface: 'matte' } as const;

/** A scaly elephant leg: haunch, column shin, round foot with toe seams and dark claws. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.8,
    fill: 'second',
    foot: 'paw',
    footLen: t * 2.4,
    toes: 3,
    claws: 'extra',
  });

/** Pointed rim scutes: a serrated band along the lower shell edge (radial star points). */
function rim(x0: number, x1: number, y: number, n: number, h: number) {
  const pts: number[] = [x0, y - 8];
  const step = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    pts.push(Math.round(x0 + step * (i + 0.5)), y + h);
    pts.push(Math.round(x0 + step * (i + 1)), y);
  }
  pts.push(x1, y - 8);
  return po('accent', ...pts);
}

/** An hour marker: a small four-point star scute (radial star points). */
function star(x: number, y: number, r: number) {
  const q = r * 0.42;
  return po(
    'accent',
    x,
    y - r,
    x + q,
    y - q,
    x + r,
    y,
    x + q,
    y + q,
    x,
    y + r,
    x - q,
    y + q,
    x - r,
    y,
    x - q,
    y - q,
  );
}

const hourshell = form({
  id: 'hourshell',
  family,
  plan: 'shelled',
  cls: 'm',
  surface: 'glossy',
  batch: 'P06',
  palette,
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      skin,
      ...leg([44, -50], [52, -32], [50, -14], 15),
      ...leg([-62, -50], [-74, -32], [-70, -14], 15),
    ),
    px('tail', 'tail1', 1, skin, lf('second', -96, -46, -132, -30, 22, 6)),
    px(
      'head',
      'head',
      2,
      skin,
      pa('second', 'M54 -64C72 -80 84 -100 100 -112L120 -86C104 -72 90 -54 66 -42Z'),
      el('second', 118, -106, 34, 27, -10),
      po('extra', 138, -122, 156, -106, 152, -84, 140, -94),
      lw('M136 -92L122 -92', 0.7),
      lw('M72 -72L86 -60', 0.6),
      lw('M80 -86L94 -74', 0.6),
    ),
    px(
      'legs',
      'legFN',
      3,
      skin,
      ...leg([66, -46], [76, -28], [74, -14], 17),
      ...leg([-44, -46], [-54, -28], [-50, -14], 17),
    ),
    px(
      'gnomon',
      'body',
      4,
      { role: 'hook' },
      pa('base', 'M30 -144C0 -170 -40 -204 -84 -232C-88 -190 -98 -150 -112 -100Z'),
      sub(pa('accent', 'M14 -150C-14 -172 -50 -202 -80 -222C-72 -206 -40 -178 -6 -150Z'), 0.4),
      lw('M-78 -200Q-86 -170 -98 -130', 0.6),
    ),
    px(
      'shell',
      'body',
      5,
      { surface: 'glossy' },
      pa('base', 'M-124 -44C-126 -118 -66 -154 -12 -154C44 -154 94 -120 90 -44Z'),
      mk(star(-92, -76, 14)),
      mk(star(-50, -90, 14)),
      mk(star(-4, -94, 14)),
      mk(star(42, -90, 14)),
      rim(-122, 88, -50, 9, 12),
      ln('M-14 -156Q-60 -120 -112 -70'),
      ln('M-14 -156Q-30 -100 -62 -52'),
      ln('M-14 -156Q-6 -100 6 -52'),
      ln('M-14 -156Q30 -110 64 -54'),
      lw('M-108 -104Q-14 -136 78 -100', 0.7),
      lw('M-120 -72Q-14 -96 86 -72', 0.6),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [128, -112],
      [114, -114],
    ],
    size: 24,
    iris: 'extra',
    lidFill: 'second',
  },
  head: [118, -104],
  mouth: [140, -92],
  center: [-16, -100],
  k: 0.82,
  dx: -6,
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['shell', 'legs', 'beak', 'tail', 'claws'],
  hook: 'a tall slanted gnomon spine rising from a gold sundial dome',
});

export default {
  provenance: provenance('content/families/hourshell/brief.ts', 'P06', 1),
  arts: [hourshell],
} satisfies FormArtModule;
