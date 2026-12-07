import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  jointLeg,
  lf,
  ln,
  lw,
  mk,
  motion,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'lingdrone';
/** Amber fur, pale glassy wings, dark bands and legs, heather-pink pollen. */
const palette = { base: '#E8932C', second: '#F3EEDD', accent: '#3A2A24', extra: '#CF6AA8' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];

/** A veined glassy wing from `root` to `tip`. */
const wing = (root: XY, tip: XY, w: number, bend: number, veins: string[]) => [
  lf('second', root[0], root[1], tip[0], tip[1], w, bend),
  ...veins.map((d) => lw(d, 0.6)),
];

/** An elbowed antenna with a club tip. */
const antenna = (a: XY, b: XY, c: XY) => [
  ca('accent', a[0], a[1], b[0], b[1], 5, 5),
  sub(ca('accent', b[0], b[1], c[0], c[1], 5, 5), 0.45),
  sub(ci('accent', c[0], c[1], 7), 0.45),
];

/** A hind leg hanging down, with a packed pink pollen basket on the shin. */
const hindLeg = (pts: XY[], basket: XY, rad: number) => [
  ...jointLeg('accent', pts, 6, { knees: true }),
  sub(el('extra', basket[0], basket[1], rad, rad * 1.2, -20), 0.5),
  lw(
    `M${basket[0] - rad * 0.6} ${basket[1] - rad * 0.3}Q${basket[0]} ${basket[1] + rad * 0.2} ${basket[0] + rad * 0.6} ${basket[1] - rad * 0.4}`,
    0.6,
  ),
];

const lingdrone = form({
  id: 'lingdrone',
  family,
  plan: 'floater',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      { surface: 'gel' },
      ...wing([-4, -176], [-70, -238], 56, -6, ['M-8 -184Q-36 -208 -60 -230']),
    ),
    px(
      'basketF',
      'tail1',
      1,
      { ...fur, role: 'hook' },
      ...hindLeg(
        [
          [-28, -110],
          [-52, -84],
          [-46, -48],
        ],
        [-50, -76],
        18,
      ),
    ),
    px(
      'abdomen',
      'body',
      2,
      { ...fur, marking: { kind: 'bands', fill: 'accent', n: 3, size: 0.13, angle: -14 } },
      el('base', -46, -136, 58, 48, -14),
      po('accent', -98, -118, -122, -106, -98, -100),
      sub(tuft('base', [-60, -96], [-62, -82], 3, 34), 0.45),
    ),
    px(
      'legs',
      'legFN',
      3,
      fur,
      ...jointLeg(
        'accent',
        [
          [30, -116],
          [44, -96],
          [36, -74],
        ],
        6,
      ),
      ...jointLeg(
        'accent',
        [
          [8, -112],
          [16, -86],
          [6, -66],
        ],
        6,
      ),
    ),
    px(
      'thorax',
      'body',
      4,
      fur,
      ci('base', 10, -150, 40),
      sub(tuft('base', [8, -118], [6, -102], 4, 54), 0.45),
      lw('M-12 -176Q2 -186 20 -184', 0.7),
    ),
    px(
      'basket',
      'tail1',
      5,
      { ...fur, role: 'hook' },
      ...hindLeg(
        [
          [-8, -116],
          [-28, -84],
          [-18, -44],
        ],
        [-24, -72],
        20,
      ),
    ),
    px(
      'antennae',
      'crest',
      5,
      fur,
      ...antenna([58, -164], [66, -196], [88, -206]),
      ...antenna([46, -168], [44, -200], [60, -214]),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      ci('base', 58, -138, 32),
      mk(el('second', 70, -132, 24, 24)),
      ln('M70 -114Q78 -110 86 -116'),
    ),
    px(
      'wing',
      'wingN',
      7,
      { surface: 'gel' },
      ...wing([0, -170], [-34, -256], 64, 8, ['M-2 -180Q-14 -214 -26 -238', 'M-12 -200L-34 -214']),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [60, -142],
      [80, -144],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [60, -138],
  mouth: [80, -116],
  center: [-10, -140],
  dx: 14,
  motion: motion('hover', 'swoop', 0.6, 0.04),
  anatomy: ['floating', 'wings', 'legs', 'stinger'],
  hook: 'two big heather-pink pollen baskets packed on the dangling hind legs',
});

export default {
  provenance: provenance('content/families/lingdrone/brief.ts', 'P08', 1),
  arts: [lingdrone],
} satisfies FormArtModule;
