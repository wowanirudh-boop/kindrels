import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  limb,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'jemscope';
/** Deep indigo fur, a pale lilac mask and belly, moon-gold orb and star dots, pink finger pads. */
const palette = { base: '#3A3D7C', second: '#CFCAE8', accent: '#F4E6A6', extra: '#E9A7B6' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];

/** Long fingers (or toes) from `at`, each a slim digit ending in a round pink pad. */
const digits = (at: XY, tips: XY[], r: number) =>
  tips.flatMap(([x, y]) => [
    sub(ca('base', at[0], at[1], x, y, r, r * 0.85), 0.45),
    sub(ci('extra', x, y, r * 1.25), 0.4),
  ]);

const jemscope = form({
  id: 'jemscope',
  family,
  plan: 'climber',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      { ...fur, role: 'hook' },
      pa(
        'base',
        tube([
          [-40, -96, 13],
          [-86, -104, 11],
          [-112, -140, 9],
          [-114, -186, 8],
          [-98, -218, 7.5],
          [-68, -230, 7],
          [-40, -218, 6.5],
          [-30, -190, 6.5],
          [-42, -166, 6.5],
        ]),
      ),
      ci('base', -42, -166, 6.5),
      sub(ci('accent', -72, -186, 26), 0.5),
      lw('M-88 -196Q-84 -178 -66 -170', 0.7),
      sub(ci('second', -62, -196, 6.5), 0.4),
    ),
    pc(
      'armF',
      'armF',
      1,
      ca('base', 40, -130, 50, -70, 12, 10),
      ca('base', 50, -70, 44, -20, 10, 8),
      ...digits(
        [44, -18],
        [
          [64, -10],
          [58, -4],
        ],
        6.5,
      ),
    ),
    pc(
      'legsF',
      'legBF',
      1,
      ...limb({
        hip: [-46, -84],
        knee: [-64, -44],
        ankle: [-60, -16],
        thigh: 15,
        shin: 10,
        fill: 'base',
        foot: 'none',
      }),
      ...digits(
        [-60, -14],
        [
          [-40, -8],
          [-48, -4],
        ],
        6.5,
      ),
    ),
    px(
      'body',
      'body',
      3,
      {
        ...fur,
        belly: { fill: 'second', depth: 0.3 },
      },
      el('base', -6, -108, 58, 50, -24),
      lw('M-48 -116L-28 -134L-4 -140L16 -128', 0.8),
      ...[
        [-48, -116, 6.5],
        [-28, -134, 8],
        [-4, -140, 6.5],
        [16, -128, 7],
        [-20, -112, 6],
      ].map(([x = 0, y = 0, r = 6]) => sub(ci('accent', x, y, r), 0.4)),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...limb({
        hip: [-30, -86],
        knee: [-42, -44],
        ankle: [-30, -16],
        thigh: 20,
        shin: 12,
        fill: 'base',
        foot: 'none',
      }),
      ...digits(
        [-28, -14],
        [
          [-4, -10],
          [-10, -4],
          [-18, -6],
        ],
        6.5,
      ),
    ),
    px(
      'arm',
      'armN',
      5,
      { ...fur, role: 'feature' },
      ca('base', 52, -132, 74, -70, 13, 11),
      ca('base', 74, -70, 72, -24, 11, 9),
      sub(el('base', 74, -20, 12, 9), 0.5),
      ...digits(
        [76, -20],
        [
          [104, -12],
          [100, -4],
          [90, -2],
        ],
        6.5,
      ),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      el('base', 22, -192, 18, 26, -25),
      mk(el('extra', 22, -192, 10, 17, -25)),
      ci('base', 62, -164, 44),
      mk(el('second', 76, -164, 38, 30, -4)),
      sub(el('second', 104, -150, 12, 10), 0.5),
      sub(el('extra', 112, -154, 6, 5.5), 0.4),
      lw('M104 -140Q108 -136 114 -140', 0.8),
      lw('M30 -158Q36 -140 52 -132', 0.6),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [64, -172],
      [94, -170],
    ],
    size: 38,
    iris: 'accent',
  },
  head: [62, -164],
  mouth: [110, -140],
  center: [-6, -108],
  motion: motion('sway', 'pounce', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'hands', 'jaws'],
  hook: 'a long tail curling into a ring around a pale moon orb',
  k: 0.96,
  dx: 2,
  dy: -6,
});

export default {
  provenance: provenance('content/families/jemscope/brief.ts', 'P06', 1),
  arts: growingStages([jemscope], ['farspark', 1, 0.9852, 1, 0, 'm'], ['jemblink', 18, 1, 4, 0, 'xs']),
} satisfies FormArtModule;
