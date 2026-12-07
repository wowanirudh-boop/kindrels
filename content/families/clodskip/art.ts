import type { ArtPiece, FormArt, FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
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
/** The fired branch: brick-red hide, pale clay, deep teal plates, bone-gold horns. */
const fired = { base: '#A94A22', second: '#F0CDA6', accent: '#1F6F78', extra: '#E8B341' };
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
    c: [62, -44],
    rx: 56,
    ry: 30,
    rot: -4,
    turrets: [
      [50, -76],
      [74, -80],
    ],
    tr: 16,
  },
  eyes: [
    [50, -82],
    [74, -86],
  ],
  eye: 24,
  body: [
    [28, -42, 32],
    [-12, -36, 27],
    [-52, -26, 19],
    [-86, -18, 13],
    [-104, -14, 10],
  ],
  fin: [-128, -28, 24],
  armN: [[34, -26], [44, -16], 26, 8],
  armF: [[20, -28], [26, -16], 22, 7],
  pelvic: [-6, -14, 14, -2],
  dorsal: sail([8, -66], [-10, -162], [-42, -54], 3),
  hook: 'a spotted umber sail fin raised behind the head of a little mud fish',
  anatomy: ['fins', 'tail', 'jaws'],
  mo: motion('breathe', 'pounce', 0.6, 0.04),
  k: 0.94,
  dx: 4,
});

const clodfin = skipper({
  id: 'clodfin',
  cls: 's',
  head: {
    c: [66, -56],
    rx: 56,
    ry: 30,
    rot: -12,
    turrets: [
      [50, -88],
      [74, -96],
    ],
    tr: 16,
  },
  eyes: [
    [50, -94],
    [74, -102],
  ],
  eye: 23,
  body: [
    [32, -48, 31],
    [-8, -38, 27],
    [-46, -27, 20],
    [-82, -18, 13],
    [-104, -14, 10],
  ],
  fin: [-128, -30, 24],
  armN: [[38, -34], [52, -16], 28, 9],
  armF: [[22, -36], [30, -16], 24, 8],
  pelvic: [-4, -14, 16, -2],
  dorsal: sail([12, -76], [-4, -170], [-34, -58], 4),
  extra: [
    px(
      'dorsal2',
      'tail2',
      6,
      { surface: 'matte', role: 'feature' },
      pa('base', 'M-38 -50Q-58 -70 -82 -36Q-76 -26 -66 -24Z'),
      lw('M-48 -46L-66 -50', 0.55),
      lw('M-58 -38L-74 -38', 0.55),
    ),
  ],
  hook: 'a tall spotted umber sail fin raised behind the head',
  anatomy: ['fins', 'tail', 'jaws'],
  mo: motion('breathe', 'pounce', 0.5, 0.035),
  k: 0.95,
  dx: 2,
});

const clodcrater = skipper({
  id: 'clodcrater',
  cls: 'l',
  head: {
    c: [66, -58],
    rx: 62,
    ry: 36,
    rot: -6,
    turrets: [
      [48, -96],
      [76, -102],
    ],
    tr: 18,
  },
  eyes: [
    [48, -102],
    [76, -108],
  ],
  eye: 25,
  body: [
    [30, -56, 38],
    [-10, -46, 33],
    [-50, -32, 25],
    [-86, -20, 16],
    [-106, -14, 11],
  ],
  fin: [-128, -30, 26],
  armN: [[36, -34], [52, -16], 30, 10],
  armF: [[20, -36], [28, -16], 26, 9],
  pelvic: [-6, -14, 16, -2],
  dorsal: sail([18, -88], [6, -176], [-14, -80], 3),
  extra: [
    px(
      'cones',
      'tail2',
      6,
      { surface: 'stone', role: 'feature' },
      ...cone(-46, -62, 52, 30),
      ...cone(-86, -36, 38, 22),
    ),
  ],
  hook: 'a tall spotted sail fin in front of two mud-volcano cones dribbling on its back',
  anatomy: ['fins', 'tail', 'jaws'],
  mo: motion('breathe', 'slam', 0.35, 0.03),
  k: 0.92,
  dx: 2,
});

const claydrake = skipper({
  id: 'claydrake',
  cls: 'l',
  pal: fired,
  head: {
    c: [64, -66],
    rx: 58,
    ry: 32,
    rot: -16,
    turrets: [
      [46, -100],
      [70, -110],
    ],
    tr: 17,
  },
  eyes: [
    [46, -106],
    [70, -116],
  ],
  eye: 23,
  body: [
    [32, -58, 34],
    [-8, -46, 30],
    [-46, -32, 23],
    [-80, -26, 16],
    [-102, -40, 12],
    [-110, -62, 10],
  ],
  fin: [-120, -108, 26],
  armN: [[38, -38], [54, -16], 30, 10],
  armF: [[22, -40], [30, -16], 26, 9],
  pelvic: [-6, -18, 16, -4],
  dorsal: plates([
    [14, -86, 46, 15],
    [-14, -72, 40, 14],
    [-40, -58, 32, 13],
    [-64, -46, 24, 11],
  ]),
  extra: [
    px(
      'horns',
      'earN',
      6,
      { surface: 'glossy', role: 'feature' },
      lf('extra', 36, -96, -4, -142, 15, 8),
      sub(lf('extra', 54, -110, 24, -164, 15, 8), 0.45),
      lw('M24 -108L16 -118', 0.55),
    ),
  ],
  hook: 'a row of triangular teal back plates where the sail fin was, tail flicked high',
  anatomy: ['fins', 'tail', 'jaws', 'horns'],
  mo: motion('breathe', 'slam', 0.35, 0.03),
  k: 0.93,
  dx: 2,
});

export default {
  provenance: provenance('content/families/clodskip/brief.ts', 'P02', 1),
  arts: [clodskip, clodfin, clodcrater, claydrake],
} satisfies FormArtModule;
