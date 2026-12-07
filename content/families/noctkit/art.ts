import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  claws,
  earLeaf,
  form,
  limb,
  lw,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'noctkit';
/** Near-black indigo coat, dusky muzzle, electric-yellow rosettes, cyan spark tips. */
const palette = { base: '#2E2F4C', second: '#5E5F8C', accent: '#FFD83A', extra: '#7FE8FF' };
type XY = [number, number];
const rosettes = (n: number, seed: number) =>
  ({
    surface: 'fur',
    role: 'hook',
    belly: { fill: 'second', depth: 0.22 },
    marking: { kind: 'rings', fill: 'accent', n, size: 0.16, seed, area: [0, 0, 1, 0.78] },
  }) as const;
const ringed = (n: number) =>
  ({ surface: 'fur', marking: { kind: 'bands', fill: 'accent', n, size: 0.09, angle: 0 } }) as const;

/** A cat leg: haunch, shin and a round paw with toe seams. */
const paw = (hip: XY, knee: XY, ankle: XY, t: number, s: number) =>
  limb({ hip, knee, ankle, thigh: t, shin: s, fill: 'base', foot: 'paw', footLen: s * 2.9, toes: 3 });

/** The head: skull, cheek ruffs swept back, muzzle with nose, ears with dusky inner ears. */
function head(x: number, y: number, r: number, ear: number) {
  return [
    ...earLeaf('base', 'second', [x - r * 0.62, y - r * 0.62], [x - r * 0.72, y - r * 0.62 - ear], ear * 0.8, -4),
    ci('base', x, y, r),
    sub(tuft('base', [x - r * 0.35, y + r * 0.45], [x - r * 1.05, y + r * 0.75], 3, r * 0.6), 0.45),
    ...muzzle('second', x + r * 0.66, y + r * 0.36, r * 0.46, r * 0.34, { nose: 'base', rot: -6 }),
    ...earLeaf('base', 'second', [x + r * 0.05, y - r * 0.82], [x + r * 0.18, y - r * 0.82 - ear], ear * 0.85, 4),
  ];
}

const noctkit = form({
  id: 'noctkit',
  family,
  plan: 'quadruped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legFF', 1, ...paw([26, -66], [30, -40], [28, -14], 13, 10), ...paw([-50, -70], [-38, -40], [-50, -14], 18, 10)),
    px(
      'tail',
      'tail1',
      2,
      ringed(3),
      pa(
        'base',
        tube([
          [-62, -86, 11],
          [-94, -102, 10],
          [-106, -136, 10],
          [-92, -164, 10],
          [-70, -164, 9],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      3,
      rosettes(5, 4),
      pa('base', 'M-74 -80C-78 -114 -40 -128 2 -124C40 -122 60 -104 58 -80C56 -56 30 -46 0 -46C-42 -46 -72 -54 -74 -80Z'),
      lw('M-56 -100Q-62 -84 -54 -66', 0.6),
    ),
    pc('legs', 'legFN', 4, ...paw([42, -66], [46, -40], [46, -14], 14, 11), ...paw([-34, -70], [-22, -40], [-34, -14], 19, 11)),
    px('head', 'head', 6, { surface: 'fur' }, ...head(72, -120, 44, 40)),
  ],
  eyes: {
    style: 'slit',
    at: [
      [76, -128],
      [104, -130],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [72, -120],
  mouth: [106, -98],
  center: [-8, -86],
  motion: motion('breathe', 'pounce', 0.5, 0.035),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'glowing electric-yellow rosettes on the dark coat',
  batch: 'P10',
});

const noctvolt = form({
  id: 'noctvolt',
  family,
  plan: 'quadruped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legFF', 1, ...paw([40, -84], [52, -46], [44, -14], 14, 10), ...paw([-62, -92], [-44, -50], [-66, -14], 20, 10)),
    px(
      'tail',
      'tail1',
      2,
      ringed(5),
      pa(
        'base',
        tube([
          [-84, -104, 11],
          [-112, -96, 10],
          [-126, -70, 9],
          [-120, -44, 9],
          [-104, -40, 9],
        ]),
      ),
    ),
    px(
      'ruff',
      'crest',
      2,
      { surface: 'fur', role: 'feature' },
      sub(tuft('second', [30, -124], [22, -160], 5, 60, false), 0.5),
      sub(tuft('base', [34, -118], [30, -150], 4, 46, false), 0.5),
      ...claws('extra', [[8, -150], [36, -158]], 12, -100, 0.1),
    ),
    px(
      'body',
      'body',
      3,
      rosettes(8, 9),
      pa('base', 'M-98 -100C-96 -124 -56 -130 -10 -126C36 -124 72 -124 78 -100C82 -76 58 -62 20 -62C-30 -62 -70 -60 -88 -70C-96 -78 -98 -88 -98 -100Z'),
      lw('M-76 -116Q-84 -96 -76 -78', 0.6),
      lw('M40 -112Q50 -96 46 -76', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...paw([58, -84], [70, -46], [64, -14], 15, 11),
      ...paw([-44, -92], [-24, -50], [-46, -14], 21, 11),
      ...claws('second', [[78, -10], [72, -8]], 11, 60, 0.3),
    ),
    px('head', 'head', 6, { surface: 'fur' }, ...head(102, -112, 34, 30)),
  ],
  eyes: {
    style: 'slit',
    at: [
      [108, -120],
      [128, -121],
    ],
    size: 21,
    iris: 'accent',
    lid: 0.25,
  },
  head: [102, -112],
  mouth: [128, -96],
  center: [-10, -96],
  motion: motion('breathe', 'pounce', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'crackling rosette rings along the flank and a long ringed tail',
  batch: 'P10',
});

export default {
  provenance: provenance('content/families/noctkit/brief.ts', 'P10', 1),
  arts: [noctkit, noctvolt],
} satisfies FormArtModule;
