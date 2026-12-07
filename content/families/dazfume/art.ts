import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  claws,
  el,
  form,
  jointLeg,
  lf,
  ln,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'dazfume';
/** Magenta elytra, dark plum legs and underside, ember-orange bands, sulphur-yellow spray. */
const palette = { base: '#A8336E', second: '#3B2340', accent: '#F28A2E', extra: '#F2DA4E' };
type XY = [number, number];

/** A jointed leg with knee caps; near legs get a tarsal hook. */
const leg = (pts: XY[], r: number, near = false) =>
  jointLeg(near ? 'second' : 'base', pts, r, near ? { hook: 'second', knees: true } : {});

/** A segmented antenna: a curved stalk with joint rings, ending in a club. */
const antenna = (pts: XY[], r: number, fill: 'base' | 'second' = 'second') => {
  const rings = pts.slice(1, -1).map(([x, y], i) => {
    const [ax, ay] = pts[i] as XY;
    const l = Math.hypot(x - ax, y - ay) || 1;
    const nx = (-(y - ay) / l) * r;
    const ny = ((x - ax) / l) * r;
    return lw(
      `M${Math.round(x + nx)} ${Math.round(y + ny)}L${Math.round(x - nx)} ${Math.round(y - ny)}`,
      0.6,
    );
  });
  return [
    pa(fill, tube(pts.map(([x, y]) => [x, y, r] as [number, number, number]))),
    ...rings,
    sub(el(fill, ...(pts[pts.length - 1] as XY), r * 1.6, r * 1.15, -40), 0.45),
  ];
};

/** A hot spray burst from the nozzle tip (nx, ny): a jet widening into sulphur billows with a flame lick. */
const puff = (nx: number, ny: number, x: number, y: number, s: number) => [
  pa(
    'extra',
    tube([
      [nx, ny, 6.5],
      [(nx + x) / 2, (ny + y) / 2, 8],
      [x, y, s * 0.5],
    ]),
  ),
  ci('extra', x - s * 0.5, y + s * 0.3, s * 0.55),
  ci('extra', x + s * 0.35, y - s * 0.3, s * 0.55),
  ci('extra', x - s * 0.2, y - s * 0.45, s * 0.62),
  ci('extra', x, y + s * 0.05, s * 0.72),
  sub(lf('accent', x + s * 0.05, y + s * 0.5, x - s * 0.1, y - s * 0.55, s * 0.5, 5), 0.45),
];

/** The swivelling abdomen tip: a ringed tube from under the elytra, ending in a nozzle. */
const nozzle = (pts: [number, number, number][]) => {
  const [x, y, r] = pts[pts.length - 1] as [number, number, number];
  const [x0, y0, r0] = pts[1] as [number, number, number];
  return [
    pa('second', tube(pts)),
    lw(`M${x0 - r0 * 0.4} ${y0 - r0}L${x0 + r0 * 0.4} ${y0 + r0}`, 0.6),
    sub(ci('accent', x, y, r * 1.05), 0.45),
  ];
};

/** Mandibles: two curved pincers in front of the head. */
const jaws = (x: number, y: number, s: number) =>
  claws(
    'accent',
    [
      [x, y - s * 0.3],
      [x - s * 0.25, y + s * 0.35],
    ],
    s,
    25,
    0.5,
  );

const dazfume = form({
  id: 'dazfume',
  family,
  plan: 'insect',
  cls: 's',
  surface: 'chitin',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg(
        [
          [40, -62],
          [60, -38],
          [64, -6],
        ],
        7.5,
      ),
      ...leg(
        [
          [-2, -62],
          [10, -36],
          [6, -6],
        ],
        7.5,
      ),
      ...leg(
        [
          [-42, -60],
          [-62, -38],
          [-70, -6],
        ],
        7.5,
      ),
    ),
    pc(
      'abdomen',
      'tail1',
      2,
      ...nozzle([
        [-54, -66, 16],
        [-80, -80, 12],
        [-90, -102, 9],
      ]),
    ),
    px('puff', 'tail2', 3, { surface: 'gel', role: 'hook' }, ...puff(-90, -102, -98, -134, 28)),
    px(
      'shell',
      'body',
      4,
      {
        belly: { fill: 'second', depth: 0.22 },
        marking: { kind: 'bands', fill: 'accent', n: 2, size: 0.14, angle: 8, area: [0.15, 0, 0.85, 1] },
      },
      el('base', -10, -84, 68, 40, -6),
      ln('M-70 -96Q-16 -128 50 -104'),
    ),
    px('pronotum', 'body', 5, {}, el('base', 58, -86, 26, 28, 10), lw('M48 -110Q60 -88 50 -64', 0.7)),
    pc(
      'antennae',
      'earN',
      5,
      ...antenna(
        [
          [96, -106],
          [106, -130],
          [122, -146],
          [140, -150],
        ],
        6,
      ),
    ),
    pc(
      'antennaF',
      'earF',
      3,
      ...antenna(
        [
          [84, -104],
          [84, -132],
          [92, -152],
          [104, -166],
        ],
        6,
        'base',
      ),
    ),
    pc('head', 'head', 6, ci('base', 92, -84, 28), ...jaws(116, -66, 16), ln('M100 -64Q110 -60 118 -66')),
    pc(
      'legs',
      'legFN',
      7,
      ...leg(
        [
          [48, -60],
          [74, -40],
          [80, -6],
        ],
        7.5,
        true,
      ),
      ...leg(
        [
          [8, -56],
          [26, -32],
          [20, -6],
        ],
        7.5,
        true,
      ),
      ...leg(
        [
          [-28, -56],
          [-50, -34],
          [-56, -6],
        ],
        7.5,
        true,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [90, -92],
      [108, -93],
    ],
    size: 22,
  },
  head: [92, -84],
  mouth: [118, -66],
  center: [-10, -84],
  k: 0.84,
  dx: -8,
  motion: motion('bob', 'pounce', 0.6, 0.03),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'a banded magenta beetle whose curled abdomen tip puffs a hot sulphur burst',
  batch: 'p03',
});

const dazscorch = form({
  id: 'dazscorch',
  family,
  plan: 'insect',
  cls: 'm',
  surface: 'chitin',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg(
        [
          [44, -74],
          [70, -48],
          [76, -6],
        ],
        8.5,
      ),
      ...leg(
        [
          [-2, -74],
          [12, -44],
          [6, -6],
        ],
        8.5,
      ),
      ...leg(
        [
          [-50, -72],
          [-74, -46],
          [-82, -6],
        ],
        8.5,
      ),
    ),
    pc(
      'abdomen',
      'tail1',
      2,
      ...nozzle([
        [-62, -90, 18],
        [-86, -114, 13],
        [-90, -142, 10],
      ]),
      ...nozzle([
        [-62, -76, 16],
        [-92, -86, 12],
        [-106, -106, 9],
      ]),
    ),
    px(
      'puff',
      'tail2',
      3,
      { surface: 'gel', role: 'hook' },
      ...puff(-90, -142, -96, -174, 28),
      ...puff(-106, -106, -122, -128, 22).slice(0, 5),
    ),
    px(
      'shell',
      'body',
      4,
      {
        belly: { fill: 'second', depth: 0.22 },
        marking: { kind: 'bands', fill: 'accent', n: 3, size: 0.11, angle: 8, area: [0.12, 0, 0.88, 1] },
      },
      el('base', -12, -104, 82, 50, -8),
    ),
    px(
      'vents',
      'crest',
      5,
      { role: 'feature' },
      sub(pa('second', 'M-64 -128L-58 -150L-40 -154L-36 -140Z'), 0.5),
      sub(pa('second', 'M-30 -146L-22 -168L-2 -170L0 -154Z'), 0.5),
      sub(pa('second', 'M8 -152L18 -172L38 -170L36 -152Z'), 0.5),
      sub(el('accent', -48, -149, 10, 7, -10), 0.4),
      sub(el('accent', -12, -164, 11, 7, -4), 0.4),
      sub(el('accent', 27, -165, 11, 7, 4), 0.4),
      ln('M-80 -112Q-16 -160 62 -126'),
    ),
    px(
      'pronotum',
      'body',
      6,
      {},
      el('base', 68, -104, 30, 34, 10),
      lw('M56 -132Q70 -106 58 -76', 0.7),
      lw('M84 -128Q92 -116 92 -100', 0.6),
    ),
    pc(
      'antennae',
      'earN',
      6,
      ...antenna(
        [
          [112, -124],
          [122, -152],
          [140, -168],
          [160, -172],
        ],
        7.5,
      ),
    ),
    pc(
      'antennaF',
      'earF',
      3,
      ...antenna(
        [
          [98, -122],
          [96, -152],
          [104, -176],
          [118, -192],
        ],
        7,
        'base',
      ),
    ),
    pc('head', 'head', 7, ci('base', 106, -100, 32), ...jaws(136, -80, 20), ln('M114 -78Q126 -72 136 -80')),
    pc(
      'legs',
      'legFN',
      8,
      ...leg(
        [
          [54, -72],
          [86, -50],
          [94, -6],
        ],
        9,
        true,
      ),
      ...leg(
        [
          [8, -68],
          [30, -40],
          [22, -6],
        ],
        9,
        true,
      ),
      ...leg(
        [
          [-34, -68],
          [-60, -42],
          [-66, -6],
        ],
        9,
        true,
      ),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [104, -108],
      [124, -110],
    ],
    size: 25,
  },
  head: [106, -100],
  mouth: [138, -80],
  center: [-12, -104],
  k: 0.74,
  dx: -10,
  motion: motion('breathe', 'strike', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'twin abdomen nozzles fire a double sulphur burst behind a vent-ridged magenta shell',
  batch: 'p03',
});

export default {
  provenance: provenance('content/families/dazfume/brief.ts', 'p03', 1),
  arts: [dazfume, dazscorch],
} satisfies FormArtModule;
