import type { AnatomyTag, ArtPiece, FormArtModule, Prim, SizeClass } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  jointLeg,
  lf,
  ln,
  lw,
  motion,
  pc,
  po,
  provenance,
  px,
  scaleRows,
  sub,
} from '../../art/plans/kit';

const family = 'twigjab';
/** Leaf green, cream bands and face, rust-red strike faces (the fighting cue), dark moss parts. */
const palette = { base: '#7DAA48', second: '#EDE6B0', accent: '#D04A35', extra: '#3E5A2A' } as const;
type XY = [number, number];
const chitin = { surface: 'chitin' } as const;
const rd = (v: number) => Math.round(v * 10) / 10;

/**
 * A raptorial smashing foreleg: coxa down to the elbow, the forearm up, and the last segment
 * swollen into a green hammer heel (as a mantis-shrimp dactyl club) with a rust strike face at the
 * front, a ring seam at the joint and the folded dactyl spine hooking down in front.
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
  return [
    ca('base', sh[0], sh[1], elbow[0], elbow[1], t, t * 0.85),
    sub(ca('base', elbow[0], elbow[1], wrist[0], wrist[1], t * 0.8, t * 0.95), 0.5),
    lw(
      `M${rd(elbow[0] + dx * 0.5 - nx * t)} ${rd(elbow[1] + dy * 0.5 - ny * t)}L${rd(elbow[0] + dx * 0.5 + nx * t)} ${rd(elbow[1] + dy * 0.5 + ny * t)}`,
      0.5,
    ),
    sub(el('base', rd(hx), rd(hy), rd(C * 0.9), rd(C * 0.64), ang), 0.55),
    sub(el('accent', face[0], face[1], rd(C * 0.7), rd(Math.max(6.5, C * 0.42)), ang), 0.45),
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

/** A triangular mantis head: wide crown, cream face plate, mandibles, an antenna. */
function head(x: number, y: number, s: number): Prim[] {
  return [
    ca('base', x - s * 0.2, y - s * 0.5, x - s * 0.9, y - s * 1.6, 6.5, 6),
    po(
      'base',
      x - s * 0.9,
      y - s * 0.55,
      x + s * 0.9,
      y - s * 0.7,
      x + s * 0.3,
      y + s * 0.75,
      x - s * 0.1,
      y + s * 0.8,
    ),
    sub(
      po(
        'second',
        x - s * 0.25,
        y + s * 0.05,
        x + s * 0.55,
        y - s * 0.05,
        x + s * 0.25,
        y + s * 0.72,
        x - s * 0.02,
        y + s * 0.74,
      ),
      0.45,
    ),
    ln(`M${x + s * 0.12} ${y + s * 0.45}L${x + s * 0.3} ${y + s * 0.62}`),
  ];
}

interface Mantis {
  /** The pre-fix path offset (kit `legacyOffset`), kept so the reviewed art renders as before. */
  legacyOffset?: boolean;
  id: string;
  cls: SizeClass;
  k: number;
  dx?: number;
  abd: [number, number, number, number, number];
  th: [number, number, number, number, number, number];
  hd: [number, number, number];
  /** Walking legs (near; the far pair is offset), leg radius. */
  legs: XY[][];
  lr: number;
  arms: { near: [XY, XY, XY]; far: [XY, XY, XY]; t: number; C: number };
  E: number;
  wings?: Prim[];
  /** Wing buds on the nymph's thorax (sub-parts of the thorax). */
  buds?: Prim[];
  armor?: Prim[];
  anatomy: AnatomyTag[];
}

function mantis(o: Mantis) {
  const [ax, ay, arx, ary, arot] = o.abd;
  const [x1, y1, x2, y2, r1, r2] = o.th;
  const [hx, hy, s] = o.hd;
  const far = (pts: XY[]) => pts.map(([x, y], i) => [x + 14, i === pts.length - 1 ? y : y - 4] as XY);
  const pieces: ArtPiece[] = [
    px('armF', 'armF', 0.5, chitin, ...arm(...o.arms.far, o.arms.t * 0.9, o.arms.C * 0.9)),
    ...(o.wings ? [px('wings', 'wingF', 0.8, { surface: 'glossy' }, ...o.wings)] : []),
    pc('legsF', 'legBF', 1, ...o.legs.flatMap((p) => jointLeg('base', far(p), o.lr))),
    px(
      'abdomen',
      'tail1',
      1.5,
      { ...chitin, marking: { kind: 'bands', fill: 'second', n: 4, size: 0.15, angle: 90 - arot } },
      el('base', ax, ay, arx, ary, arot),
      sub(lf('base', ax - arx * 0.8, ay - ary * 0.5, ax - arx * 1.25, ay - ary * 1.3, 12, 2), 0.45),
    ),
    px(
      'thorax',
      'body',
      3,
      chitin,
      ca('base', x1, y1, x2, y2, r1, r2),
      sub(
        el('second', x1 + (x2 - x1) * 0.35 + r1 * 0.35, y1 + (y2 - y1) * 0.35, r1 * 0.45, r1 * 0.9, 20),
        0.45,
      ),
      ...(o.buds ?? []),
      ...(o.armor ?? []),
      ...[0.3, 0.62].map((f) => {
        const x = x1 + (x2 - x1) * f;
        const y = y1 + (y2 - y1) * f;
        return lw(`M${x - r1 * 0.9} ${y + 3}Q${x} ${y + 8} ${x + r1 * 0.9} ${y + 1}`, 0.6);
      }),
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
    legacyOffset: o.legacyOffset,
    family,
    plan: 'mantid',
    cls: o.cls,
    palette,
    surface: 'chitin',
    pieces,
    eyes: {
      style: 'compound',
      at: [
        [hx - s * 0.5, hy - s * 0.42],
        [hx + s * 0.55, hy - s * 0.52],
      ],
      size: o.E,
      iris: 'accent',
    },
    head: [hx, hy],
    mouth: [hx + s * 0.2, hy + s * 0.7],
    center: [(x1 + x2) / 2, (y1 + y2) / 2],
    k: o.k,
    dx: o.dx ?? 0,
    batch: 'P14',
    motion: motion('sway', 'strike', 0.45, 0.025),
    anatomy: o.anatomy,
    hook: 'raptorial forelegs swollen into green hammer clubs with rust strike faces, held up in a guard',
  });
}

/** The nymph: a big head, a short upturned abdomen and two wing buds on the thorax. */
const twigjab = mantis({
  id: 'twigjab',
  cls: 's',
  k: 0.98,
  abd: [-40, -98, 34, 20, -28],
  th: [-6, -86, 10, -132, 16, 13],
  hd: [26, -166, 40],
  legs: [
    [
      [-2, -86],
      [14, -52],
      [24, -6],
    ],
    [
      [-14, -84],
      [-40, -52],
      [-54, -6],
    ],
  ],
  lr: 6.5,
  arms: {
    near: [
      [12, -126],
      [40, -96],
      [56, -126],
    ],
    far: [
      [6, -128],
      [30, -108],
      [72, -142],
    ],
    t: 8,
    C: 18,
  },
  E: 30,
  buds: [
    sub(lf('base', -6, -124, -36, -112, 16, -4), 0.45),
    sub(lf('extra', -2, -116, -28, -100, 13, -4), 0.45),
  ],
  anatomy: ['legs', 'claws', 'jaws', 'hands'],
});

/** Leaf wing covers with a midrib and veins. */
const wings = (
  x: number,
  y: number,
  tx: number,
  ty: number,
  w: number,
  fill: 'base' | 'second' = 'base',
): Prim[] => [
  sub(lf(fill, x, y, tx, ty, w, -6), 0.5),
  lw(`M${x} ${y}Q${(x + tx) / 2} ${(y + ty) / 2 - 4} ${tx} ${ty}`, 0.7),
  lw(`M${rd(x + (tx - x) * 0.4)} ${rd(y + (ty - y) * 0.4)}l-12 -10`, 0.5),
  lw(`M${rd(x + (tx - x) * 0.65)} ${rd(y + (ty - y) * 0.65)}l-10 -10`, 0.5),
];

/** Twigbrawl: wings half-raised in a threat display, the cream hind wing fanned behind. */
const twigbrawl = mantis({
  id: 'twigbrawl',
  legacyOffset: true,
  cls: 'm',
  k: 0.9,
  dx: 4,
  abd: [-62, -100, 62, 24, 14],
  th: [-10, -104, 14, -170, 18, 14],
  hd: [32, -196, 30],
  legs: [
    [
      [-4, -104],
      [16, -60],
      [30, -6],
    ],
    [
      [-20, -100],
      [-58, -62],
      [-80, -6],
    ],
  ],
  lr: 7,
  arms: {
    near: [
      [16, -162],
      [50, -122],
      [70, -162],
    ],
    far: [
      [10, -164],
      [40, -136],
      [88, -182],
    ],
    t: 9,
    C: 23,
  },
  E: 26,
  wings: [...wings(-4, -150, -96, -232, 50, 'second'), ...wings(0, -146, -116, -196, 40)],
  anatomy: ['legs', 'claws', 'jaws', 'hands', 'wings'],
});

const twigmaul = mantis({
  id: 'twigmaul',
  cls: 'l',
  k: 0.88,
  dx: 0,
  abd: [-66, -86, 60, 30, 8],
  th: [-10, -96, 14, -150, 30, 24],
  hd: [34, -180, 30],
  legs: [
    [
      [-2, -90],
      [24, -54],
      [40, -6],
    ],
    [
      [-24, -88],
      [-66, -54],
      [-92, -6],
    ],
  ],
  lr: 8,
  arms: {
    near: [
      [18, -138],
      [58, -98],
      [78, -142],
    ],
    far: [
      [10, -144],
      [46, -120],
      [92, -168],
    ],
    t: 11,
    C: 29,
  },
  E: 26,
  wings: wings(-12, -126, -124, -96, 44),
  armor: scaleRows('base', 2, -124, 30, 34, 3, 14, { to: 'down', rim: 3 }),
  anatomy: ['legs', 'claws', 'jaws', 'hands', 'wings'],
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
  palette: { ...palette, base: '#6B8F5E', extra: '#3E5A4A' },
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
  provenance: provenance('content/families/twigjab/brief.ts', 'P14', 1),
  arts: [twigjab, twigbrawl, twigmaul, twigwader],
} satisfies FormArtModule;
