import type { ArtPiece, EyeSpec, FormArtModule, MotionProfile, Prim } from '../../../src/contracts/art';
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
      ...(o.armF
        ? armL(o.armF[0], o.armF[1], o.armF[2], o.armT * 0.8)
        : armL(off(sh, -20, -4), off(elb, -20, -6), off(wr, -22, 0), o.armT * 0.9)),
    ),
    px('legsF', 'legBF', 1, fur, ...lim(off(hp, -16, -2), off(kn, -18, -2), off(an, -18, 0), 15, false)),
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
    px('legs', 'legBN', 4, fur, ...lim(hp, kn, an, 17, true, 'second')),
    px('arm', 'armN', 5, fur, ...armL(sh, elb, wr, o.armT, !o.raised), ...(o.onArm ?? [])),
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
    pieces,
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

/** A geode: a stone half-shell with violet crystal prisms standing out of it. */
const geode = (x: number, y: number) => [
  el('extra', x, y, 26, 20, -10),
  sub(po('accent', x - 16, y - 4, x - 22, y - 30, x - 12, y - 40, x - 4, y - 8), 0.45),
  sub(po('accent', x - 6, y - 6, x - 4, y - 46, x + 8, y - 54, x + 12, y - 8), 0.45),
  sub(po('accent', x + 8, y - 4, x + 20, y - 30, x + 28, y - 26, x + 18, y + 2), 0.45),
  lw(`M${x - 22} ${y + 8}Q${x} ${y + 16} ${x + 22} ${y + 6}`, 0.6),
];

const impolith = ape({
  id: 'impolith',
  cls: 'm',
  palette: { base: '#B3ACB0', second: rose, accent: '#8E6BD1', extra: '#9A9488' },
  body: [-12, -98, 48, 58, -10],
  head: [24, -170, 36],
  arm: [
    [26, -126],
    [58, -84],
    [40, -20],
  ],
  armT: 12,
  leg: [
    [-14, -54],
    [30, -36],
    [14, -14],
  ],
  tail: [
    [-46, -70, 11],
    [-86, -84, 10],
    [-104, -122, 9],
    [-94, -160, 8],
  ],
  tuft: null,
  cheek: 'base',
  eyes: { style: 'sleepy', iris: 'accent', lid: 0.1 },
  more: [
    px('geode', 'tail2', 2, { surface: 'stone', role: 'hook' }, ...geode(-90, -176)),
    px(
      'shard',
      'body',
      5.5,
      { surface: 'stone', role: 'feature' },
      el('extra', -30, -150, 17, 11, -10),
      sub(po('accent', -42, -152, -48, -178, -38, -184, -34, -154), 0.45),
      sub(po('accent', -30, -154, -26, -190, -14, -184, -20, -150), 0.45),
    ),
  ],
  motion: motion('breathe', 'strike', 0.3, 0.025),
  hook: 'sits upright and calm; violet geode crystals grow from its tail tip, and a small cluster from one shoulder',
  k: 0.98,
  dx: 12,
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

/** A radiant crest: fur rays fanning behind the head. */
const rays = (x: number, y: number, r: number) => {
  const d: number[] = [];
  for (let i = 0; i <= 12; i++) {
    const a = ((-200 + (i * 160) / 12) * Math.PI) / 180;
    const rr = i % 2 ? r * 0.62 : r;
    d.push(Math.round(x + Math.cos(a) * rr), Math.round(y + Math.sin(a) * rr));
  }
  return po('accent', x, y, ...d);
};

const impugil = ape({
  id: 'impugil',
  cls: 'm',
  palette: { base: '#B4ADA8', second: rose, accent: '#F2C230', extra: '#F1ECE4' },
  body: [-14, -112, 54, 50, -36],
  head: [44, -168, 34],
  arm: [
    [36, -132],
    [58, -86],
    [90, -116],
  ],
  armT: 15,
  raised: true,
  armF: [
    [18, -136],
    [44, -88],
    [40, -20],
  ],
  leg: [
    [-30, -76],
    [-50, -44],
    [-40, -14],
  ],
  tail: [
    [-56, -96, 11],
    [-96, -96, 10],
    [-118, -124, 9],
    [-110, -156, 8],
  ],
  tuft: 'extra',
  cheek: 'extra',
  eyes: { style: 'stern', iris: 'accent' },
  onArm: [sub(ca('base', 58, -86, 92, -116, 17, 22), 0.5), ...fist(106, -126, 30)],
  more: [px('crest', 'crest', 2, { surface: 'glossy', role: 'feature' }, rays(36, -170, 64))],
  motion: motion('breathe', 'strike', 0.45, 0.03),
  hook: 'a huge forearm raised in a clenched fist with a gold-lit knuckle pad, and a radiant crest',
  k: 0.915,
  dx: 2,
});
// The fists are the hook: the near arm carries them.
(impugil.pieces.find((p) => p.id === 'arm') as ArtPiece).role = 'hook';

/** Icicles: ice spikes standing along the top of the tail. */
const icicles = (pts: [number, number, number][]) =>
  pts.map(([x, y, h]) => sub(po('extra', x - 9, y + 4, x, y - h, x + 9, y + 4), 0.45));

const imprime = ape({
  id: 'imprime',
  cls: 'm',
  palette: { base: '#A9B0A4', second: rose, accent: '#8A4FB0', extra: '#9FE0F0' },
  body: [-10, -96, 62, 44, -16],
  head: [66, -136, 36],
  arm: [
    [46, -114],
    [84, -74],
    [74, -20],
  ],
  armT: 12,
  leg: [
    [-34, -66],
    [-58, -40],
    [-50, -14],
  ],
  tail: [
    [-58, -110, 11],
    [-80, -144, 10],
    [-80, -184, 9],
    [-56, -208, 8],
    [-30, -204, 7],
  ],
  tuft: 'extra',
  cheek: 'extra',
  eyes: { iris: 'accent' },
  tailOpts: { role: 'hook' },
  bodyOpts: { marking: { kind: 'dapples', fill: 'accent', n: 6, size: 0.14, seed: 3 } },
  onTail: icicles([
    [-90, -148, 26],
    [-90, -182, 24],
    [-72, -210, 22],
  ]),
  motion: mo,
  hook: 'icicle spikes along a tall tail, violet frost lichen on the fur and frosty cheek fur',
  k: 1,
  dx: 2,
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

/** A magnetite shard: an angular plate with a bevel seam. */
const shard = (...d: number[]) => [sub(po('accent', ...d), 0.55)];

const impulsite = ape({
  id: 'impulsite',
  cls: 'm',
  palette: { base: '#B2ACA8', second: rose, accent: '#4A4E5A', extra: '#FFE14A' },
  body: [-8, -100, 58, 48, -18],
  head: [72, -136, 34],
  arm: [
    [44, -118],
    [78, -74],
    [66, -20],
  ],
  armT: 13,
  leg: [
    [-30, -70],
    [-54, -42],
    [-44, -14],
  ],
  tail: [
    [-56, -96, 11],
    [-98, -100, 10],
    [-120, -130, 9],
    [-112, -164, 8],
  ],
  tuft: 'base',
  cheek: 'base',
  eyes: { iris: 'extra' },
  more: [
    px(
      'plates',
      'body',
      5.5,
      { surface: 'stone', role: 'hook' },
      po('accent', -2, -150, 6, -206, 22, -156),
      po('accent', 42, -160, 58, -210, 62, -154),
      ...shard(-14, -128, -6, -160, 20, -170, 30, -134),
      ...shard(12, -140, 30, -178, 54, -170, 58, -132),
      ...shard(42, -128, 62, -158, 78, -138, 70, -112),
      lw('M-2 -150L22 -150', 0.7),
      lw('M30 -160L52 -156', 0.7),
      zig(
        [
          [8, -198],
          [22, -214],
          [32, -196],
          [46, -214],
          [56, -202],
        ],
        14,
      ),
    ),
  ],
  motion: motion('sway', 'slam', 0.5, 0.03),
  hook: 'magnetite shoulder plates with two spikes and a yellow spark arc between them',
  k: 1,
  dx: 2,
});

const impshade = ape({
  id: 'impshade',
  cls: 'm',
  palette: { base: '#7C7682', second: '#E58C84', accent: '#3A3550', extra: '#C2367A' },
  body: [-12, -78, 66, 34, -6],
  head: [76, -102, 35],
  arm: [
    [48, -94],
    [80, -66],
    [96, -18],
  ],
  armT: 11,
  leg: [
    [-40, -60],
    [-70, -40],
    [-58, -14],
  ],
  tail: [
    [-70, -86, 10],
    [-100, -104, 9],
    [-108, -140, 8],
    [-90, -164, 7],
  ],
  tuft: 'accent',
  cheek: 'base',
  eyes: { style: 'slit', iris: 'extra' },
  onHead: [sub(el('accent', 92, -108, 26, 12, -4), 0.4)],
  more: [
    px(
      'claws',
      'armN',
      6,
      { surface: 'glossy', role: 'hook' },
      ...claws(
        'accent',
        [
          [104, -20],
          [100, -14],
          [96, -8],
        ],
        30,
        -18,
        0.6,
      ),
      ...claws(
        'accent',
        [
          [80, -18],
          [76, -12],
        ],
        24,
        -18,
        0.6,
      ),
    ),
  ],
  motion: motion('breathe', 'pounce', 0.5, 0.03),
  hook: 'a lean night raider with a dark mask, slit eyes and long hooked claws',
  k: 0.9,
  dx: 2,
});

/** An ember flame lock: a teardrop with a red core. */
const flame = (x1: number, y1: number, x2: number, y2: number, w: number) => [
  sub(lf('accent', x1, y1, x2, y2, w, 6), 0.45),
  sub(lf('extra', x1, y1, x1 + (x2 - x1) * 0.6, y1 + (y2 - y1) * 0.6, w * 0.5, 3), 0.4),
];

const impyre = ape({
  id: 'impyre',
  cls: 'm',
  palette: { base: '#BDB4AE', second: rose, accent: '#FF7A2A', extra: '#C8402E' },
  body: [-10, -108, 52, 54, -40],
  head: [42, -168, 36],
  arm: [
    [34, -126],
    [66, -80],
    [52, -20],
  ],
  armT: 12,
  leg: [
    [-24, -70],
    [-48, -42],
    [-36, -14],
  ],
  tail: [
    [-50, -90, 11],
    [-90, -86, 10],
    [-114, -110, 9],
    [-114, -146, 8],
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
      ...flame(40, -198, 34, -250, 24),
      ...flame(22, -192, 6, -240, 24),
      ...flame(4, -172, -18, -222, 24),
      ...flame(-12, -150, -40, -196, 24),
      ...flame(-28, -128, -58, -168, 22),
    ),
  ],
  motion: motion('breathe', 'pounce', 0.4, 0.03),
  hook: 'an ember-glowing flame mane over the crown and shoulders, ember cheek fur',
  k: 0.95,
  dx: 4,
});

export default {
  provenance: provenance('content/families/impkin/brief.ts', 'p04', 1),
  arts: [impkin, impolith, impugil, imprime, impulsite, impshade, impyre],
} satisfies FormArtModule;
