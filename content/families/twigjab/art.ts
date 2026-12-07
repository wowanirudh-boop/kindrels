import type { AnatomyTag, ArtPiece, FormArtModule, Prim, SizeClass } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  scarBrow,
  sub,
  tube,
  wraps,
} from '../../art/plans/kit';

const family = 'twigjab';
const batch = 'art2-d';
/** Lichen olive-grey twig, pale lichen green, rust strike faces and wraps (fighting), dark knotted wood. */
const palette = { base: '#7E8462', second: '#D6DDB5', accent: '#CC4F2A', extra: '#33291F' } as const;
type XY = [number, number];
type T = [number, number, number][];
const chitin = { surface: 'chitin' } as const;
const lichen = (seed: number) => ({ kind: 'dapples', fill: 'second', n: 5, size: 0.55, seed }) as const;
const rd = (v: number) => Math.round(v * 10) / 10;
const R = (v: number) => rd(Math.max(5.6, v));

/**
 * A raptorial smashing foreleg: a stout coxa down to the elbow, a thick spined femur up to the
 * wrist, and a dark knotted-wood hammer club with a rust strike face, the boxer's fist. With
 * `wrap`, two rust wraps bind the femur (the fighting cue); `spines` adds dark spines along it.
 */
function arm(
  sh: XY,
  elbow: XY,
  wrist: XY,
  t: number,
  C: number,
  o: { wrap?: boolean; spines?: number } = {},
) {
  const dx = wrist[0] - elbow[0];
  const dy = wrist[1] - elbow[1];
  const l = Math.hypot(dx, dy);
  const [ux, uy] = [dx / l, dy / l];
  // n: across the club, towards the strike face (the side facing forward).
  const s = ux >= 0 ? 1 : -1;
  const [nx, ny] = [-uy * s, ux * s];
  const hx = wrist[0] + ux * C * 0.5;
  const hy = wrist[1] + uy * C * 0.5;
  const ang = rd((Math.atan2(uy, ux) * 180) / Math.PI);
  const at = (u: number, n: number): XY => [rd(hx + ux * u + nx * n), rd(hy + uy * u + ny * n)];
  const face = at(C * 0.15, C * 0.5);
  const out: Prim[] = [
    ca('base', sh[0], sh[1], elbow[0], elbow[1], R(t), R(t * 0.85)),
    sub(ca('base', elbow[0], elbow[1], wrist[0], wrist[1], R(t * 1.05), R(t * 0.8)), 0.5),
  ];
  const n = o.spines ?? 0;
  if (n > 0) {
    // Spines on the inner (lower) edge of the femur, pointing back towards the elbow.
    const pts: XY[] = [];
    for (let i = 0; i < n; i++) {
      const f = 0.3 + (0.5 * i) / Math.max(1, n - 1);
      pts.push([rd(elbow[0] + dx * f - nx * t * 0.7), rd(elbow[1] + dy * f - ny * t * 0.7)]);
    }
    const back = (Math.atan2(-uy - ny * 0.9, -ux - nx * 0.9) * 180) / Math.PI;
    out.push(...claws('extra', pts, rd(t * 1.5), rd(back), 0.25));
  }
  if (o.wrap) out.push(...wraps('accent', elbow, wrist, t, { n: 2, from: 0.45, to: 0.8 }));
  out.push(
    sub(el('extra', rd(hx), rd(hy), rd(C * 0.95), rd(C * 0.7), ang), 0.55),
    sub(el('accent', face[0], face[1], rd(C * 0.75), R(C * 0.4), ang), 0.45),
    lw(
      `M${at(-C * 0.5, -C * 0.35).join(' ')}Q${at(-C * 0.15, C * 0.05).join(' ')} ${at(-C * 0.4, C * 0.3).join(' ')}`,
      0.6,
    ),
  );
  return out;
}

/** A wedge-shaped mantis head: crown, cheek, a pale lichen face plate and dark mandibles. */
function head(x: number, y: number, s: number): Prim[] {
  return [
    po(
      'base',
      x - s * 0.85,
      y - s * 0.2,
      x - s * 0.45,
      y - s * 0.85,
      x + s * 0.7,
      y - s * 0.8,
      x + s * 0.85,
      y + s * 0.1,
      x + s * 0.3,
      y + s * 0.85,
      x - s * 0.2,
      y + s * 0.6,
    ),
    sub(
      po(
        'second',
        x - s * 0.05,
        y + s * 0.05,
        x + s * 0.72,
        y + s * 0.0,
        x + s * 0.36,
        y + s * 0.78,
        x + s * 0.02,
        y + s * 0.58,
      ),
      0.45,
    ),
    sub(
      lf('extra', rd(x + s * 0.2), rd(y + s * 0.62), rd(x + s * 0.52), rd(y + s * 1.05), R(s * 0.32), 0.2),
      0.4,
    ),
  ];
}

/** Segment seams across a tube at the given fractions of its centre line. */
function seams(pts: T, at: number[]): Prim[] {
  return at.map((f) => {
    const i = Math.min(pts.length - 2, Math.floor(f * (pts.length - 1)));
    const u = f * (pts.length - 1) - i;
    const [x0, y0, r0] = pts[i] as [number, number, number];
    const [x1, y1, r1] = pts[i + 1] as [number, number, number];
    const x = x0 + (x1 - x0) * u;
    const y = y0 + (y1 - y0) * u;
    const r = (r0 + (r1 - r0) * u) * 0.92;
    const l = Math.hypot(x1 - x0, y1 - y0) || 1;
    const nx = -(y1 - y0) / l;
    const ny = (x1 - x0) / l;
    return lw(`M${rd(x + nx * r)} ${rd(y + ny * r)}L${rd(x - nx * r)} ${rd(y - ny * r)}`, 0.5);
  });
}

interface Mantis {
  id: string;
  cls: SizeClass;
  k?: number;
  dx?: number;
  abd: T;
  th: T;
  hd: [number, number, number];
  /** Walking legs (near; the far pair is offset back): hip, knee, foot. */
  legs: XY[][];
  lr: number;
  arms: { near: [XY, XY, XY]; far: [XY, XY, XY]; t: number; C: number; spines?: number; wrap?: boolean };
  E: number;
  /** Wings behind the thorax (pads or the raised flash). */
  wings?: Prim[];
  /** Extra prims on the thorax: knots, a thorny crest. */
  knots?: Prim[];
  brow?: boolean;
  anatomy: AnatomyTag[];
  seed: number;
  hook: string;
}

function mantis(o: Mantis) {
  const [hx, hy, s] = o.hd;
  const far = (pts: XY[]) => pts.map(([x, y], i) => [x + 14, i === pts.length - 1 ? y : y - 6] as XY);
  const [tx0, ty0] = o.th[0] as [number, number, number];
  const [tx1, ty1] = o.th[o.th.length - 1] as [number, number, number];
  const e1: XY = [rd(hx - s * 0.25), rd(hy - s * 0.5)];
  const e2: XY = [rd(hx + s * 0.42), rd(hy - s * 0.52)];
  const pieces: ArtPiece[] = [
    ...(o.wings ? [px('wings', 'wingF', 0.3, chitin, ...o.wings)] : []),
    px('armF', 'armF', 0.5, chitin, ...arm(...o.arms.far, o.arms.t * 0.9, o.arms.C * 0.9)),
    pc('legsF', 'legBF', 1, ...o.legs.flatMap((p) => jointLeg('extra', far(p), o.lr))),
    px(
      'abdomen',
      'tail1',
      1.5,
      { ...chitin, marking: lichen(o.seed) },
      pa('base', tube(o.abd)),
      ...seams(o.abd, [0.25, 0.5, 0.75]),
    ),
    px(
      'thorax',
      'body',
      3,
      { ...chitin, marking: lichen(o.seed + 2) },
      pa('base', tube(o.th)),
      ...(o.knots ?? []),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...o.legs.flatMap((p) => jointLeg('base', p, o.lr + 0.6, { hook: 'extra', knees: true })),
    ),
    px('head', 'head', 5, chitin, ...head(hx, hy, s), ...(o.brow ? scarBrow('extra', e2, o.E * 0.42) : [])),
    px(
      'clubs',
      'armN',
      6,
      { ...chitin, role: 'hook' },
      ...arm(...o.arms.near, o.arms.t, o.arms.C, { wrap: o.arms.wrap, spines: o.arms.spines }),
    ),
  ];
  return form({
    id: o.id,
    family,
    plan: 'mantid',
    cls: o.cls,
    palette,
    surface: 'chitin',
    pieces,
    eyes: { style: 'compound', at: [e1, e2], size: o.E, iris: 'accent' },
    head: [hx, hy],
    mouth: [rd(hx + s * 0.35), rd(hy + s * 0.8)],
    center: [(tx0 + tx1) / 2, (ty0 + ty1) / 2],
    k: o.k ?? 1,
    dx: o.dx ?? 0,
    batch,
    motion: motion('sway', 'strike', 0.45, 0.025),
    anatomy: o.anatomy,
    hook: o.hook,
  });
}

/** Short bark wing pads lying flat along the back, with a vein. */
const pads = (x: number, y: number, tx: number, ty: number, w: number): Prim[] => [
  lf('base', x, y, tx, ty, w, -0.1),
  sub(
    lf(
      'second',
      rd(x + (tx - x) * 0.3),
      rd(y + (ty - y) * 0.3 - 2),
      rd(x + (tx - x) * 0.85),
      rd(y + (ty - y) * 0.85 - 2),
      R(w * 0.55),
      -0.1,
    ),
    0.4,
  ),
  lw(`M${x} ${y}L${rd(x + (tx - x) * 0.85)} ${rd(y + (ty - y) * 0.85)}`, 0.6),
];

/**
 * The flash: the lichen forewing lifted like a leaf, with its vein, and the rust hindwing fanned
 * open behind it with dark bands, a startle display.
 */
const flash = (root: XY, tip: XY, w: number): Prim[] => {
  const [x, y] = root;
  const [tx, ty] = tip;
  const fx = rd(x + (tx - x) * 0.92 + 26);
  const fy = rd(y + (ty - y) * 0.92 + 22);
  return [
    lf('accent', x, y, rd(tx - 30), rd(ty + 4), rd(w * 1.15), 0.25),
    sub(
      lf(
        'extra',
        rd(x + (tx - x) * 0.35 - 6),
        rd(y + (ty - y) * 0.35),
        rd(tx - 34),
        rd(ty + 8),
        R(w * 0.22),
        0.25,
      ),
      0.4,
    ),
    lf('second', x, y, fx, fy, w, -0.12),
    lw(
      `M${x} ${y}Q${rd((x + fx) / 2 + 6)} ${rd((y + fy) / 2 - 4)} ${rd(x + (fx - x) * 0.9)} ${rd(y + (fy - y) * 0.9)}`,
      0.7,
    ),
  ];
};

/** The nymph: wingless, big-headed, its abdomen curled up over its back, small clubs up in a guard. */
const twigjab = mantis({
  id: 'twigjab',
  cls: 's',
  dx: 0,
  abd: [
    [-8, -50, 13],
    [-40, -52, 14],
    [-66, -62, 12],
    [-82, -86, 10],
    [-84, -112, 8],
    [-72, -128, 6.5],
  ],
  th: [
    [-10, -50, 12],
    [12, -58, 11],
    [30, -76, 10],
  ],
  hd: [46, -98, 22],
  legs: [
    [
      [4, -56],
      [26, -92],
      [48, 0],
    ],
    [
      [-14, -52],
      [-40, -90],
      [-68, 0],
    ],
  ],
  lr: 5.6,
  arms: {
    near: [
      [30, -78],
      [42, -50],
      [64, -82],
    ],
    far: [
      [26, -80],
      [46, -58],
      [76, -98],
    ],
    t: 8,
    C: 19,
    wrap: true,
  },
  E: 24,
  brow: true,
  anatomy: ['legs', 'claws', 'jaws', 'hands'],
  seed: 3,
  hook: 'a wingless twig nymph, its abdomen curled up over its back, rust-faced club fists up in a guard',
});

/** Twigbrawl: long and level behind, the fore-body reared steeply, wrapped clubs high in a boxer's guard. */
const twigbrawl = mantis({
  id: 'twigbrawl',
  cls: 'm',
  dx: 0,
  abd: [
    [-16, -58, 14],
    [-56, -58, 15],
    [-94, -62, 12],
    [-120, -70, 8],
  ],
  th: [
    [-18, -58, 13],
    [2, -82, 12],
    [16, -114, 11],
  ],
  hd: [28, -134, 22],
  legs: [
    [
      [0, -66],
      [30, -102],
      [54, 0],
    ],
    [
      [-26, -60],
      [-58, -98],
      [-96, 0],
    ],
  ],
  lr: 6,
  arms: {
    near: [
      [16, -108],
      [40, -84],
      [60, -124],
    ],
    far: [
      [10, -110],
      [30, -94],
      [76, -140],
    ],
    t: 9,
    C: 23,
    wrap: true,
    spines: 2,
  },
  E: 24,
  wings: pads(-14, -74, -70, -72, 18),
  brow: true,
  anatomy: ['legs', 'claws', 'jaws', 'hands', 'wings'],
  seed: 5,
  hook: "the fore-body reared steeply, big wrapped club fists held high in a boxer's guard",
});

/** Twigmaul: long and low, thorny thorax, huge spined clubs raised overhead, the rust wing flash fanned open. */
const twigmaul = mantis({
  id: 'twigmaul',
  cls: 'l',
  dx: 0,
  abd: [
    [-20, -54, 16],
    [-60, -54, 17],
    [-96, -58, 13],
    [-120, -66, 9],
  ],
  th: [
    [-22, -54, 14],
    [10, -62, 14],
    [34, -82, 13],
  ],
  hd: [50, -100, 22],
  legs: [
    [
      [4, -60],
      [36, -100],
      [62, 0],
    ],
    [
      [-26, -54],
      [-62, -96],
      [-100, 0],
    ],
  ],
  lr: 6.6,
  arms: {
    near: [
      [34, -86],
      [46, -130],
      [76, -166],
    ],
    far: [
      [28, -88],
      [30, -138],
      [56, -184],
    ],
    t: 11,
    C: 28,
    wrap: true,
    spines: 3,
  },
  E: 24,
  wings: flash([-20, -72], [-96, -160], 46),
  knots: [
    ...claws(
      'extra',
      [
        [-6, -66],
        [14, -74],
      ],
      16,
      -100,
      0.2,
    ),
  ],
  brow: true,
  anatomy: ['legs', 'claws', 'jaws', 'hands', 'wings'],
  seed: 9,
  hook: 'huge spined club fists raised overhead and a rust wing flash fanned open over a thorny back',
});

/** A paddle leg: jointed, the shin flattened into a fringed oar. */
const paddle = (hip: XY, knee: XY, foot: XY, w: number): Prim[] => [
  ...jointLeg('base', [hip, knee, foot], 7, { knees: true }),
  sub(
    lf(
      'second',
      rd(knee[0] + (foot[0] - knee[0]) * 0.25),
      rd(knee[1] + (foot[1] - knee[1]) * 0.25),
      foot[0],
      foot[1] - 4,
      w,
      -0.2,
    ),
    0.45,
  ),
];

/** A breathing siphon filament: a tapered tube with segment rings. */
const siphon = (x0: number, y0: number, x1: number, y1: number): Prim[] => [
  ca('base', x0, y0, x1, y1, 7, 5.6),
  ...[0.4, 0.75].map((f) => {
    const x = x0 + (x1 - x0) * f;
    const y = y0 + (y1 - y0) * f;
    return lw(`M${rd(x - 6)} ${rd(y - 3)}L${rd(x + 6)} ${rd(y + 3)}`, 0.5);
  }),
];

/** The canal branch: a flat oval water scorpion, paddle legs, a two-filament siphon, small clubs raised. */
const twigwader = form({
  id: 'twigwader',
  family,
  plan: 'mantid',
  cls: 'l',
  palette: { ...palette, base: '#74755A', accent: '#3E98AC' },
  surface: 'chitin',
  batch,
  dx: 0,
  pieces: [
    px(
      'snorkel',
      'tail2',
      0.5,
      { surface: 'glossy' },
      ...siphon(-70, -50, -116, -110),
      ...siphon(-64, -46, -96, -118),
    ),
    px('armF', 'armF', 1, chitin, ...arm([50, -80], [70, -50], [88, -104], 8, 16)),
    pc(
      'legsF',
      'legBF',
      1.2,
      ...jointLeg(
        'extra',
        [
          [-10, -50],
          [-30, -82],
          [-52, -6],
        ],
        6,
      ),
      ...jointLeg(
        'extra',
        [
          [20, -54],
          [30, -84],
          [24, -6],
        ],
        6,
      ),
    ),
    px(
      'body',
      'body',
      2,
      { surface: 'chitin', marking: lichen(11) },
      el('base', -4, -62, 76, 30, -10),
      sub(lf('base', 54, -88, -76, -44, 44, -0.1), 0.5),
      lw('M52 -88Q-10 -70 -72 -46', 0.7),
      lw('M10 -78L-6 -96', 0.5),
      lw('M-30 -64L-44 -82', 0.5),
    ),
    pc(
      'legs',
      'legFN',
      3,
      ...paddle([-28, -48], [-56, -84], [-92, -4], 20),
      ...paddle([6, -52], [4, -88], [-14, -4], 18),
    ),
    px('head', 'head', 4, chitin, ...head(70, -94, 20), ...scarBrow('extra', [78, -105], 9)),
    px(
      'grabber',
      'armN',
      5,
      { ...chitin, role: 'hook' },
      ...arm([56, -86], [80, -52], [102, -112], 9, 19, { wrap: true }),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [65, -104],
      [78, -105],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [70, -94],
  mouth: [77, -78],
  center: [-4, -62],
  motion: motion('sway', 'strike', 0.35, 0.02),
  anatomy: ['legs', 'claws', 'jaws', 'tail'],
  hook: 'a flat oval water-scorpion body with small club forelegs raised and a two-filament breathing siphon',
});

export default {
  provenance: provenance('content/families/twigjab/brief.ts', batch, 3),
  arts: [twigjab, twigbrawl, twigmaul, twigwader],
} satisfies FormArtModule;
