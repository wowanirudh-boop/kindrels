import type { ArtPiece, FormArt, FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  hemBand,
  lf,
  ln,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'clodskip';
/** Ochre hide, pale clay belly and fins, umber mud and fin, iridescent blue fin spots. */
const palette = { base: '#B98A45', second: '#EFDDB8', accent: '#6E4A2C', extra: '#3FA6C4' };
/** The fired branch: the same ochre hide and pale clay, a sail fired brick red, bone-gold horns. */
const fired = { base: '#B98A45', second: '#EFDDB8', accent: '#9A3E22', extra: '#E8B341' };
const wet = { surface: 'glossy' } as const;
type XY = [number, number];

/** A pectoral fin-arm: a muscular stalk from the shoulder to the ground and a rayed fan fin. */
function finArm(sh: XY, wr: XY, fan: number, r: number): Prim[] {
  const [x, y] = wr;
  return [
    ca('base', sh[0], sh[1], x, y, r, r * 0.85),
    sub(lf('second', x - 6, y - 2, x + fan, y + 4, Math.max(18, fan * 0.62), 9), 0.45),
    lw(`M${x - 2} ${y - 2}L${x + fan * 0.72} ${y - 4}`, 0.55),
    lw(`M${x - 2} ${y}L${x + fan * 0.78} ${y + 2}`, 0.55),
    lw(`M${x - 2} ${y + 2}L${x + fan * 0.64} ${y + 8}`, 0.55),
  ];
}

/** A tail fan fin at the tail tip, with two rays. */
function tailFin(x: number, y: number, tx: number, ty: number, w: number): Prim[] {
  return [
    lf('second', x, y, tx, ty, w, -6),
    lw(`M${x} ${y}L${x + (tx - x) * 0.8} ${y + (ty - y) * 0.8 - 6}`, 0.55),
    lw(`M${x} ${y}L${x + (tx - x) * 0.8} ${y + (ty - y) * 0.8 + 6}`, 0.55),
  ];
}

/** A sail dorsal fin from base points `b0` (front) to `b1` (back), peaking at `top`, with spine rays. */
function sail(b0: XY, top: XY, b1: XY, rays: number): Prim[] {
  const back: XY = [b1[0] + (top[0] - b1[0]) * 0.15, top[1] + (b1[1] - top[1]) * 0.25];
  const out: Prim[] = [
    pa(
      'accent',
      `M${b0[0]} ${b0[1]}L${top[0]} ${top[1]}Q${back[0] + 8} ${back[1] - 10} ${back[0]} ${back[1]}Q${b1[0] - 6} ${(back[1] + b1[1]) / 2} ${b1[0]} ${b1[1]}Z`,
    ),
  ];
  for (let i = 1; i <= rays; i++) {
    const t = i / (rays + 1);
    const bx = b0[0] + (b1[0] - b0[0]) * t;
    const by = b0[1] + (b1[1] - b0[1]) * t;
    const tx = top[0] + (back[0] - top[0]) * t * 1.1;
    const ty = top[1] + (back[1] - top[1]) * t * 1.1 + 6;
    out.push(lw(`M${Math.round(bx)} ${Math.round(by)}L${Math.round(tx)} ${Math.round(ty)}`, 0.55));
  }
  return out;
}

/** The blunt mudskipper head: skull, eye turrets, throat, gill seam and a wide mouth. */
function skull(c: XY, rx: number, ry: number, rot: number, turrets: [XY, XY], tr: number): Prim[] {
  const [x, y] = c;
  const cs = Math.cos((rot * Math.PI) / 180);
  const sn = Math.sin((rot * Math.PI) / 180);
  const P = (u: number, v: number) =>
    `${Math.round(x + u * rx * cs - v * ry * sn)} ${Math.round(y + u * rx * sn + v * ry * cs)}`;
  return [
    ci('base', turrets[0][0], turrets[0][1], tr),
    pa(
      'base',
      `M${P(-1, -0.5)}C${P(-0.9, -1.05)} ${P(0.1, -1.1)} ${P(0.55, -0.75)}C${P(0.85, -0.5)} ${P(1.05, -0.2)} ${P(1.02, 0.3)}C${P(1, 0.85)} ${P(0.7, 1)} ${P(0.3, 1)}L${P(-0.7, 1)}C${P(-1, 0.9)} ${P(-1.08, 0.2)} ${P(-1, -0.5)}Z`,
    ),
    sub(ci('base', turrets[1][0], turrets[1][1], tr), 0.5),
    mk(el('second', x + rx * 0.4, y + ry * 0.86, rx * 0.62, ry * 0.3, rot)),
    lw(`M${P(-0.45, -0.7)}Q${P(-0.62, 0.1)} ${P(-0.4, 0.9)}`, 0.7),
    ln(`M${P(1.0, 0.32)}Q${P(0.6, 0.62)} ${P(0.05, 0.5)}`),
  ];
}

interface Skipper {
  id: string;
  cls: 'xs' | 's' | 'l';
  pal?: typeof palette;
  head: { c: XY; rx: number; ry: number; rot: number; turrets: [XY, XY]; tr: number };
  eyes: [XY, XY];
  eye: number;
  body: [number, number, number][];
  fin: [number, number, number];
  armN: [XY, XY, number, number];
  armF: [XY, XY, number, number];
  pelvic: [number, number, number, number];
  dorsal: Prim[];
  hook: string;
  extra?: ArtPiece[];
  /** Extra markings clipped to the body piece. */
  bodyMarks?: Prim[];
  anatomy: FormArt['anatomy'];
  mo: FormArt['motion'];
  k?: number;
  dx?: number;
}

function skipper(s: Skipper): FormArt {
  const [x, y] = s.head.c;
  const last = s.body[s.body.length - 1] as [number, number, number];
  return form({
    id: s.id,
    family,
    plan: 'hopper',
    cls: s.cls,
    palette: s.pal ?? palette,
    surface: 'glossy',
    batch: 'P02',
    pieces: [
      pc('armF', 'legFF', 1, ...finArm(...s.armF)),
      pc('tail', 'tail1', 2, ...tailFin(last[0] + 4, last[1], s.fin[0], s.fin[1], s.fin[2])),
      px(
        'dorsal',
        'crest',
        3,
        s.pal
          ? { surface: 'stone', role: 'hook' }
          : {
              surface: 'matte',
              role: 'hook',
              marking: { kind: 'spots', fill: 'extra', n: 4, size: 0.1, seed: 3 },
            },
        ...s.dorsal,
      ),
      px(
        'body',
        'body',
        4,
        {
          ...wet,
          belly: { fill: 'second', depth: 0.16 },
          marking: { kind: 'dapples', fill: 'accent', n: 3, size: 0.08, seed: 4, area: [0.2, 0, 0.8, 0.45] },
        },
        pa('base', tube(s.body)),
        ...(s.bodyMarks ?? []),
      ),
      pc('legs', 'legBN', 5, sub(lf('second', ...s.pelvic, 18, -4), 0.45)),
      ...(s.extra ?? []),
      pc('arm', 'legFN', 6, ...finArm(...s.armN)),
      px(
        'head',
        'head',
        7,
        wet,
        ...skull(s.head.c, s.head.rx, s.head.ry, s.head.rot, s.head.turrets, s.head.tr),
      ),
    ],
    eyes: { style: 'round', at: s.eyes, size: s.eye, iris: 'accent' },
    head: [x, y],
    mouth: [x + s.head.rx, y + s.head.ry * 0.2],
    center: [s.body[1]?.[0] ?? 0, s.body[1]?.[1] ?? -60],
    motion: s.mo,
    anatomy: s.anatomy,
    hook: s.hook,
    ...(s.k ? { k: s.k } : {}),
    ...(s.dx ? { dx: s.dx } : {}),
  });
}

/** A small mud volcano: a flat-bottomed umber cone with a wet crater and a drip seam. */
const cone = (x: number, y: number, h: number, w: number): Prim[] => [
  po('accent', x - w, y, x - w * 0.3, y - h, x + w * 0.3, y - h, x + w, y),
  sub(el('second', x, y - h, w * 0.42, 7), 0.45),
  sub(
    pa(
      'second',
      `M${x - w * 0.06} ${y - h + 3}Q${x + w * 0.02} ${y - h * 0.55} ${x - w * 0.12} ${y - h * 0.3}Q${x - w * 0.3} ${y - h * 0.45} ${x - w * 0.24} ${y - h + 4}Z`,
    ),
    0.4,
  ),
  lw(`M${x + w * 0.4} ${y - h * 0.62}L${x + w * 0.62} ${y - h * 0.22}`, 0.6),
];

/** Triangular dragon plates along the back: [x, y, height, half-width], leaning back. */
const plates = (pts: [number, number, number, number][]): Prim[] =>
  pts.flatMap(([x, y, h, w], i) => {
    const p = po('accent', x + w, y + 6, x - w * 0.4, y - h, x - w, y + 6);
    return [i === 0 ? p : sub(p, 0.45), lw(`M${x - w * 0.2} ${y - h * 0.62}L${x + w * 0.1} ${y}`, 0.55)];
  });

const clodskip = skipper({
  id: 'clodskip',
  cls: 'xs',
  head: {
    c: [58, -46],
    rx: 58,
    ry: 34,
    rot: -6,
    turrets: [
      [44, -82],
      [70, -88],
    ],
    tr: 17,
  },
  eyes: [
    [44, -88],
    [70, -94],
  ],
  eye: 27,
  body: [
    [22, -40, 32],
    [-16, -32, 25],
    [-52, -24, 17],
    [-82, -22, 11],
    [-100, -32, 8],
  ],
  fin: [-122, -58, 22],
  armN: [[32, -26], [46, -16], 28, 8],
  armF: [[18, -28], [26, -16], 22, 7],
  pelvic: [-10, -12, 10, -2],
  dorsal: sail([4, -66], [-14, -160], [-44, -48], 3),
  extra: [
    px(
      'splash',
      'root',
      0,
      { surface: 'matte', role: 'feature' },
      pa('accent', 'M-70 0Q-64 -14 -50 -10Q-36 -18 -20 -8Q-4 -14 12 -4Q22 -6 30 0Z'),
    ),
  ],
  hook: 'a spotted umber sail fin raised behind the head of a little goggle-eyed mud fish',
  anatomy: ['fins', 'tail', 'jaws'],
  mo: motion('breathe', 'pounce', 0.6, 0.04),
  k: 0.96,
  dx: 6,
});

/** Clodfin stands its front high on straight fin-arms with the sail flared wide like a fan. */
const clodfin = skipper({
  id: 'clodfin',
  cls: 's',
  head: {
    c: [70, -122],
    rx: 52,
    ry: 30,
    rot: -30,
    turrets: [
      [50, -148],
      [74, -160],
    ],
    tr: 16,
  },
  eyes: [
    [50, -154],
    [74, -166],
  ],
  eye: 23,
  body: [
    [36, -96, 30],
    [4, -64, 26],
    [-30, -36, 20],
    [-70, -18, 13],
    [-104, -12, 9],
  ],
  fin: [-130, -26, 24],
  armN: [[40, -86], [60, -14], 30, 9],
  armF: [[24, -84], [38, -14], 26, 8],
  pelvic: [-30, -12, -6, -2],
  dorsal: sail([18, -116], [-30, -214], [-34, -54], 5),
  extra: [
    px(
      'dorsal2',
      'tail2',
      6,
      { surface: 'matte', role: 'feature' },
      pa('accent', 'M-52 -28Q-72 -56 -96 -24Q-88 -16 -78 -16Z'),
      lw('M-62 -30L-80 -38', 0.55),
      lw('M-70 -22L-88 -26', 0.55),
    ),
  ],
  hook: 'a tall spotted sail fin flared like a fan behind a head held high on fin-arms',
  anatomy: ['fins', 'tail', 'jaws'],
  mo: motion('breathe', 'pounce', 0.5, 0.035),
  k: 0.92,
  dx: 4,
});

/** Clodcrater: a squat, mud-crusted burrow-builder hunched in the rim of its own mud crater. */
const clodcrater = skipper({
  id: 'clodcrater',
  cls: 'l',
  head: {
    c: [70, -50],
    rx: 62,
    ry: 38,
    rot: 4,
    turrets: [
      [52, -88],
      [82, -90],
    ],
    tr: 17,
  },
  eyes: [
    [52, -94],
    [82, -96],
  ],
  eye: 24,
  body: [
    [30, -56, 44],
    [-14, -66, 52],
    [-58, -50, 40],
    [-94, -26, 22],
    [-114, -14, 12],
  ],
  fin: [-136, -22, 26],
  armN: [[50, -26], [84, -16], 36, 12],
  armF: [[30, -30], [56, -16], 30, 10],
  pelvic: [-20, -12, 4, -2],
  dorsal: sail([16, -96], [-2, -176], [-26, -104], 3),
  extra: [
    px(
      'rim',
      'root',
      0,
      { surface: 'stone', role: 'feature' },
      pa('accent', 'M-132 0Q-130 -26 -110 -32Q-92 -38 -80 -26L60 -26Q92 -30 104 -14Q110 -4 108 0Z'),
      lw('M-122 -10Q-114 -22 -100 -24', 0.6),
      lw('M80 -16Q94 -14 100 -6', 0.6),
    ),
    px(
      'cones',
      'tail2',
      6,
      { surface: 'stone', role: 'feature' },
      ...cone(-44, -104, 68, 28),
      ...cone(-90, -60, 30, 22),
    ),
  ],
  hook: 'a short spotted sail fin in front of two mud-volcano cones on a crusted, crater-sitting back',
  anatomy: ['fins', 'tail', 'jaws'],
  mo: motion('breathe', 'slam', 0.35, 0.03),
  k: 0.8,
  dx: 4,
});

/**
 * Clodwyrm: the same ochre mud fish, now long and low in a braced forward lunge, head dropped and
 * jaws first, with a great fired-red sail raised along the whole back and a soil crust on its belly.
 */
const clodwyrm = skipper({
  id: 'clodwyrm',
  cls: 'l',
  pal: fired,
  head: {
    c: [92, -50],
    rx: 62,
    ry: 36,
    rot: 6,
    turrets: [
      [70, -86],
      [98, -90],
    ],
    tr: 18,
  },
  eyes: [
    [70, -92],
    [98, -96],
  ],
  eye: 24,
  body: [
    [44, -50, 38],
    [2, -48, 33],
    [-40, -38, 26],
    [-80, -26, 18],
    [-114, -18, 12],
    [-138, -16, 8],
  ],
  fin: [-164, -36, 24],
  armN: [[60, -30], [98, -14], 34, 11],
  armF: [[42, -34], [72, -14], 30, 10],
  pelvic: [-40, -12, -16, -2],
  dorsal: sail([34, -78], [-24, -204], [-104, -30], 6),
  bodyMarks: [hemBand('accent', -150, 80, -26, 40, { n: 5, h: 10, jag: true })],
  extra: [
    px(
      'horns',
      'earN',
      6,
      { surface: 'glossy', role: 'feature' },
      lf('extra', 60, -80, 18, -112, 15, 8),
      sub(lf('extra', 82, -86, 46, -126, 15, 8), 0.45),
    ),
  ],
  hook: 'a great fired-red sail raised along the whole back of a low, lunging ochre mud fish with swept-back horns',
  anatomy: ['fins', 'tail', 'jaws', 'horns'],
  mo: motion('breathe', 'slam', 0.35, 0.03),
  k: 0.8,
  dx: 0,
});

export default {
  provenance: provenance('content/families/clodskip/brief.ts', 'P02', 2),
  arts: [clodskip, clodfin, clodcrater, clodwyrm],
} satisfies FormArtModule;
