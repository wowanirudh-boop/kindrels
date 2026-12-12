import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'snugcheek';
/** Russet back, a black belly and chest, white cheek and flank blazes and feet, pink nose and ears. */
const palette = { base: '#C25A2C', second: '#2B2528', accent: '#E3929A', extra: '#F3EEE6' };
const fur = { surface: 'fur' } as const;
const r = Math.round;
type XY = [number, number];

/** A small round ear: russet rim, pink inner ear. */
const ear = (c: XY, rad: number): Prim[] => [
  ci('base', c[0], c[1], rad),
  mk(ci('accent', c[0] + 2, c[1] + 3, r(rad * 0.6))),
];

/** A short furred tail stub: a russet nub rooted under the rump, with a fur seam. */
const stub = (x0: number, y0: number, x1: number, y1: number): Prim[] => [
  ca('base', x0, y0, x1, y1, 12, 9),
  lw(
    `M${r((x0 + x1 * 2) / 3)} ${r((y0 + y1 * 2) / 3) - 5}L${r((x0 + x1 * 2) / 3) + 2} ${r((y0 + y1 * 2) / 3) + 5}`,
    0.5,
  ),
];

/** A hind foot: a white sole with three toe seams. */
const foot = (x: number, w: number, h = 11): Prim[] => [
  sub(el('extra', x, -h, w, h), 0.5),
  lw(`M${x + w - 6} ${-h * 1.6}L${x + w - 5} -2`, 0.6),
  lw(`M${x + w - 15} ${-h * 1.8}L${x + w - 14} -2`, 0.6),
];

/** A white forepaw (palm and wrist) with dark digging claws pointing `ang` degrees. */
const forepaw = (x: number, y: number, s: number, ang: number): Prim[] => {
  const a = (ang * Math.PI) / 180;
  const at = (k: number, off: number): XY => [
    r(x + Math.cos(a) * s * k - Math.sin(a) * off),
    r(y + Math.sin(a) * s * k + Math.cos(a) * off),
  ];
  return [
    sub(el('extra', x, y, s, s * 0.8, ang), 0.5),
    ...claws('second', [at(0.85, -s * 0.5), at(0.95, 0), at(0.85, s * 0.5)], r(s * 0.75), ang, 0.25),
  ];
};

/** A puffed white cheek: the blaze, a stretch seam and two whisker lines. */
const cheek = (cx: number, cy: number, rx: number, ry: number): Prim[] => [
  el('extra', cx, cy, rx, ry, -8),
  lw(
    `M${r(cx - rx * 0.6)} ${r(cy - ry * 0.62)}Q${r(cx - rx * 0.1)} ${r(cy - ry * 0.95)} ${r(cx + rx * 0.5)} ${r(cy - ry * 0.75)}`,
    0.6,
  ),
  lw(`M${r(cx + rx * 0.45)} ${r(cy - ry * 0.1)}L${r(cx + rx * 1.15)} ${r(cy - ry * 0.35)}`, 0.5),
  lw(`M${r(cx + rx * 0.45)} ${r(cy + ry * 0.12)}L${r(cx + rx * 1.15)} ${r(cy + ry * 0.12)}`, 0.5),
];

/** Stage 1: a low, round field hamster crouched on all fours, one cheek half-stuffed. */
const snugcheek = form({
  id: 'snugcheek',
  family,
  plan: 'round',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear([10, -168], 18)),
    pc('tail', 'tail1', 2, ...stub(-96, -98, -118, -110)),
    pc('feetF', 'legBN', 2, ...foot(-60, 24), ...foot(26, 18, 10)),
    px(
      'body',
      'body',
      3,
      { ...fur, role: 'hook', belly: { fill: 'second', depth: 0.32 } },
      el('base', -12, -78, 92, 70, -4),
      mk(el('extra', -58, -92, 20, 15, -24)),
      mk(el('extra', -14, -60, 18, 13, -10)),
      sub(tuft('base', [-100, -64], [-114, -58], 3, 24), 0.45),
    ),
    pc('feet', 'legBN', 4, ...foot(-28, 26)),
    px(
      'head',
      'head',
      5,
      fur,
      ci('base', 58, -112, 50),
      mk(el('second', 66, -62, 40, 22, -8)),
      sub(tuft('base', [18, -140], [6, -160], 3, 26), 0.45),
    ),
    px('cheek', 'head', 6, { ...fur, role: 'feature' }, ...cheek(76, -92, 38, 30)),
    px(
      'face',
      'head',
      7,
      fur,
      sub(el('extra', 104, -110, 16, 13, 6), 0.5),
      sub(el('accent', 116, -114, 7, 6), 0.4),
      lw('M114 -102Q110 -98 104 -100', 0.6),
    ),
    pc('ear', 'earN', 8, ...ear([46, -164], 19)),
    pc('paws', 'legFN', 9, ...forepaw(58, -16, 13, 10), ...forepaw(96, -16, 13, 10)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [70, -126],
      [96, -126],
    ],
    size: 30,
  },
  head: [58, -112],
  mouth: [110, -100],
  center: [-10, -80],
  motion: motion('bob', 'pounce', 0.5, 0.04),
  anatomy: ['legs', 'tail', 'jaws', 'hands'],
  hook: 'a stub-tailed field hamster in three colours: russet back, white cheek and flank blazes, and a black belly',
  batch: 'P13',
  k: 0.92,
  dx: 0,
});

/**
 * Stage 2 rears straight up on its hind legs in a threat pose: the black chest and belly bared to
 * the foe, both forepaws raised high with claws spread, both cheeks puffed wide, mouth open.
 */
const stashcheek = form({
  id: 'stashcheek',
  family,
  plan: 'round',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    px('armF', 'legFN', 1, fur, ca('base', -30, -170, -88, -214, 16, 13), ...forepaw(-98, -228, 17, -135)),
    pc('earF', 'earF', 1, ...ear([-12, -270], 19)),
    pc('cheekF', 'head', 2, el('extra', -34, -206, 34, 30, 10)),
    pc('feetF', 'legBN', 2, ...foot(-62, 24, 10)),
    pc('tail', 'tail1', 2, ...stub(-76, -42, -102, -32)),
    px(
      'body',
      'body',
      3,
      fur,
      pa(
        'base',
        'M-82 -84C-90 -150 -56 -200 0 -202C56 -202 88 -156 84 -92C82 -40 52 -12 0 -12C-52 -12 -78 -38 -82 -84Z',
      ),
      mk(
        pa(
          'second',
          'M-14 -182C22 -190 60 -170 68 -122C76 -72 54 -26 20 -18C-4 -40 -18 -72 -18 -104C-18 -134 -26 -164 -14 -182Z',
        ),
      ),
      mk(el('extra', -62, -126, 14, 24, 6)),
      mk(el('extra', -60, -70, 11, 16, -4)),
      sub(tuft('base', [-80, -150], [-98, -158], 3, 26), 0.45),
    ),
    pc(
      'legs',
      'legBN',
      4,
      sub(el('base', -34, -48, 38, 42, -20), 0.5),
      sub(el('base', 40, -46, 34, 40, 20), 0.5),
      ...foot(-10, 28, 11),
      ...foot(62, 24, 10),
    ),
    px(
      'head',
      'head',
      5,
      fur,
      ci('base', 16, -226, 48),
      sub(tuft('base', [-14, -262], [-22, -286], 3, 26), 0.45),
    ),
    px('cheek', 'head', 6, { ...fur, role: 'feature' }, ...cheek(46, -196, 48, 38)),
    px(
      'face',
      'head',
      7,
      fur,
      sub(el('extra', 66, -224, 15, 13, 6), 0.5),
      sub(el('accent', 78, -228, 9, 8), 0.4),
      sub(el('second', 66, -202, 13, 11, 10), 0.4),
      sub(pa('extra', 'M60 -212L66 -198L72 -212Z'), 0.4),
    ),
    pc('ear', 'earN', 8, ...ear([32, -270], 20)),
    px(
      'arm',
      'legFN',
      9,
      { ...fur, role: 'hook' },
      ca('base', 58, -156, 118, -206, 18, 14),
      sub(ca('second', 70, -150, 110, -186, 10, 8), 0.4),
      ...forepaw(128, -218, 19, -45),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [26, -240],
      [52, -240],
    ],
    size: 28,
    lid: 0.2,
    tilt: 0.3,
  },
  head: [16, -226],
  mouth: [66, -202],
  center: [0, -104],
  motion: motion('bob', 'slam', 0.45, 0.035),
  anatomy: ['legs', 'tail', 'jaws', 'hands', 'claws'],
  hook: 'rears up on its hind legs with its black belly bared, forepaws raised high with claws spread and both white cheeks puffed',
  batch: 'P13',
  k: 0.72,
  dx: -8,
});

export default {
  provenance: provenance('content/families/snugcheek/brief.ts', 'P13', 3),
  arts: growingStages([snugcheek, stashcheek], ['snugruff', 4, 0.9975, 2, 0, 's']),
} satisfies FormArtModule;
