import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  claws,
  el,
  feathers,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'pewtalon';
/** Steel grey-blue plumage, white chest, brass crest ring and talons, dark slate band and beak. */
const palette = { base: '#8C9BAA', second: '#ECEFF2', accent: '#C9A040', extra: '#36404E' };
const r = Math.round;

/**
 * A steel blade feather from (x0, y0) to (x1, y1), `w` wide: straight edges, a square root and a
 * bevelled (angled) tip, with a bevel seam along its length. Drawn as a sub-part.
 */
function blade(x0: number, y0: number, x1: number, y1: number, w: number, part = true) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const ux = (x1 - x0) / len;
  const uy = (y1 - y0) / len;
  const nx = -uy * (w / 2);
  const ny = ux * (w / 2);
  const cut = w * 1.1;
  const shape = po(
    'base',
    r(x0 + nx),
    r(y0 + ny),
    r(x1 - ux * cut + nx),
    r(y1 - uy * cut + ny),
    r(x1),
    r(y1),
    r(x1 - nx),
    r(y1 - ny),
    r(x0 - nx),
    r(y0 - ny),
  );
  return [
    part ? sub(shape, 0.5) : shape,
    lw(`M${r(x0 + nx * 0.1)} ${r(y0 + ny * 0.1)}L${r(x1 - ux * cut * 0.7)} ${r(y1 - uy * cut * 0.7)}`, 0.6),
  ];
}

/** A grapnel foot: a brass shank and three forward hooks with one hind hook. */
const grapnel = (x: number, top: number) => [
  ca('accent', x, top, x + 4, -16, 9, 8),
  ...claws(
    'accent',
    [
      [x + 12, -20],
      [x + 4, -18],
    ],
    24,
    10,
    0.5,
  ),
  ...claws('accent', [[x - 4, -16]], 20, 180, -0.3),
];

const pewtalon = form({
  id: 'pewtalon',
  family,
  plan: 'avian',
  cls: 'xl',
  batch: 'P11',
  palette,
  pieces: [
    // The raised far wing: a fan of bevelled steel blades from the wrist.
    px(
      'wingF',
      'wingF',
      1,
      { surface: 'metal', role: 'hook' },
      lf('base', -4, -156, -74, -226, 40, -6),
      ...feathers('base', [-8, -170], 210, 230, 2, 52, 22, { line: 0.5 }),
      ...blade(-60, -214, -132, -250, 18),
      ...blade(-56, -204, -140, -214, 18),
      ...blade(-50, -192, -134, -176, 18),
      ...blade(-40, -180, -118, -142, 18),
    ),
    // The double crest: two sprays of bevelled steel blade feathers, each ringed in brass at its base.
    px(
      'crest',
      'crest',
      2,
      { surface: 'metal', role: 'feature' },
      ...blade(10, -222, -30, -250, 16),
      ...blade(14, -228, -16, -268, 16),
      ...blade(30, -232, 18, -280, 16),
      ...blade(36, -234, 46, -276, 15),
      sub(el('accent', 12, -230, 13, 9, -40), 0.5),
      sub(el('accent', 33, -240, 13, 9, -80), 0.5),
    ),
    pc('legsF', 'legFF', 3, ...grapnel(-18, -46)),
    px(
      'tail',
      'tail1',
      3,
      { surface: 'metal', marking: { kind: 'bands', fill: 'extra', n: 3, size: 0.12, angle: 50 } },
      ...blade(-30, -70, -96, -22, 24, false),
      ...blade(-22, -62, -76, -10, 24, false),
    ),
    px(
      'body',
      'body',
      4,
      { surface: 'fur' },
      el('base', -6, -118, 50, 76, -12),
      mk(el('second', 20, -108, 30, 60, -12)),
      mk(el('extra', 28, -160, 26, 12, -24)),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...grapnel(16, -46),
      ...feathers('base', [6, -84], 70, 110, 3, 46, 20, { line: 0.5 }),
    ),
    px(
      'wing',
      'wingN',
      6,
      { surface: 'metal' },
      lf('base', 14, -170, -70, -84, 46, -10),
      ...blade(-44, -112, -124, -62, 18),
      ...blade(-36, -102, -118, -44, 18),
      ...feathers('base', [10, -160], 130, 150, 3, 56, 24, { line: 0.5 }),
      sub(lf('second', 16, -164, -12, -128, 20, -4), 0.45),
    ),
    px(
      'head',
      'head',
      7,
      { surface: 'fur' },
      el('base', 36, -200, 36, 32, -6),
      sub(tuft('base', [10, -186], [-6, -168], 3, 26), 0.45),
      // A heavy brow ridge, sloping down towards the beak.
      sub(po('base', 22, -222, 50, -226, 70, -214, 70, -206, 46, -212, 24, -212), 0.5),
      // The hooked raptor beak with a brass cere.
      pa(
        'extra',
        'M62 -214C94 -222 120 -202 118 -166C116 -152 106 -150 102 -160C100 -172 92 -178 82 -178L62 -180Z',
      ),
      sub(po('extra', 64, -182, 96, -176, 90, -162, 66, -166), 0.5),
      sub(
        pa('accent', 'M56 -214C64 -220 72 -218 76 -212C74 -200 72 -190 74 -180C68 -176 60 -178 56 -182Z'),
        0.5,
      ),
      lw('M80 -204Q86 -200 90 -202', 0.8),
      lw('M66 -180L96 -177', 0.7),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [40, -200],
      [58, -201],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [36, -198],
  mouth: [112, -162],
  center: [-6, -118],
  k: 0.86,
  dx: 8,
  motion: motion('bob', 'swoop', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs', 'claws'],
  hook: 'one wing raised in a fan of bevelled steel blades, a double crest of steel blade feathers ringed in brass',
});

export default {
  provenance: provenance('content/families/pewtalon/brief.ts', 'P11', 1),
  arts: growingStages([pewtalon], ['steepleclaw', 4, 0.9217, 2, 0, 'm'], ['pewpeep', 0, 1, 2, 0, 'xs']),
} satisfies FormArtModule;
