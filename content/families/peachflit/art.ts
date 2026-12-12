import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  earLeaf,
  el,
  form,
  lw,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'peachflit';
/** Sky blue-grey fur, apricot membranes, a cream mantle and muzzle, dark slate nose and bones. */
const palette = { base: '#8CC4EA', second: '#F3A86B', accent: '#FBF1DE', extra: '#3D4B66' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const r = Math.round;

/**
 * A membrane wing: the arm from shoulder to wrist, three finger bones to the tips, and the
 * trailing edge scalloped into crescents between the tips (depth pulls each scallop inwards),
 * ending at the flank. A thumb claw hooks from the wrist.
 */
function wing(sh: XY, wr: XY, tips: [XY, XY, XY], flank: XY, depth: number, arm: number, bow = 0) {
  const cx = (wr[0] + tips[0][0] + tips[1][0] + tips[2][0] + flank[0]) / 5;
  const cy = (wr[1] + tips[0][1] + tips[1][1] + tips[2][1] + flank[1]) / 5;
  /** Control point between a and b, pulled towards the wing centre by d (negative pushes out). */
  const ctl = (a: XY, b: XY, d: number) => {
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2;
    return `${r(mx + (cx - mx) * d)} ${r(my + (cy - my) * d)}`;
  };
  const [t0, t1, t2] = tips;
  /** A point 88% of the way from a to b, so finger bones stop inside the membrane edge. */
  const in88 = (a: XY, b: XY, f = 0.88): XY => [r(a[0] + (b[0] - a[0]) * f), r(a[1] + (b[1] - a[1]) * f)];
  const P = (p: XY) => `${p[0]} ${p[1]}`;
  const dir = wr[0] >= sh[0] ? 1 : -1;
  return [
    pa(
      'second',
      `M${P(sh)}L${P(wr)}Q${ctl(wr, t0, -bow)} ${P(t0)}Q${ctl(t0, t1, depth)} ${P(t1)}Q${ctl(t1, t2, depth)} ${P(t2)}Q${ctl(t2, flank, depth)} ${P(flank)}Z`,
    ),
    lw(`M${P(wr)}Q${ctl(wr, t0, -bow * 0.8)} ${P(in88(wr, t0, 0.9))}`, 1),
    lw(`M${P(wr)}L${P(in88(wr, t1))}`, 1),
    lw(`M${P(wr)}L${P(in88(wr, t2))}`, 1),
    ca('base', sh[0], sh[1], wr[0], wr[1], arm, arm * 0.75),
    ...claws('extra', [[wr[0], wr[1] - 4]], 14, dir === 1 ? -70 : -110, dir === 1 ? -0.3 : 0.3),
  ];
}

/** A small hanging hind foot with two hooked claws. */
const foot = (x: number, y: number) => [
  ca('base', x, y, x + 2, y + 22, 8, 7),
  ...claws(
    'extra',
    [
      [x + 6, y + 24],
      [x - 2, y + 26],
    ],
    12,
    80,
    0.4,
  ),
];

const peachflit = form({
  id: 'peachflit',
  family,
  plan: 'chiropter',
  cls: 's',
  batch: 'P11',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...earLeaf('base', 'second', [0, -150], [-14, -192], 24, 4)),
    pc(
      'wingF',
      'wingF',
      1,
      ...wing(
        [-12, -112],
        [-62, -154],
        [
          [-114, -174],
          [-118, -116],
          [-92, -74],
        ],
        [-18, -76],
        0.35,
        11,
      ),
    ),
    pc('feet', 'legFN', 2, ...foot(-12, -66), ...foot(12, -64)),
    px(
      'wing',
      'wingN',
      3,
      { role: 'hook' },
      ...wing(
        [16, -112],
        [70, -156],
        [
          [124, -176],
          [128, -114],
          [100, -70],
        ],
        [22, -74],
        0.35,
        12,
      ),
    ),
    px(
      'body',
      'body',
      4,
      fur,
      el('base', 2, -96, 32, 40, 8),
      lw('M-10 -82Q0 -76 12 -82', 0.7),
      sub(tuft('accent', [8, -122], [10, -100], 5, 56), 0.45),
    ),
    px(
      'head',
      'head',
      5,
      fur,
      ci('base', 14, -144, 28),
      ...muzzle('accent', 42, -134, 18, 12, { nose: 'extra', rot: -6 }),
      sub(tuft('base', [2, -168], [-4, -186], 3, 24), 0.45),
      sub(tuft('base', [-8, -134], [-24, -124], 3, 22), 0.45),
    ),
    pc('ear', 'earN', 6, ...earLeaf('base', 'second', [24, -164], [36, -200], 24, -4)),
  ],
  eyes: {
    style: 'round',
    at: [
      [12, -150],
      [32, -152],
    ],
    size: 26,
  },
  head: [14, -144],
  mouth: [52, -128],
  center: [2, -100],
  k: 0.95,
  dx: -4,
  dy: 2,
  motion: motion('hover', 'swoop', 0.6, 0.05),
  anatomy: ['wings', 'jaws', 'floating', 'legs'],
  hook: 'apricot membrane wings with three crescent scallops each and dark finger bones, on a round sky-grey fruit bat',
});

const peachgale = form({
  id: 'peachgale',
  family,
  plan: 'chiropter',
  cls: 'm',
  batch: 'P11',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...earLeaf('base', 'second', [-2, -178], [-22, -214], 22, 4)),
    pc(
      'wingF',
      'wingF',
      1,
      ...wing(
        [-14, -140],
        [-56, -184],
        [
          [-132, -232],
          [-124, -158],
          [-90, -112],
        ],
        [-20, -100],
        0.5,
        11,
        0.25,
      ),
    ),
    px(
      'tail',
      'tail1',
      2,
      { surface: 'matte' },
      pa('second', 'M-44 -76Q-20 -18 0 -20Q20 -18 44 -76Q20 -44 0 -44Q-20 -44 -44 -76Z'),
      lw('M0 -44L0 -22', 0.7),
      ...foot(-46, -92),
      ...foot(42, -92),
    ),
    px(
      'wing',
      'wingN',
      3,
      { role: 'hook' },
      ...wing(
        [18, -140],
        [62, -188],
        [
          [144, -236],
          [134, -156],
          [98, -108],
        ],
        [22, -100],
        0.5,
        12,
        0.25,
      ),
    ),
    px(
      'body',
      'body',
      4,
      fur,
      el('base', 0, -112, 30, 46, 6),
      lw('M-12 -96Q0 -90 12 -96', 0.7),
      lw('M-10 -80Q0 -76 10 -80', 0.7),
      sub(tuft('accent', [6, -144], [8, -118], 5, 56), 0.45),
    ),
    px(
      'head',
      'head',
      5,
      fur,
      ci('base', 12, -168, 25),
      ...muzzle('accent', 44, -158, 22, 12, { nose: 'extra', rot: -8 }),
      sub(tuft('base', [0, -190], [-10, -206], 3, 22), 0.45),
      sub(tuft('base', [-8, -156], [-22, -144], 3, 20), 0.45),
    ),
    pc('ear', 'earN', 6, ...earLeaf('base', 'second', [20, -188], [30, -224], 22, -4)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [12, -174],
      [30, -176],
    ],
    size: 24,
  },
  head: [12, -168],
  mouth: [58, -152],
  center: [0, -112],
  k: 0.86,
  dx: -6,
  dy: 6,
  motion: motion('hover', 'swoop', 0.45, 0.05),
  anatomy: ['wings', 'jaws', 'floating', 'legs', 'tail'],
  hook: 'long swept-back apricot wings with deep crescent edges, and a crescent tail membrane between the feet',
});

export default {
  provenance: provenance('content/families/peachflit/brief.ts', 'P11', 1),
  arts: growingStages([peachflit, peachgale], ['peachwing', 4, 1, -1, 22, 'm']),
} satisfies FormArtModule;
