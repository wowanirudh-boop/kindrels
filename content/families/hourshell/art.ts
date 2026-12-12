import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  el,
  form,
  glowRim,
  lf,
  limb,
  ln,
  lw,
  motion,
  pa,
  po,
  provenance,
  px,
  rayFrill,
  sub,
} from '../../art/plans/kit';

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

/** A raised scute: a rounded hexagonal plate with one growth-ring seam. */
function scute(x: number, y: number, rx: number, ry: number) {
  const r = (v: number) => Math.round(v);
  const pts: number[] = [];
  let ring = '';
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    pts.push(r(x + Math.cos(a) * rx), r(y + Math.sin(a) * ry));
    ring += `${i ? 'L' : 'M'}${r(x + Math.cos(a) * rx * 0.55)} ${r(y + Math.sin(a) * ry * 0.55)}`;
  }
  return [sub(po('base', ...pts), 0.5), lw(ring, 0.5)];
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
      ...leg([40, -52], [46, -32], [46, -14], 16),
      ...leg([-66, -52], [-72, -32], [-72, -14], 16),
    ),
    px('tail', 'tail1', 1, skin, lf('second', -96, -50, -110, -26, 20, 4)),
    px(
      'head',
      'head',
      2,
      skin,
      // Light: a sun-white ray frill of skin fanned behind the head, as the dial's sun.
      sub(rayFrill('accent', [110, -134], 28, 50, 115, 265, 6), 0.5),
      pa('second', 'M56 -62C72 -86 84 -114 96 -134L120 -118C104 -96 92 -62 70 -44Z'),
      el('second', 116, -136, 32, 25, -14),
      po('extra', 134, -152, 152, -136, 148, -116, 136, -124),
      lw('M132 -122L118 -122', 0.7),
      lw('M74 -80L90 -72', 0.6),
      lw('M82 -100L98 -92', 0.6),
    ),
    px(
      'legs',
      'legFN',
      3,
      skin,
      ...leg([62, -48], [68, -30], [68, -14], 18),
      ...leg([-46, -48], [-52, -30], [-52, -14], 18),
    ),
    px(
      'keel',
      'body',
      4,
      { role: 'hook' },
      pa('base', 'M6 -128C-26 -148 -60 -160 -92 -170C-98 -150 -102 -130 -106 -104Z'),
      sub(lf('accent', -4, -134, -88, -158, 16, -2), 0.4),
    ),
    px(
      'shell',
      'body',
      5,
      { surface: 'glossy' },
      pa('base', 'M-116 -42C-120 -112 -70 -138 -16 -138C40 -138 84 -110 80 -42Z'),
      ...scute(-72, -110, 24, 15),
      ...scute(-18, -120, 26, 14),
      ...scute(36, -108, 22, 14),
      ...scute(-94, -74, 18, 18),
      ...scute(-50, -84, 22, 20),
      ...scute(4, -86, 22, 20),
      ...scute(50, -76, 18, 18),
      // Light: a lit upper rim on the sundial dome.
      glowRim('accent', -18, -44, 100, 94, 6, 225, 315),
      rim(-114, 80, -48, 9, 10),
      ln('M-16 -136Q-44 -96 -76 -52'),
      ln('M-16 -136Q-24 -92 -26 -50'),
      ln('M-16 -136Q12 -94 30 -50'),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [126, -142],
      [112, -144],
    ],
    size: 22,
    lid: 0.25,
    iris: 'extra',
    lidFill: 'second',
  },
  head: [116, -136],
  mouth: [144, -122],
  center: [-16, -86],
  k: 0.82,
  dx: -6,
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['shell', 'legs', 'beak', 'tail', 'claws'],
  hook: 'a tall slanted gnomon spine rising from a gold sundial dome',
});

export default {
  provenance: provenance('content/families/hourshell/brief.ts', 'P06', 1),
  arts: growingStages([hourshell], ['dialback', 18, 0.9411, 7, 0, 'm'], ['tickling', 2, 1, -1, 0, 'xs']),
} satisfies FormArtModule;
