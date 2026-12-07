import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'eavehang';
/** Warm tan shag, cream face and chest, a dark mask, nose and claws, a green algae tint in the fur. */
const palette = { base: '#B89A74', second: '#F1E4C8', accent: '#4A3A30', extra: '#8C9B62' };
const fur = { surface: 'fur' } as const;

/** A long arm: upper arm and forearm capsules with a shaggy fringe hanging under them. */
const arm = (sh: [number, number], el0: [number, number], wr: [number, number], r: number, fringe: number) => [
  ca('base', sh[0], sh[1], el0[0], el0[1], r, r * 0.85),
  sub(ca('base', el0[0], el0[1], wr[0], wr[1], r * 0.85, r * 0.75), 0.45),
  sub(tuft('base', [(sh[0] + el0[0]) / 2, (sh[1] + el0[1]) / 2], [(sh[0] + el0[0]) / 2 - fringe, (sh[1] + el0[1]) / 2 + fringe * 0.6], 3, r * 2.2), 0.45),
  sub(tuft('base', [(el0[0] + wr[0]) / 2, (el0[1] + wr[1]) / 2], [(el0[0] + wr[0]) / 2 - fringe * 0.9, (el0[1] + wr[1]) / 2 + fringe * 0.5], 3, r * 2), 0.45),
];

const eavehang = form({
  id: 'eavehang',
  family,
  batch: 'p16',
  plan: 'climber',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'armF',
      'armF',
      1,
      fur,
      ca('base', 44, -116, 74, -66, 15, 13),
      sub(ca('base', 74, -66, 84, -20, 13, 11), 0.45),
      sub(tuft('base', [60, -92], [40, -74], 3, 26), 0.45),
      sub(el('second', 92, -10, 19, 10), 0.5),
      ...claws(
        'accent',
        [
          [106, -12],
          [100, -7],
        ],
        18,
        60,
        0.5,
      ),
    ),
    pc(
      'legsF',
      'legBF',
      1,
      ...limb({ hip: [-50, -66], knee: [-56, -36], ankle: [-50, -14], thigh: 18, shin: 12, fill: 'base', foot: 'paw', footFill: 'second', claws: 'accent', toes: 3 }),
    ),
    px(
      'body',
      'body',
      2,
      { ...fur, belly: { fill: 'second', depth: 0.26 } },
      el('base', -10, -100, 62, 66, -14),
      sub(tuft('base', [-56, -118], [-88, -96], 4, 46), 0.45),
      sub(tuft('extra', [-40, -146], [-66, -146], 3, 26), 0.4),
      lw('M-36 -96Q-26 -80 -36 -64', 0.6),
    ),
    pc(
      'legs',
      'legBN',
      3,
      ...limb({ hip: [-26, -62], knee: [-28, -32], ankle: [-20, -14], thigh: 20, shin: 13, fill: 'base', foot: 'paw', footFill: 'second', claws: 'accent', toes: 3 }),
    ),
    px(
      'arm',
      'armN',
      4,
      { ...fur, role: 'hook' },
      ca('base', 2, -132, -16, -180, 17, 15),
      sub(ca('base', -16, -180, -2, -214, 15, 13), 0.45),
      sub(tuft('base', [-12, -160], [-38, -146], 3, 30), 0.45),
      sub(el('second', 8, -222, 17, 13, -20), 0.5),
      ...claws(
        'accent',
        [
          [18, -232],
          [22, -224],
          [22, -215],
        ],
        26,
        -10,
        0.75,
      ),
    ),
    px(
      'ears',
      'earN',
      5,
      { ...fur, role: 'feature' },
      ci('base', 40, -184, 25),
      sub(ci('second', 42, -183, 14), 0.4),
      ci('base', 96, -182, 18),
      sub(ci('second', 96, -181, 9), 0.4),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      el('base', 68, -148, 42, 38),
      mk(el('second', 78, -136, 30, 24)),
      mk(el('accent', 72, -152, 34, 11, 16)),
      ...muzzle('second', 100, -134, 14, 11, { mouth: true }),
      sub(el('accent', 108, -140, 9, 11), 0.4),
      sub(tuft('base', [46, -124], [36, -106], 3, 24), 0.45),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [72, -158],
      [92, -160],
    ],
    size: 20,
    lid: 0.2,
    lidFill: 'base',
  },
  head: [68, -148],
  mouth: [104, -128],
  center: [-10, -100],
  motion: motion('sway', 'pounce', 0.35, 0.03),
  anatomy: ['legs', 'hands', 'jaws', 'claws'],
  hook: 'one long shaggy arm raised, three great hooked claws curled to hang from the eaves',
  k: 0.94,
  dx: 2,
  dy: -12,
});

export default {
  provenance: provenance('content/families/eavehang/brief.ts', 'p16', 1),
  arts: [eavehang],
} satisfies FormArtModule;
