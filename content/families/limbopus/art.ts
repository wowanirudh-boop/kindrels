import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, el, form, lw, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'limbopus';
/** Clear glassy aqua flesh, deep teal far arms and optic rods, a teal glow rim, an amber gut. */
const palette = { base: '#D3F1EC', second: '#3F7E86', accent: '#62E3D3', extra: '#C99A55' };
type P3 = [number, number, number];

/** A streaming arm: a tapering tube trailing behind the jetting body. */
const arm = (pts: P3[], fill: 'base' | 'second' = 'base') => pa(fill, tube(pts));

const limbopus = form({
  id: 'limbopus',
  family,
  plan: 'tentacled',
  batch: 'T23c',
  cls: 'm',
  palette,
  surface: 'gel',
  pieces: [
    pc(
      'armsF',
      'armF',
      1,
      arm(
        [
          [-6, -124, 12],
          [-46, -126, 9],
          [-84, -112, 7],
          [-112, -114, 6],
        ],
        'second',
      ),
      arm(
        [
          [10, -96, 12],
          [-10, -60, 9],
          [-30, -24, 7],
          [-26, 0, 6],
        ],
        'second',
      ),
    ),
    px(
      'mantle',
      'body',
      2,
      { surface: 'gel', role: 'hook' },
      el('base', 62, -168, 70, 44, -40),
      sub(pa('accent', 'M24 -210Q70 -246 116 -218Q128 -202 124 -184Q108 -214 70 -222Q42 -224 24 -210Z'), 0.4),
      sub(el('extra', 44, -152, 26, 10, -40), 0.45),
      lw('M30 -136Q60 -150 92 -196', 0.6),
    ),
    px(
      'arms',
      'armN',
      3,
      { surface: 'gel' },
      arm([
        [-8, -112, 15],
        [-50, -108, 12],
        [-90, -96, 9],
        [-116, -100, 7],
        [-130, -88, 6],
      ]),
      arm([
        [-4, -102, 15],
        [-40, -82, 12],
        [-76, -64, 9],
        [-104, -58, 7],
        [-122, -42, 6],
      ]),
      arm([
        [2, -96, 15],
        [-26, -64, 12],
        [-54, -36, 9],
        [-80, -24, 7],
        [-92, -6, 6],
      ]),
      arm([
        [8, -94, 14],
        [-6, -60, 11],
        [-16, -30, 8],
        [-40, -14, 6],
        [-54, 0, 6],
      ]),
      sub(pa('base', 'M-10 -122Q-40 -100 -34 -70Q-14 -84 8 -88Z'), 0.5),
      lw('M-36 -100Q-70 -96 -100 -86', 0.6),
      lw('M-24 -80Q-50 -60 -76 -50', 0.6),
    ),
    px(
      'head',
      'head',
      4,
      { surface: 'gel' },
      el('base', 10, -116, 34, 28, -40),
      sub(ca('second', 2, -144, 18, -112, 7, 6), 0.45),
      sub(ca('second', 22, -146, 38, -116, 7, 6), 0.45),
    ),
  ],
  eyes: {
    style: 'oval',
    at: [
      [4, -138],
      [26, -140],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [14, -126],
  mouth: [-4, -100],
  center: [20, -130],
  motion: motion('sway', 'strike', 0.4, 0.035),
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'a see-through glass body with its rod eyes and amber gut showing inside',
  k: 0.9,
  dx: 0,
  dy: -6,
});

export default {
  provenance: provenance('content/families/limbopus/brief.ts', 'T23c', 2),
  arts: growingStages([limbopus], ['reachbud', 0, 0.9851, 4, 2, 'm'], ['limblet', 2, 1, 4, 2, 'xs']),
} satisfies FormArtModule;
