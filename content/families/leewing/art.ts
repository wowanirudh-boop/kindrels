import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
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
/** Slate-blue skin and wings, sky-white belly and underwing, coral vane crest, dark slate claws. */
const palette = { base: '#6C8DB5', second: '#E9EFF4', accent: '#EE8A4C', extra: '#2C3A55' };
const skin = { surface: 'matte' } as const;
type XY = [number, number];
const P = (p: XY) => `${p[0]} ${p[1]}`;

/**
 * A pterosaur wing. The leading edge is a jointed limb: humerus, forearm, then the long fourth
 * finger in three segments (`arm`: shoulder, elbow, wrist, knuckle, knuckle, tip). The membrane
 * sags from the finger tip to the ankle in a crescent of scallops (`edge`: scallop points, each
 * bowed outwards), and closes along the flank (`hip`). Fibres run from the arm joints to the
 * scallop points; the radii taper along the arm.
 */
function wing(arm: XY[], edge: XY[], hip: XY, radii: number[], fibres: [number, number][], bow = 10) {
  const tip = arm[arm.length - 1] as XY;
  let d = `M${arm.map(P).join('L')}`;
  let prev = tip;
  for (const q of edge) {
    const mx = (prev[0] + q[0]) / 2;
    const my = (prev[1] + q[1]) / 2;
    const len = Math.hypot(q[0] - prev[0], q[1] - prev[1]) || 1;
    // Bow each scallop outwards (to the left of travel, away from the body).
    const cx = Math.round(mx + ((q[1] - prev[1]) / len) * bow);
    const cy = Math.round(my - ((q[0] - prev[0]) / len) * bow);
    d += `Q${cx} ${cy} ${P(q)}`;
    prev = q;
  }
  d += `L${P(hip)}Z`;
  const out = [pa('base', d)];
  for (let i = 0; i + 1 < arm.length; i++) {
    const a = arm[i] as XY;
    const b = arm[i + 1] as XY;
    const r = radii[i] as number;
    out.push(sub(ca('base', a[0], a[1], b[0], b[1], r, Math.max(6.4, r - 1.5)), 0.5));
  }
  for (const [i, j] of fibres) {
    const a = arm[i] as XY;
    const b = edge[j] as XY;
    out.push(
      lw(`M${P(a)}Q${Math.round((a[0] + b[0]) / 2 + 6)} ${Math.round((a[1] + b[1]) / 2 - 4)} ${P(b)}`, 0.6),
    );
  }
  return out;
}

const nearArm: XY[] = [
  [6, -128],
  [-22, -160],
  [-2, -194],
  [-40, -218],
  [-86, -224],
  [-128, -204],
];
const nearEdge: XY[] = [
  [-104, -176],
  [-82, -150],
  [-64, -116],
  [-54, -84],
  [-42, -58],
];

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
        [
          [18, -138],
          [8, -168],
          [26, -192],
          [14, -218],
        ],
        [
          [-12, -200],
          [-12, -162],
        ],
        [12, -130],
        [11, 9, 7],
        [[2, 0]],
        6,
      ),
    ),
    pc(
      'legsF',
      'legBF',
      1,
      ...limb({
        hip: [6, -96],
        knee: [16, -72],
        ankle: [2, -54],
        thigh: 12,
        shin: 10,
        fill: 'base',
        foot: 'paw',
        footLen: 22,
        claws: 'extra',
        dir: -1,
        ground: -40,
      }),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ca('base', -30, -102, -86, -84, 9, 6),
      sub(po('accent', -84, -94, -104, -96, -112, -78, -92, -74), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      { ...skin, belly: { fill: 'second', depth: 0.45 } },
      el('base', 2, -116, 48, 36, -24),
      ca('base', 30, -136, 60, -158, 19, 15),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...limb({
        hip: [-18, -96],
        knee: [-8, -70],
        ankle: [-30, -52],
        thigh: 14,
        shin: 10,
        fill: 'base',
        foot: 'paw',
        footLen: 24,
        claws: 'extra',
        dir: -1,
        ground: -38,
      }),
    ),
    px(
      'crest',
      'crest',
      5,
      { surface: 'glossy', role: 'hook' },
      pa('accent', 'M64 -176Q40 -208 14 -242Q42 -242 58 -226Q54 -206 80 -178Z'),
      lw('M64 -180Q44 -208 24 -236', 0.6),
    ),
    px(
      'wing',
      'wingN',
      6,
      skin,
      ...wing(
        nearArm,
        nearEdge,
        [-20, -94],
        [12, 10, 8, 7.5, 7],
        [
          [4, 0],
          [3, 1],
          [2, 2],
          [1, 3],
        ],
        -12,
      ),
      mk(po('second', -24, -134, -62, -114, -52, -82, -42, -58, -20, -94)),
      ...claws(
        'extra',
        [
          [0, -196],
          [2, -190],
          [4, -184],
        ],
        13,
        -10,
        0.4,
      ),
    ),
    px(
      'head',
      'head',
      7,
      skin,
      el('base', 78, -164, 32, 21, -8),
      pa('base', 'M92 -180L146 -162L96 -152Z'),
      sub(pa('second', 'M84 -152L140 -158L94 -138Z'), 0.45),
      ln('M142 -160L92 -152'),
      lw('M100 -153L105 -148L110 -154L115 -149L120 -155L125 -150', 0.7),
      sub(el('extra', 130, -164, 7, 6, -18), 0.4),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [74, -170],
      [92, -172],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [78, -164],
  mouth: [116, -152],
  center: [-6, -140],
  motion: motion('hover', 'swoop', 0.4, 0.05),
  anatomy: ['wings', 'jaws', 'floating', 'legs', 'tail'],
  hook: 'a tall coral vane crest swept back from the head like a weather vane',
  k: 0.85,
  dx: 2,
  dy: 30,
});

export default {
  provenance: provenance('content/families/leewing/brief.ts', 'P08', 1),
  arts: [leewing],
} satisfies FormArtModule;
