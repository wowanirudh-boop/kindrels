import type { FormArtModule } from '../../../src/contracts/art';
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
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'riftspin';
/** Charcoal teal, pale quartz, cyan glow. */
const palette = { base: '#3E5560', second: '#D2E8EA', accent: '#3FE0F0', extra: '#2A3940' };
type XY = [number, number];
const rd = (v: number) => Math.round(v * 10) / 10;
const stone = { surface: 'stone' } as const;

/** A jointed spider leg: tapering segments through the points, pale quartz bands at the joints. */
function sleg(pts: XY[], r: number, fill: 'base' | 'extra' = 'base') {
  const out = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i] as XY;
    const b = pts[i + 1] as XY;
    const seg = ca(
      fill,
      a[0],
      a[1],
      b[0],
      b[1],
      rd(Math.max(6.4, r * (1 - 0.14 * i))),
      rd(Math.max(6.4, r * (0.86 - 0.14 * i))),
    );
    out.push(i === 0 ? seg : sub(seg, 0.45));
  }
  for (let i = 1; i + 1 < pts.length; i++) {
    const k = pts[i] as XY;
    out.push(sub(ci('second', k[0], k[1], rd(r * (1.02 - 0.12 * i))), 0.45));
  }
  return out;
}

/** A hexagonal quartz crystal from (x, y), `len` long and `w` wide, pointing at `ang` degrees. */
function crystal(x: number, y: number, len: number, w: number, ang: number, core = false) {
  const a = (ang * Math.PI) / 180;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const F = (u: number, v: number): number[] => [rd(x + u * c - v * s), rd(y + u * s + v * c)];
  const h = w / 2;
  const out = [
    sub(po('second', ...F(0, -h), ...F(len * 0.72, -h), ...F(len, 0), ...F(len * 0.72, h), ...F(0, h)), 0.5),
    lw(
      `M${F(len * 0.72, -h).join(' ')}L${F(len * 0.84, 0).join(' ')}L${F(len * 0.72, h).join(' ')}M${F(len * 0.84, 0).join(' ')}L${F(len * 0.1, 0).join(' ')}`,
      0.6,
    ),
  ];
  if (core)
    out.splice(
      1,
      0,
      mk(
        po(
          'accent',
          ...F(len * 0.12, -h * 0.5),
          ...F(len * 0.6, -h * 0.5),
          ...F(len * 0.6, h * 0.2),
          ...F(len * 0.12, h * 0.2),
        ),
      ),
    );
  return out;
}

/** The front body: carapace, a pale brow plate, two ocelli, fangs and palps. */
const ceph = (x: number, y: number, rx: number, ry: number) => [
  el('base', x, y, rx, ry, -6),
  sub(el('second', x - rx * 0.25, y - ry * 0.55, rx * 0.5, ry * 0.32, -10), 0.45),
  ...claws(
    'base',
    [
      [x + rx * 0.72, y + ry * 0.45],
      [x + rx * 0.5, y + ry * 0.62],
    ],
    ry * 0.62,
    100,
    -0.4,
  ),
  ca('base', x + rx * 0.7, y + ry * 0.1, x + rx * 1.12, y + ry * 0.5, 6.5, 6),
];

/** The abdomen: a stone dome with a pale belly and a quartz chevron down the back. */
const abdomen = (x: number, y: number, rx: number, ry: number, rot: number) => [
  el('base', x, y, rx, ry, rot),
  mk(
    po(
      'second',
      rd(x + rx * 0.5),
      rd(y - ry * 0.7),
      rd(x - rx * 0.1),
      rd(y - ry * 0.35),
      rd(x - rx * 0.7),
      rd(y - ry * 0.4),
      rd(x - rx * 0.1),
      rd(y - ry * 0.02),
    ),
  ),
  lw(
    `M${rd(x + rx * 0.85)} ${rd(y + ry * 0.1)}Q${rd(x)} ${rd(y + ry * 0.45)} ${rd(x - rx * 0.92)} ${rd(y + ry * 0.2)}`,
    0.7,
  ),
];
const shell = { ...stone, belly: { fill: 'second', depth: 0.22 } } as const;

/** A strand of cyan silk along the points. */
const silk = (pts: [number, number, number][]) => sub(pa('accent', tube(pts)), 0.4);

const riftspin = form({
  id: 'riftspin',
  family,
  plan: 'arachnid',
  surface: 'chitin',
  cls: 's',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...sleg(
        [
          [34, -60],
          [70, -104],
          [96, -64],
          [108, -8],
        ],
        8,
        'extra',
      ),
      ...sleg(
        [
          [16, -60],
          [34, -112],
          [50, -60],
          [56, -8],
        ],
        8,
        'extra',
      ),
      ...sleg(
        [
          [-6, -60],
          [-34, -110],
          [-62, -60],
          [-76, -8],
        ],
        8,
        'extra',
      ),
    ),
    px(
      'body',
      'body',
      2,
      { ...shell, role: 'hook' },
      ...crystal(-76, -118, 48, 24, -114, true),
      ...crystal(-52, -118, 38, 20, -72),
      ...crystal(-96, -100, 32, 18, -150),
      ...abdomen(-62, -78, 58, 50, -14),
    ),
    pc(
      'legs',
      'legBN',
      3,
      ...sleg(
        [
          [30, -50],
          [80, -96],
          [110, -54],
          [122, -8],
        ],
        8.5,
      ),
      ...sleg(
        [
          [14, -46],
          [42, -100],
          [66, -54],
          [74, -8],
        ],
        8.5,
      ),
      ...sleg(
        [
          [-4, -46],
          [-24, -100],
          [-48, -54],
          [-56, -8],
        ],
        8.5,
      ),
      ...sleg(
        [
          [-16, -48],
          [-60, -92],
          [-96, -50],
          [-114, -8],
        ],
        8.5,
      ),
    ),
    pc('head', 'head', 4, ...ceph(34, -62, 40, 32)),
  ],
  eyes: {
    style: 'round',
    at: [
      [40, -70],
      [62, -68],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [34, -62],
  mouth: [66, -38],
  center: [-30, -74],
  k: 0.9,
  dx: -2,
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a small crouched spider crowned by three quartz points',
});

const riftweave = form({
  id: 'riftweave',
  family,
  plan: 'arachnid',
  surface: 'chitin',
  cls: 'm',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...sleg(
        [
          [40, -96],
          [70, -170],
          [104, -200],
        ],
        8,
        'extra',
      ),
      ...sleg(
        [
          [18, -94],
          [40, -166],
          [64, -110],
          [72, -8],
        ],
        8,
        'extra',
      ),
      ...sleg(
        [
          [-6, -94],
          [-36, -164],
          [-66, -110],
          [-80, -8],
        ],
        8,
        'extra',
      ),
      silk([
        [104, -200, 5],
        [124, -178, 6],
        [104, -158, 6],
        [126, -136, 6],
        [118, -118, 5],
      ]),
    ),
    px(
      'body',
      'body',
      2,
      { ...shell, role: 'hook' },
      ...crystal(-70, -152, 58, 26, -110, true),
      ...crystal(-46, -150, 44, 22, -68, true),
      ...crystal(-94, -136, 42, 20, -146),
      ...crystal(-58, -156, 34, 18, -88),
      ...crystal(-108, -108, 30, 18, -172),
      ...abdomen(-62, -108, 60, 52, -22),
    ),
    pc(
      'legs',
      'legBN',
      3,
      ...sleg(
        [
          [44, -84],
          [84, -134],
          [118, -116],
        ],
        8.5,
      ),
      ...sleg(
        [
          [24, -80],
          [58, -150],
          [88, -100],
          [98, -8],
        ],
        8.5,
      ),
      ...sleg(
        [
          [4, -80],
          [-20, -154],
          [-46, -100],
          [-54, -8],
        ],
        8.5,
      ),
      ...sleg(
        [
          [-12, -82],
          [-60, -150],
          [-96, -96],
          [-112, -8],
        ],
        8.5,
      ),
    ),
    pc('head', 'head', 4, ...ceph(36, -90, 40, 32)),
  ],
  eyes: {
    style: 'round',
    at: [
      [42, -98],
      [64, -96],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [36, -90],
  mouth: [68, -66],
  center: [-30, -100],
  k: 0.84,
  dx: -2,
  motion: motion('breathe', 'pounce', 0.5, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'raised on high legs, a five-crystal cluster on its back and a zigzag of cyan silk between its front legs',
});

const riftloom = form({
  id: 'riftloom',
  family,
  plan: 'arachnid',
  surface: 'chitin',
  cls: 'l',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...sleg(
        [
          [34, -84],
          [50, -170],
          [70, -222],
        ],
        9,
        'extra',
      ),
      ...sleg(
        [
          [12, -80],
          [-6, -140],
          [-40, -90],
          [-56, -8],
        ],
        9,
        'extra',
      ),
      ...sleg(
        [
          [-12, -80],
          [-56, -132],
          [-92, -84],
          [-108, -8],
        ],
        9,
        'extra',
      ),
    ),
    pc(
      'loom',
      'legBF',
      2,
      silk([
        [70, -222, 6],
        [100, -204, 6],
        [128, -178, 6],
      ]),
      silk([
        [84, -214, 6],
        [86, -150, 6],
        [84, -96, 6],
      ]),
      silk([
        [102, -202, 6],
        [106, -140, 6],
        [106, -84, 6],
      ]),
      silk([
        [118, -188, 6],
        [124, -130, 6],
        [126, -76, 6],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      { ...shell, role: 'hook' },
      ...crystal(-66, -142, 70, 32, -104, true),
      ...crystal(-40, -134, 54, 28, -62, true),
      ...crystal(-96, -126, 52, 26, -140),
      ...crystal(-114, -96, 38, 22, -172),
      ...abdomen(-60, -94, 70, 60, -10),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...sleg(
        [
          [48, -72],
          [90, -132],
          [128, -178],
        ],
        9.5,
      ),
      ...sleg(
        [
          [28, -66],
          [74, -112],
          [100, -64],
          [112, -8],
        ],
        9.5,
      ),
      ...sleg(
        [
          [6, -64],
          [-12, -128],
          [-36, -70],
          [-40, -8],
        ],
        9.5,
      ),
      ...sleg(
        [
          [-14, -68],
          [-62, -118],
          [-100, -70],
          [-120, -8],
        ],
        9.5,
      ),
    ),
    pc('head', 'head', 5, ...ceph(38, -74, 44, 34)),
  ],
  eyes: {
    style: 'round',
    at: [
      [44, -82],
      [68, -80],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [38, -74],
  mouth: [74, -48],
  center: [-30, -90],
  k: 0.83,
  dx: 0,
  motion: motion('breathe', 'slam', 0.4, 0.02),
  anatomy: ['legs', 'jaws'],
  hook: 'a geode abdomen with large crystals, and a harp of cyan silk warp threads strung between raised legs',
});

export default {
  provenance: provenance('content/families/riftspin/brief.ts', 'P12', 1),
  arts: [riftspin, riftweave, riftloom],
} satisfies FormArtModule;
