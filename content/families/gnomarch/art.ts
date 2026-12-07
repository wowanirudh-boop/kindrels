import type { FormArtModule } from '../../../src/contracts/art';
import {
  claws,
  el,
  form,
  lf,
  limb,
  ln,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'gnomarch';
/** Night indigo, bone cream, sun-clock gold, basalt black. */
const palette = { base: '#463A7A', second: '#EADFC4', accent: '#F0B43C', extra: '#221D33' };
const fur = { surface: 'fur' } as const;

/** A heavy clawed leg: haunch, shin, broad paw with toe seams and hooked cream claws. */
const leg = (hip: [number, number], knee: [number, number], ankle: [number, number], t: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.68,
    fill: 'base',
    foot: 'paw',
    toes: 3,
    claws: 'second',
    footLen: t * 2.1,
  });

/** A gold hour line: a bar fanning out from the dial centre under the hump, wider at its tip. */
const hour = (a: number, r0: number, r1: number) => {
  const t = (a * Math.PI) / 180;
  const [ux, uy, nx, ny] = [Math.cos(t), Math.sin(t), -Math.sin(t), Math.cos(t)];
  const P = (r: number, w: number) => [Math.round(-6 + ux * r + nx * w), Math.round(-84 + uy * r + ny * w)];
  return mk(po('accent', ...P(r0, -5.5), ...P(r1, -6.5), ...P(r1, 6.5), ...P(r0, 5.5)));
};

const gnomarch = form({
  id: 'gnomarch',
  family,
  plan: 'heavy',
  cls: 'colossal',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([46, -112], [56, -64], [54, -18], 22),
      ...leg([-90, -98], [-70, -58], [-98, -18], 24),
    ),
    pc(
      'tail',
      'tail1',
      2,
      lf('base', -106, -112, -134, -74, 22, -6),
      sub(tuft('base', [-124, -92], [-138, -58], 3, 22), 0.45),
    ),
    px(
      'gnomon',
      'crest',
      2,
      { surface: 'stone', role: 'hook' },
      po('extra', -34, -136, 46, -156, -48, -254),
      sub(po('accent', 46, -156, -48, -254, -38, -262, 58, -166), 0.5),
      lw('M-22 -168L14 -176', 0.7),
      lw('M-32 -198L-8 -204', 0.7),
      lw('M-42 -226L-28 -230', 0.7),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.2 } },
      pa(
        'base',
        'M-114 -80C-118 -112 -92 -128 -60 -134C-36 -164 -6 -184 28 -182C66 -180 90 -150 94 -116C102 -90 96 -64 80 -52C36 -44 -40 -46 -86 -52C-104 -56 -112 -66 -114 -80Z',
      ),
      ...[-160, -132, -104, -76, -48, -20].map((a) => hour(a, 44, 68)),
    ),
    px(
      'mane',
      'earN',
      4,
      { surface: 'fur', role: 'feature' },
      sub(tuft('base', [52, -164], [18, -202], 4, 46), 0.5),
      sub(tuft('base', [84, -136], [72, -174], 3, 34), 0.5),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([68, -108], [80, -62], [78, -18], 24),
      ...leg([-64, -94], [-44, -56], [-72, -18], 26),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      el('base', 108, -116, 38, 32, 10),
      ...muzzle('second', 138, -98, 30, 18, { nose: 'extra', rot: 16 }),
      lf('base', 86, -136, 80, -168, 24, 4),
      sub(lf('second', 86, -140, 82, -162, 14, 3), 0.4),
      sub(po('extra', 92, -136, 116, -144, 134, -128, 108, -130), 0.45),
      ln('M88 -92Q102 -78 120 -82'),
      ...claws(
        'second',
        [
          [124, -82],
          [140, -86],
        ],
        17,
        96,
        -0.35,
      ),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [112, -122],
      [126, -120],
    ],
    size: 24,
    iris: 'accent',
    lidFill: 'extra',
  },
  head: [108, -116],
  mouth: [158, -90],
  center: [-10, -90],
  motion: motion('breathe', 'slam', 0.25, 0.025),
  anatomy: ['legs', 'jaws', 'claws', 'tail'],
  hook: 'a tall slanted basalt gnomon blade edged in gold, rising from the shoulder hump',
  k: 0.765,
  dx: -5,
  batch: 'P05',
});

export default {
  provenance: provenance('content/families/gnomarch/brief.ts', 'P05', 1),
  arts: [gnomarch],
} satisfies FormArtModule;
