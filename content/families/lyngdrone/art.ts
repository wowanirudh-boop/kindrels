import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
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
  pa,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'lyngdrone';
/** Amber fur, pale glassy wings, dark bands and legs, heather-pink pollen. */
const palette = { base: '#E8932C', second: '#F8F7F0', accent: '#3A2A24', extra: '#CF6AA8' };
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

/** A packed pollen clump: a lumpy oval of pollen balls around (x, y). */
function clump(x: number, y: number, rad: number) {
  const n = 7;
  const pt = (k: number, f: number) => {
    const a = (k / n) * Math.PI * 2 - 0.3;
    return `${Math.round(x + Math.cos(a) * rad * f)} ${Math.round(y + Math.sin(a) * rad * 1.25 * f)}`;
  };
  let d = `M${pt(0, 1)}`;
  for (let k = 0; k < n; k++) d += `Q${pt(k + 0.5, 1.28)} ${pt(k + 1, 1)}`;
  return d;
}

/** A hind leg hanging down, with a packed pink pollen clump on the middle of the tibia. */
const hindLeg = (pts: XY[], rad: number) => {
  const [kx, ky] = pts[1] as XY;
  const [fx, fy] = pts[2] as XY;
  const x = Math.round((kx + fx) / 2);
  const y = Math.round((ky + fy) / 2);
  return [
    ...jointLeg('accent', pts, 6, { knees: true }),
    sub(pa('extra', `${clump(x, y, rad)}Z`), 0.5),
    lw(`M${x - rad * 0.5} ${y - rad * 0.5}l5 -4`, 0.6),
    lw(`M${x + rad * 0.3} ${y - rad * 0.1}l-3 6`, 0.6),
    lw(`M${x - rad * 0.3} ${y + rad * 0.6}l6 1`, 0.6),
  ];
};

const lyngdrone = form({
  id: 'lyngdrone',
  legacyOffset: true,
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
      ...wing([-4, -176], [-78, -242], 50, -6, ['M-8 -184Q-40 -212 -68 -236']),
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
        18,
      ),
    ),
    px(
      'abdomen',
      'body',
      2,
      { ...fur, marking: { kind: 'bands', fill: 'accent', n: 3, size: 0.13, angle: -14 } },
      el('base', -46, -136, 58, 48, -14),
      sub(el('second', -90, -125, 14, 30, -14), 0.5),
      po('accent', -98, -118, -126, -106, -98, -100),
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
      ci('base', 10, -150, 45),
      sub(tuft('base', [8, -118], [6, -102], 4, 54), 0.45),
      sub(tuft('base', [-6, -186], [-10, -200], 4, 44), 0.45),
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
      ...wing([0, -170], [-40, -260], 56, 8, ['M-2 -180Q-16 -220 -32 -248', 'M-14 -204L-40 -220']),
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
  dy: 12,
  motion: motion('hover', 'swoop', 0.6, 0.04),
  anatomy: ['floating', 'wings', 'legs', 'stinger'],
  hook: 'two big heather-pink pollen clumps packed on the tibiae of the dangling hind legs',
});

export default {
  provenance: provenance('content/families/lyngdrone/brief.ts', 'ART2-C', 1),
  arts: growingStages([lyngdrone], ['humdrift', 2, 1, 2, 25, 's'], ['lynglet', 18, 1, 3, 25, 'xs']),
} satisfies FormArtModule;
