import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ci,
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
    shin: t * 0.74,
    fill: 'base',
    foot: 'paw',
    toes: 3,
    claws: 'second',
    footLen: t * 2.3,
  });

/** A gold hour line: a bar fanning out from the dial centre under the hump, wider at its tip. */
const hour = (a: number, r0: number, r1: number) => {
  const t = (a * Math.PI) / 180;
  const [ux, uy, nx, ny] = [Math.cos(t), Math.sin(t), -Math.sin(t), Math.cos(t)];
  const P = (r: number, w: number) => [Math.round(-10 + ux * r + nx * w), Math.round(-80 + uy * r + ny * w)];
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
      po('extra', -40, -130, 52, -154, -56, -272),
      sub(po('accent', 52, -154, -56, -272, -46, -282, 66, -164), 0.5),
      sub(po('accent', -40, -130, -56, -272, -70, -264, -56, -128), 0.5),
      lw('M-10 -146L-52 -262', 0.7),
      lw('M22 -150L-48 -258', 0.7),
      lw('M-30 -176L4 -182L-6 -196', 0.7),
      lw('M-40 -212L-20 -216L-28 -230', 0.7),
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
      ...[-160, -125, -90, -55, -20].map((a) => hour(a, 40, 64)),
      mk(ci('accent', -10, -80, 15)),
    ),
    px(
      'mane',
      'earN',
      4,
      { surface: 'fur', role: 'feature' },
      pa(
        'second',
        'M30 -174C64 -200 110 -184 118 -140C124 -110 112 -76 96 -54C92 -84 88 -120 72 -144C60 -160 46 -168 30 -174Z',
      ),
      sub(tuft('second', [52, -186], [30, -214], 4, 40), 0.5),
      sub(tuft('second', [96, -176], [100, -206], 3, 30), 0.5),
      lw('M60 -170Q88 -156 98 -110', 0.7),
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
      el('base', 112, -94, 42, 34, 14),
      ...muzzle('second', 144, -70, 32, 20.5, { nose: 'extra', rot: 22 }),
      sub(po('base', 86, -112, 116, -130, 148, -112, 142, -100, 114, -112, 90, -100), 0.5),
      ln('M96 -66Q110 -52 130 -56'),
      ...claws(
        'second',
        [
          [128, -56],
          [144, -58],
        ],
        17,
        96,
        -0.35,
      ),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [
      [114, -102],
      [130, -98],
    ],
    size: 25,
    iris: 'accent',
    lidFill: 'extra',
  },
  head: [112, -94],
  mouth: [166, -64],
  center: [-10, -90],
  motion: motion('breathe', 'slam', 0.25, 0.025),
  anatomy: ['legs', 'jaws', 'claws', 'tail'],
  hook: 'a tall slanted faceted basalt gnomon blade rimmed in gold, rising from the shoulder hump',
  k: 0.745,
  dx: -5,
  batch: 'P05',
});

export default {
  provenance: provenance('content/families/gnomarch/brief.ts', 'P05', 1),
  arts: growingStages([gnomarch], ['moundlord', 18, 0.9347, 0, 0, 'm'], ['gnomlet', 1, 0.995, -7, 0, 'xs']),
} satisfies FormArtModule;
