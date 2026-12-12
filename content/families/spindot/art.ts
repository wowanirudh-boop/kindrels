import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, carapace, fangs, type XY } from '../../art/plans/arachnid';
import { growingStages } from '../../art/plans/growth';
import { ca, el, form, lf, mk, motion, pa, pc, provenance, px, tube } from '../../art/plans/kit';

const family = 'spindot';
/** Indigo body, pale lilac star plate and silk, gold star beads, violet spines. */
const palette = { base: '#2F3470', second: '#E4DEF8', accent: '#FFD970', extra: '#8F78D8' };
const r1 = (v: number) => Math.round(v);

/** Round dots (star sigilla) as one path. */
const dots = (fill: 'base' | 'accent', pts: XY[], r: number): Prim =>
  pa(
    fill,
    pts
      .map(
        ([x, y]) =>
          `M${r1(x - r)} ${r1(y)}Q${r1(x - r)} ${r1(y - r)} ${r1(x)} ${r1(y - r)}Q${r1(x + r)} ${r1(y - r)} ${r1(x + r)} ${r1(y)}Q${r1(x + r)} ${r1(y + r)} ${r1(x)} ${r1(y + r)}Q${r1(x - r)} ${r1(y + r)} ${r1(x - r)} ${r1(y)}Z`,
      )
      .join(''),
  );

/**
 * The spiny star plate: a hard abdomen wider than long, six violet spines around its rim (the
 * star points) and indigo sigilla dots in a constellation on the pale face. `rot` turns it.
 */
function plate(cx: number, cy: number, rx: number, ry: number, rot: number, spine: number): Prim[] {
  const a = (rot * Math.PI) / 180;
  const P = (u: number, v: number): XY => [
    r1(cx + u * Math.cos(a) - v * Math.sin(a)),
    r1(cy + u * Math.sin(a) + v * Math.cos(a)),
  ];
  const sp = (deg: number, len: number, w: number) => {
    const t = (deg * Math.PI) / 180;
    const b = P(Math.cos(t) * rx * 0.86, Math.sin(t) * ry * 0.86);
    const tip = P(Math.cos(t) * (rx + len), Math.sin(t) * (ry + len));
    return lf('extra', b[0], b[1], tip[0], tip[1], w, 0);
  };
  return [
    sp(200, spine, 16),
    sp(-20, spine, 16),
    sp(250, spine * 0.7, 14),
    sp(-70, spine * 0.7, 14),
    sp(140, spine * 0.55, 13),
    sp(40, spine * 0.55, 13),
    el('second', cx, cy, rx, ry, rot),
    mk(
      dots(
        'base',
        [
          P(-rx * 0.5, -ry * 0.2),
          P(-rx * 0.15, -ry * 0.45),
          P(rx * 0.2, -ry * 0.2),
          P(rx * 0.5, -ry * 0.4),
          P(0, ry * 0.3),
        ],
        5.5,
      ),
    ),
  ];
}

const spindot = form({
  id: 'spindot',
  family,
  plan: 'arachnid',
  cls: 's',
  surface: 'chitin',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...aLeg(
        'base',
        [
          [44, -52],
          [72, -92],
          [102, -56],
          [112, -12],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [34, -50],
          [50, -90],
          [76, -52],
          [86, -12],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [16, -50],
          [-4, -88],
          [-32, -52],
          [-44, -12],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [8, -50],
          [-34, -86],
          [-68, -50],
          [-80, -12],
        ],
        6,
      ),
    ),
    px('abdomen', 'tail1', 2, { role: 'hook', surface: 'glossy' }, ...plate(-38, -98, 54, 34, -20, 30)),

    pc(
      'legsN',
      'legBN',
      4,
      ...aLeg(
        'base',
        [
          [8, -42],
          [-30, -88],
          [-66, -46],
          [-82, -5],
        ],
        7,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [16, -40],
          [0, -88],
          [-30, -44],
          [-42, -5],
        ],
        7,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [30, -40],
          [44, -90],
          [70, -44],
          [80, -5],
        ],
        7,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [40, -44],
          [70, -96],
          [102, -50],
          [114, -5],
        ],
        7,
        { band: 'second' },
      ),
    ),
    pc('body', 'body', 5, ...carapace('base', 36, -52, 28, 20), ...fangs('base', 'accent', 58, -42, 0.9)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [52, -61],
      [64, -58],
    ],
    size: 19,
  },
  head: [54, -56],
  mouth: [62, -28],
  center: [-10, -80],
  dx: -6,
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a wide pale abdomen plate with six violet spines like star points and an indigo constellation',
});

/* Spinorbit hangs head-down at the hub of its orb web, legs spread on the spokes. */
const HUB: XY = [0, -104];
const R = 100;

/** The orb web: three rings and eight spokes of pale silk, gold dew stars on the outer ring. */
function web(): Prim[] {
  const ring = (r: number, w: number) => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 24; i++) {
      const t = (i / 24) * Math.PI * 2 + 0.2;
      pts.push([r1(HUB[0] + Math.cos(t) * r), r1(HUB[1] + Math.sin(t) * r * 0.98), w]);
    }
    return pa('second', tube(pts));
  };
  const spokes = [0, 45, 90, 135, 180, 225, 270, 315].map((d) => {
    const t = ((d + 22) * Math.PI) / 180;
    return ca('second', HUB[0], HUB[1], r1(HUB[0] + Math.cos(t) * R), r1(HUB[1] + Math.sin(t) * R), 5.2, 5.2);
  });
  const beads: XY[] = [0, 72, 144, 216, 288].map((d) => {
    const t = ((d + 50) * Math.PI) / 180;
    return [r1(HUB[0] + Math.cos(t) * R), r1(HUB[1] + Math.sin(t) * R)];
  });
  return [...spokes, ring(R, 5.4), ring(68, 5.2), ring(38, 5.2), dots('accent', beads, 9)];
}

const spinorbit = form({
  id: 'spinorbit',
  family,
  plan: 'arachnid',
  cls: 'm',
  surface: 'chitin',
  palette,
  pieces: [
    px('web', 'crest', 0, { role: 'feature', surface: 'matte' }, ...web()),
    pc(
      'legsF',
      'legBF',
      1,
      ...aLeg(
        'base',
        [
          [-10, -86],
          [-50, -102],
          [-70, -142],
          [-66, -176],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [10, -86],
          [50, -102],
          [70, -142],
          [66, -176],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [-10, -80],
          [-52, -76],
          [-76, -50],
          [-84, -26],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [10, -80],
          [52, -76],
          [76, -50],
          [84, -26],
        ],
        6,
      ),
    ),
    px('abdomen', 'tail1', 2, { role: 'hook', surface: 'glossy' }, ...plate(0, -142, 58, 36, 0, 32)),
    pc(
      'body',
      'body',
      3,
      ...carapace('base', 0, -90, 22, 26, 90),
      ...fangs('base', 'accent', 0, -70, 0.9, 18),
    ),
    pc(
      'legsN',
      'legBN',
      4,
      ...aLeg(
        'base',
        [
          [-14, -100],
          [-62, -112],
          [-92, -142],
          [-92, -174],
        ],
        7,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [14, -100],
          [62, -112],
          [92, -142],
          [92, -174],
        ],
        7,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [-14, -86],
          [-64, -88],
          [-96, -64],
          [-100, -34],
        ],
        7,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [14, -86],
          [64, -88],
          [96, -64],
          [100, -34],
        ],
        7,
        { band: 'second' },
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [-10, -82],
      [10, -82],
      [-7, -98],
      [7, -98],
    ],
    size: 18,
  },
  head: [0, -86],
  mouth: [0, -60],
  center: [0, -104],
  motion: motion('breathe', 'pounce', 0.45, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'hangs head-down at the hub of a pale orb web, its spiny star plate held above',
});

export default {
  provenance: provenance('content/families/spindot/brief.ts', 'T23c', 2),
  arts: growingStages([spindot, spinorbit], ['spincoil', 0, 0.995, 6, -1, 'm']),
} satisfies FormArtModule;
