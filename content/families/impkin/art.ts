import type { ArtPiece, EyeSpec, FormArtModule, MotionProfile, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  type PieceOpts,
  pa,
  pc,
  po,
  provenance,
  px,
  rr,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'impkin';
type XY = [number, number];
type S = 'base' | 'second' | 'accent' | 'extra';
type Pal = { base: string; second: string; accent: string; extra: string };
const fur = { surface: 'fur' } as const;

interface Ape {
  id: string;
  cls: 's' | 'm';
  palette: Pal;
  body: [number, number, number, number, number];
  head: [number, number, number];
  arm: [XY, XY, XY];
  armT: number;
  leg: [XY, XY, XY];
  tail: [number, number, number][];
  /** Slot of the tail tuft (null: no tuft) and of the cheek fur. */
  tuft: S | null;
  cheek: S;
  eyes: Partial<EyeSpec>;
  tailOpts?: PieceOpts;
  bodyOpts?: PieceOpts;
  /** Extra prims on the tail, the body, the head and the near arm. */
  onTail?: Prim[];
  onHead?: Prim[];
  onArm?: Prim[];
  /** The near arm is raised with a fist (drawn in onArm) instead of a planted hand. */
  raised?: boolean;
  /** Far arm pose (default: the near arm shifted back). */
  armF?: [XY, XY, XY];
  /** Branch pieces (the new feature). */
  more?: ArtPiece[];
  /** Limb overrides for branches that leave the hunched pose (prims of armF, arm, legsF, legs). */
  armFP?: Prim[];
  armP?: Prim[];
  legFP?: Prim[];
  legP?: Prim[];
  motion: MotionProfile;
  hook: string;
  k?: number;
  dx?: number;
}

/** A furred limb: haunch or upper arm, shin or forearm, and a hand or foot with toe seams. */
const lim = (h: XY, k: XY, a: XY, t: number, haunch: boolean, foot: S = 'base') =>
  limb({
    hip: h,
    knee: k,
    ankle: a,
    thigh: t,
    shin: t * 0.78,
    fill: 'base',
    foot: 'paw',
    footFill: foot,
    toes: 3,
    haunch,
  });

/** A long arm: upper arm, elbow, forearm and a hand planted on its knuckles, with finger seams. */
const armL = (s: XY, e: XY, w: XY, t: number, hand = true): Prim[] => {
  const h = Math.max(6.5, t * 0.62);
  const seams = [0.95, 1.35, 1.75].map((f) =>
    lw(`M${w[0] + t * f} ${-h * 1.85}Q${w[0] + t * f + 2} ${-h} ${w[0] + t * f} -1`, 0.7),
  );
  return [
    ca('base', s[0], s[1], e[0], e[1], t, t * 0.84),
    sub(ca('base', e[0], e[1], w[0], w[1], t * 0.84, t * 0.72), 0.45),
    sub(ci('base', e[0], e[1], t * 0.86), 0.45),
    ...(hand
      ? [
          sub(el('base', w[0] + t * 0.6, -h, t * 1.45, h), 0.5),
          sub(
            el('second', w[0] - t * 0.35, -h * 0.9, Math.max(5.5, t * 0.42), Math.max(5.5, h * 0.6), 20),
            0.4,
          ),
          ...seams,
        ]
      : []),
  ];
};

const off = ([x, y]: XY, dx: number, dy: number): XY => [x + dx, y + dy];

function ape(o: Ape) {
  const [hx, hy, r] = o.head;
  const [sh, elb, wr] = o.arm;
  const [hp, kn, an] = o.leg;
  const end = o.tail[o.tail.length - 1] as [number, number, number];
  const prev = o.tail[o.tail.length - 2] as [number, number, number];
  const tdx = end[0] - prev[0];
  const tdy = end[1] - prev[1];
  const tl = Math.hypot(tdx, tdy) || 1;
  const ux = tdx / tl;
  const uy = tdy / tl;
  const pieces: ArtPiece[] = [
    px(
      'tail',
      'tail1',
      1,
      { ...fur, ...o.tailOpts },
      pa('base', tube(o.tail)),
      ...(o.tuft
        ? [
            sub(
              el(o.tuft, end[0] + ux * 12, end[1] + uy * 12, 18, 14, (Math.atan2(uy, ux) * 180) / Math.PI),
              0.45,
            ),
            sub(
              lf(o.tuft, end[0] + ux * 16, end[1] + uy * 16, end[0] + ux * 46, end[1] + uy * 46, 22, 4),
              0.45,
            ),
          ]
        : []),
      ...(o.onTail ?? []),
    ),
    px(
      'armF',
      'armF',
      1,
      fur,
      ...(o.armFP ??
        (o.armF
          ? armL(o.armF[0], o.armF[1], o.armF[2], o.armT * 0.8)
          : armL(off(sh, -20, -4), off(elb, -20, -6), off(wr, -22, 0), o.armT * 0.9))),
    ),
    px(
      'legsF',
      'legBF',
      1,
      fur,
      ...(o.legFP ?? lim(off(hp, -16, -2), off(kn, -18, -2), off(an, -18, 0), 15, false)),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, ...o.bodyOpts },
      el('base', ...o.body),
      sub(
        tuft(
          'base',
          [o.body[0] - o.body[2] * 0.7, o.body[1] + o.body[3] * 0.4],
          [o.body[0] - o.body[2] * 1.1, o.body[1] + o.body[3] * 0.75],
          3,
          26,
        ),
        0.45,
      ),
    ),
    px('legs', 'legBN', 4, fur, ...(o.legP ?? lim(hp, kn, an, 17, true, 'second'))),
    px('arm', 'armN', 5, fur, ...(o.armP ?? armL(sh, elb, wr, o.armT, !o.raised)), ...(o.onArm ?? [])),
    px(
      'head',
      'head',
      6,
      fur,
      ci('base', hx, hy, r),
      sub(tuft('base', [hx - r * 0.15, hy - r * 0.8], [hx - r * 0.45, hy - r * 1.3], 3, r * 0.8), 0.45),
      sub(tuft(o.cheek, [hx - r * 0.05, hy + r * 0.35], [hx - r * 0.7, hy + r * 1.05], 4, r * 1.05), 0.45),
      sub(el('second', hx + r * 0.42, hy + r * 0.04, r * 0.6, r * 0.72, -6), 0.5),
      ...muzzle('second', hx + r * 0.78, hy + r * 0.46, r * 0.36, r * 0.28, { rot: -8 }),
      ...(o.onHead ?? []),
    ),
    pc(
      'ear',
      'earN',
      7,
      el('base', hx - r * 0.42, hy - r * 0.08, r * 0.28, r * 0.34),
      mk(el('second', hx - r * 0.4, hy - r * 0.06, r * 0.17, r * 0.22)),
    ),
    ...(o.more ?? []),
  ];
  return form({
    id: o.id,
    family,
    plan: 'climber',
    cls: o.cls,
    palette: o.palette,
    surface: 'fur',
    pieces: pieces.filter((p) => p.prims.length > 0),
    eyes: {
      style: 'round',
      at: [
        [hx + r * 0.3, hy - r * 0.1],
        [hx + r * 0.68, hy - r * 0.13],
      ],
      size: r * 0.58,
      ...o.eyes,
    },
    head: [hx, hy],
    mouth: [hx + r * 1.05, hy + r * 0.5],
    center: [o.body[0], o.body[1]],
    motion: o.motion,
    anatomy: ['legs', 'tail', 'hands', 'jaws'],
    hook: o.hook,
    batch: 'p04',
    k: o.k,
    dx: o.dx,
  });
}

const grey = '#B9B2AC';
const rose = '#C8625D';
const mo = motion('sway', 'pounce', 0.45, 0.03);

/** The base hunched pose, shared (with changes) by several branches. */
const hunch = {
  body: [-6, -104, 58, 46, -24] as [number, number, number, number, number],
  head: [62, -150, 36] as [number, number, number],
  arm: [
    [44, -122],
    [76, -78],
    [62, -20],
  ] as [XY, XY, XY],
  armT: 12,
  leg: [
    [-26, -72],
    [-50, -44],
    [-40, -14],
  ] as [XY, XY, XY],
};

const impkin = ape({
  id: 'impkin',
  cls: 's',
  palette: { base: grey, second: rose, accent: '#F1ECE4', extra: '#6F6660' },
  ...hunch,
  tail: [
    [-52, -100, 11],
    [-92, -114, 10],
    [-112, -150, 9],
    [-98, -184, 8],
    [-70, -190, 7],
  ],
  tuft: 'accent',
  cheek: 'accent',
  eyes: { iris: 'extra' },
  tailOpts: { role: 'hook' },
  motion: mo,
  hook: 'a long curling tail with a cream tuft, a bare rose face and cream cheek fur',
  k: 0.98,
  dx: 6,
});

/** A free arm (not planted): upper arm, elbow and forearm (the forearm in `fore`). */
const armU = (s: XY, e: XY, w: XY, t: number, fore: S = 'base'): Prim[] => [
  ca('base', s[0], s[1], e[0], e[1], t, t * 0.84),
  sub(ca(fore, e[0], e[1], w[0], w[1], t * 0.84, t * 0.72), 0.45),
  sub(ci('base', e[0], e[1], t * 0.86), 0.45),
];

/** A crystal prism standing from (x, y): `deg` 0 points up, positive leans right. */
function prism(x: number, y: number, len: number, deg: number, w: number): Prim[] {
  const a = (deg * Math.PI) / 180;
  const [dx, dy] = [Math.sin(a), -Math.cos(a)];
  const [nx, ny] = [(Math.cos(a) * w) / 2, (Math.sin(a) * w) / 2];
  const P = (t: number, s: number): number[] => [
    Math.round(x + dx * len * t + nx * s),
    Math.round(y + dy * len * t + ny * s),
  ];
  return [
    sub(po('accent', ...P(0, -1), ...P(0.76, -1), ...P(1, 0), ...P(0.76, 1), ...P(0, 1)), 0.45),
    lw(`M${P(0.12, 0.1).join(' ')}L${P(0.9, 0.1).join(' ')}`, 0.6),
  ];
}

/** Impolith: seated cross-legged on a geode stone, hands on its knees, crystals rising behind it. */
const impolith = ape({
  id: 'impolith',
  cls: 'm',
  palette: { base: '#B3ACB0', second: rose, accent: '#8E6BD1', extra: '#9A9488' },
  body: [-4, -106, 42, 54, -4],
  head: [14, -180, 36],
  arm: [
    [16, -142],
    [24, -100],
    [52, -80],
  ],
  armT: 12,
  leg: [
    [0, -66],
    [50, -62],
    [6, -52],
  ],
  armP: [
    ...armU([16, -142], [24, -100], [50, -80], 12),
    sub(el('base', 58, -80, 13, 10, -10), 0.5),
    sub(ci('second', 60, -84, 6.5), 0.4),
  ],
  armFP: armU([-6, -142], [-2, -100], [30, -84], 10),
  legP: [
    sub(el('base', 20, -66, 38, 17, -3), 0.55),
    ca('base', 52, -62, 6, -54, 13, 11),
    sub(el('second', -4, -54, 15, 9, 8), 0.5),
  ],
  legFP: [],
  tail: [
    [-34, -82, 11],
    [-72, -82, 10],
    [-98, -66, 9],
    [-96, -46, 8],
    [-74, -42, 7],
  ],
  tuft: null,
  cheek: 'base',
  eyes: { style: 'sleepy', iris: 'accent', lid: 0.3 },
  onHead: [sub(po('accent', 22, -210, 28, -202, 22, -194, 16, -202), 0.4)],
  more: [
    px(
      'seat',
      'body',
      0.5,
      { surface: 'stone', role: 'feature' },
      po('extra', -80, 0, -86, -20, -66, -38, -22, -46, 40, -46, 72, -32, 82, 0),
      lw('M-80 -18Q0 -26 80 -16', 0.7),
      ...prism(-76, -34, 46, -42, 16),
      ...prism(-62, -42, 58, -18, 18),
      ...prism(72, -34, 40, 38, 15),
      ...prism(58, -44, 30, 14, 13),
    ),
    px(
      'geode',
      'crest',
      2,
      { surface: 'glossy', role: 'hook' },
      ...prism(-26, -150, 56, -52, 20),
      ...prism(-18, -168, 70, -28, 22),
      ...prism(-4, -190, 48, -8, 18),
    ),
  ],
  motion: motion('breathe', 'strike', 0.3, 0.025),
  hook: 'sits cross-legged and calm on a geode stone, violet crystals rising behind its shoulders',
  k: 0.92,
  dx: 4,
});

/** A clenched fist: knuckles forward under a gold pad, finger seams, a thumb across the front. */
const fist = (x: number, y: number, f: number) => [
  sub(rr('base', x, y, f * 1.7, f * 1.35, f * 0.4, -12), 0.5),
  sub(rr('accent', x + f * 0.55, y - f * 0.12, f * 0.55, f * 1.15, f * 0.22, -12), 0.45),
  lw(`M${x - f * 0.1} ${y - f * 0.42}L${x + f * 0.3} ${y - f * 0.5}`, 0.7),
  lw(`M${x - f * 0.1} ${y - f * 0.08}L${x + f * 0.3} ${y - f * 0.16}`, 0.7),
  lw(`M${x - f * 0.1} ${y + f * 0.26}L${x + f * 0.3} ${y + f * 0.18}`, 0.7),
  sub(ca('base', x - f * 0.5, y + f * 0.5, x + f * 0.2, y + f * 0.36, f * 0.24, f * 0.22), 0.45),
];

/** Cross seams of the cloth wraps along a forearm from e to w. */
const wraps = (e: XY, w: XY, t: number) =>
  [0.3, 0.55, 0.8].map((f) => {
    const [x, y] = [e[0] + (w[0] - e[0]) * f, e[1] + (w[1] - e[1]) * f];
    const l = Math.hypot(w[0] - e[0], w[1] - e[1]) || 1;
    const [nx, ny] = [(-(w[1] - e[1]) / l) * t * 0.7, ((w[0] - e[0]) / l) * t * 0.7];
    return lw(
      `M${Math.round(x - nx)} ${Math.round(y - ny)}L${Math.round(x + nx + 2)} ${Math.round(y + ny)}`,
      0.6,
    );
  });

/** A halo of light: a full ring of rays around the head. */
const halo = (x: number, y: number, R: number, n: number) => {
  const d: number[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i * Math.PI) / n;
    const rr = i % 2 ? R * 0.74 : R;
    d.push(Math.round(x + Math.cos(a) * rr), Math.round(y + Math.sin(a) * rr));
  }
  return po('accent', ...d);
};

/** Impugil: stands upright on two legs in a boxer's guard, wrapped forearms, a ring of light crest. */
const impugil = ape({
  id: 'impugil',
  cls: 'm',
  palette: { base: '#B4ADA8', second: rose, accent: '#F2C230', extra: '#F1ECE4' },
  body: [-4, -126, 34, 52, -6],
  head: [12, -198, 36],
  arm: [
    [16, -156],
    [38, -118],
    [66, -152],
  ],
  armT: 14,
  leg: [
    [6, -86],
    [32, -48],
    [28, -14],
  ],
  armP: [...armU([16, -156], [38, -118], [66, -152], 14, 'extra'), ...wraps([38, -118], [66, -152], 12)],
  armFP: [...armU([-2, -154], [44, -140], [84, -128], 12, 'extra'), ...fist(100, -130, 26)],
  legP: lim([6, -86], [32, -48], [28, -14], 17, true, 'second'),
  legFP: lim([-16, -86], [-36, -48], [-50, -14], 15, false),
  tail: [
    [-30, -104, 10],
    [-68, -112, 9],
    [-96, -96, 8],
    [-108, -70, 7],
    [-104, -46, 7],
  ],
  tuft: 'extra',
  cheek: 'extra',
  eyes: { style: 'stern', iris: 'accent' },
  onArm: fist(80, -164, 27),
  more: [px('crest', 'crest', 2, { surface: 'glossy', role: 'feature' }, halo(8, -202, 62, 14))],
  motion: motion('breathe', 'strike', 0.45, 0.03),
  hook: 'stands upright in a boxer guard, wrapped fists with gold knuckle pads, a ring of light round its head',
  k: 0.88,
  dx: 6,
});
// The fists are the hook: the near arm carries them.
(impugil.pieces.find((p) => p.id === 'arm') as ArtPiece).role = 'hook';

/** Frosted toxic quills fanning from the arched back: violet shafts with ice tips. */
function quills(cx: number, cy: number, rx: number, ry: number, angs: number[], len: number[]): Prim[] {
  return angs.flatMap((g, i) => {
    const a = (g * Math.PI) / 180;
    const [bx, by] = [cx + Math.cos(a) * rx * 0.8, cy + Math.sin(a) * ry * 0.8];
    const L = (len[i] ?? 36) + Math.max(rx, ry) * 0.2;
    const [tx, ty] = [bx + Math.cos(a) * L, by + Math.sin(a) * L];
    const m = 0.55;
    return [
      lf('accent', Math.round(bx), Math.round(by), Math.round(tx), Math.round(ty), 17),
      sub(
        lf(
          'extra',
          Math.round(bx + (tx - bx) * m),
          Math.round(by + (ty - by) * m),
          Math.round(tx),
          Math.round(ty),
          11,
        ),
        0.4,
      ),
    ];
  });
}

/** Imprime: hunched low with frosted toxic quills over its back and a long frosted tail curled on the ground. */
const imprime = ape({
  id: 'imprime',
  cls: 'm',
  palette: { base: '#A9B0A4', second: rose, accent: '#8A4FB0', extra: '#9FE0F0' },
  body: [-8, -84, 58, 48, -8],
  head: [62, -78, 33],
  arm: [
    [42, -88],
    [72, -58],
    [76, -20],
  ],
  armT: 12,
  leg: [
    [-36, -56],
    [-58, -36],
    [-48, -14],
  ],
  tail: [
    [-58, -62, 10],
    [-100, -50, 9],
    [-124, -28, 8],
    [-112, -10, 7],
    [-86, -13, 6],
    [-84, -32, 6],
  ],
  tuft: 'extra',
  cheek: 'extra',
  eyes: { iris: 'accent' },
  tailOpts: { role: 'feature' },
  bodyOpts: { marking: { kind: 'dapples', fill: 'accent', n: 4, size: 0.12, seed: 3 } },
  more: [
    px(
      'quills',
      'body',
      2.5,
      { surface: 'glossy', role: 'hook' },
      ...quills(-8, -84, 58, 48, [-170, -150, -130, -110, -90, -70, -50], [30, 40, 48, 52, 50, 44, 34]),
    ),
  ],
  motion: mo,
  hook: 'hunched low under frosted violet quills, its long frosted tail curled on the ground',
  k: 0.96,
  dx: 8,
});

/** A zigzag strip (spark arc) through points, `w` wide, with mitred joins. */
function zig(pts: XY[], w: number) {
  const l: number[] = [];
  const r: number[][] = [];
  pts.forEach(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)] as XY;
    const [bx, by] = pts[Math.min(pts.length - 1, i + 1)] as XY;
    const d = Math.hypot(bx - ax, by - ay) || 1;
    const nx = (-(by - ay) / d) * (w / 2);
    const ny = ((bx - ax) / d) * (w / 2);
    l.push(Math.round(x + nx), Math.round(y + ny));
    r.unshift([Math.round(x - nx), Math.round(y - ny)]);
  });
  return sub(po('extra', ...l, ...r.flat()), 0.4);
}

/** Impulsite: walks on four limbs on its knuckles under a faceted magnetite mantle; sparks crackle off its jagged tail. */
const impulsite = ape({
  id: 'impulsite',
  cls: 'm',
  palette: { base: '#B2ACA8', second: rose, accent: '#4A4E5A', extra: '#FFE14A' },
  body: [-16, -96, 68, 40, -6],
  head: [78, -96, 34],
  arm: [
    [42, -112],
    [70, -74],
    [62, -20],
  ],
  armT: 16,
  leg: [
    [-48, -66],
    [-70, -40],
    [-58, -14],
  ],
  tail: [
    [-74, -100, 10],
    [-104, -124, 9],
    [-92, -150, 8],
    [-120, -172, 7],
    [-108, -196, 6],
  ],
  tuft: 'extra',
  cheek: 'base',
  eyes: { iris: 'extra' },
  more: [
    px(
      'mantle',
      'body',
      5.5,
      { surface: 'stone', role: 'hook' },
      po(
        'accent',
        -66,
        -112,
        -52,
        -146,
        -14,
        -168,
        26,
        -170,
        56,
        -150,
        64,
        -122,
        46,
        -110,
        8,
        -118,
        -30,
        -106,
      ),
      lw('M-14 -166L-6 -122', 0.7),
      lw('M26 -168L22 -120', 0.7),
      lw('M-50 -144L-30 -110', 0.7),
      lw('M54 -150L46 -114', 0.7),
    ),
    px(
      'sparks',
      'tail2',
      2,
      { surface: 'glossy', role: 'feature' },
      zig(
        [
          [-108, -138],
          [-126, -142],
          [-120, -156],
          [-140, -162],
        ],
        13,
      ),
      zig(
        [
          [-100, -170],
          [-84, -178],
          [-92, -190],
          [-74, -198],
        ],
        13,
      ),
    ),
  ],
  motion: motion('sway', 'slam', 0.5, 0.03),
  hook: 'walks on its knuckles under a faceted magnetite mantle, sparks crackling off its jagged tail',
  k: 0.92,
  dx: 4,
});

/** Impshade: slinks low under a ragged hooded cloak of sooty fur, hooked claws reaching. */
const impshade = ape({
  id: 'impshade',
  cls: 'm',
  palette: { base: '#7C7682', second: '#E58C84', accent: '#3A3550', extra: '#C2367A' },
  body: [-14, -60, 68, 30, -2],
  head: [82, -70, 34],
  arm: [
    [50, -70],
    [84, -50],
    [100, -18],
  ],
  armT: 12,
  leg: [
    [-48, -50],
    [-74, -30],
    [-62, -12],
  ],
  tail: [
    [-74, -62, 9],
    [-102, -84, 8],
    [-108, -120, 7],
    [-94, -152, 6],
    [-68, -162, 5],
  ],
  tuft: 'accent',
  cheek: 'base',
  eyes: { style: 'slit', iris: 'extra' },
  onHead: [sub(el('accent', 96, -76, 26, 12, -4), 0.4)],
  more: [
    px(
      'cloak',
      'body',
      5.6,
      { surface: 'fur', role: 'hook' },
      po(
        'accent',
        ...[84, -104, 56, -112, 20, -102, -20, -96, -46, -86, -52, -70, -40, -76, -32, -56, -18, -70],
        ...[-4, -50, 10, -66, 24, -48, 38, -64, 52, -60, 62, -80, 74, -98],
      ),
      lw('M30 -104Q14 -80 4 -58', 0.6),
      lw('M-14 -96Q-28 -80 -30 -62', 0.6),
    ),
    px(
      'hood',
      'head',
      6.5,
      { surface: 'fur', role: 'feature' },
      po('accent', 54, -90, 60, -104, 78, -112, 100, -108, 114, -94, 96, -92, 78, -98, 64, -84),
    ),
    px(
      'claws',
      'armN',
      6,
      { surface: 'glossy', role: 'feature' },
      ...claws(
        'accent',
        [
          [112, -20],
          [108, -14],
          [104, -8],
        ],
        26,
        -18,
        0.6,
      ),
    ),
  ],
  motion: motion('breathe', 'pounce', 0.5, 0.03),
  hook: 'slinks low under a ragged hooded cape of sooty fur, its tail raised in a hook over its back',
  k: 0.92,
  dx: -8,
});

/** An ember flame lock: a teardrop with a red core. */
const flame = (x1: number, y1: number, x2: number, y2: number, w: number) => [
  sub(lf('accent', x1, y1, x2, y2, w, 6), 0.45),
  sub(lf('extra', x1, y1, x1 + (x2 - x1) * 0.6, y1 + (y2 - y1) * 0.6, w * 0.6, 3), 0.4),
];

/** Impcinder: leaps up and forward, arms reaching, a flame mane streaming back from crown and shoulders. */
const impcinder = ape({
  id: 'impcinder',
  cls: 'm',
  palette: { base: '#BDB4AE', second: rose, accent: '#FF7A2A', extra: '#C8402E' },
  body: [-4, -128, 60, 42, -28],
  head: [62, -180, 36],
  arm: [
    [40, -150],
    [80, -158],
    [108, -186],
  ],
  armT: 12,
  leg: [
    [-36, -110],
    [-60, -70],
    [-86, -26],
  ],
  armP: [...armU([40, -150], [80, -156], [106, -184], 12), sub(el('base', 112, -190, 14, 10, -45), 0.5)],
  armFP: [...armU([24, -154], [60, -178], [80, -210], 10), sub(el('base', 84, -216, 12, 9, -55), 0.5)],
  legP: lim([-36, -110], [-60, -70], [-86, -26], 17, true, 'second'),
  legFP: lim([-22, -112], [4, -86], [-26, -72], 14, false),
  tail: [
    [-50, -118, 10],
    [-86, -112, 9],
    [-112, -128, 8],
    [-118, -158, 7],
  ],
  tuft: 'base',
  cheek: 'accent',
  eyes: { iris: 'extra' },
  more: [
    px(
      'mane',
      'crest',
      2,
      { surface: 'glossy', role: 'hook' },
      ...flame(56, -208, 20, -254, 30),
      ...flame(42, -200, -12, -236, 30),
      ...flame(28, -184, -36, -204, 30),
      ...flame(12, -164, -50, -172, 28),
      ...flame(-6, -150, -62, -146, 26),
      ...flame(-24, -138, -70, -118, 22),
    ),
  ],
  motion: motion('breathe', 'pounce', 0.4, 0.03),
  hook: 'leaps up and forward, a flame mane streaming back from its crown and shoulders',
  k: 0.9,
  dx: 10,
});

export default {
  provenance: provenance('content/families/impkin/brief.ts', 'p04', 2),
  arts: growingStages(
    [impkin, impolith, impugil, imprime, impulsite, impshade, impcinder],
    ['impward', 0, 1, 3, 0, 'm'],
  ),
} satisfies FormArtModule;
