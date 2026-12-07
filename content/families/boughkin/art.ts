import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'boughkin';
/** Moss-green leafy fur, a peach face, lime leaf tips, a bark-brown root tail. */
const palette = { base: '#4E9A47', second: '#F1C9A5', accent: '#B9E36A', extra: '#7A4E3C' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];

/** A long climbing arm or a short hind leg: a jointed limb ending in a peach hand or foot. */
const limbOf = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, toes = 4, footLen?: number) =>
  limb({ hip, knee, ankle, thigh, shin, fill: 'base', foot: 'paw', footFill: 'second', toes, footLen });

/** A leaf with a midrib. */
const leaf = (x1: number, y1: number, x2: number, y2: number, w: number, bend = 0) => [
  sub(lf('accent', x1, y1, x2, y2, w, bend), 0.5),
  lw(
    `M${x1} ${y1}Q${(x1 + x2) / 2 + bend} ${(y1 + y2) / 2} ${x1 + (x2 - x1) * 0.8} ${y1 + (y2 - y1) * 0.8}`,
    0.6,
  ),
];

/** Bark rings across a root tube at the given points (x, y, half-length, angle). */
const rings = (pts: [number, number, number, number][]) =>
  pts.map(([x, y, r, a]) => {
    const c = Math.cos((a * Math.PI) / 180) * r * 0.8;
    const s = Math.sin((a * Math.PI) / 180) * r * 0.8;
    return lw(
      `M${Math.round(x - c)} ${Math.round(y - s)}Q${x + 2} ${y + 2} ${Math.round(x + c)} ${Math.round(y + s)}`,
      0.7,
    );
  });

/** Head: a mossy round skull, a peach face mask, a round ear and two crown leaves. */
const head = (cx: number, cy: number, r: number) => [
  ci('base', cx, cy, r),
  mk(el('second', cx + r * 0.36, cy + r * 0.16, r * 0.66, r * 0.7, -8)),
  sub(tuft('base', [cx - r * 0.1, cy - r * 0.78], [cx - r * 0.25, cy - r * 1.2], 3, r * 0.9), 0.5),
  sub(ci('second', cx - r * 0.62, cy - r * 0.1, r * 0.3), 0.5),
  ...leaf(cx + r * 0.1, cy - r * 0.86, cx - r * 0.3, cy - r * 1.62, r * 0.42, -3),
  ...leaf(cx + r * 0.3, cy - r * 0.8, cx + r * 0.72, cy - r * 1.5, r * 0.4, 3),
];

const boughkin = form({
  id: 'boughkin',
  family,
  plan: 'climber',
  batch: 'P01',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('armF', 'armF', 1, ...limbOf([12, -104], [26, -60], [26, -16], 12, 9)),
    pc('legsF', 'legBF', 1, ...limbOf([-62, -66], [-42, -40], [-60, -14], 14, 10, 3, 28)),
    px(
      'tail',
      'tail1',
      2,
      { surface: 'stone', role: 'hook' },
      pa(
        'extra',
        tube([
          [-56, -92, 12],
          [-88, -108, 11],
          [-108, -138, 10],
          [-100, -170, 9],
          [-76, -178, 8],
          [-66, -160, 7],
        ]),
      ),
      ...rings([
        [-84, -106, 11, 60],
        [-106, -134, 10, 5],
        [-94, -172, 9, -70],
      ]),
      ...leaf(-68, -164, -46, -188, 18, 3),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.28 } },
      el('base', -18, -84, 56, 44, -18),
      sub(tuft('base', [-30, -116], [-54, -134], 4, 46), 0.5),
      ...leaf(-6, -124, -26, -146, 16, -2),
    ),
    pc('legs', 'legBN', 4, ...limbOf([-44, -64], [-20, -40], [-38, -14], 15, 11, 3, 30)),
    pc('arm', 'armN', 5, ...limbOf([30, -104], [50, -60], [52, -16], 13, 10)),
    px('head', 'head', 6, fur, ...head(42, -136, 44), lw('M66 -108Q76 -104 84 -110', 0.8)),
    px(
      'nose',
      'jaw',
      7,
      { surface: 'glossy', role: 'feature' },
      el('second', 86, -122, 13, 11, -10),
      lw('M90 -116Q94 -114 96 -118', 0.6),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [56, -140],
      [76, -142],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [42, -136],
  mouth: [80, -108],
  center: [-18, -84],
  motion: motion('sway', 'pounce', 0.5, 0.03),
  anatomy: ['legs', 'tail', 'hands', 'jaws'],
  hook: 'a curled woody root tail with bark rings and a sprouting leaf',
});

const boughnose = form({
  id: 'boughnose',
  family,
  plan: 'climber',
  batch: 'P01',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('armF', 'armF', 1, ...limbOf([38, -134], [58, -76], [58, -16], 13, 10)),
    pc('legsF', 'legBF', 1, ...limbOf([-48, -84], [-20, -50], [-42, -14], 15, 11, 3, 32)),
    px(
      'tail',
      'tail1',
      2,
      { surface: 'stone', role: 'hook' },
      pa(
        'extra',
        tube([
          [-44, -120, 13],
          [-76, -150, 12],
          [-104, -144, 11],
          [-114, -104, 10],
          [-112, -54, 10],
          [-108, -14, 10],
        ]),
      ),
      sub(ca('extra', -106, -24, -124, -6, 6, 6), 0.5),
      sub(ca('extra', -106, -24, -88, -6, 6, 6), 0.5),
      ...rings([
        [-74, -148, 12, 45],
        [-110, -126, 11, -20],
        [-113, -80, 10, 0],
        [-111, -42, 10, 0],
      ]),
      ...leaf(-98, -150, -94, -186, 20, 3),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.3 } },
      el('base', -6, -108, 58, 54, -28),
      sub(tuft('base', [-12, -150], [-40, -174], 4, 52), 0.5),
      ...leaf(14, -158, 0, -184, 18, -2),
    ),
    pc('legs', 'legBN', 4, ...limbOf([-28, -82], [4, -50], [-18, -14], 17, 12, 3, 34)),
    pc('arm', 'armN', 5, ...limbOf([60, -134], [82, -76], [84, -16], 14, 11)),
    px('head', 'head', 6, fur, ...head(62, -170, 38), lw('M84 -140Q92 -136 98 -142', 0.8)),
    px(
      'nose',
      'jaw',
      7,
      { surface: 'glossy', role: 'feature' },
      pa('second', 'M90 -176C108 -176 116 -160 114 -146C112 -136 100 -134 94 -142C88 -150 84 -164 90 -176Z'),
      lw('M100 -148Q106 -144 110 -148', 0.6),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [72, -176],
      [90, -178],
    ],
    size: 21,
    iris: 'extra',
  },
  head: [62, -170],
  mouth: [96, -140],
  center: [-6, -108],
  k: 0.94,
  dx: 2,
  motion: motion('sway', 'pounce', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'hands', 'jaws'],
  hook: 'the root tail arches down and plants in the mud on rootlets, a prop root',
});

const boughsage = form({
  id: 'boughsage',
  family,
  plan: 'climber',
  batch: 'P01',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc('armF', 'armF', 1, ...limbOf([30, -150], [60, -88], [62, -16], 15, 11)),
    pc('legsF', 'legBF', 1, ...limbOf([-58, -70], [-30, -44], [-50, -14], 17, 12, 3, 34)),
    px(
      'tail',
      'tail1',
      2,
      { surface: 'stone', role: 'hook' },
      pa(
        'extra',
        tube([
          [-56, -120, 14],
          [-88, -150, 13],
          [-112, -136, 12],
          [-118, -90, 11],
          [-114, -40, 11],
          [-110, -14, 11],
        ]),
      ),
      sub(ca('extra', -108, -26, -126, -6, 7, 6), 0.5),
      sub(ca('extra', -108, -26, -90, -6, 7, 6), 0.5),
      sub(ca('extra', -100, -120, -82, -70, 7, 6), 0.5),
      ...rings([
        [-86, -148, 13, 45],
        [-115, -114, 12, -15],
        [-116, -66, 11, 0],
      ]),
    ),
    px(
      'mane',
      'crest',
      5,
      { role: 'feature' },
      ...feathers('accent', [52, -176], 80, 290, 8, 76, 28, { bend: 4 }),
      ...feathers('base', [50, -172], 95, 275, 5, 66, 26, { bend: -4 }),
    ),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.5 } },
      el('base', -8, -94, 70, 64, -12),
      lw('M-14 -40Q8 -32 30 -44', 0.7),
    ),
    pc('legs', 'legBN', 4, ...limbOf([-36, -66], [-4, -42], [-24, -14], 19, 13, 3, 38)),
    pc('arm', 'armN', 6, ...limbOf([56, -148], [88, -88], [92, -16], 16, 12)),
    px('head', 'head', 7, fur, ...head(58, -178, 34), lw('M80 -150Q86 -146 92 -150', 0.8)),
    px(
      'nose',
      'jaw',
      8,
      { surface: 'glossy', role: 'feature' },
      pa('second', 'M84 -186C110 -188 122 -168 120 -146C118 -128 104 -124 96 -134C88 -144 80 -170 84 -186Z'),
      lw('M106 -138Q112 -134 116 -138', 0.6),
      lw('M96 -170Q104 -166 112 -168', 0.5),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [66, -184],
      [84, -186],
    ],
    size: 21,
    iris: 'extra',
    lidFill: 'base',
  },
  head: [58, -178],
  mouth: [96, -142],
  center: [-8, -94],
  k: 0.9,
  dx: 2,
  motion: motion('sway', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'hands', 'jaws'],
  hook: 'a thick prop-root tail planted on three rootlets behind a pot-bellied elder',
});

export default {
  provenance: provenance('content/families/boughkin/brief.ts', 'P01', 1),
  arts: [boughkin, boughnose, boughsage],
} satisfies FormArtModule;
