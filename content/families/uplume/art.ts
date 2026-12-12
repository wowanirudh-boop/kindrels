import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  jointLeg,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'uplume';
/** Pale sky white, dusty blue body and wing margins, amber eyespots and antennae, navy pupils. */
const palette = { base: '#DCE8F2', second: '#6F87B5', accent: '#F0A85A', extra: '#34436E' };
const fur = { surface: 'fur' } as const;

/** A plumed antenna: a fan of three slim amber barbs from the base, like a small feather. */
const antenna = (x: number, y: number, a: number, len: number) => [
  ...feathers('accent', [x, y], a - 14, a + 14, 3, len, 12, { line: 0.45 }),
  lw(
    `M${x} ${y}L${Math.round(x + Math.cos((a * Math.PI) / 180) * len * 0.9)} ${Math.round(y + Math.sin((a * Math.PI) / 180) * len * 0.9)}`,
    0.6,
  ),
];

/** An eyespot: an amber ring with a navy pupil. */
const eyespot = (x: number, y: number, rr: number) => [
  mk(ci('accent', x, y, rr)),
  mk(ci('extra', x, y, Math.max(5.5, rr * 0.45))),
];

const uplume = form({
  id: 'uplume',
  family,
  plan: 'moth',
  cls: 'm',
  palette,
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      pa('base', 'M14 -136C24 -196 52 -232 100 -238C106 -196 80 -150 30 -122Z'),
      sub(pa('second', 'M84 -236C100 -238 106 -222 102 -204C88 -206 80 -220 84 -236Z'), 0.5),
      lw('M22 -140Q52 -188 92 -228', 0.6),
      pa(
        'base',
        'M6 -112C10 -96 -2 -84 -10 -76C-24 -54 -40 -30 -62 -8C-52 -40 -46 -64 -40 -86C-30 -102 -12 -110 6 -112Z',
      ),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...jointLeg(
        'second',
        [
          [22, -112],
          [42, -100],
          [46, -78],
        ],
        5,
      ),
      ...jointLeg(
        'second',
        [
          [12, -104],
          [24, -86],
          [20, -64],
        ],
        5,
      ),
    ),
    px(
      'hindwing',
      'wingN',
      3,
      { role: 'hook' },
      pa(
        'base',
        'M4 -118C-36 -140 -96 -130 -100 -96C-102 -72 -108 -42 -122 -12C-96 -34 -76 -60 -64 -82C-44 -98 -18 -104 4 -106Z',
      ),
      sub(pa('second', 'M-104 -54C-106 -36 -112 -24 -122 -12C-104 -24 -94 -38 -88 -52Z'), 0.5),
      ...eyespot(-62, -112, 11),
      lw('M2 -112Q-40 -120 -86 -100', 0.6),
    ),
    px(
      'body',
      'body',
      4,
      fur,
      ca('second', 4, -118, -30, -54, 22, 13),
      lw('M-18 -98Q-2 -90 10 -100', 0.6),
      lw('M-24 -82Q-12 -74 -2 -84', 0.6),
      lw('M-28 -68Q-20 -62 -12 -70', 0.6),
      sub(el('base', 14, -128, 28, 24, -20), 0.5),
      sub(tuft('base', [26, -116], [8, -98], 4, 36), 0.45),
    ),
    px(
      'wing',
      'wingN',
      5,
      {},
      pa(
        'base',
        'M6 -138C-34 -200 -76 -240 -120 -236C-126 -190 -114 -150 -80 -132C-50 -124 -20 -124 4 -126Z',
      ),
      mk(pa('second', 'M-120 -236C-126 -190 -114 -150 -80 -132L-84 -150C-104 -170 -108 -200 -102 -234Z')),
      ...eyespot(-70, -190, 15),
      lw('M2 -132L-110 -226', 0.6),
      lw('M0 -130L-112 -168', 0.6),
      lw('M-40 -128Q-60 -150 -60 -176', 0.6),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      ...antenna(46, -166, -40, 64),
      ...antenna(30, -170, -100, 64),
      ci('base', 40, -150, 24),
      sub(tuft('base', [22, -150], [4, -142], 3, 26), 0.45),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [44, -154],
      [58, -150],
    ],
    size: 20,
  },
  head: [40, -150],
  mouth: [62, -138],
  center: [-8, -124],
  motion: motion('hover', 'swoop', 0.5, 0.05),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'two long crescent kite-tail streamers sweeping down and back from the hindwings',
});

export default {
  provenance: provenance('content/families/uplume/brief.ts', 'P12', 1),
  arts: growingStages([uplume], ['airplume', 2, 0.9458, 9, 7, 'm'], ['updown', 18, 0.9864, 11, 7, 'xs']),
} satisfies FormArtModule;
