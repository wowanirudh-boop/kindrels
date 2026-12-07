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
  pa,
  pc,
  po,
  provenance,
  px,
  scaleRows,
  sub,
} from '../../art/plans/kit';

const family = 'twigjab';
/** Leaf green, cream bands and face, red clubs (the fighting cue), dark moss shadow parts. */
const palette = { base: '#7DAA48', second: '#EDE6B0', accent: '#D04A35', extra: '#3E5A2A' } as const;
type XY = [number, number];
const chitin = { surface: 'chitin' } as const;

/** A raptorial foreleg: coxa down to the elbow, forearm up, a red club knob with a cream strike face. */
function arm(sh: XY, elbow: XY, wrist: XY, t: number, C: number, rot: number): Prim[] {
  return [
    ca('base', sh[0], sh[1], elbow[0], elbow[1], t, t * 0.85),
    sub(ca('base', elbow[0], elbow[1], wrist[0], wrist[1], t * 0.8, t * 0.95), 0.5),
    ...claws(
      'second',
      [
        [elbow[0] + (wrist[0] - elbow[0]) * 0.35 - 4, elbow[1] + (wrist[1] - elbow[1]) * 0.35],
        [elbow[0] + (wrist[0] - elbow[0]) * 0.6 - 4, elbow[1] + (wrist[1] - elbow[1]) * 0.6],
      ],
      10,
      180,
      0.3,
    ),
    sub(el('accent', wrist[0], wrist[1], C, C * 0.82, rot), 0.55),
    sub(el('second', wrist[0] + C * 0.42, wrist[1] - C * 0.18, C * 0.42, C * 0.36, rot), 0.4),
    lw(
      `M${wrist[0] - C * 0.7} ${wrist[1] + C * 0.2}Q${wrist[0] - C * 0.1} ${wrist[1] + C * 0.6} ${wrist[0] + C * 0.5} ${wrist[1] + C * 0.4}`,
      0.6,
    ),
  ];
}

/** A triangular mantis head: wide crown, cream face plate, mandibles, two antennae. */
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
  armor?: Prim[];
  anatomy: AnatomyTag[];
}

function mantis(o: Mantis) {
  const [ax, ay, arx, ary, arot] = o.abd;
  const [x1, y1, x2, y2, r1, r2] = o.th;
  const [hx, hy, s] = o.hd;
  const far = (pts: XY[]) => pts.map(([x, y], i) => [x + 14, i === pts.length - 1 ? y : y - 4] as XY);
  const pieces: ArtPiece[] = [
    px('armF', 'armF', 0.5, chitin, ...arm(...o.arms.far, o.arms.t * 0.9, o.arms.C * 0.92, -20)),
    pc('legsF', 'legBF', 1, ...o.legs.flatMap((p) => jointLeg('base', far(p), o.lr))),
    ...(o.wings ? [px('wings', 'wingF', 2, { surface: 'glossy' }, ...o.wings)] : []),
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
    px('clubs', 'armN', 6, { ...chitin, role: 'hook' }, ...arm(...o.arms.near, o.arms.t, o.arms.C, -30)),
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
    hook: 'red knobbed club fists on the raptorial forelegs, held up in a guard',
  });
}

const twigjab = mantis({
  id: 'twigjab',
  cls: 's',
  k: 1.05,
  abd: [-52, -88, 44, 24, 20],
  th: [-10, -92, 10, -142, 17, 13],
  hd: [26, -170, 32],
  legs: [
    [
      [-4, -92],
      [10, -54],
      [20, -6],
    ],
    [
      [-18, -88],
      [-46, -54],
      [-60, -6],
    ],
  ],
  lr: 6.5,
  arms: {
    near: [
      [12, -136],
      [40, -104],
      [62, -140],
    ],
    far: [
      [6, -138],
      [30, -116],
      [78, -168],
    ],
    t: 8,
    C: 17,
  },
  E: 26,
  anatomy: ['legs', 'claws', 'jaws', 'hands'],
});

/** Leaf wing covers over the abdomen with a midrib and veins. */
const wings = (x: number, y: number, tx: number, ty: number, w: number): Prim[] => [
  lf('base', x, y, tx, ty, w, -6),
  lw(`M${x} ${y}Q${(x + tx) / 2} ${(y + ty) / 2 - 4} ${tx} ${ty}`, 0.7),
  lw(`M${x + (tx - x) * 0.35} ${y + (ty - y) * 0.35}l${-12} ${-14}`, 0.5),
  lw(`M${x + (tx - x) * 0.6} ${y + (ty - y) * 0.6}l${-12} ${-12}`, 0.5),
  lw(`M${x + (tx - x) * 0.45} ${y + (ty - y) * 0.45}l${-6} ${14}`, 0.5),
];

const twigbrawl = mantis({
  id: 'twigbrawl',
  cls: 'm',
  k: 0.9,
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
      [74, -164],
    ],
    far: [
      [10, -164],
      [40, -136],
      [94, -184],
    ],
    t: 9,
    C: 21,
  },
  E: 26,
  wings: wings(-6, -140, -118, -110, 40),
  anatomy: ['legs', 'claws', 'jaws', 'hands', 'wings'],
});

const twigmaul = mantis({
  id: 'twigmaul',
  cls: 'l',
  k: 0.9,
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
      [82, -144],
    ],
    far: [
      [10, -144],
      [46, -120],
      [100, -170],
    ],
    t: 11,
    C: 28,
  },
  E: 26,
  wings: wings(-12, -126, -124, -96, 44),
  armor: scaleRows('base', 2, -124, 30, 34, 3, 14, { to: 'down', rim: 3 }),
  anatomy: ['legs', 'claws', 'jaws', 'hands', 'wings'],
});

/** The canal branch: a flat water scorpion, head raised, a long snorkel tail, paddle legs. */
const paddle = (hip: XY, knee: XY, foot: XY, w: number, near: boolean): Prim[] => [
  ...jointLeg('base', [hip, knee, foot], near ? 7 : 6.5, near ? { knees: true } : {}),
  sub(
    lf(
      'base',
      knee[0] + (foot[0] - knee[0]) * 0.2,
      knee[1] + (foot[1] - knee[1]) * 0.2,
      foot[0],
      foot[1] - 4,
      w,
      -5,
    ),
    0.45,
  ),
  lw(
    `M${knee[0] + (foot[0] - knee[0]) * 0.3} ${knee[1] + (foot[1] - knee[1]) * 0.3}L${foot[0] - (foot[0] - knee[0]) * 0.12} ${foot[1] - 8}`,
    0.5,
  ),
];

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
      pa('extra', 'M-84 -50Q-110 -72 -118 -150Q-118 -158 -111 -158Q-106 -156 -106 -150Q-100 -86 -76 -62Z'),
    ),
    pc(
      'legsF',
      'legBF',
      1,
      ...paddle([-14, -52], [-36, -90], [-66, -8], 15, false),
      ...paddle([10, -54], [8, -86], [-6, -8], 13, false),
    ),
    px(
      'armF',
      'armF',
      1,
      chitin,
      ca('base', 46, -66, 66, -36, 7, 6),
      sub(ca('base', 66, -36, 100, -76, 6.5, 7), 0.5),
      sub(el('accent', 102, -80, 10, 8, -40), 0.5),
    ),
    px(
      'body',
      'body',
      2,
      { surface: 'chitin', belly: { fill: 'second', depth: 0.16 } },
      el('base', -14, -46, 80, 22, -6),
      sub(lf('base', 40, -64, -92, -40, 34, -4), 0.5),
      lw('M38 -64Q-26 -54 -90 -40', 0.7),
      lw('M14 -56l-10 -10', 0.5),
      lw('M-20 -50l-10 -10', 0.5),
      lw('M-54 -44l-10 -10', 0.5),
    ),
    pc(
      'legs',
      'legFN',
      3,
      ...paddle([-24, -40], [-50, -82], [-92, -6], 17, true),
      ...paddle([4, -44], [-2, -82], [-26, -6], 15, true),
    ),
    px(
      'head',
      'head',
      4,
      chitin,
      el('base', 72, -76, 22, 16, -28),
      sub(po('second', 80, -68, 98, -82, 94, -58), 0.45),
      ca('base', 66, -90, 58, -114, 6, 5.5),
    ),
    px(
      'grabber',
      'armN',
      5,
      { ...chitin, role: 'hook' },
      ca('base', 58, -60, 84, -24, 8, 7),
      sub(ca('base', 84, -24, 118, -66, 7.5, 8.5), 0.5),
      ...claws(
        'second',
        [
          [94, -38],
          [106, -50],
        ],
        10,
        200,
        0.3,
      ),
      sub(el('accent', 120, -70, 13, 10, -40), 0.55),
      sub(el('second', 125, -74, 7, 6, -40), 0.4),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [66, -84],
      [84, -88],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [72, -76],
  mouth: [94, -64],
  center: [-14, -46],
  k: 0.95,
  batch: 'P14',
  motion: motion('sway', 'strike', 0.35, 0.02),
  anatomy: ['legs', 'claws', 'jaws', 'tail'],
  hook: 'raptorial forelegs with small red knobs on a flat water-scorpion body with a long breathing snorkel',
});

export default {
  provenance: provenance('content/families/twigjab/brief.ts', 'P14', 1),
  arts: [twigjab, twigbrawl, twigmaul, twigwader],
} satisfies FormArtModule;
