import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  el,
  form,
  lf,
  ln,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'ohmbarb';
type P = [number, number, number][];
/** Shell pink with a cream belly, spark yellow and plum fin edges. */
const palette = { base: '#E2A9B4', second: '#F8EADF', accent: '#F5CF2E', extra: '#7B4C78' };
/** The cistern branch trades the glowing bulbs for venom: purple spines and acid-green drips. */
const venom = { base: '#E2A9B4', second: '#F8EADF', accent: '#9A4CC8', extra: '#B5D93A' };

/**
 * A barbel: a fleshy feeler along a gentle S through [x, y, radius] points, tapering to the tip;
 * the charged pair ends in a glowing yellow bulb that grows from the tip.
 */
const barbel = (pts: P, bulb = 0) => {
  const t = pts[pts.length - 1] as [number, number, number];
  return [
    pa('base', tube(pts)),
    ...(bulb ? [sub(el('accent', t[0], t[1] + bulb * 0.5, bulb * 0.8, bulb), 0.45)] : []),
  ];
};

/** Short chin barbels hanging straight down from the lower lip. */
const chin = (xs: number[], y: number, l: number, r: number) =>
  xs.map((x) =>
    pa(
      'base',
      tube([
        [x, y, r],
        [x + 1, y + l * 0.55, r * 0.85],
        [x + 2, y + l, 2.5],
      ]),
    ),
  );

/** A hanging acid drip under a spine tip. */
const drip = (x: number, y: number) =>
  sub(pa('extra', `M${x} ${y}Q${x + 8} ${y + 12} ${x} ${y + 17}Q${x - 8} ${y + 12} ${x} ${y}Z`), 0.4);

/** The cream-lipped face shared by the closed-mouth forms: lip, chin, mouth seam and nostril. */
const face = (x: number, y: number) =>
  pc(
    'face',
    'head',
    5,
    sub(el('second', x - 10, y + 18, 16, 8, -10), 0.5),
    ln(`M${x} ${y}Q${x - 12} ${y + 10} ${x - 30} ${y + 4}`),
    sub(el('base', x - 6, y - 24, 7, 6), 0.4),
  );

/** The shared tail: two rounded lobes with a dark trailing edge and three rays. */
const tail = (x: number, y: number, s: number) =>
  pc(
    'tail',
    'tail1',
    1,
    pa(
      'base',
      `M${x} ${y - 18 * s}Q${x - 24 * s} ${y - 50 * s} ${x - 40 * s} ${y - 48 * s}Q${x - 30 * s} ${y - 22 * s} ${x - 22 * s} ${y}Q${x - 32 * s} ${y + 22 * s} ${x - 40 * s} ${y + 46 * s}Q${x - 22 * s} ${y + 46 * s} ${x} ${y + 16 * s}Z`,
    ),
    mk(el('extra', x - 38 * s, y, 10, 50 * s)),
    ...rays(x - 6, y, [x - 30 * s, y - 38 * s, x - 26 * s, y, x - 30 * s, y + 34 * s]),
  );

/** The far-side anal fin along the rear belly. */
const anal = (x: number, y: number) =>
  pc(
    'finsF',
    'wingF',
    1,
    pa('base', `M${x} ${y}L${x - 58} ${y - 24}L${x - 66} ${y - 8}Q${x - 38} ${y + 14} ${x} ${y}Z`),
    lw(`M${x - 18} ${y}L${x - 26} ${y + 10}`, 0.55),
    lw(`M${x - 40} ${y - 8}L${x - 50} ${y + 2}`, 0.55),
  );

/** The near pectoral fin with its cream leading spine. */
const pectoral = (x: number, y: number, l: number) =>
  pc(
    'fin',
    'wingN',
    4,
    lf('base', x, y, x - l, y + l * 0.72, 26, 5),
    sub(ca('second', x, y - 4, x - l * 0.86, y + l * 0.62, 6.5, 6.5), 0.4),
    ...rays(x - 4, y + 2, [x - l * 0.6, y + l * 0.66, x - l * 0.76, y + l * 0.5]),
  );

/** Fin rays: thin seams fanning from a root to the given ends. */
const rays = (x: number, y: number, ends: number[]) => {
  const out = [];
  for (let i = 0; i < ends.length; i += 2) out.push(lw(`M${x} ${y}L${ends[i]} ${ends[i + 1]}`, 0.55));
  return out;
};

const ohmbarb = form({
  id: 'ohmbarb',
  family,
  plan: 'swimmer',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    tail(-76, -88, 1),
    anal(-12, -46),
    pc(
      'dorsal',
      'crest',
      2,
      pa('base', 'M30 -140Q28 -170 16 -184Q2 -162 -12 -136Z'),
      sub(ca('second', 28, -142, 18, -172, 6, 6), 0.4),
      ...rays(10, -140, [10, -170, -2, -148]),
    ),
    px(
      'body',
      'body',
      3,
      {
        belly: { fill: 'second', depth: 0.3 },
        marking: { kind: 'spots', fill: 'accent', n: 4, size: 0.06, seed: 3, area: [0.2, 0.36, 0.75, 0.52] },
      },
      pa(
        'base',
        'M86 -86C86 -126 58 -148 18 -148C-22 -148 -52 -126 -78 -104L-84 -100L-84 -74L-78 -70C-50 -52 -14 -42 22 -42C62 -42 86 -58 86 -86Z',
      ),
      sub(el('accent', -56, -124, 15, 7, -26), 0.45),
      sub(el('base', -54, -120, 13, 6, -26), 0.45),
      lw('M50 -138Q36 -100 48 -52', 0.8),
      lw('M36 -96Q-14 -92 -78 -88', 0.55),
    ),
    pectoral(44, -62, 42),
    face(86, -80),
    px(
      'barbels',
      'earN',
      6,
      { role: 'hook' },
      ...barbel(
        [
          [82, -86, 5.8],
          [100, -92, 5.6],
          [118, -90, 5.6],
          [130, -80, 5.6],
          [138, -70, 3.5],
        ],
        7,
      ),
      ...barbel(
        [
          [86, -80, 6.5],
          [106, -80, 6],
          [124, -72, 5.6],
          [134, -58, 5.6],
          [136, -44, 3.5],
        ],
        7,
      ),
      ...chin([80, 68], -60, 20, 6),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [52, -118],
      [66, -121],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [56, -104],
  mouth: [86, -80],
  center: [-4, -94],
  motion: motion('swim', 'lunge', 0.55, 0.04),
  anatomy: ['fins', 'tail', 'noLegs'],
  hook: 'long pink barbels sweeping down from the lips, tipped with glowing yellow bulbs',
  batch: 'P10',
  k: 0.92,
  dx: -10,
});

const ohmgulper = form({
  id: 'ohmgulper',
  family,
  plan: 'swimmer',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    tail(-82, -106, 1.2),
    anal(-6, -48),
    pc(
      'dorsal',
      'crest',
      2,
      pa('base', 'M26 -164Q24 -200 10 -216Q-8 -190 -24 -158Z'),
      sub(ca('second', 24, -166, 12, -204, 6.5, 6.5), 0.4),
      ...rays(2, -162, [2, -200, -12, -174]),
    ),
    pc('gape', 'jaw', 2, pa('extra', 'M110 -122Q72 -112 50 -96Q72 -72 106 -58Q124 -90 110 -122Z')),
    px(
      'body',
      'body',
      3,
      {
        belly: { fill: 'second', depth: 0.3 },
        marking: { kind: 'spots', fill: 'accent', n: 5, size: 0.05, seed: 5, area: [0.2, 0.38, 0.7, 0.52] },
      },
      pa(
        'base',
        'M104 -120C100 -156 64 -172 20 -170C-24 -168 -56 -146 -82 -126L-90 -120L-90 -90L-82 -86C-52 -56 -10 -38 34 -38C70 -38 94 -48 100 -64L54 -96Z',
      ),
      sub(el('accent', -58, -148, 17, 8, -28), 0.45),
      sub(el('base', -56, -144, 15, 7, -28), 0.45),
      lw('M42 -160Q28 -118 38 -48', 0.8),
      lw('M28 -104Q-20 -104 -84 -104', 0.55),
    ),
    pectoral(30, -66, 50),
    pc(
      'face',
      'head',
      5,
      sub(ca('second', 104, -119, 58, -99, 7, 6.5), 0.5),
      sub(ca('second', 100, -64, 58, -93, 7.5, 6.5), 0.5),
      sub(el('base', 88, -142, 8, 6.5), 0.4),
    ),
    px(
      'barbels',
      'earN',
      6,
      { role: 'hook' },
      ...barbel(
        [
          [96, -122, 7],
          [118, -130, 6.5],
          [140, -126, 6.3],
          [156, -114, 6.3],
          [166, -100, 4],
        ],
        8,
      ),
      ...barbel(
        [
          [100, -116, 8],
          [124, -114, 7.5],
          [146, -102, 6.5],
          [158, -84, 6.3],
          [160, -64, 4],
        ],
        9,
      ),
      ...chin([88, 74, 60], -52, 26, 7),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [60, -144],
      [76, -147],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [62, -128],
  mouth: [100, -92],
  center: [-6, -104],
  motion: motion('swim', 'lunge', 0.4, 0.035),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'long bulb-tipped charged barbels and a beard of chin barbels under a huge gulping mouth',
  batch: 'P10',
  k: 0.78,
  dx: -20,
});

const ohmspine = form({
  id: 'ohmspine',
  family,
  plan: 'swimmer',
  cls: 'm',
  palette: venom,
  surface: 'glossy',
  pieces: [
    tail(-86, -83, 1.05),
    anal(-20, -44),
    px(
      'spines',
      'crest',
      2,
      { role: 'feature' },
      pa('base', 'M36 -120L20 -196Q8 -168 -8 -180Q-18 -150 -36 -156Q-46 -128 -62 -104Z'),
      sub(lf('accent', 32, -116, 18, -214, 18, -4), 0.45),
      sub(lf('accent', 4, -120, -10, -192, 16, -4), 0.45),
      sub(lf('accent', -22, -112, -38, -166, 15, -4), 0.45),
      drip(14, -196),
      drip(-14, -174),
      lw('M20 -132L6 -168', 0.55),
      lw('M-8 -128L-22 -152', 0.55),
    ),
    px(
      'body',
      'body',
      3,
      {
        belly: { fill: 'second', depth: 0.3 },
        marking: { kind: 'spots', fill: 'accent', n: 6, size: 0.06, seed: 7, area: [0.15, 0.25, 0.7, 0.5] },
      },
      pa(
        'base',
        'M98 -80C98 -110 72 -126 30 -126C-20 -126 -58 -110 -88 -94L-94 -90L-94 -68L-88 -66C-58 -50 -18 -38 30 -38C74 -38 98 -52 98 -80Z',
      ),
      sub(el('base', -68, -104, 16, 7, -22), 0.45),
      lw('M58 -120Q42 -86 56 -48', 0.8),
      lw('M44 -86Q-12 -82 -86 -79', 0.55),
    ),
    px(
      'fin',
      'wingN',
      4,
      { role: 'feature' },
      lf('base', 50, -58, 10, -30, 24, 5),
      sub(lf('accent', 54, -66, -26, -18, 18, 4), 0.45),
      sub(po('accent', 22, -50, 20, -62, 30, -54), 0.4),
      sub(po('accent', 4, -40, 0, -52, 12, -44), 0.4),
      drip(-26, -20),
    ),
    face(98, -82),
    px(
      'barbels',
      'earN',
      6,
      { role: 'hook' },
      ...barbel([
        [92, -86, 6.5],
        [112, -92, 6],
        [130, -88, 6.2],
        [142, -76, 6.2],
        [150, -66, 4],
      ]),
      ...barbel([
        [96, -80, 7],
        [116, -80, 6.5],
        [134, -70, 6.2],
        [142, -52, 6.2],
        [140, -36, 4],
      ]),
      ...chin([86, 74], -58, 22, 6.5),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [62, -106],
      [78, -109],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [68, -94],
  mouth: [98, -82],
  center: [-6, -82],
  motion: motion('swim', 'strike', 0.45, 0.035),
  anatomy: ['fins', 'tail', 'noLegs', 'stinger'],
  hook: 'long trailing barbels under a crest of venom spines',
  batch: 'P10',
  k: 0.84,
  dx: -10,
});

export default {
  provenance: provenance('content/families/ohmbarb/brief.ts', 'P10', 1),
  arts: growingStages([ohmbarb, ohmgulper, ohmspine], ['ohmspike', 0, 0.9962, -3, 27, 'm']),
} satisfies FormArtModule;
