import type { ArtPiece, FormArt, FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  lf,
  ln,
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
    ca('base', sh[0], sh[1], x, y, r, r * 0.8),
    sub(lf('second', x - 4, y + 2, x + fan, y + 6, Math.max(18, fan * 0.5), 6), 0.45),
    lw(`M${x} ${y + 2}L${x + fan * 0.75} ${y}`, 0.55),
    lw(`M${x} ${y + 4}L${x + fan * 0.7} ${y + 8}`, 0.55),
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
  return [
    ci('base', turrets[0][0], turrets[0][1], tr),
    el('base', x, y, rx, ry, rot),
    sub(ci('base', turrets[1][0], turrets[1][1], tr), 0.5),
    sub(el('second', x + rx * 0.22, y + ry * 0.62, rx * 0.64, ry * 0.3, rot), 0.45),
    lw(`M${x - rx * 0.42} ${y - ry * 0.55}Q${x - rx * 0.62} ${y} ${x - rx * 0.36} ${y + ry * 0.6}`, 0.7),
    ln(`M${x + rx * 0.96} ${y + ry * 0.05}Q${x + rx * 0.7} ${y + ry * 0.4} ${x + rx * 0.3} ${y + ry * 0.36}`),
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
          marking: { kind: 'dapples', fill: 'accent', n: 4, size: 0.1, seed: 4, area: [0.2, 0, 0.8, 0.45] },
        },
        pa('base', tube(s.body)),
      ),
      pc('legs', 'legBN', 5, sub(lf('second', ...s.pelvic, 18, -4), 0.45)),
      ...(s.extra ?? []),
      px(
        'head',
        'head',
        7,
        wet,
        ...skull(s.head.c, s.head.rx, s.head.ry, s.head.rot, s.head.turrets, s.head.tr),
      ),
      pc('arm', 'legFN', 8, ...finArm(...s.armN)),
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
  po('accent', x - w, y, x - w * 0.32, y - h, x + w * 0.32, y - h, x + w, y),
  sub(el('second', x, y - h, w * 0.34, 5.5), 0.45),
  lw(`M${x - w * 0.12} ${y - h + 5}Q${x - w * 0.2} ${y - h * 0.5} ${x - w * 0.1} ${y - h * 0.2}`, 0.6),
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
    c: [44, -62],
    rx: 60,
    ry: 36,
    rot: -8,
    turrets: [
      [26, -98],
      [54, -106],
    ],
    tr: 19,
  },
  eyes: [
    [26, -104],
    [54, -112],
  ],
  eye: 26,
  body: [
    [8, -58, 34],
    [-28, -46, 28],
    [-62, -32, 20],
    [-90, -20, 13],
  ],
  fin: [-124, -44, 28],
  armN: [[14, -40], [30, -16], 26, 10],
  armF: [[-6, -40], [4, -16], 24, 9],
  pelvic: [-18, -24, 8, -6],
  dorsal: sail([0, -86], [-14, -146], [-52, -70], 3),
  hook: 'a small spotted umber dorsal fin raised behind the head',
  anatomy: ['fins', 'tail', 'jaws'],
  mo: motion('breathe', 'pounce', 0.6, 0.04),
});

const clodfin = skipper({
  id: 'clodfin',
  cls: 's',
  head: {
    c: [54, -92],
    rx: 56,
    ry: 34,
    rot: -18,
    turrets: [
      [34, -124],
      [62, -136],
    ],
    tr: 18,
  },
  eyes: [
    [34, -130],
    [62, -142],
  ],
  eye: 24,
  body: [
    [20, -80, 32],
    [-16, -60, 29],
    [-52, -40, 22],
    [-84, -22, 14],
    [-102, -16, 12],
  ],
  fin: [-120, -44, 26],
  armN: [[26, -70], [44, -17], 28, 11],
  armF: [[6, -68], [20, -17], 26, 10],
  pelvic: [-10, -34, 14, -10],
  dorsal: sail([6, -108], [-8, -190], [-44, -86], 4),
  extra: [
    px(
      'dorsal2',
      'tail2',
      6,
      { surface: 'matte', role: 'feature' },
      pa('base', 'M-44 -78Q-62 -96 -84 -70Q-80 -52 -70 -40Z'),
      lw('M-52 -70L-70 -78', 0.55),
    ),
  ],
  hook: 'a tall spotted umber dorsal fin raised like a sail',
  anatomy: ['fins', 'tail', 'jaws'],
  mo: motion('breathe', 'pounce', 0.5, 0.035),
  k: 1.02,
});

const clodcrater = skipper({
  id: 'clodcrater',
  cls: 'l',
  head: {
    c: [54, -82],
    rx: 64,
    ry: 40,
    rot: -12,
    turrets: [
      [30, -118],
      [62, -130],
    ],
    tr: 20,
  },
  eyes: [
    [30, -124],
    [62, -136],
  ],
  eye: 25,
  body: [
    [22, -86, 46],
    [-22, -66, 40],
    [-62, -42, 28],
    [-94, -24, 18],
    [-108, -18, 13],
  ],
  fin: [-120, -48, 28],
  armN: [[20, -56], [42, -16], 30, 14],
  armF: [[-2, -56], [12, -16], 28, 12],
  pelvic: [-12, -26, 16, -4],
  dorsal: sail([8, -114], [-6, -196], [-32, -100], 4),
  extra: [
    px(
      'cones',
      'tail2',
      6,
      { surface: 'stone', role: 'feature' },
      ...cone(-46, -96, 30, 22),
      ...cone(-82, -64, 24, 18),
    ),
  ],
  hook: 'a tall spotted dorsal fin in front of two smoking mud-volcano cones on the back',
  anatomy: ['fins', 'tail', 'jaws'],
  mo: motion('breathe', 'slam', 0.35, 0.03),
  k: 0.96,
  dx: -2,
});

const claydrake = skipper({
  id: 'claydrake',
  cls: 'l',
  pal: fired,
  head: {
    c: [62, -126],
    rx: 56,
    ry: 34,
    rot: -28,
    turrets: [
      [38, -156],
      [64, -172],
    ],
    tr: 18,
  },
  eyes: [
    [38, -162],
    [64, -178],
  ],
  eye: 23,
  body: [
    [32, -112, 40],
    [-6, -80, 36],
    [-44, -50, 26],
    [-80, -30, 18],
    [-106, -40, 13],
    [-112, -62, 11],
  ],
  fin: [-116, -100, 26],
  armN: [[34, -94], [58, -18], 28, 13],
  armF: [[14, -90], [32, -18], 26, 12],
  pelvic: [-10, -40, 16, -18],
  dorsal: plates([
    [18, -146, 44, 16],
    [-8, -122, 40, 15],
    [-34, -96, 34, 14],
    [-58, -70, 26, 12],
  ]),
  extra: [
    px(
      'horns',
      'earN',
      6,
      { surface: 'glossy', role: 'feature' },
      lf('extra', 30, -150, -8, -184, 15, 8),
      sub(lf('extra', 46, -162, 14, -204, 15, 8), 0.45),
      lw('M20 -160L12 -170', 0.55),
    ),
  ],
  hook: 'a row of triangular teal back plates where the dorsal fin was, rearing on its fin-arms',
  anatomy: ['fins', 'tail', 'jaws', 'horns'],
  mo: motion('breathe', 'slam', 0.35, 0.03),
  k: 0.93,
  dx: -2,
});

export default {
  provenance: provenance('content/families/clodskip/brief.ts', 'P02', 1),
  arts: [clodskip, clodfin, clodcrater, claydrake],
} satisfies FormArtModule;
