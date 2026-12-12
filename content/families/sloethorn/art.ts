import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  feathers,
  form,
  lf,
  limb,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'sloethorn';
/** Jade scales and feathers, blossom cream, sloe purple, blackthorn bark. */
const palette = { base: '#2E7A5A', second: '#E9E2CC', accent: '#6A4C9C', extra: '#2B2326' };
const r = (v: number) => Math.round(v);
type XY = [number, number];

/** A curved blackthorn spine: a base `w` wide at (x, y), its tip `len` away at `deg` (0 = right, -90 = up), hooking back. */
function thorn(x: number, y: number, len: number, deg: number, w: number) {
  const a = (deg * Math.PI) / 180;
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const nx = -uy;
  const ny = ux;
  const tip: XY = [x + ux * len - nx * len * 0.22, y + uy * len - ny * len * 0.22];
  const b1: XY = [x + (nx * w) / 2, y + (ny * w) / 2];
  const b2: XY = [x - (nx * w) / 2, y - (ny * w) / 2];
  const c1: XY = [x + ux * len * 0.5 + nx * w * 0.2, y + uy * len * 0.5 + ny * w * 0.2];
  const c2: XY = [x + ux * len * 0.55 - nx * w * 0.35, y + uy * len * 0.55 - ny * w * 0.35];
  const P = (p: XY) => `${r(p[0])} ${r(p[1])}`;
  return pa('extra', `M${P(b1)}Q${P(c1)} ${P(tip)}Q${P(c2)} ${P(b2)}Z`);
}

/** Sloe berries on a short stalk: dusty purple rounds with a cream bloom seam. */
const sloes = (pts: [number, number, number][]) =>
  pts.map(([x, y, rad], i) => (i === 0 ? ci('accent', x, y, rad) : sub(ci('accent', x, y, rad), 0.45)));

/** A jointed raptor leg: haunch, shin back to the ankle, a long foot with toes and black claws. */
const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, haunch = true) =>
  limb({ hip, knee, ankle, thigh, shin, fill: 'base', foot: 'sole', toes: 3, claws: 'extra', haunch });

const sloethorn = form({
  id: 'sloethorn',
  family,
  plan: 'theropod',
  cls: 's',
  palette,
  pieces: [
    pc('legsF', 'legBF', 1, ...leg([-22, -86], [-2, -56], [-20, -22], 20, 13, false)),
    px(
      'tail',
      'tail1',
      2,
      { role: 'feature' },
      pa(
        'base',
        tube([
          [-34, -104, 28],
          [-70, -112, 19],
          [-98, -112, 12],
          [-112, -106, 9],
        ]),
      ),
      ...sloes([
        [-114, -92, 13],
        [-100, -86, 12],
        [-124, -80, 11],
      ]),
    ),
    px(
      'crest',
      'crest',
      3,
      { role: 'hook' },
      thorn(40, -190, 40, -115, 18),
      thorn(16, -180, 38, -140, 18),
      thorn(-4, -152, 34, -150, 17),
      thorn(-28, -132, 34, -155, 17),
      thorn(-54, -126, 30, -165, 16),
      thorn(-80, -120, 26, -172, 14),
    ),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.4 } },
      el('base', -6, -98, 52, 42, -14),
      pa(
        'base',
        tube([
          [10, -112, 26],
          [30, -136, 22],
          [44, -152, 22],
        ]),
      ),
      sub(tuft('base', [-34, -82], [-46, -58], 3, 30), 0.45),
    ),
    pc('legs', 'legBN', 5, ...leg([-8, -84], [16, -54], [0, -20], 23, 13)),
    px(
      'arm',
      'armN',
      6,
      { surface: 'fur' },
      ...feathers('base', [40, -108], 110, 150, 3, 30, 14),
      ca('base', 30, -116, 50, -96, 9, 7),
      ...claws(
        'extra',
        [
          [50, -94],
          [44, -92],
        ],
        11,
        70,
        0.3,
      ),
    ),
    px(
      'head',
      'head',
      7,
      { belly: { fill: 'second', depth: 0.3 } },
      pa(
        'base',
        'M24 -156C22 -188 52 -200 74 -192C92 -186 104 -172 108 -160C110 -150 104 -142 94 -140L56 -132C38 -128 26 -138 24 -156Z',
      ),
      sub(tuft('base', [26, -176], [0, -170], 3, 26), 0.45),
      sub(tuft('second', [34, -134], [20, -118], 3, 24), 0.45),
      lw('M106 -150Q90 -145 70 -147', 0.8),
      sub(el('extra', 98, -166, 6, 5.5), 0.4),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [54, -170],
      [78, -170],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [56, -158],
  mouth: [110, -140],
  center: [-8, -100],
  motion: motion('breathe', 'lunge', 0.5, 0.035),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a crest of curved black thorn spines from the crown down the spine of a small jade raptor',
  batch: 'P13',
  k: 0.9,
  dx: 0,
});

/** A tail frond: a leaf with a midrib seam. */
const frond = (x1: number, y1: number, x2: number, y2: number, w: number, bend: number) => [
  sub(lf('base', x1, y1, x2, y2, w, bend), 0.5),
  lw(
    `M${x1} ${y1}Q${r((x1 + x2) / 2)} ${r((y1 + y2) / 2 + bend * 0.4)} ${r(x1 + (x2 - x1) * 0.8)} ${r(y1 + (y2 - y1) * 0.8)}`,
    0.6,
  ),
];

const shrikethorn = form({
  id: 'shrikethorn',
  family,
  plan: 'theropod',
  cls: 'l',
  palette,
  pieces: [
    pc('legsF', 'legBF', 1, ...leg([-40, -112], [-14, -72], [-32, -24], 24, 15, false)),
    px(
      'tail',
      'tail1',
      2,
      { role: 'feature' },
      ...frond(-130, -178, -168, -196, 22, -6),
      ...frond(-132, -186, -150, -226, 22, 6),
      ...frond(-124, -168, -160, -160, 20, 6),
      pa(
        'base',
        tube([
          [-56, -132, 32],
          [-96, -142, 22],
          [-120, -160, 15],
          [-132, -184, 11],
        ]),
      ),
      ...sloes([
        [-112, -136, 14],
        [-98, -128, 13],
        [-120, -120, 12],
      ]),
    ),
    px(
      'crest',
      'crest',
      3,
      { role: 'hook', surface: 'glossy' },
      thorn(84, -196, 32, -130, 20),
      thorn(56, -170, 38, -125, 25),
      thorn(26, -158, 42, -122, 28),
      thorn(-8, -158, 44, -128, 30),
      thorn(-44, -152, 40, -138, 28),
      thorn(-76, -144, 34, -150, 25),
      thorn(-104, -152, 28, -165, 20),
    ),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.4 } },
      el('base', -12, -120, 68, 44, -6),
      pa(
        'base',
        tube([
          [36, -130, 32],
          [62, -156, 26],
          [82, -172, 24],
        ]),
      ),
      sub(tuft('base', [-50, -96], [-62, -68], 3, 34), 0.45),
    ),
    pc('legs', 'legBN', 5, ...leg([-20, -108], [10, -70], [-8, -24], 30, 16)),
    px(
      'arm',
      'armN',
      6,
      { surface: 'fur' },
      ...feathers('base', [64, -112], 110, 150, 3, 34, 16),
      ca('base', 50, -128, 76, -102, 12, 10),
      ...claws(
        'extra',
        [
          [76, -98],
          [68, -96],
        ],
        16,
        75,
        0.35,
      ),
    ),
    px(
      'head',
      'head',
      7,
      { belly: { fill: 'second', depth: 0.32 } },
      pa(
        'base',
        'M60 -172C60 -198 88 -206 110 -198C126 -192 138 -186 146 -178C152 -172 150 -160 144 -156C140 -164 134 -166 126 -164L90 -156C72 -152 60 -158 60 -172Z',
      ),
      sub(pa('extra', 'M134 -186C146 -182 152 -170 145 -154C141 -164 137 -168 130 -170Z'), 0.45),
      sub(tuft('base', [66, -180], [44, -178], 3, 28), 0.45),
      lw('M134 -166Q114 -160 94 -162', 0.8),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [96, -182],
      [118, -180],
    ],
    size: 25,
    iris: 'accent',
    lid: 0.2,
  },
  head: [100, -178],
  mouth: [138, -164],
  center: [-12, -120],
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a back of black thorn-bramble plates on a long hedge-dragon raptor with a shrike-hooked snout',
  batch: 'P13',
  k: 0.75,
  dx: 2,
});

export default {
  provenance: provenance('content/families/sloethorn/brief.ts', 'P13', 1),
  arts: growingStages([sloethorn, shrikethorn], ['sloespine', 2, 1, 12, -1, 'm']),
} satisfies FormArtModule;
