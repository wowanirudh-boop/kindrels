import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  jointLeg,
  lw,
  motion,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'mudlid';
/** Ochre clay, dark umber soil and far legs, grey sandstone seal, moss green. */
const palette = { base: '#B07A45', second: '#5C3D26', accent: '#C9BDA4', extra: '#7FA046' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v);
const fur = { surface: 'fur' } as const;

/** A point on the disc face, local (u, v), squashed to a 3/4 view and turned by `ang` radians. */
const face = (cx: number, cy: number, u: number, v: number, ang = 0.2): XY => {
  const x = u * 0.6;
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  return [r1(cx + x * c - v * s), r1(cy + x * s + v * c)];
};
const polar = (cx: number, cy: number, a: number, r: number, ang = 0.2) =>
  face(cx, cy, Math.cos((a * Math.PI) / 180) * r, Math.sin((a * Math.PI) / 180) * r, ang);

/** A carved stepped square (each corner cut in a step), half-size h, step st. */
const stepSq = (fill: 'accent' | 'second', cx: number, cy: number, h: number, st: number, ang = 0.2) => {
  const q = h - st;
  const uv = [
    [-q, -h],
    [q, -h],
    [q, -q],
    [h, -q],
    [h, q],
    [q, q],
    [q, h],
    [-q, h],
    [-q, q],
    [-h, q],
    [-h, -q],
    [-q, -q],
  ];
  return sub(po(fill, ...uv.flatMap(([u, v]) => face(cx, cy, u as number, v as number, ang))), 0.55);
};

/**
 * The seal disc: the cut-off end of the abdomen, a sandstone plug carved with stepped squares;
 * a second stepped square and glyph notches (2); a stepped rim grown over with moss (3).
 */
function seal(cx: number, cy: number, R: number, lvl: number, ang = 0.2) {
  const rim: number[] = [];
  const n = lvl === 3 ? 24 : 18;
  for (let i = 0; i < n; i++)
    rim.push(...polar(cx, cy, (i * 360) / n, lvl === 3 && i % 2 ? R * 0.9 : R, ang));
  const out = [po('accent', ...rim), stepSq('accent', cx, cy, R * 0.62, R * 0.18, ang)];
  if (lvl >= 2) {
    out.push(stepSq('accent', cx, cy, R * 0.38, R * 0.12, ang));
    for (const a of [0, 90, 180, 270]) {
      const p = polar(cx, cy, a + 45, R * 0.66, ang);
      const q = polar(cx, cy, a + 45, R * 0.9, ang);
      out.push(lw(`M${p[0]} ${p[1]}L${q[0]} ${q[1]}`, 0.8));
    }
  }
  out.push(stepSq('second', cx, cy, R * 0.16, R * 0.06, ang));
  if (lvl === 3) {
    const [mx, my] = polar(cx, cy, -100, R * 0.92, ang);
    out.push(
      tuft('extra', [mx + 6, my + 8], [mx + 2, my - 18], 4, 40),
      tuft('extra', polar(cx, cy, 160, R * 0.8, ang), polar(cx, cy, 160, R * 1.2, ang), 3, 28),
    );
  }
  return out;
}

/** Jointed legs on one side: femur up to a knee cap, tibia down to a hooked foot. */
const legs = (fill: 'base' | 'second', hips: XY[], knees: XY[], feet: XY[], r: number) =>
  hips.flatMap((h, i) =>
    jointLeg(fill, [h, knees[i] as XY, feet[i] as XY], r, { knees: true, hook: 'second' }),
  );

/** The furred abdomen narrowing back into the seal disc at (dx, dy). */
const abdomen = (
  ax: number,
  ay: number,
  arx: number,
  ary: number,
  tilt: number,
  dx: number,
  dy: number,
  disc: number,
  ang = 0.2,
) =>
  px(
    'abdomen',
    'body',
    2,
    { ...fur, belly: { fill: 'second', depth: 0.25 } },
    el('base', ax, ay, arx, ary, tilt),
    ca('base', r1(ax - arx * 0.3), ay, dx + 4, dy, r1(ary * 0.8), r1(disc * 0.62)),
    tuft('base', polar(dx, dy, -80, disc * 0.9, ang), polar(dx, dy, -80, disc * 1.18, ang), 3, 24),
    tuft('base', polar(dx, dy, 95, disc * 0.9, ang), polar(dx, dy, 95, disc * 1.16, ang), 3, 24),
    sub(el('second', ax + 6, r1(ay - ary * 0.74), r1(arx * 0.6), r1(ary * 0.28), tilt), 0.5),
    sub(ci('second', r1(ax + arx * 0.45), r1(ay - ary * 0.9), 9), 0.5),
  );

/** The carapace: an ochre shield with a dark eye mound carrying two small side eyes. */
const carapace = (cx: number, cy: number, rx: number, ry: number, tilt: number, ex: number, ey: number) =>
  px(
    'head',
    'head',
    5,
    { surface: 'chitin' },
    el('base', cx, cy, rx, ry, tilt),
    sub(el('second', r1(cx - rx * 0.4), r1(cy - ry * 0.4), r1(rx * 0.5), r1(ry * 0.4), tilt - 6), 0.5),
    lw(
      `M${r1(cx - rx * 0.7)} ${r1(cy - ry * 0.6)}Q${cx} ${r1(cy - ry * 1.05)} ${r1(cx + rx * 0.6)} ${r1(cy - ry * 0.75)}`,
      0.6,
    ),
    sub(ci('second', ex - 10, ey - 6, 5), 0.4),
    sub(ci('second', ex - 12, ey + 10, 5), 0.4),
  );

/** A jaw: a stout furred chelicera from a to b, with a dark curved fang and rake spines. */
const chelicera = (a: XY, b: XY, r: number, fangAngle: number, fangLen: number): Prim[] => [
  ca('base', a[0], a[1], b[0], b[1], r, r * 0.82),
  ...claws('second', [b], fangLen, fangAngle, 0.45),
  ...claws(
    'second',
    [[r1(a[0] + (b[0] - a[0]) * 0.55 + r * 0.6), r1(a[1] + (b[1] - a[1]) * 0.55)]],
    10,
    fangAngle - 40,
    0.3,
  ),
];

const eyes2 = (x: number, y: number) => ({
  style: 'bead' as const,
  at: [
    [x, y],
    [x + 16, y + 2],
  ] as [number, number][],
  size: 20,
});

/* ----------------------------------------------------- Mudlid: a round burrower on eight legs */

const mudlid = form({
  batch: 'P09',
  id: 'mudlid',
  family,
  plan: 'arachnid',
  surface: 'chitin',
  cls: 'xs',
  palette,
  pieces: [
    px(
      'legsF',
      'legBF',
      1,
      fur,
      ...legs(
        'second',
        [
          [42, -58],
          [30, -56],
          [16, -56],
          [2, -58],
        ],
        [
          [96, -88],
          [74, -94],
          [-2, -86],
          [-34, -80],
        ],
        [
          [108, -12],
          [88, -12],
          [-10, -12],
          [-58, -12],
        ],
        8,
      ),
    ),
    abdomen(-28, -100, 50, 44, -8, -82, -104, 38),
    px('disc', 'tail1', 3, { surface: 'stone', role: 'hook' }, ...seal(-82, -104, 38, 1)),
    carapace(34, -64, 40, 30, -6, 46, -80),
    px(
      'legs',
      'legBN',
      4,
      fur,
      ...legs(
        'base',
        [
          [44, -52],
          [30, -50],
          [16, -50],
          [2, -52],
        ],
        [
          [90, -78],
          [62, -76],
          [-14, -72],
          [-48, -64],
        ],
        [
          [112, -8],
          [80, -8],
          [-28, -8],
          [-80, -8],
        ],
        9,
      ),
    ),
    pc('fangs', 'jaw', 6, ...chelicera([66, -62], [76, -30], 12, 150, 16)),
  ],
  eyes: eyes2(48, -82),
  head: [34, -64],
  mouth: [76, -28],
  center: [-28, -100],
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws', 'shell'],
  hook: 'a hard ridged sandstone disc closing the back of the furred abdomen',
});

/* -------------------- Mudlatch: head down at the burrow mouth, abdomen raised, disc turned up */

const mudlatch = form({
  batch: 'P09',
  id: 'mudlatch',
  family,
  plan: 'arachnid',
  surface: 'chitin',
  cls: 'm',
  palette,
  pieces: [
    px(
      'legsF',
      'legBF',
      1,
      fur,
      ...legs(
        'second',
        [
          [50, -60],
          [36, -64],
          [18, -66],
          [2, -70],
        ],
        [
          [92, -110],
          [62, -116],
          [-10, -120],
          [-44, -112],
        ],
        [
          [104, -12],
          [82, -12],
          [-30, -12],
          [-76, -12],
        ],
        8,
      ),
    ),
    abdomen(-14, -110, 52, 40, 55, -50, -164, 44, 0.96),
    px('disc', 'tail1', 3, { surface: 'stone', role: 'hook' }, ...seal(-50, -164, 44, 2, 0.96)),
    carapace(44, -56, 42, 28, 24, 66, -70),
    px(
      'legs',
      'legBN',
      4,
      fur,
      ...legs(
        'base',
        [
          [54, -52],
          [38, -56],
          [20, -58],
          [4, -62],
        ],
        [
          [100, -98],
          [66, -104],
          [-2, -108],
          [-40, -98],
        ],
        [
          [110, -8],
          [88, -8],
          [-12, -8],
          [-92, -8],
        ],
        9,
      ),
    ),
    pc('fangs', 'jaw', 6, ...chelicera([78, -44], [88, -16], 12, 160, 18)),
  ],
  eyes: eyes2(66, -72),
  head: [44, -56],
  mouth: [90, -12],
  center: [-14, -110],
  dx: -6,
  motion: motion('breathe', 'pounce', 0.5, 0.025),
  anatomy: ['legs', 'jaws', 'shell'],
  hook: 'head down and raking with its fangs, the abdomen tipped up high so the carved seal disc faces the sky like a burrow lid',
});

/* --------------------------------------- Mudvault: rearing threat, fangs up, disc plug behind */

const mudvault = form({
  batch: 'P09',
  id: 'mudvault',
  family,
  plan: 'arachnid',
  surface: 'chitin',
  cls: 'l',
  palette,
  pieces: [
    px(
      'legsF',
      'legBF',
      1,
      fur,
      ...legs(
        'second',
        [
          [36, -146],
          [30, -138],
        ],
        [
          [22, -206],
          [66, -186],
        ],
        [
          [-6, -226],
          [94, -172],
        ],
        8,
      ),
      ...legs(
        'second',
        [
          [16, -114],
          [2, -108],
        ],
        [
          [-6, -142],
          [-40, -122],
        ],
        [
          [8, -10],
          [-56, -10],
        ],
        9,
      ),
    ),
    abdomen(-46, -70, 52, 44, 18, -86, -92, 46),
    px('disc', 'tail1', 3, { surface: 'stone', role: 'hook' }, ...seal(-86, -92, 46, 3)),
    carapace(30, -128, 44, 32, -40, 52, -156),
    px(
      'legs',
      'legBN',
      4,
      fur,
      ...legs(
        'base',
        [
          [44, -140],
          [36, -128],
        ],
        [
          [64, -204],
          [84, -164],
        ],
        [
          [94, -216],
          [104, -134],
        ],
        8.5,
      ),
      ...legs(
        'base',
        [
          [22, -108],
          [6, -100],
        ],
        [
          [44, -132],
          [-30, -124],
        ],
        [
          [52, -8],
          [-84, -8],
        ],
        10,
      ),
    ),
    pc(
      'fangs',
      'jaw',
      6,
      ...chelicera([52, -122], [74, -100], 14, 100, 30),
      ...chelicera([62, -132], [86, -112], 15, 95, 32),
    ),
  ],
  eyes: eyes2(50, -158),
  head: [30, -128],
  mouth: [88, -82],
  center: [-46, -70],
  dx: -2,
  motion: motion('breathe', 'pounce', 0.5, 0.025),
  anatomy: ['legs', 'jaws', 'shell'],
  hook: 'reared up with forelegs high and fangs bared, a huge moss-grown carved seal plugging the abdomen',
});

export default {
  provenance: provenance('content/families/mudlid/brief.ts', 'P09', 2),
  arts: [mudlid, mudlatch, mudvault],
} satisfies FormArtModule;
