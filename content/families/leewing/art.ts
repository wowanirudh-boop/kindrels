import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  lf,
  limb,
  ln,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'leewing';
/** Slate-blue skin and wings, sky-white belly, coral vane crest, dark slate struts and claws. */
const palette = { base: '#6C8DB5', second: '#E9EFF4', accent: '#EE8A4C', extra: '#2C3A55' };
const skin = { surface: 'matte' } as const;
type XY = [number, number];

/**
 * A pterosaur wing: arm bones from the shoulder to the wrist, a long finger strut on the leading
 * edge to the tip, a crescent trailing edge back to the flank, wing fibres and a clawed wrist.
 */
function wing(sh: XY, el0: XY, wr: XY, tip: XY, back: XY, c1: XY, c2: XY, fibres: XY[]) {
  return [
    pa(
      'base',
      `M${sh[0]} ${sh[1]}L${el0[0]} ${el0[1]}L${wr[0]} ${wr[1]}L${tip[0]} ${tip[1]}C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${back[0]} ${back[1]}Z`,
    ),
    sub(ca('base', sh[0], sh[1], el0[0], el0[1], 10, 9), 0.5),
    sub(ca('base', el0[0], el0[1], wr[0], wr[1], 9, 8), 0.5),
    sub(ca('base', wr[0], wr[1], tip[0], tip[1], 7, 6), 0.5),
    ...fibres.map(([x, y]) =>
      lw(`M${wr[0]} ${wr[1]}Q${(wr[0] + x) / 2 + 6} ${(wr[1] + y) / 2 + 6} ${x} ${y}`, 0.6),
    ),
  ];
}

const leewing = form({
  id: 'leewing',
  family,
  plan: 'chiropter',
  batch: 'P08',
  cls: 'm',
  palette,
  surface: 'matte',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      skin,
      ...wing(
        [14, -128],
        [30, -156],
        [46, -176],
        [118, -222],
        [22, -108],
        [100, -186],
        [70, -124],
        [
          [92, -190],
          [70, -150],
        ],
      ),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ca('base', -30, -96, -86, -72, 9, 6),
      sub(po('accent', -84, -84, -104, -84, -112, -66, -92, -64), 0.45),
    ),
    pc(
      'legs',
      'legBN',
      2,
      ...limb({
        hip: [-14, -96],
        knee: [-22, -72],
        ankle: [-40, -58],
        thigh: 12,
        shin: 9,
        fill: 'base',
        foot: 'paw',
        footFill: 'base',
        footLen: 22,
        claws: 'extra',
        dir: -1,
        ground: -48,
      }),
    ),
    px(
      'body',
      'body',
      3,
      { ...skin, belly: { fill: 'second', depth: 0.45 } },
      el('base', -2, -112, 42, 25, -22),
      ca('base', 24, -128, 50, -152, 15, 12),
    ),
    px(
      'crest',
      'crest',
      4,
      { surface: 'glossy', role: 'hook' },
      pa('accent', 'M58 -168Q34 -206 8 -238Q34 -236 52 -220Q46 -200 72 -170Z'),
      lw('M56 -172Q38 -204 18 -232', 0.6),
    ),
    px(
      'wing',
      'wingN',
      5,
      skin,
      ...wing(
        [0, -124],
        [-24, -150],
        [-42, -168],
        [-128, -206],
        [-42, -62],
        [-94, -158],
        [-74, -104],
        [
          [-112, -180],
          [-96, -140],
          [-76, -106],
          [-54, -84],
        ],
      ),
      mk(el('second', -78, -128, 86, 11, 59)),
      ...claws(
        'extra',
        [
          [-40, -168],
          [-36, -164],
        ],
        13,
        -30,
        0.4,
      ),
    ),
    px(
      'head',
      'head',
      6,
      skin,
      el('base', 64, -158, 24, 17, -8),
      pa('base', 'M76 -170L126 -152L80 -144Z'),
      sub(pa('second', 'M70 -150L118 -150L78 -138Z'), 0.45),
      ln('M120 -151L74 -150'),
      sub(lf('second', 52, -146, 70, -140, 12, 2), 0.4),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [62, -162],
      [76, -164],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [64, -158],
  mouth: [100, -150],
  center: [-4, -140],
  motion: motion('hover', 'swoop', 0.4, 0.05),
  anatomy: ['wings', 'jaws', 'floating', 'legs', 'tail'],
  hook: 'a tall coral vane crest swept back from the head like a weather vane',
  k: 0.92,
  dx: -2,
  dy: 20,
});

export default {
  provenance: provenance('content/families/leewing/brief.ts', 'P08', 1),
  arts: [leewing],
} satisfies FormArtModule;
