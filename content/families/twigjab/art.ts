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
} from '../../art/plans/kit';

const family = 'twigjab';
/** Bark brown, lichen grey-green mottling, rust strike faces (the fighting cue), dark knotted wood. */
const palette = { base: '#7A5A3C', second: '#A9B48C', accent: '#C4572E', extra: '#3E2C1E' } as const;
type XY = [number, number];
type T = [number, number, number][];
const chitin = { surface: 'chitin' } as const;
const lichen = (seed: number) => ({ kind: 'dapples', fill: 'second', n: 6, size: 0.5, seed }) as const;
const rd = (v: number) => Math.round(v * 10) / 10;

/**
 * A raptorial smashing foreleg: a thin bark-brown coxa down to the elbow, the forearm up, and the
 * last segment swollen into a dark knotted-wood hammer club with a rust strike face at the front,
 * a knot ring at the joint and the folded dactyl spine hooking down in front.
 */
function arm(sh: XY, elbow: XY, wrist: XY, t: number, C: number): Prim[] {
  const dx = wrist[0] - elbow[0];
  const dy = wrist[1] - elbow[1];
  const l = Math.hypot(dx, dy);
  const ux = dx / l;
  const uy = dy / l;
  // n: across the club, towards the strike face (forward).
  const nx = -uy;
  const ny = ux;
  const hx = wrist[0] + ux * C * 0.6;
  const hy = wrist[1] + uy * C * 0.6;
  const ang = rd((Math.atan2(uy, ux) * 180) / Math.PI);
  const at = (u: number, n: number): XY => [rd(hx + ux * u + nx * n), rd(hy + uy * u + ny * n)];
  const face = at(C * 0.05, C * 0.42);
  const spine = at(C * 0.7, C * 0.35);
  const knot = at(-C * 0.2, -C * 0.22);
  return [
    ca('base', sh[0], sh[1], elbow[0], elbow[1], t, t * 0.85),
    sub(ca('base', elbow[0], elbow[1], wrist[0], wrist[1], t * 0.8, t * 0.95), 0.5),
    sub(el('extra', rd(hx), rd(hy), rd(C * 0.9), rd(C * 0.64), ang), 0.55),
    sub(el('accent', face[0], face[1], rd(C * 0.7), rd(Math.max(6.5, C * 0.42)), ang), 0.45),
    sub(el('extra', knot[0], knot[1], rd(Math.max(5.5, C * 0.24)), rd(Math.max(5.5, C * 0.2)), ang), 0.4),
    lw(
      `M${at(-C * 0.75, -C * 0.4).join(' ')}Q${at(-C * 0.95, 0).join(' ')} ${at(-C * 0.75, C * 0.4).join(' ')}`,
      0.6,
    ),
    ...claws(
      'second',
      [spine],
      rd(C * 1.0),
      rd((Math.atan2(-uy + ny * 0.6, -ux + nx * 0.6) * 180) / Math.PI),
      0.35,
    ),
  ];
}

/** A long cone-crowned stick-mantis head: a pointed crown, a lichen face plate, a forward antenna. */
function head(x: number, y: number, s: number): Prim[] {
  return [
    ca('base', x + s * 0.3, y - s * 0.55, x + s * 1.5, y - s * 1.5, 5.5, 5),
    po(
      'base',
      x - s * 0.7,
      y - s * 0.45,
      x - s * 0.35,
      y - s * 1.7,
      x + s * 0.9,
      y - s * 0.6,
      x + s * 0.35,
      y + s * 0.75,
      x - s * 0.1,
      y + s * 0.8,
    ),
    sub(
      po(
        'second',
        x - s * 0.2,
        y + s * 0.05,
        x + s * 0.6,
        y - s * 0.05,
        x + s * 0.3,
        y + s * 0.72,
        x + s * 0.02,
        y + s * 0.74,
      ),
      0.45,
    ),
  ];
}

interface Stick {
  id: string;
  cls: SizeClass;
  k?: number;
  dx?: number;
  /** Abdomen and thorax centre lines as [x, y, radius] points (thin twig tubes). */
  abd: T;
  th: T;
  hd: [number, number, number];
  /** Walking legs (near; the far pair is offset): hip, high knee, foot. */
  legs: XY[][];
  lr: number;
  arms: { near: [XY, XY, XY]; far: [XY, XY, XY]; t: number; C: number };
  E: number;
  wings?: Prim[];
  /** Bark knots and lichen tufts on the thorax (sub-parts). */
  knots?: Prim[];
  anatomy: AnatomyTag[];
  seed: number;
}

/** Segment seams across a twig tube at the given fractions of its centre line. */
function seams(pts: T, at: number[]): Prim[] {
  return at.map((f) => {
    const i = Math.min(pts.length - 2, Math.floor(f * (pts.length - 1)));
    const u = f * (pts.length - 1) - i;
    const [x0, y0, r0] = pts[i] as [number, number, number];
    const [x1, y1, r1] = pts[i + 1] as [number, number, number];
    const x = x0 + (x1 - x0) * u;
    const y = y0 + (y1 - y0) * u;
    const r = r0 + (r1 - r0) * u;
    const l = Math.hypot(x1 - x0, y1 - y0) || 1;
    const nx = -(y1 - y0) / l;
    const ny = (x1 - x0) / l;
    return lw(`M${rd(x + nx * r)} ${rd(y + ny * r)}L${rd(x - nx * r)} ${rd(y - ny * r)}`, 0.5);
  });
}

function stick(o: Stick) {
  const [hx, hy, s] = o.hd;
  const far = (pts: XY[]) => pts.map(([x, y], i) => [x + 12, i === pts.length - 1 ? y : y - 4] as XY);
  const [tx0, ty0] = o.th[0] as [number, number, number];
  const [tx1, ty1] = o.th[o.th.length - 1] as [number, number, number];
  const pieces: ArtPiece[] = [
    px('armF', 'armF', 0.5, chitin, ...arm(...o.arms.far, o.arms.t * 0.92, o.arms.C * 0.9)),
    pc('legsF', 'legBF', 1, ...o.legs.flatMap((p) => jointLeg('base', far(p), o.lr))),
    px(
      'abdomen',
      'tail1',
      1.5,
      { ...chitin, marking: lichen(o.seed) },
      pa('base', tube(o.abd)),
      ...seams(o.abd, [0.25, 0.5, 0.75]),
    ),
    ...(o.wings ? [px('wings', 'wingF', 1.8, { ...chitin, marking: lichen(o.seed + 1) }, ...o.wings)] : []),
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
      ...o.legs.flatMap((p) => jointLeg('base', p, o.lr + 0.5, { hook: 'extra', knees: true })),
    ),
    px('head', 'head', 5, chitin, ...head(hx, hy, s)),
    px('clubs', 'armN', 6, { ...chitin, role: 'hook' }, ...arm(...o.arms.near, o.arms.t, o.arms.C)),
  ];
  return form({
    id: o.id,
    family,
    plan: 'mantid',
    cls: o.cls,
    palette,
    surface: 'chitin',
    pieces,
    eyes: {
      style: 'compound',
      at: [
        [hx - s * 0.3, hy - s * 0.42],
        [hx + s * 0.5, hy - s * 0.5],
      ],
      size: o.E,
      iris: 'accent',
    },
    head: [hx, hy],
    mouth: [hx + s * 0.25, hy + s * 0.7],
    center: [(tx0 + tx1) / 2, (ty0 + ty1) / 2],
    k: o.k ?? 1,
    dx: o.dx ?? 0,
    batch: 'P14',
    motion: motion('sway', 'strike', 0.45, 0.025),
    anatomy: o.anatomy,
    hook: 'thin twig forelegs ending in dark knotted-wood hammer clubs with rust strike faces',
  });
}

/** A knot in the bark: a dark boss with a ring seam. */
const knot = (x: number, y: number, r: number): Prim[] => [sub(el('extra', x, y, r, r * 0.8), 0.45)];

/** Short bark wing pads lying flat along the back, with a vein. */
const pads = (x: number, y: number, tx: number, ty: number, w: number): Prim[] => [
  sub(lf('base', x, y, tx, ty, w, -2), 0.5),
  lw(`M${x} ${y}L${rd(x + (tx - x) * 0.85)} ${rd(y + (ty - y) * 0.85)}`, 0.6),
];

/** The nymph: a wingless twig with its thin abdomen curled up over its back, small clubs low and forward. */
const twigjab = stick({
  id: 'twigjab',
  cls: 's',
  abd: [
    [-14, -66, 9],
    [-44, -64, 10],
    [-72, -70, 9],
    [-92, -86, 8],
    [-98, -108, 7],
    [-88, -126, 6],
  ],
  th: [
    [-18, -66, 8],
    [14, -72, 7],
    [44, -82, 7],
  ],
  hd: [58, -92, 17],
  legs: [
    [
      [6, -70],
      [24, -108],
      [44, -4],
    ],
    [
      [-12, -66],
      [-36, -104],
      [-66, -4],
    ],
  ],
  lr: 5.5,
  arms: {
    near: [
      [42, -82],
      [60, -58],
      [78, -80],
    ],
    far: [
      [36, -84],
      [52, -66],
      [88, -90],
    ],
    t: 7,
    C: 16,
  },
  E: 22,
  anatomy: ['legs', 'claws', 'jaws', 'hands'],
  seed: 3,
});

/** Twigbrawl: stretched out, the fore-body raised, short bark wing pads, bigger clubs up in a guard. */
const twigbrawl = stick({
  id: 'twigbrawl',
  cls: 'm',
  abd: [
    [-18, -74, 11],
    [-56, -72, 12],
    [-96, -72, 10],
    [-126, -80, 7],
  ],
  th: [
    [-20, -74, 9],
    [12, -88, 8],
    [38, -108, 8],
  ],
  hd: [50, -122, 19],
  legs: [
    [
      [2, -82],
      [24, -128],
      [46, -4],
    ],
    [
      [-22, -76],
      [-50, -122],
      [-86, -4],
    ],
  ],
  lr: 6,
  arms: {
    near: [
      [36, -104],
      [64, -80],
      [80, -112],
    ],
    far: [
      [30, -106],
      [52, -90],
      [94, -124],
    ],
    t: 8,
    C: 20,
  },
  E: 22,
  wings: pads(-12, -86, -64, -84, 15),
  anatomy: ['legs', 'claws', 'jaws', 'hands', 'wings'],
  seed: 5,
});

/** Twigmaul: long and low along the branch, knotted thorax, huge clubs raised high to hammer down. */
const twigmaul = stick({
  id: 'twigmaul',
  cls: 'l',
  abd: [
    [-24, -62, 13],
    [-62, -58, 14],
    [-98, -60, 11],
    [-122, -70, 8],
  ],
  th: [
    [-26, -62, 11],
    [10, -66, 10],
    [44, -74, 10],
  ],
  hd: [58, -86, 21],
  legs: [
    [
      [4, -68],
      [30, -104],
      [54, -4],
    ],
    [
      [-24, -62],
      [-56, -102],
      [-94, -4],
    ],
  ],
  lr: 7,
  arms: {
    near: [
      [40, -78],
      [52, -124],
      [86, -146],
    ],
    far: [
      [34, -80],
      [30, -126],
      [62, -156],
    ],
    t: 10,
    C: 28,
  },
  E: 24,
  wings: pads(-16, -72, -92, -72, 18),
  knots: [...knot(-8, -70, 8), ...knot(26, -76, 7)],
  anatomy: ['legs', 'claws', 'jaws', 'hands', 'wings'],
  seed: 9,
});

/** A paddle leg: jointed, the shin flattened into a fringed oar. */
const paddle = (hip: XY, knee: XY, foot: XY, w: number): Prim[] => [
  ...jointLeg('base', [hip, knee, foot], 7, { knees: true }),
  sub(
    lf(
      'base',
      rd(knee[0] + (foot[0] - knee[0]) * 0.2),
      rd(knee[1] + (foot[1] - knee[1]) * 0.2),
      foot[0],
      foot[1] - 4,
      w,
      -5,
    ),
    0.45,
  ),
  lw(
    `M${rd(knee[0] + (foot[0] - knee[0]) * 0.3)} ${rd(knee[1] + (foot[1] - knee[1]) * 0.3)}L${rd(foot[0] - (foot[0] - knee[0]) * 0.12)} ${foot[1] - 8}`,
    0.5,
  ),
];

/** A breathing siphon filament: a thin tapered tube with segment rings. */
const siphon = (x0: number, y0: number, x1: number, y1: number): Prim[] => [
  ca('extra', x0, y0, x1, y1, 6, 5.5),
  ...[0.3, 0.55, 0.8].map((f) => {
    const x = x0 + (x1 - x0) * f;
    const y = y0 + (y1 - y0) * f;
    return lw(`M${rd(x - 5)} ${rd(y - 3)}L${rd(x + 5)} ${rd(y + 3)}`, 0.5);
  }),
];

/** The canal branch: a flat oval water scorpion, two paddle legs, a two-filament siphon. */
const twigwader = form({
  id: 'twigwader',
  family,
  plan: 'mantid',
  cls: 'l',
  palette: { ...palette, base: '#6E5E44', extra: '#3A2E22' },
  surface: 'chitin',
  pieces: [
    px(
      'snorkel',
      'tail2',
      0.5,
      { surface: 'glossy' },
      ...siphon(-68, -52, -104, -100),
      ...siphon(-64, -48, -88, -108),
    ),
    px('armF', 'armF', 1, chitin, ...arm([42, -90], [60, -56], [80, -112], 7, 15)),
    px(
      'body',
      'body',
      2,
      { surface: 'chitin', belly: { fill: 'second', depth: 0.14 } },
      el('base', -4, -66, 72, 28, -16),
      sub(lf('base', 52, -98, -72, -44, 40, -2), 0.5),
      lw('M50 -98Q-8 -76 -70 -44', 0.7),
      ...[24, -8, -40].map((x) => lw(`M${x} ${rd(-98 + (50 - x) * 0.43)}l-12 -12`, 0.5)),
      ...[24, -8, -40].map((x) => lw(`M${x} ${rd(-98 + (50 - x) * 0.43)}l-4 13`, 0.5)),
    ),
    pc(
      'legs',
      'legFN',
      3,
      ...paddle([-26, -50], [-52, -86], [-84, -6], 18),
      ...paddle([6, -58], [0, -90], [-16, -6], 16),
    ),
    px(
      'head',
      'head',
      4,
      chitin,
      el('base', 70, -110, 24, 17, -30),
      sub(po('second', 78, -102, 96, -116, 92, -92), 0.45),
      ca('base', 64, -124, 54, -148, 6, 5.5),
    ),
    px('grabber', 'armN', 5, { ...chitin, role: 'hook' }, ...arm([54, -94], [78, -56], [98, -120], 8, 17)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [64, -118],
      [82, -122],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [70, -110],
  mouth: [92, -98],
  center: [-4, -66],
  k: 1.0,
  batch: 'P14',
  motion: motion('sway', 'strike', 0.35, 0.02),
  anatomy: ['legs', 'claws', 'jaws', 'tail'],
  hook: 'a flat oval water-scorpion body with small club forelegs raised and a two-filament breathing siphon',
});

export default {
  provenance: provenance('content/families/twigjab/brief.ts', 'P14', 2),
  arts: [twigjab, twigbrawl, twigmaul, twigwader],
} satisfies FormArtModule;
