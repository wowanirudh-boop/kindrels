import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ci, el, form, lw, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'coronip';
/** Rose mantle, pale sucker undersides, electric-blue rings, acid-green venom beads. */
const palette = { base: '#D2508C', second: '#F7D2DE', accent: '#2C6CF0', extra: '#A6DC3A' };
const gel = { surface: 'gel' } as const;

type P = [number, number, number];

/** An arm: a tapering tube with a venom bead on the tip and pale suckers along the underside. */
function arm(pts: P[], suckers: [number, number][] = [], bead = 8): Prim[] {
  const tip = pts[pts.length - 1] as P;
  const prev = pts[pts.length - 2] as P;
  const d = Math.hypot(tip[0] - prev[0], tip[1] - prev[1]) || 1;
  const bx = tip[0] + ((tip[0] - prev[0]) / d) * bead * 0.6;
  const by = tip[1] + ((tip[1] - prev[1]) / d) * bead * 0.6;
  return [
    pa('base', tube(pts)),
    ...suckers.map(([x, y]) => sub(ci('second', x, y, 6.2), 0.4)),
    sub(ci('extra', Math.round(bx), Math.round(by), bead), 0.5),
  ];
}

/** A raised ring sac: concentric electric rings on a bulb. */
const sac = (x: number, y: number, r: number): Prim[] => [
  ci('accent', x, y, r),
  sub(ci('base', x, y, r * 0.64), 0.45),
  sub(ci('accent', x, y, Math.max(6.2, r * 0.3)), 0.4),
];

const coronip = form({
  id: 'coronip',
  family,
  plan: 'tentacled',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'armsF',
      'armF',
      1,
      ...arm([
        [-6, -94, 13],
        [-28, -42, 10],
        [-50, -14, 8],
        [-74, -10, 6],
        [-82, -24, 5],
      ]),
      ...arm([
        [48, -100, 13],
        [82, -78, 10],
        [108, -80, 8],
        [118, -98, 6],
        [110, -112, 5],
      ]),
    ),
    px(
      'sacs',
      'body',
      3.5,
      { role: 'hook', surface: 'gel' },
      ...sac(-86, -170, 17),
      ...sac(-46, -200, 19),
      ...sac(2, -204, 16),
    ),
    px(
      'mantle',
      'body',
      3,
      gel,
      pa(
        'base',
        'M64 -112C70 -162 40 -204 -14 -206C-70 -208 -108 -174 -100 -138C-92 -106 -48 -94 -8 -94C24 -94 56 -96 64 -112Z',
      ),
      lw('M-92 -128Q-70 -116 -40 -114', 0.7),
      lw('M-70 -150Q-56 -142 -36 -142', 0.6),
    ),
    pc('web', 'body', 4, el('second', 8, -90, 56, 14, -4)),
    pc(
      'armsN',
      'armN',
      5,
      ...arm(
        [
          [-34, -94, 15],
          [-56, -52, 12],
          [-84, -24, 9],
          [-108, -26, 7],
          [-114, -46, 6],
        ],
        [
          [-62, -40],
          [-90, -16],
        ],
      ),
      ...arm(
        [
          [4, -90, 15],
          [10, -46, 12],
          [30, -16, 9],
          [54, -12, 7],
          [64, -28, 6],
        ],
        [
          [10, -30],
          [36, -6],
        ],
      ),
      ...arm(
        [
          [34, -94, 15],
          [62, -54, 12],
          [90, -26, 9],
          [114, -24, 7],
          [120, -42, 6],
        ],
        [
          [72, -36],
          [100, -16],
        ],
      ),
    ),
    px(
      'head',
      'head',
      6,
      gel,
      el('base', 36, -110, 42, 34, -10),
      sub(ci('base', 28, -134, 16), 0.5),
      sub(ci('base', 56, -128, 14), 0.5),
      pa('base', 'M6 -96Q-6 -88 -16 -82Q-12 -96 -2 -104Z'),
      lw('M52 -92Q64 -90 72 -98', 0.8),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [28, -134],
      [56, -128],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [36, -116],
  mouth: [62, -92],
  center: [-14, -150],
  motion: motion('sway', 'strike', 0.4, 0.04),
  anatomy: ['tentacles', 'noLegs'],
  hook: 'three raised ring sacs of concentric glowing blue rings on the mantle rim',
  batch: 'P02',
  k: 0.9,
});

/** Coronarch: stands tall on three arms and coils four upper arms into a mandala. */
const coronarch = form({
  id: 'coronarch',
  family,
  plan: 'tentacled',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'coilL',
      'tail1',
      1,
      ...arm([
        [-26, -118, 15],
        [-74, -128, 12],
        [-98, -168, 10],
        [-88, -214, 8],
        [-56, -240, 7],
        [-24, -246, 6],
        [-12, -232, 5],
      ]),
      ...arm([
        [-30, -104, 14],
        [-80, -92, 11],
        [-110, -106, 9],
        [-114, -132, 7],
        [-96, -138, 6],
      ]),
    ),
    pc(
      'coilR',
      'tail2',
      1,
      ...arm([
        [32, -118, 15],
        [80, -128, 12],
        [104, -168, 10],
        [94, -214, 8],
        [62, -240, 7],
        [30, -246, 6],
        [18, -232, 5],
      ]),
      ...arm([
        [36, -104, 14],
        [86, -92, 11],
        [116, -106, 9],
        [120, -132, 7],
        [102, -138, 6],
      ]),
    ),
    px(
      'mantle',
      'body',
      2,
      gel,
      pa(
        'base',
        'M60 -140C68 -186 46 -222 2 -222C-42 -222 -64 -186 -56 -146C-50 -120 -24 -112 2 -112C30 -112 54 -118 60 -140Z',
      ),
      lw('M-46 -146Q-30 -136 -8 -136', 0.7),
      lw('M30 -150Q42 -146 50 -136', 0.6),
    ),
    px(
      'sacs',
      'body',
      3,
      { role: 'hook', surface: 'gel' },
      ...sac(-54, -170, 15),
      ...sac(-38, -204, 16),
      ...sac(2, -222, 17),
      ...sac(42, -204, 16),
      ...sac(58, -170, 15),
    ),
    pc(
      'armsF',
      'armF',
      3,
      ...arm([
        [-4, -96, 14],
        [-24, -48, 11],
        [-44, -14, 8],
        [-66, -10, 6],
        [-72, -26, 5],
      ]),
    ),
    pc('web', 'body', 4, el('second', 4, -96, 52, 14)),
    pc(
      'armsN',
      'armN',
      5,
      ...arm(
        [
          [-24, -96, 16],
          [-36, -50, 13],
          [-52, -14, 9],
          [-76, -8, 7],
          [-86, -24, 6],
        ],
        [
          [-38, -36],
          [-60, -4],
        ],
      ),
      ...arm(
        [
          [28, -96, 16],
          [42, -50, 13],
          [62, -14, 9],
          [86, -10, 7],
          [94, -26, 6],
        ],
        [
          [46, -36],
          [70, -4],
        ],
      ),
    ),
    px(
      'head',
      'head',
      6,
      gel,
      el('base', 10, -116, 44, 32),
      sub(ci('base', -4, -136, 15), 0.5),
      sub(ci('base', 30, -134, 15), 0.5),
      lw('M2 -98Q14 -92 26 -98', 0.8),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [-4, -136],
      [30, -134],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [10, -120],
  mouth: [14, -96],
  center: [2, -170],
  motion: motion('sway', 'strike', 0.3, 0.03),
  anatomy: ['tentacles', 'noLegs'],
  hook: 'five ring sacs crown the mantle; four arms coil symmetrically into a mandala around it',
  batch: 'P02',
  k: 0.88,
  dy: -3,
});

export default {
  provenance: provenance('content/families/coronip/brief.ts', 'P02', 1),
  arts: growingStages([coronip, coronarch], ['corosprig', 0, 0.9268, -3, -1, 'm']),
} satisfies FormArtModule;
