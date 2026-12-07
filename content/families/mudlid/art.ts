import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, carapace, fangs, type XY } from '../../art/plans/arachnid';
import {
  ca,
  ci,
  dustKick,
  el,
  form,
  motion,
  pa,
  pc,
  provenance,
  px,
  strata,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'mudlid';
/**
 * Light terracotta clay body, dark soil-crusted lid and burrow (also the leg bands), pale silk
 * lining and hinge, moss.
 */
const palette = { base: '#DB8C52', second: '#55392A', accent: '#EFE2C6', extra: '#88AC46' };
const r1 = (v: number) => Math.round(v);

interface LidOpts {
  /** Silk hinge strands from the hinge down into the burrow rim. */
  hinge?: boolean;
  /** Pale stones set into the lid face. */
  studs?: number;
  /** Moss tuft on the top rim. */
  moss?: boolean;
}

/**
 * The burrow trapdoor: a round disc of soil hinged at (hx, hy) and raised at `ang` degrees
 * (negative tips it up and forward). Its pale silk lining shows as a band along the lower edge,
 * and clay strata cross its dark soil face.
 */
function lid(hx: number, hy: number, len: number, w: number, ang: number, o: LidOpts = {}): Prim[] {
  const t = (ang * Math.PI) / 180;
  const c = Math.cos(t);
  const s = Math.sin(t);
  // Local frame: u along the lid from the hinge, v across it (+v towards its underside).
  const P = (u: number, v: number): XY => [r1(hx + u * c - v * s), r1(hy + u * s + v * c)];
  const [cx, cy] = P(len / 2, 0);
  const rx = len / 2;
  const ry = w / 2;
  const [lx, ly] = P(len / 2 - 2, 13);
  const ys = (w < 80 ? [-0.25] : [-0.4, 0.16]).map((f) => r1(cy + ry * f));
  const out: Prim[] = [
    el('accent', lx, ly, rx, ry, ang),
    el('second', cx, cy, rx, ry, ang),
    ...strata('base', cx - rx, cx + rx, ys, 11, 6),
  ];
  if (o.studs) {
    out.push(sub(el('second', cx, cy, r1(rx * 0.74), r1(ry * 0.7), ang), 0.6));
    for (let i = 0; i < o.studs; i++) {
      const a = (Math.PI * 2 * i) / o.studs + 0.4;
      const [sx, sy] = P(len / 2 + rx * 0.78 * Math.cos(a), ry * 0.78 * Math.sin(a));
      out.push(sub(ci('accent', sx, sy, 8), 0.45));
    }
  }
  if (o.moss) out.push(tuft('extra', P(len * 0.62, -ry * 0.7), P(len * 0.6, -ry - 26), 4, 44));
  if (o.hinge) {
    const [ax, ay] = P(16, ry * 0.7);
    out.push(
      ca('accent', ax, ay, hx - 4, hy + 8, 6, 5.2),
      ca('accent', ax + 10, ay + 2, hx + 8, hy + 10, 5.4, 5.2),
    );
  }
  return out;
}

/** The burrow: a raised clay rim around a dark round mouth. */
const burrow = (x: number, rx: number): Prim[] => [
  el('base', x, -12, rx, 12, 0),
  el('second', x + 4, -14, r1(rx * 0.8), 8, 0),
];

/** The dark soil lip at the front of the burrow, over the spider's lower body; a clay stratum. */
const lip = (x0: number, x1: number, h: number): Prim[] => {
  const m = (x0 + x1) / 2;
  return [
    pa('second', `M${x0} 0Q${x0 + 6} ${-h} ${m} ${-h - 4}Q${x1 - 6} ${-h} ${x1} 0Z`),
    ...strata('base', x0, x1, [r1(-h * 0.55)], 10, 3),
  ];
};

/** A fur fringe on a foreleg shin: a thicker sleeve over the segment from knee to ankle. */
const hairy = (pts: XY[], r: number): Prim[] => {
  const k = pts[1] as XY;
  const a = pts[2] as XY;
  return [
    ...aLeg('base', pts, r, { band: 'second' }),
    sub(ca('base', r1((k[0] + a[0]) / 2), r1((k[1] + a[1]) / 2), k[0], k[1], r + 2, r + 0.5), 0.45),
  ];
};

const BAND = { band: 'second' } as const;

/* Mudlid: a little clay spider peeking out of its burrow, the round soil trapdoor raised behind it. */
const mudlid = form({
  id: 'mudlid',
  family,
  plan: 'arachnid',
  cls: 'xs',
  surface: 'chitin',
  palette,
  pieces: [
    pc('hole', 'root', 0, ...burrow(-4, 92)),
    px(
      'lid',
      'tail2',
      1,
      { role: 'hook', surface: 'stone' },
      ...lid(-64, -22, 172, 58, -64, { hinge: true }),
    ),
    pc(
      'legsF',
      'legBF',
      2,
      ...aLeg(
        'base',
        [
          [32, -36],
          [56, -66],
          [80, -84],
        ],
        6.4,
      ),
    ),
    pc(
      'body',
      'body',
      4,
      ...carapace('base', 24, -32, 38, 26, -8, 'base'),
      ...fangs('base', 'second', 46, -26, 0.9, 14),
    ),
    pc('lip', 'root', 5, ...lip(-56, 44, 14)),
    pc(
      'legsN',
      'legBN',
      6,
      ...aLeg(
        'base',
        [
          [36, -24],
          [68, -48],
          [94, -26],
          [102, -5],
        ],
        8.4,
        BAND,
      ),
      ...aLeg(
        'base',
        [
          [40, -34],
          [70, -66],
          [96, -76],
        ],
        8.4,
        BAND,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [24, -40],
      [38, -37],
    ],
    size: 18,
  },
  head: [36, -32],
  mouth: [52, -6],
  center: [-6, -44],
  dx: -4,
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws', 'shell'],
  hook: 'a little clay-orange spider peeking out of its burrow, its big round soil trapdoor raised on a silk hinge behind it',
});

/* Mudlatch: half out of the burrow, braced on wide legs, heaving the bigger mossy lid up over its back. */
const mudlatch = form({
  id: 'mudlatch',
  family,
  plan: 'arachnid',
  cls: 'm',
  surface: 'chitin',
  palette,
  pieces: [
    pc('hole', 'root', 0, ...burrow(-8, 90)),
    px(
      'lid',
      'tail2',
      1,
      { role: 'hook', surface: 'stone' },
      ...lid(-88, -24, 188, 66, -48, { hinge: true, moss: true }),
    ),
    pc(
      'legsF',
      'legBF',
      2,
      ...aLeg(
        'base',
        [
          [40, -52],
          [62, -92],
          [60, -128],
        ],
        6.6,
      ),
    ),
    px(
      'abdomen',
      'tail1',
      3,
      { surface: 'fur', belly: { fill: 'second', depth: 0.2 } },
      el('base', -12, -40, 40, 28, -14),
    ),
    pc(
      'body',
      'body',
      4,
      ...carapace('base', 30, -44, 34, 24, -10, 'base'),
      ...fangs('base', 'second', 56, -34, 1.05, 16),
    ),
    pc('lip', 'root', 5, ...lip(-70, 50, 18)),
    pc(
      'legsN',
      'legBN',
      6,
      ...aLeg(
        'base',
        [
          [20, -34],
          [36, -66],
          [60, -34],
          [64, -5],
        ],
        8.6,
        BAND,
      ),
      ...aLeg(
        'base',
        [
          [44, -36],
          [78, -70],
          [104, -38],
          [110, -5],
        ],
        8.8,
        BAND,
      ),
      ...aLeg(
        'base',
        [
          [48, -48],
          [80, -94],
          [72, -136],
        ],
        8.8,
        BAND,
      ),
      ...dustKick('accent', [122, -2], 9, 1, 2),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [34, -58],
      [48, -54],
    ],
    size: 20,
  },
  head: [42, -52],
  mouth: [60, -16],
  center: [-6, -60],
  dx: -12,
  motion: motion('breathe', 'pounce', 0.5, 0.025),
  anatomy: ['legs', 'jaws', 'shell'],
  hook: 'half out of its burrow and braced wide, heaving a bigger mossy soil trapdoor up over its back on pale silk hinges',
});

/* Mudvault: reared in a threat pose on its walled burrow, the huge stone-studded lid open behind. */
const mudvault = form({
  id: 'mudvault',
  family,
  plan: 'arachnid',
  cls: 'l',
  surface: 'chitin',
  palette,
  pieces: [
    pc('hole', 'root', 0, ...burrow(-12, 100)),
    px(
      'lid',
      'tail2',
      1,
      { role: 'hook', surface: 'stone' },
      ...lid(-74, -26, 200, 100, -66, { hinge: true, moss: true, studs: 5 }),
    ),
    pc(
      'legsF',
      'legBF',
      2,
      ...aLeg(
        'base',
        [
          [40, -132],
          [56, -180],
          [88, -206],
          [106, -194],
        ],
        6.8,
      ),
      ...aLeg(
        'base',
        [
          [-4, -74],
          [-26, -110],
          [-56, -78],
          [-60, -34],
        ],
        6.4,
      ),
    ),
    px(
      'abdomen',
      'tail1',
      3,
      { surface: 'fur', belly: { fill: 'second', depth: 0.2 } },
      el('base', -14, -66, 48, 38, -30),
    ),
    pc(
      'body',
      'body',
      4,
      ...carapace('base', 30, -112, 40, 30, -44, 'base'),
      ...fangs('base', 'second', 62, -112, 1.3, 22),
    ),
    pc('lip', 'root', 5, ...lip(-84, 84, 30)),
    pc(
      'legsN',
      'legBN',
      6,
      ...aLeg(
        'base',
        [
          [0, -60],
          [-26, -98],
          [-60, -54],
          [-70, -5],
        ],
        8.8,
        BAND,
      ),
      ...aLeg(
        'base',
        [
          [20, -76],
          [30, -116],
          [62, -64],
          [70, -5],
        ],
        8.8,
        BAND,
      ),
      ...dustKick('accent', [86, -2], 10, 1, 2),
    ),
    pc(
      'arms',
      'armN',
      7,
      ...hairy(
        [
          [40, -118],
          [66, -168],
          [100, -184],
          [114, -160],
        ],
        9.4,
      ),
      ...hairy(
        [
          [46, -100],
          [88, -126],
          [110, -108],
          [114, -78],
        ],
        9.2,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [30, -136],
      [44, -130],
    ],
    size: 22,
  },
  head: [38, -128],
  mouth: [80, -84],
  center: [-10, -96],
  dx: 0,
  motion: motion('breathe', 'pounce', 0.5, 0.025),
  anatomy: ['legs', 'jaws', 'shell'],
  hook: 'reared in a threat pose on its walled burrow, hairy forelegs raised, the huge stone-studded soil lid standing open behind it',
});

export default {
  provenance: provenance('content/families/mudlid/brief.ts', 'ART2-C', 2),
  arts: [mudlid, mudlatch, mudvault],
} satisfies FormArtModule;
