import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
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

/**
 * A frame on a tilted shell: centre `c`, turned `rot` degrees (clockwise, y down). Returns a point
 * from local (along, up) coordinates, so vents and seams can sit on a tipped shell.
 */
const frame =
  (c: XY, rot: number) =>
  (u: number, v: number): XY => {
    const a = (rot * Math.PI) / 180;
    return [
      Math.round(c[0] + u * Math.cos(a) + v * Math.sin(a)),
      Math.round(c[1] + u * Math.sin(a) - v * Math.cos(a)),
    ];
  };
const pts = (...p: XY[]) => p.map(([x, y]) => `${x} ${y}`);

/** Stage 1: a young beetle crouched low on short legs, big-headed, its nozzle tucked under the rump. */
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
          [36, -44],
          [56, -28],
          [62, -6],
        ],
        8,
      ),
      ...leg(
        [
          [-4, -44],
          [6, -26],
          [0, -6],
        ],
        8,
      ),
      ...leg(
        [
          [-40, -44],
          [-60, -28],
          [-68, -6],
        ],
        8,
      ),
    ),
    pc(
      'abdomen',
      'tail1',
      2,
      ...nozzle([
        [-54, -50, 16],
        [-82, -60, 12.5],
        [-92, -84, 10],
      ]),
    ),
    px('puff', 'tail2', 3, { surface: 'gel', role: 'hook' }, ...puff(-92, -84, -104, -116, 27)),
    px(
      'shell',
      'body',
      4,
      {
        belly: { fill: 'second', depth: 0.22 },
        marking: { kind: 'bands', fill: 'accent', n: 2, size: 0.14, angle: 8, area: [0.15, 0, 0.85, 1] },
      },
      el('base', -8, -70, 62, 42, -6),
      ln('M-64 -84Q-14 -118 44 -94'),
    ),
    px('pronotum', 'body', 5, {}, el('base', 50, -66, 24, 28, 10), lw('M42 -90Q52 -68 44 -44', 0.7)),
    pc(
      'antennae',
      'earN',
      5,
      ...antenna(
        [
          [90, -92],
          [100, -124],
          [114, -146],
          [132, -154],
        ],
        6.5,
      ),
    ),
    pc(
      'antennaF',
      'earF',
      3,
      ...antenna(
        [
          [78, -92],
          [76, -124],
          [84, -150],
          [98, -168],
        ],
        6.5,
        'base',
      ),
    ),
    pc('head', 'head', 6, ci('base', 84, -64, 32), ...jaws(112, -44, 17), ln('M92 -40Q104 -36 114 -44')),
    pc(
      'legs',
      'legFN',
      7,
      ...leg(
        [
          [44, -42],
          [68, -28],
          [76, -6],
        ],
        8,
        true,
      ),
      ...leg(
        [
          [6, -40],
          [22, -24],
          [16, -6],
        ],
        8,
        true,
      ),
      ...leg(
        [
          [-28, -40],
          [-48, -24],
          [-54, -6],
        ],
        8,
        true,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [84, -72],
      [104, -73],
    ],
    size: 25,
  },
  head: [84, -64],
  mouth: [114, -44],
  center: [-8, -70],
  k: 0.87,
  dx: -2,
  motion: motion('bob', 'pounce', 0.6, 0.03),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'a banded magenta beetle whose curled abdomen tip puffs a hot sulphur burst',
  batch: 'p03',
});

/** The tipped shell of stage 2: rump high, head low. */
const sh2 = frame([-22, -110], 22);

/** Stage 2: head down and braced to charge, rump hoisted on long hind legs, twin nozzles aimed up. */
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
          [44, -76],
          [72, -48],
          [72, -8],
        ],
        9,
      ),
      ...leg(
        [
          [-8, -96],
          [16, -58],
          [2, -8],
        ],
        9,
      ),
      ...leg(
        [
          [-62, -122],
          [-104, -84],
          [-106, -8],
        ],
        9,
      ),
    ),
    pc(
      'abdomen',
      'tail1',
      2,
      ...nozzle([
        [-86, -140, 18],
        [-106, -176, 14],
        [-94, -212, 11],
      ]),
      ...nozzle([
        [-74, -148, 16],
        [-62, -186, 12.5],
        [-38, -212, 10.5],
      ]),
    ),
    px(
      'puff',
      'tail2',
      3,
      { surface: 'gel', role: 'hook' },
      ...puff(-94, -212, -108, -244, 30),
      ...puff(-38, -212, -20, -240, 25).slice(0, 5),
    ),
    px(
      'shell',
      'body',
      4,
      {
        belly: { fill: 'second', depth: 0.14 },
        marking: { kind: 'bands', fill: 'accent', n: 3, size: 0.1, angle: 30, area: [0.12, 0, 0.88, 1] },
      },
      el('base', -22, -110, 90, 58, 22),
    ),
    px(
      'vents',
      'crest',
      5,
      { role: 'feature' },
      ...[-46, -10, 26].flatMap((u, i) => {
        const top = 58 * Math.sqrt(1 - (u / 90) ** 2);
        const h = 30 - i * 3;
        return [
          sub(
            pa(
              'second',
              `M${pts(sh2(u - 18, top - 8), sh2(u - 12, top + h), sh2(u + 12, top + h), sh2(u + 16, top - 6)).join('L')}Z`,
            ),
            0.5,
          ),
          sub(el('accent', ...sh2(u, top + h * 0.6), 12, 8, 22), 0.4),
        ];
      }),
      ln(`M${pts(sh2(-74, 22)).join('')}Q${pts(sh2(-6, 62)).join('')} ${pts(sh2(72, 28)).join('')}`),
    ),
    px(
      'pronotum',
      'body',
      6,
      {},
      el('base', 56, -76, 32, 36, 36),
      lw('M34 -100Q52 -80 52 -50', 0.7),
      lw('M66 -108Q80 -100 84 -84', 0.6),
    ),
    pc(
      'antennae',
      'earN',
      6,
      ...antenna(
        [
          [104, -74],
          [124, -96],
          [150, -104],
          [170, -98],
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
          [92, -80],
          [98, -110],
          [114, -130],
          [134, -138],
        ],
        7,
        'base',
      ),
    ),
    pc('head', 'head', 7, ci('base', 92, -52, 32), ...jaws(122, -30, 21), ln('M100 -28Q112 -22 122 -30')),
    pc(
      'legs',
      'legFN',
      8,
      ...leg(
        [
          [54, -72],
          [88, -46],
          [94, -8],
        ],
        8.5,
        true,
      ),
      ...leg(
        [
          [2, -90],
          [32, -54],
          [22, -8],
        ],
        8.5,
        true,
      ),
      ...leg(
        [
          [-46, -116],
          [-84, -78],
          [-82, -8],
        ],
        8.5,
        true,
      ),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [92, -60],
      [112, -62],
    ],
    size: 25,
  },
  head: [92, -52],
  mouth: [124, -30],
  center: [-22, -110],
  k: 0.74,
  dx: -16,
  motion: motion('breathe', 'strike', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'rump hoisted high, twin abdomen nozzles fire a double sulphur burst over a vent-ridged magenta shell',
  batch: 'p03',
});

export default {
  provenance: provenance('content/families/dazfume/brief.ts', 'p03', 1),
  arts: growingStages([dazfume, dazscorch], ['dazhaze', 0, 1, -2, -1, 'm']),
} satisfies FormArtModule;
