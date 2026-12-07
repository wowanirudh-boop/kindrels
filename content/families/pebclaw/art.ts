import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, form, jointLeg, lf, lw, motion, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'pebclaw';
/** Granite grey shell, sand underside and joints, black crusher tips, pale barnacle knobs. */
const palette = { base: '#8C8F96', second: '#D8C6A2', accent: '#24252B', extra: '#EEE7D4' };
const stone = { surface: 'stone' } as const;
type XY = [number, number];

/** Walking legs: each [hip, knee, foot]; a fine joint seam and a dark tarsal tip. */
const legs = (list: XY[][], r: number) =>
  list.flatMap((p) => jointLeg('second', p, r, { knees: true, hook: 'accent' }));

/**
 * A crusher claw: arm from the shoulder `s` to the wrist `w`, a faceted palm centred at `p`
 * (size `z`, tilt `a` degrees), a fixed finger and a hinged finger, both black-tipped,
 * with molar knobs between them.
 */
function crusher(s: XY, w: XY, p: XY, z: number, a: number, gape = 1) {
  const t = (a * Math.PI) / 180;
  const c = Math.cos(t);
  const n = Math.sin(t);
  const L = (u: number, v: number): XY => [
    Math.round(p[0] + c * u * z - n * v * z),
    Math.round(p[1] + n * u * z + c * v * z),
  ];
  const fl = (
    u0: number,
    v0: number,
    u1: number,
    v1: number,
    wd: number,
    b: number,
    f: 'base' | 'accent',
  ) => {
    const [x0, y0] = L(u0, v0);
    const [x1, y1] = L(u1, v1);
    return lf(f, x0, y0, x1, y1, Math.max(15, Math.round(wd * z)), b);
  };
  const palm = [L(-1, -0.7), L(0.3, -0.85), L(0.95, -0.4), L(1, 0.5), L(0.2, 0.85), L(-0.9, 0.6)].flat();
  return [
    ...jointLeg('base', [s, w], Math.max(9, z * 0.36), { knees: true }),
    fl(0.6, 0.35, 2.05, 0.3, 0.55, -4, 'base'),
    sub(fl(1.4, 0.32, 2.1, 0.26, 0.36, -3, 'accent'), 0.45),
    fl(0.5, -0.45, 2.0, -0.35 - 0.25 * gape, 0.6, 5, 'base'),
    sub(fl(1.35, -0.42 - 0.18 * gape, 2.05, -0.36 - 0.25 * gape, 0.38, 4, 'accent'), 0.45),
    po('base', ...palm),
    sub(ci('second', ...L(0.95, -0.02), Math.max(8, Math.round(z * 0.16))), 0.4),
    lw(
      `M${L(-0.5, -0.75).join(' ')}L${L(0, 0).join(' ')}L${L(-0.3, 0.72).join(' ')}M${L(0, 0).join(' ')}L${L(0.95, -0.4).join(' ')}`,
      0.7,
    ),
  ];
}

/** Barnacle knobs: small pale cones with a dark pore. */
const barnacles = (pts: [number, number, number][]) =>
  pts.map(([x, y, q]) =>
    sub(po('extra', x - q, y + q * 0.5, x - q * 0.5, y - q, x + q * 0.5, y - q, x + q, y + q * 0.5), 0.45),
  );

const L1: XY[][] = [
  [
    [-60, -92],
    [-96, -128],
    [-148, -7],
  ],
  [
    [-66, -80],
    [-120, -102],
    [-126, -7],
  ],
  [
    [-58, -66],
    [-98, -76],
    [-96, -7],
  ],
];
const R1: XY[][] = L1.map((l) => l.map(([x, y]) => [-x, y] as XY));

/* Stage 1: a stone crab with a faceted granite carapace and one oversized crusher claw. */
const pebclaw = form({
  id: 'pebclaw',
  family,
  plan: 'crustacean',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc('legsF', 'legBF', 1, ...legs(L1, 9)),
    pc('legs', 'legBN', 1, ...legs(R1, 9)),
    pc('clawF', 'armF', 2, ...crusher([-54, -96], [-72, -122], [-84, -138], 17, -150, 1)),
    pc('eyes', 'head', 3, ca('base', 4, -116, 0, -146, 7.5, 7.5), ca('base', 30, -114, 36, -144, 7.5, 7.5)),
    px(
      'body',
      'body',
      4,
      {
        ...stone,
        belly: { fill: 'second', depth: 0.28 },
        marking: { kind: 'dapples', fill: 'extra', n: 9, size: 0.08 },
      },
      po('base', -88, -84, -66, -120, -20, -134, 34, -132, 72, -118, 90, -86, 58, -58, -60, -56),
      lw(
        'M-66 -120L-26 -100L34 -132M-26 -100L-8 -58M-26 -100L-88 -84M-26 -100L48 -94L72 -118M48 -94L58 -58',
        0.7,
      ),
      ...barnacles([
        [-42, -118, 10],
        [-12, -126, 8],
        [56, -114, 9],
      ]),
      sub(po('second', 6, -80, 34, -82, 30, -62, 10, -62), 0.45),
    ),
    px(
      'claw',
      'armN',
      6,
      { ...stone, role: 'hook' },
      ...crusher([56, -94], [76, -124], [98, -150], 36, -30, 1.1),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [0, -150],
      [36, -148],
    ],
    size: 27,
  },
  head: [18, -120],
  mouth: [22, -70],
  center: [0, -92],
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'one oversized crusher claw with black-tipped fingers, raised beside a faceted granite carapace',
  k: 0.7,
});

const L2: XY[][] = [
  [
    [-64, -96],
    [-102, -136],
    [-154, -7],
  ],
  [
    [-70, -84],
    [-128, -108],
    [-132, -7],
  ],
  [
    [-62, -68],
    [-104, -80],
    [-100, -7],
  ],
];
const R2: XY[][] = L2.map((l) => l.map(([x, y]) => [-x, y] as XY));

/* Stage 2: the carapace grows a crag of stacked rock polygons, a reef of barnacles. */
const cragclaw = form({
  id: 'cragclaw',
  family,
  plan: 'crustacean',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc('legsF', 'legBF', 1, ...legs(L2, 10)),
    pc('legs', 'legBN', 1, ...legs(R2, 10)),
    pc('clawF', 'armF', 2, ...crusher([-60, -100], [-80, -128], [-94, -146], 19, -150, 1)),
    pc('eyes', 'head', 6, ca('base', 6, -120, 4, -150, 8, 8), ca('base', 34, -118, 42, -148, 8, 8)),
    px(
      'crag',
      'crest',
      2,
      { ...stone, role: 'feature', marking: { kind: 'dapples', fill: 'extra', n: 6, size: 0.08, seed: 3 } },
      po('base', -84, -116, -80, -180, -50, -214, -20, -186, -10, -130),
      po('base', -30, -130, -24, -200, 4, -232, 32, -196, 36, -134),
      po('base', 16, -128, 34, -180, 62, -186, 78, -130),
      lw(
        'M-80 -180L-52 -166L-50 -214M-52 -166L-34 -128M-24 -200L4 -182L4 -232M4 -182L16 -130M34 -180L48 -160L62 -186',
        0.7,
      ),
      ...barnacles([
        [-62, -190, 10],
        [12, -206, 9],
        [52, -168, 9],
      ]),
    ),
    px(
      'body',
      'body',
      5,
      {
        ...stone,
        belly: { fill: 'second', depth: 0.28 },
        marking: { kind: 'dapples', fill: 'extra', n: 9, size: 0.08 },
      },
      po('base', -94, -88, -70, -128, -20, -140, 36, -138, 78, -124, 96, -90, 62, -60, -64, -58),
      lw(
        'M-70 -128L-28 -104L36 -138M-28 -104L-8 -60M-28 -104L-94 -88M-28 -104L52 -98L78 -124M52 -98L62 -60',
        0.7,
      ),
      ...barnacles([
        [-58, -112, 9],
        [70, -112, 8],
        [-80, -94, 8],
      ]),
      sub(po('second', 6, -84, 36, -86, 32, -64, 10, -64), 0.45),
    ),
    px(
      'claw',
      'armN',
      7,
      { ...stone, role: 'hook' },
      ...crusher([60, -98], [84, -132], [104, -164], 42, -36, 1.1),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [2, -154],
      [42, -152],
    ],
    size: 28,
  },
  head: [20, -124],
  mouth: [22, -74],
  center: [0, -100],
  motion: motion('breathe', 'strike', 0.4, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a huge raised crusher claw with black-tipped fingers and a molar knob, beside a craggy rock carapace',
  k: 0.67,
});

export default {
  provenance: provenance('content/families/pebclaw/brief.ts', 'pilot-b', 1),
  arts: [pebclaw, cragclaw],
} satisfies FormArtModule;
