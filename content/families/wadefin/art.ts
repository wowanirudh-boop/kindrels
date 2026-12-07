import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  el,
  feathers,
  form,
  lf,
  limb,
  lw,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'wadefin';
/** Sea-teal skin, cream belly and fin webs, amber fin rays and eyes, deep teal spots. */
const palette = { base: '#4C9A8E', second: '#F2E6C8', accent: '#F0B048', extra: '#2E5E58' };
const skin = { surface: 'glossy' } as const;
const spotted = {
  ...skin,
  belly: { fill: 'second', depth: 0.34 },
} as const;
type XY = [number, number];

/** A fringed fin: cream webs fanning from `root`, with amber rays. */
const fan = (root: XY, a0: number, a1: number, n: number, len: number, w: number) =>
  feathers('second', root, a0, a1, n, len, w, { shrink: 0.1, bend: 2, line: 0.4 });

/**
 * The fin tail (the family hook): a fleshy tail stalk ending in a three-lobed fringed fin, upper
 * and lower webs and a central lobe, with ray lines.
 */
const tailFin = (x: number, y: number, s: number) => [
  lf('second', x, y, x - s * 0.9, y - s * 0.85, s * 0.62, -4),
  lf('second', x, y, x - s * 0.9, y + s * 0.6, s * 0.56, 4),
  sub(lf('base', x + 4, y - 2, x - s * 1.08, y - s * 0.1, s * 0.4, 0), 0.5),
  lw(`M${x - s * 0.15} ${y - s * 0.2}L${x - s * 0.62} ${y - s * 0.68}`, 0.6),
  lw(`M${x - s * 0.15} ${y + s * 0.12}L${x - s * 0.6} ${y + s * 0.46}`, 0.6),
];

/** A fleshy lobe fin: a scaly stalk and a fringed fan pressed to the ground. */
const lobeFin = (s: XY, e: XY, r: number, fanLen: number, dir: 1 | -1 = 1) => [
  ca('base', s[0], s[1], e[0], e[1], r, r * 0.8),
  ...fan(e, dir === 1 ? 0 : 180, dir === 1 ? 70 : 110, 3, fanLen, fanLen * 0.6),
];

/** A wide fish-frog mouth line and a nostril. */
const mouth = (x0: number, y0: number, x1: number, y1: number) =>
  lw(`M${x0} ${y0}Q${(x0 + x1) / 2} ${y1 + 6} ${x1} ${y1}`, 0.9);

const wadefin = form({
  id: 'wadefin',
  family,
  plan: 'pinniped',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    px('finF', 'legFF', 1, skin, ...lobeFin([14, -58], [34, -26], 11, 26)),
    px('tail', 'tail1', 1, { ...skin, role: 'hook' }, ...tailFin(-80, -32, 48)),
    px(
      'dorsal',
      'crest',
      1,
      skin,
      ...fan([-8, -80], 200, 252, 3, 48, 22),
      ...fan([-50, -56], 200, 238, 2, 34, 18),
    ),
    px(
      'body',
      'body',
      2,
      {
        ...spotted,
        marking: { kind: 'spots', fill: 'extra', n: 5, size: 0.1, seed: 3, area: [0.1, 0, 0.75, 0.45] },
      },
      pa(
        'base',
        tube([
          [-84, -30, 11],
          [-56, -38, 21],
          [-12, -54, 30],
          [26, -72, 32],
          [54, -86, 26],
        ]),
      ),
    ),
    px('finB', 'legBN', 3, skin, ...lobeFin([-40, -36], [-30, -20], 9, 19)),
    px(
      'head',
      'head',
      4,
      skin,
      el('base', 66, -92, 42, 31, -12),
      sub(el('second', 78, -72, 28, 11, -14), 0.45),
      mouth(106, -94, 50, -72),
      lw('M104 -108L108 -107', 0.6),
      lw('M38 -106Q50 -86 44 -62', 0.7),
    ),
    px('fin', 'legFN', 5, { ...skin, role: 'feature' }, ...lobeFin([30, -58], [52, -24], 12, 26)),
  ],
  eyes: {
    style: 'round',
    at: [
      [66, -110],
      [88, -114],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [66, -92],
  mouth: [102, -88],
  center: [-10, -52],
  k: 0.94,
  dx: 12,
  motion: motion('breathe', 'slam', 0.45, 0.04),
  anatomy: ['fins', 'jaws', 'tail'],
  hook: 'a sea-teal lobe-finned fish propped up on two fleshy fins, with a three-lobed fringed tail',
});

/** A stubby limb with a webbed, toed foot. */
const stub = (hip: XY, knee: XY, ankle: XY, t: number, dir: 1 | -1 = 1) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.7,
    fill: 'base',
    foot: 'paw',
    footFill: 'base',
    footLen: t * 2.4,
    toes: 4,
    dir,
  });

const wadestep = form({
  id: 'wadestep',
  family,
  plan: 'pinniped',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      skin,
      ...stub([26, -62], [46, -40], [40, -14], 14),
      ...stub([-50, -50], [-70, -32], [-62, -14], 14, -1),
    ),
    px('tail', 'tail1', 1, { ...skin, role: 'hook' }, ...tailFin(-94, -50, 52)),
    px(
      'dorsal',
      'crest',
      1,
      skin,
      ...fan([-6, -96], 198, 246, 4, 50, 22),
      ...fan([-60, -68], 198, 232, 2, 36, 18),
    ),
    px(
      'body',
      'body',
      2,
      {
        ...spotted,
        marking: { kind: 'spots', fill: 'extra', n: 6, size: 0.09, seed: 5, area: [0.1, 0, 0.8, 0.45] },
      },
      pa(
        'base',
        tube([
          [-96, -50, 11],
          [-64, -56, 21],
          [-18, -68, 32],
          [28, -76, 34],
          [60, -82, 28],
        ]),
      ),
    ),
    px('legsB', 'legBN', 3, skin, ...stub([-32, -52], [-54, -32], [-44, -14], 15, -1)),
    px(
      'head',
      'head',
      4,
      skin,
      el('base', 80, -82, 52, 28, -2),
      sub(el('second', 88, -64, 38, 11, -2), 0.45),
      mouth(128, -80, 56, -64),
      lw('M124 -94L128 -92', 0.6),
    ),
    px(
      'legs',
      'legFN',
      5,
      { ...skin, role: 'feature' },
      ...stub([40, -62], [62, -40], [56, -14], 16),
      sub(lf('second', 30, -64, 6, -46, 16, 3), 0.45),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [78, -102],
      [102, -104],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [80, -82],
  mouth: [124, -74],
  center: [-10, -66],
  k: 0.84,
  dx: 6,
  motion: motion('breathe', 'slam', 0.4, 0.035),
  anatomy: ['fins', 'jaws', 'tail', 'legs'],
  hook: 'the fins have become stubby toed legs; a flat head and the three-lobed fringed fin tail stay',
});

/** Peg teeth hanging from the upper jaw. */
const teeth = (x0: number, x1: number, y: number, n: number) =>
  Array.from({ length: n }, (_, i) => {
    const x = x0 + ((x1 - x0) * i) / (n - 1);
    return sub(po('second', x - 6, y - 2, x + 6, y - 2, x, y + 11), 0.4);
  });

const wademaw = form({
  id: 'wademaw',
  family,
  plan: 'pinniped',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      skin,
      ...stub([30, -66], [56, -44], [48, -16], 18),
      ...stub([-56, -54], [-80, -36], [-70, -16], 16, -1),
    ),
    px('tail', 'tail1', 1, { ...skin, role: 'hook' }, ...tailFin(-96, -54, 52)),
    px(
      'dorsal',
      'crest',
      1,
      skin,
      ...fan([-8, -114], 196, 244, 4, 54, 24),
      ...fan([-62, -80], 196, 230, 2, 38, 20),
    ),
    px(
      'body',
      'body',
      2,
      {
        ...spotted,
        marking: { kind: 'spots', fill: 'extra', n: 7, size: 0.08, seed: 8, area: [0.08, 0, 0.8, 0.45] },
      },
      pa(
        'base',
        tube([
          [-98, -54, 12],
          [-68, -62, 26],
          [-20, -78, 44],
          [26, -86, 46],
          [56, -88, 38],
        ]),
      ),
    ),
    px('legsB', 'legBN', 3, skin, ...stub([-34, -56], [-60, -36], [-48, -16], 19, -1)),
    px(
      'jaw',
      'jaw',
      4,
      { ...skin, role: 'feature' },
      el('extra', 98, -76, 40, 14, 4),
      el('second', 88, -56, 56, 15, 4),
    ),
    px(
      'head',
      'head',
      5,
      skin,
      pa('base', 'M28 -110Q88 -134 138 -106Q152 -92 138 -86Q90 -92 32 -72Z'),
      ...teeth(76, 130, -88, 4),
      lw('M134 -106L138 -104', 0.6),
      lw('M56 -118Q68 -106 62 -90', 0.6),
    ),
    px(
      'legs',
      'legFN',
      6,
      skin,
      ...stub([42, -66], [68, -42], [62, -16], 20),
      sub(lf('second', 30, -70, 4, -50, 18, 3), 0.45),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [76, -118],
      [102, -118],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [84, -98],
  mouth: [130, -80],
  center: [-14, -76],
  k: 0.8,
  dx: 6,
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['fins', 'jaws', 'tail', 'legs'],
  hook: 'a big flat-headed amphibian with a wide peg-toothed maw, still swimming with its three-lobed fin tail',
});

export default {
  provenance: provenance('content/families/wadefin/brief.ts', 'p15', 1),
  arts: [wadefin, wadestep, wademaw],
} satisfies FormArtModule;
