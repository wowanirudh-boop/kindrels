import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  claws,
  el,
  form,
  limb,
  lw,
  motion,
  pa,
  provenance,
  px,
  scarBrow,
  sub,
  tube,
  tuft,
  wraps,
} from '../../art/plans/kit';

const family = 'asterfist';
/** Dusk-indigo fur, pale lavender forelegs and sash rims, star-gold flecks, a night-black sash. */
const palette = { base: '#55588E', second: '#DCD6EE', accent: '#F2C94C', extra: '#24213F' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];

/**
 * A raised foreleg: a heavy pale arm from the shoulder to the wrist, a night-black wrist band, a
 * knuckled paw and the great hooked digging claws folded forward like a fist (two long, one short).
 */
function foreleg(sh: XY, wr: XY, paw: XY, s: number, back = false): Prim[] {
  const f = back ? 'base' : 'second';
  return [
    ca(f, sh[0], sh[1], wr[0], wr[1], 21 * s, 15 * s),
    sub(ca('extra', wr[0] - 10 * s, wr[1] + 6 * s, wr[0] + 2 * s, wr[1] - 1 * s, 14 * s, 13 * s), 0.45),
    // Fighting cue: the forearm bound in two broad dark wraps up from the wrist band.
    ...wraps('extra', sh, wr, 18 * s, { n: 2, from: 0.22, to: 0.58, band: 11 * s }),
    sub(el(f, paw[0], paw[1], 19 * s, 16 * s, -30), 0.5),
    ...claws(
      'accent',
      [
        [paw[0] + 10 * s, paw[1] - 10 * s],
        [paw[0] + 15 * s, paw[1] - 1 * s],
        [paw[0] + 13 * s, paw[1] + 9 * s],
      ],
      34 * s,
      -10,
      0.75,
    ),
  ];
}

const asterfist = form({
  id: 'asterfist',
  family,
  plan: 'biped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px('armF', 'armF', 1, fur, ...foreleg([0, -132], [36, -128], [50, -122], 0.85, true)),
    // The great flag tail, swept back to the ground as a prop, with a fringe of long hair below.
    px(
      'tail',
      'tail1',
      2,
      {
        ...fur,
        role: 'feature',
        marking: { kind: 'spots', fill: 'accent', n: 6, size: 0.06, seed: 11, area: [0, 0, 0.7, 0.55] },
      },
      pa(
        'base',
        'M-34 -92C-64 -104 -98 -84 -108 -46C-112 -28 -110 -14 -104 -8L-58 -8C-48 -32 -36 -52 -22 -62Z',
      ),
      sub(tuft('base', [-80, -16], [-86, -2], 4, 50), 0.45),
      lw('M-42 -80Q-78 -82 -98 -38', 0.6),
    ),
    px(
      'legF',
      'legBN',
      3,
      fur,
      ...limb({
        hip: [-24, -58],
        knee: [-32, -34],
        ankle: [-28, -14],
        thigh: 22,
        shin: 15,
        fill: 'base',
        foot: 'sole',
        footLen: 44,
        toes: 3,
        claws: 'second',
      }),
    ),
    px(
      'body',
      'body',
      4,
      fur,
      el('base', -6, -98, 44, 66, 16),
      // The neck runs up into the head as one thick tapering tube.
      pa(
        'base',
        tube([
          [-4, -130, 34],
          [16, -158, 26],
          [30, -176, 22],
        ]),
      ),
      sub(tuft('base', [-36, -138], [-54, -156], 4, 30), 0.45),
    ),
    // The star stripe: the black shoulder stripe, rimmed pale, running from the throat back over
    // the shoulder, flecked with star-gold dots like a band of night sky.
    px(
      'stripe',
      'body',
      5,
      {
        ...fur,
        role: 'feature',
        marking: { kind: 'spots', fill: 'accent', n: 6, size: 0.13, seed: 5, area: [0.1, 0.15, 0.9, 0.85] },
      },
      pa('second', 'M44 -164C18 -162 -22 -150 -50 -124L-42 -96C-14 -124 20 -134 46 -134Z'),
      sub(pa('extra', 'M42 -158C16 -156 -18 -144 -44 -120L-40 -104C-12 -130 18 -140 44 -140Z'), 0.4),
    ),
    px(
      'legN',
      'legFN',
      6,
      fur,
      ...limb({
        hip: [8, -54],
        knee: [16, -32],
        ankle: [10, -14],
        thigh: 24,
        shin: 16,
        fill: 'base',
        foot: 'sole',
        footLen: 48,
        toes: 3,
        claws: 'second',
      }),
    ),
    // The head is the narrow tube of the snout, dipping forward, with a small round ear behind.
    px(
      'head',
      'head',
      7,
      fur,
      pa(
        'base',
        tube([
          [28, -176, 22],
          [50, -186, 17],
          [76, -184, 13],
          [102, -174, 10],
          [124, -160, 8],
          [134, -152, 7],
        ]),
      ),
      ca('base', 22, -196, 18, -204, 10, 9),
      sub(el('second', 21, -199, 6.5, 6), 0.4),
      sub(el('extra', 135, -151, 7, 6.5, 40), 0.45),
      lw('M96 -168Q114 -160 128 -148', 0.7),
      // Fighting cue: a heavy scarred brow over the near eye, frowning forward.
      ...scarBrow('extra', [64, -184], 15),
    ),
    px('fists', 'armN', 8, { ...fur, role: 'hook' }, ...foreleg([22, -120], [62, -112], [76, -106], 1)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [50, -190],
      [62, -191],
    ],
    size: 21,
  },
  head: [44, -184],
  mouth: [132, -150],
  center: [-6, -98],
  motion: motion('sway', 'strike', 0.45, 0.03),
  anatomy: ['legs', 'hands', 'claws', 'tail'],
  hook: 'a reared giant anteater holding up great hooked foreclaws like folded fists',
  k: 0.9,
  dx: -4,
  dy: -5,
});

export default {
  provenance: provenance('content/families/asterfist/brief.ts', 'p16', 2),
  arts: growingStages([asterfist], ['cometcuff', 2, 1, -10, -1, 'm'], ['asterbud', 2, 1, -8, -1, 'xs']),
} satisfies FormArtModule;
