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
 * A raptorial smashing foreleg folded like a mantis's "7": a stout coxa from the shoulder down
 * to the elbow, a thick femur up to the knuckle, and the tibia folded back down along the femur's
 * front, ending in a hooked spine. The knuckle swells into a dark knotted-wood club with a rust
 * strike face on its leading side (`face`: degrees, 0 forward, -90 up, 90 down). With `wrap`, two
 * rust wraps bind the femur (the fighting cue); `spines` adds dark spines along its front edge.
 */
function arm(
  sh: XY,
  elbow: XY,
  knuckle: XY,
  t: number,
  C: number,
  o: { wrap?: boolean; spines?: number; face?: number } = {},
) {
  const [dx, dy] = [knuckle[0] - elbow[0], knuckle[1] - elbow[1]];
  const l = Math.hypot(dx, dy) || 1;
  const [ux, uy] = [dx / l, dy / l];
  // f: the femur's front (ventral) side, the side facing forward.
  let [fx, fy] = [-uy, ux];
  if (fx < 0) [fx, fy] = [-fx, -fy];
  const P = (along: number, front: number): XY => [
    rd(elbow[0] + ux * along + fx * front),
    rd(elbow[1] + uy * along + fy * front),
  ];
  const tibEnd = P(l * 0.3, t * 1.5);
  const ang = rd((Math.atan2(uy, ux) * 180) / Math.PI);
  const fa = ((o.face ?? -30) * Math.PI) / 180;
  const club: XY = [rd(knuckle[0] + ux * C * 0.15), rd(knuckle[1] + uy * C * 0.15)];
  const face: XY = [rd(club[0] + Math.cos(fa) * C * 0.5), rd(club[1] + Math.sin(fa) * C * 0.5)];
  const out: Prim[] = [
    ca('base', sh[0], sh[1], elbow[0], elbow[1], R(t * 0.9), R(t * 0.8)),
    sub(ca('base', elbow[0], elbow[1], knuckle[0], knuckle[1], R(t * 0.95), R(t * 1.15)), 0.5),
  ];
  const n = o.spines ?? 0;
  if (n > 0) {
    const pts: XY[] = [];
    for (let i = 0; i < n; i++) pts.push(P(l * (0.25 + (0.4 * i) / Math.max(1, n - 1)), t * 0.9));
    out.push(
      ...claws(
        'extra',
        pts,
        rd(t * 1.3),
        rd((Math.atan2(fy - uy * 0.8, fx - ux * 0.8) * 180) / Math.PI),
        0.15,
      ),
    );
  }
  if (o.wrap) out.push(...wraps('accent', elbow, knuckle, t * 1.05, { n: 2, from: 0.22, to: 0.5 }));
  out.push(
    // The folded tibia down the femur's front, with its hooked tip.
    sub(
      ca(
        'base',
        knuckle[0] + fx * t * 0.6,
        knuckle[1] + fy * t * 0.6,
        tibEnd[0],
        tibEnd[1],
        R(t * 0.8),
        R(t * 0.6),
      ),
      0.45,
    ),
    ...claws(
      'extra',
      [tibEnd],
      rd(t * 1.6),
      rd((Math.atan2(-uy + fy * 0.6, -ux + fx * 0.6) * 180) / Math.PI),
      -0.3,
    ),
    sub(el('extra', club[0], club[1], R(C * 0.62), R(C * 0.52), ang), 0.55),
    sub(el('accent', face[0], face[1], R(C * 0.22), R(C * 0.42), rd((fa * 180) / Math.PI)), 0.45),
    lw(
      `M${rd(club[0] - ux * C * 0.3 - fx * C * 0.35)} ${rd(club[1] - uy * C * 0.3 - fy * C * 0.35)}Q${rd(club[0] - ux * C * 0.05)} ${rd(club[1] - uy * C * 0.05)} ${rd(club[0] - ux * C * 0.3 + fx * C * 0.35)} ${rd(club[1] - uy * C * 0.3 + fy * C * 0.35)}`,
      0.7,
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
      lf(
        'extra',
        rd(x + s * 0.2),
        rd(y + s * 0.62),
        rd(x + s * 0.52),
        rd(y + s * 1.05),
        rd(Math.max(10, s * 0.5)),
        0.2,
      ),
      0.4,
    ),
  ];
}

/**
 * Fighting: a heavy frowning brow ridge over the near eye, sloping down to the front, with a
 * scar nick across it.
 */
function brow(e: XY, E: number): Prim[] {
  const r = E / 2;
  return [
    sub(
      ca('base', rd(e[0] - r * 1.1), rd(e[1] - r * 1.25), rd(e[0] + r * 0.95), rd(e[1] - r * 0.6), 6.4, 5.2),
      0.5,
    ),
    lw(`M${rd(e[0] - r * 0.1)} ${rd(e[1] - r * 1.45)}L${rd(e[0] + r * 0.25)} ${rd(e[1] - r * 0.55)}`, 1.2),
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
  arms: {
    near: [XY, XY, XY];
    far: [XY, XY, XY];
    t: number;
    C: number;
    spines?: number;
    wrap?: boolean;
    face?: number;
  };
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
  const far = (pts: XY[]) => pts.map(([x, y], i) => [x + 14, i >= pts.length - 2 ? y - 4 : y - 6] as XY);
  const [tx0, ty0] = o.th[0] as [number, number, number];
  const [tx1, ty1] = o.th[o.th.length - 1] as [number, number, number];
  const e1: XY = [rd(hx - s * 0.25), rd(hy - s * 0.5)];
  const e2: XY = [rd(hx + s * 0.42), rd(hy - s * 0.52)];
  const pieces: ArtPiece[] = [
    ...(o.wings ? [px('wings', 'wingF', 0.3, chitin, ...o.wings)] : []),
    px(
      'armF',
      'armF',
      0.5,
      chitin,
      ...arm(...o.arms.far, o.arms.t * 0.9, o.arms.C * 0.9, { face: o.arms.face }),
    ),
    pc('legsF', 'legBF', 1, ...o.legs.flatMap((p) => jointLeg('base', far(p), o.lr))),
    px(
      'abdomen',
      'tail1',
      1.5,
      { ...chitin, marking: lichen(o.seed), belly: { fill: 'second', depth: 0.3 } },
      pa('base', tube(o.abd)),
      ...seams(o.abd, [0.25, 0.5, 0.75]),
    ),
    px(
      'thorax',
      'body',
      3,
      { ...chitin, belly: { fill: 'second', depth: 0.3 } },
      pa('base', tube(o.th)),
      ...(o.knots ?? []),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...o.legs.flatMap((p) => jointLeg('base', p, o.lr + 0.6, { hook: 'extra', knees: true })),
    ),
    px('head', 'head', 5, chitin, ...head(hx, hy, s), ...(o.brow ? brow(e2, o.E) : [])),
    px(
      'clubs',
      'armN',
      6,
      { ...chitin, role: 'hook' },
      ...arm(...o.arms.near, o.arms.t, o.arms.C, {
        wrap: o.arms.wrap,
        spines: o.arms.spines,
        face: o.arms.face,
      }),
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
  k: 1.05,
  abd: [
    [-6, -44, 14],
    [-34, -44, 16],
    [-58, -52, 14],
    [-74, -72, 11],
    [-76, -98, 8.5],
    [-64, -116, 6.5],
  ],
  th: [
    [-8, -44, 13],
    [12, -54, 12.5],
    [26, -72, 11.5],
  ],
  hd: [38, -94, 26],
  legs: [
    [
      [4, -48],
      [28, -80],
      [46, -12],
      [58, -6],
    ],
    [
      [-12, -44],
      [-42, -78],
      [-66, -12],
      [-80, -6],
    ],
  ],
  lr: 5,
  arms: {
    near: [
      [28, -66],
      [50, -54],
      [68, -92],
    ],
    far: [
      [24, -70],
      [48, -64],
      [84, -84],
    ],
    t: 8,
    C: 24,
    wrap: true,
    face: -20,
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
    [-14, -54, 16],
    [-50, -52, 18],
    [-86, -56, 14],
    [-112, -64, 9],
  ],
  th: [
    [-16, -54, 15],
    [0, -78, 14],
    [12, -108, 12],
  ],
  hd: [22, -128, 24],
  legs: [
    [
      [0, -58],
      [30, -92],
      [54, -12],
      [68, -4],
    ],
    [
      [-26, -54],
      [-60, -90],
      [-90, -12],
      [-104, -4],
    ],
  ],
  lr: 5,
  arms: {
    near: [
      [16, -98],
      [44, -86],
      [62, -136],
    ],
    far: [
      [10, -102],
      [40, -96],
      [80, -118],
    ],
    t: 9,
    C: 28,
    wrap: true,
    spines: 2,
    face: -20,
  },
  E: 24,
  wings: pads(-12, -70, -68, -68, 20),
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
    [-18, -48, 18],
    [-50, -46, 20],
    [-80, -50, 15],
    [-104, -58, 10],
  ],
  th: [
    [-20, -48, 17],
    [10, -56, 16],
    [32, -76, 14],
  ],
  hd: [40, -104, 24],
  legs: [
    [
      [6, -52],
      [42, -92],
      [66, -12],
      [80, -4],
    ],
    [
      [-24, -46],
      [-60, -88],
      [-88, -12],
      [-102, -4],
    ],
  ],
  lr: 5.2,
  arms: {
    near: [
      [36, -80],
      [74, -78],
      [92, -160],
    ],
    far: [
      [30, -84],
      [60, -92],
      [66, -178],
    ],
    t: 11,
    C: 34,
    wrap: true,
    spines: 3,
    face: 60,
  },
  E: 24,
  wings: flash([-14, -66], [-82, -150], 46),
  knots: [
    ...claws(
      'extra',
      [
        [-2, -70],
        [16, -76],
        [30, -88],
      ],
      18,
      -110,
      0.15,
    ),
  ],
  brow: true,
  anatomy: ['legs', 'claws', 'jaws', 'hands', 'wings'],
  seed: 9,
  hook: 'huge spined club fists raised overhead and a rust wing flash fanned open over a thorny back',
});

/** A paddle leg: jointed, the shin flattened into a fringed oar. */
const paddle = (hip: XY, knee: XY, foot: XY, w: number): Prim[] => [
  ...jointLeg('base', [hip, knee, foot], 5.6, { knees: true }),
  sub(
    lf(
      'base',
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
      ...siphon(-44, -56, -88, -116),
      ...siphon(-40, -50, -98, -102),
    ),
    px('armF', 'armF', 1, chitin, ...arm([50, -82], [66, -64], [82, -116], 8, 18, { face: -20 })),
    pc(
      'legsF',
      'legBF',
      1.2,
      ...jointLeg(
        'base',
        [
          [-6, -52],
          [-34, -86],
          [-62, -8],
        ],
        5,
      ),
      ...jointLeg(
        'base',
        [
          [22, -56],
          [40, -88],
          [44, -8],
        ],
        5,
      ),
    ),
    px(
      'body',
      'body',
      2,
      { surface: 'chitin', marking: lichen(11), belly: { fill: 'second', depth: 0.28 } },
      el('base', 4, -60, 54, 28, -12),
      sub(lf('base', 50, -80, -46, -46, 36, -0.1), 0.5),
      lw('M48 -80Q2 -66 -42 -48', 0.7),
      lw('M14 -74L2 -90', 0.5),
      lw('M-14 -62L-26 -78', 0.5),
    ),
    pc(
      'legs',
      'legFN',
      3,
      ...paddle([-18, -50], [-50, -80], [-80, -8], 22),
      ...jointLeg(
        'base',
        [
          [10, -50],
          [24, -86],
          [30, -6],
        ],
        5.6,
        { hook: 'extra', knees: true },
      ),
    ),
    px('head', 'head', 4, chitin, ...head(70, -94, 20), ...brow([78, -105], 20)),
    px(
      'grabber',
      'armN',
      5,
      { ...chitin, role: 'hook' },
      ...arm([56, -86], [76, -60], [94, -112], 9, 20, { wrap: true, face: -20 }),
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
