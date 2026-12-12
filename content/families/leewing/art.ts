import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  limb,
  ln,
  lw,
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
 * A pterosaur wing. The leading edge is a thin jointed limb: humerus, forearm, then the long fourth
 * finger in segments (`arm`: shoulder, elbow, wrist, knuckles, tip), each joint a small knuckle.
 * The membrane is the large area: from the flank (`hip`) up along the finger to the tip, then down
 * the trailing edge in outward-bowed scallops (`edge`) to the ankle. Fibres run from the arm joints
 * to the scallop points.
 */
function wing(
  fill: 'base' | 'extra',
  arm: XY[],
  edge: XY[],
  hip: XY,
  fibres: [number, number][],
  o: { bow?: number; bone?: number; knuckles?: boolean } = {},
) {
  const bow = o.bow ?? -6;
  const bone = o.bone ?? 6.4;
  const tip = arm[arm.length - 1] as XY;
  let d = `M${P(hip)}L${arm.map(P).join('L')}`;
  let prev = tip;
  for (const q of edge) {
    const len = Math.hypot(q[0] - prev[0], q[1] - prev[1]) || 1;
    const cx = Math.round((prev[0] + q[0]) / 2 - ((q[1] - prev[1]) / len) * bow);
    const cy = Math.round((prev[1] + q[1]) / 2 + ((q[0] - prev[0]) / len) * bow);
    d += `Q${cx} ${cy} ${P(q)}`;
    prev = q;
  }
  const out = [pa(fill, `${d}Z`)];
  for (let i = 0; i + 1 < arm.length; i++) {
    const a = arm[i] as XY;
    const b = arm[i + 1] as XY;
    out.push(sub(ca('base', a[0], a[1], b[0], b[1], i < 2 ? bone + 1.5 : bone, bone), 0.45));
  }
  if (o.knuckles !== false)
    for (const k of arm.slice(1, -1)) out.push(sub(ci('base', k[0], k[1], bone + 1.2), 0.4));
  for (const [i, j] of fibres) {
    const a = arm[i] as XY;
    const b = edge[j] as XY;
    out.push(
      lw(`M${P(a)}Q${Math.round((a[0] + b[0]) / 2 + 3)} ${Math.round((a[1] + b[1]) / 2 + 2)} ${P(b)}`, 0.6),
    );
  }
  return out;
}

const nearArm: XY[] = [
  [8, -130],
  [-18, -160],
  [-44, -174],
  [-84, -184],
  [-118, -182],
  [-150, -168],
];
const nearEdge: XY[] = [
  [-126, -144],
  [-106, -122],
  [-86, -100],
  [-66, -78],
  [-44, -58],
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
        'extra',
        [
          [18, -138],
          [10, -170],
          [-6, -196],
          [-36, -212],
        ],
        [
          [-22, -184],
          [-6, -160],
        ],
        [16, -126],
        [],
        { bow: 5, knuckles: false },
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
        shin: 10.5,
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
      ca('base', -30, -102, -86, -84, 9, 6.5),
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
        shin: 10.5,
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
        'base',
        nearArm,
        nearEdge,
        [-20, -96],
        [
          [4, 0],
          [3, 1],
          [2, 2],
          [1, 3],
        ],
      ),
      ...claws(
        'extra',
        [
          [-38, -182],
          [-34, -178],
          [-30, -174],
        ],
        12,
        -40,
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
      sub(el('extra', 130, -164, 7.5, 6.5, -18), 0.4),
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
  k: 0.79,
  dx: 6,
  dy: 30,
});

export default {
  provenance: provenance('content/families/leewing/brief.ts', 'P08', 1),
  arts: growingStages([leewing], ['breezepin', 0, 0.9962, -2, 0, 'm'], ['leepuff', 2, 0.9962, -2, 0, 'xs']),
} satisfies FormArtModule;
