import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, carapace, fangs, type XY } from '../../art/plans/arachnid';
import { ca, el, form, lw, motion, pc, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'mudlid';
/** Warm ochre clay body, pale sandstone lid and leg bands, dark umber burrow and fangs, moss. */
const palette = { base: '#B07A45', second: '#D2C4A6', accent: '#5C3D26', extra: '#7FA046' };
const r1 = (v: number) => Math.round(v);

/**
 * The burrow lid: a thick round sandstone slab (an edge band under a face) carved with a ring and
 * a stepped glyph, moss on its top rim. (cx, cy) is the face centre; the slab is turned by `rot`
 * and its edge shows on the side given by (ex, ey).
 */
function lid(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rot: number,
  ex: number,
  ey: number,
  moss = true,
): Prim[] {
  const t = (rot * Math.PI) / 180;
  const P = (u: number, v: number): XY => [
    r1(cx + u * Math.cos(t) - v * Math.sin(t)),
    r1(cy + u * Math.sin(t) + v * Math.cos(t)),
  ];
  const q = (u: number, v: number) => P(u, v).join(' ');
  const g = 0.34;
  const out: Prim[] = [
    el('second', cx + ex, cy + ey, rx, ry, rot),
    el('second', cx, cy, rx, ry, rot),
    sub(el('second', cx, cy, r1(rx * 0.62), r1(ry * 0.62), rot), 0.5),
    lw(
      `M${q(-rx * g, -ry * g * 0.5)}L${q(-rx * g * 0.5, -ry * g * 0.5)}L${q(-rx * g * 0.5, -ry * g)}L${q(rx * g * 0.5, -ry * g)}L${q(rx * g * 0.5, -ry * g * 0.5)}L${q(rx * g, -ry * g * 0.5)}L${q(rx * g, ry * g * 0.5)}L${q(rx * g * 0.5, ry * g * 0.5)}L${q(rx * g * 0.5, ry * g)}L${q(-rx * g * 0.5, ry * g)}L${q(-rx * g * 0.5, ry * g * 0.5)}L${q(-rx * g, ry * g * 0.5)}Z`,
      0.6,
    ),
  ];
  if (moss) out.push(tuft('extra', P(-rx * 0.3, -ry * 0.9), P(-rx * 0.34, -ry * 0.9 - 26), 4, 40));
  return out;
}

/** Furred abdomen: a round oval behind the waist, a dark belly, a fine heart line. */
const abdomen = (x: number, y: number, rx: number, ry: number, tilt: number) =>
  px(
    'abdomen',
    'tail1',
    3,
    { surface: 'fur', belly: { fill: 'accent', depth: 0.2 } },
    el('base', x, y, rx, ry, tilt),
    lw(
      `M${r1(x - rx * 0.6)} ${r1(y - ry * 0.45)}Q${x} ${r1(y - ry * 0.75)} ${r1(x + rx * 0.5)} ${r1(y - ry * 0.55)}`,
      0.5,
    ),
  );

const BAND = { band: 'second' } as const;

/* Mudlid: a small trapdoor spider standing level on its own closed stone lid. */
const mudlid = form({
  id: 'mudlid',
  family,
  plan: 'arachnid',
  cls: 'xs',
  surface: 'chitin',
  palette,
  pieces: [
    px('lid', 'tail2', 0, { role: 'hook', surface: 'stone' }, ...lid(0, -27, 108, 20, 0, 0, 6, false)),
    pc(
      'legsF',
      'legBF',
      1,
      ...aLeg(
        'base',
        [
          [44, -96],
          [78, -142],
          [100, -98],
          [104, -48],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [30, -96],
          [44, -144],
          [66, -100],
          [70, -46],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [10, -96],
          [-14, -144],
          [-38, -100],
          [-44, -46],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [2, -96],
          [-38, -140],
          [-72, -96],
          [-84, -46],
        ],
        6,
      ),
    ),
    abdomen(-38, -92, 42, 34, -10),
    pc(
      'body',
      'body',
      4,
      ...carapace('base', 26, -88, 34, 24, -6, 'base'),
      ...fangs('base', 'accent', 54, -74, 1, 20),
    ),
    pc(
      'legsN',
      'legBN',
      5,
      ...aLeg(
        'base',
        [
          [4, -82],
          [-30, -134],
          [-72, -84],
          [-94, -30],
        ],
        7.6,
        BAND,
      ),
      ...aLeg(
        'base',
        [
          [14, -80],
          [-4, -130],
          [-30, -76],
          [-38, -26],
        ],
        7.6,
        BAND,
      ),
      ...aLeg(
        'base',
        [
          [28, -78],
          [44, -128],
          [70, -76],
          [78, -26],
        ],
        7.6,
        BAND,
      ),
      ...aLeg(
        'base',
        [
          [42, -82],
          [80, -132],
          [108, -82],
          [114, -30],
        ],
        7.6,
        BAND,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [42, -102],
      [54, -98],
    ],
    size: 18,
  },
  head: [48, -96],
  mouth: [62, -50],
  center: [-6, -90],
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws', 'shell'],
  hook: 'a small ochre trapdoor spider standing on its own closed round sandstone lid',
});

/* Mudlatch: head-down at its burrow mouth, the hinged lid swung open and held up over its back. */
const mudlatch = form({
  id: 'mudlatch',
  family,
  plan: 'arachnid',
  cls: 'm',
  surface: 'chitin',
  palette,
  pieces: [
    px('lid', 'tail2', 0, { role: 'hook', surface: 'stone' }, ...lid(-24, -158, 98, 28, -28, -4, 8)),
    pc('hole', 'tail2', 1, el('accent', 52, -9, 50, 8, 0)),
    pc(
      'legsF',
      'legBF',
      1,
      ...aLeg(
        'base',
        [
          [60, -68],
          [96, -104],
          [112, -66],
          [114, -30],
        ],
        6.2,
      ),
      ...aLeg(
        'base',
        [
          [44, -78],
          [64, -126],
          [90, -88],
          [96, -52],
        ],
        6.2,
      ),
      ...aLeg(
        'base',
        [
          [24, -90],
          [8, -140],
          [-12, -98],
          [-16, -60],
        ],
        6,
      ),
    ),
    abdomen(-6, -118, 46, 38, 32),
    pc(
      'body',
      'body',
      4,
      ...carapace('base', 48, -66, 36, 26, 36, 'base'),
      ...fangs('base', 'accent', 72, -36, 1, 18),
    ),
    pc(
      'legsN',
      'legBN',
      5,
      ...aLeg(
        'base',
        [
          [22, -86],
          [-12, -136],
          [-50, -88],
          [-64, -6],
        ],
        8,
        BAND,
      ),
      ...aLeg(
        'base',
        [
          [32, -78],
          [20, -126],
          [-4, -64],
          [-6, -6],
        ],
        8,
        BAND,
      ),
      ...aLeg(
        'base',
        [
          [46, -62],
          [56, -112],
          [100, -78],
          [114, -6],
        ],
        8,
        BAND,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [60, -76],
      [70, -66],
    ],
    size: 18,
  },
  head: [64, -66],
  mouth: [80, -18],
  center: [0, -96],
  motion: motion('breathe', 'pounce', 0.5, 0.025),
  anatomy: ['legs', 'jaws', 'shell'],
  hook: 'head-down at its burrow mouth, the round carved stone lid hinged open and held up over its back',
});

/** A hairy foreleg: bent leg with a fringe of hair along the shin. */
const hairyLeg = (pts: XY[], r: number): Prim[] => {
  const k = pts[1] as XY;
  const a = pts[2] as XY;
  return [
    ...aLeg('base', pts, r, BAND),
    sub(ca('base', r1((k[0] + a[0]) / 2), r1((k[1] + a[1]) / 2), k[0], k[1], r + 1.5, r + 0.5), 0.45),
  ];
};

/* Mudvault: reared up in a threat pose, hairy forelegs reaching up and forward, the lid upright behind. */
const mudvault = form({
  id: 'mudvault',
  family,
  plan: 'arachnid',
  cls: 'l',
  surface: 'chitin',
  palette,
  pieces: [
    px('lid', 'tail2', 0, { role: 'hook', surface: 'stone' }, ...lid(-60, -108, 38, 94, -12, -10, 4)),
    pc('hole', 'tail2', 1, el('accent', -30, -9, 62, 8, 0)),
    pc(
      'legsF',
      'legBF',
      1,
      ...aLeg(
        'base',
        [
          [46, -138],
          [62, -196],
          [96, -226],
          [110, -214],
        ],
        6.4,
      ),
      ...aLeg(
        'base',
        [
          [10, -84],
          [0, -126],
          [-26, -82],
          [-30, -40],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [0, -80],
          [-34, -118],
          [-70, -76],
          [-84, -38],
        ],
        6,
      ),
    ),
    abdomen(-30, -74, 50, 42, -20),
    pc(
      'body',
      'body',
      4,
      ...carapace('base', 28, -118, 40, 28, -42, 'base'),
      ...fangs('base', 'accent', 62, -122, 1.25, 22),
    ),
    pc(
      'legsN',
      'legBN',
      5,
      ...aLeg(
        'base',
        [
          [0, -70],
          [-36, -112],
          [-80, -58],
          [-100, -6],
        ],
        8.4,
        BAND,
      ),
      ...aLeg(
        'base',
        [
          [14, -78],
          [6, -124],
          [-14, -58],
          [-22, -6],
        ],
        8.4,
        BAND,
      ),
      ...aLeg(
        'base',
        [
          [26, -96],
          [70, -110],
          [76, -50],
          [84, -6],
        ],
        8.4,
        BAND,
      ),
    ),
    pc(
      'arms',
      'armN',
      6,
      ...hairyLeg(
        [
          [40, -134],
          [64, -188],
          [100, -204],
          [112, -180],
        ],
        8.6,
      ),
      ...hairyLeg(
        [
          [44, -118],
          [86, -150],
          [108, -136],
          [112, -108],
        ],
        8.4,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [30, -146],
      [42, -140],
    ],
    size: 20,
  },
  head: [38, -138],
  mouth: [78, -92],
  center: [-14, -100],
  motion: motion('breathe', 'pounce', 0.5, 0.025),
  anatomy: ['legs', 'jaws', 'shell'],
  hook: 'reared in a threat pose with hairy forelegs reaching up and forward, its big carved stone lid standing open behind it',
});

export default {
  provenance: provenance('content/families/mudlid/brief.ts', 'T23c', 2),
  arts: [mudlid, mudlatch, mudvault],
} satisfies FormArtModule;
