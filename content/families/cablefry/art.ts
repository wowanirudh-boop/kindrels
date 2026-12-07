import type { FormArtModule, PaletteSlot, Prim } from '../../../src/contracts/art';
import { ca, el, form, lf, lw, mk, motion, pa, pc, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'cablefry';
/** Slate teal, pale belly, electric yellow, deep slate fins. */
const palette = { base: '#3E7C84', second: '#DCEDE4', accent: '#FFD640', extra: '#26465A' };
/** The rapids branch: grey-teal hide under sandstone-grey plates. */
const crag = { base: '#467A80', second: '#C9C2AE', accent: '#FFD640', extra: '#2A3F48' };

type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A zigzag strand (barbel) through `pts` with sharp joins, tapering from w0 to w1. */
function zig(pts: XY[], w0: number, w1: number, fill: PaletteSlot = 'base'): Prim {
  const left: number[] = [];
  const right: number[] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [x, y] = pts[i] as XY;
    const [ax, ay] = pts[Math.max(0, i - 1)] as XY;
    const [bx, by] = pts[Math.min(n - 1, i + 1)] as XY;
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const w = (w0 + ((w1 - w0) * i) / (n - 1)) / 2;
    left.push(r1(x - ((by - ay) / l) * w), r1(y + ((bx - ax) / l) * w));
    right.push(r1(x + ((by - ay) / l) * w), r1(y - ((bx - ax) / l) * w));
  }
  const r: number[] = [];
  for (let i = right.length - 2; i >= 0; i -= 2) r.push(right[i] as number, right[i + 1] as number);
  return po(fill, ...left, ...r);
}

/** A four-point spark. */
function spark(x: number, y: number, r: number): Prim {
  const d: number[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const rr = i % 2 ? r * 0.36 : r;
    d.push(r1(x + Math.cos(a) * rr), r1(y + Math.sin(a) * rr));
  }
  return sub(po('accent', ...d), 0.4);
}

type W = [number, number, number];

/** A barbel: a thin dark whisker from the lip along `pts` ([x, y, radius]), tipped with a small spark. */
function whisker(pts: W[], s = 9): Prim[] {
  const t = pts[pts.length - 1] as W;
  // At the 10-unit floor once scaled (k >= 0.87), tapering only over the last short segment.
  const thick = pts.map(([x, y, r], i): W => [x, y, i === pts.length - 1 ? 3 : Math.max(r, 5.8)]);
  return [pa('extra', tube(thick)), ...(s ? [spark(t[0], t[1], s)] : [])];
}

/** A whisker that forks near its tip into two sparks. */
function forked(pts: W[], branch: W[], s = 9): Prim[] {
  return [...whisker(pts, s), ...whisker(branch, s * 0.85)];
}

/** A yellow lightning band: a zigzag strip down the flank (a mark clipped to the body). */
function zband(x: number, y0: number, y1: number, w: number, amp: number, n = 3): Prim {
  const pts: XY[] = [];
  for (let i = 0; i <= n; i++) pts.push([x + (i % 2 ? amp : -amp), y0 + ((y1 - y0) * i) / n]);
  return mk(zig(pts, w, w, 'accent'));
}

/** A rounded tail fin with rays, rooted at (x, y), spreading back. */
function tailFin(x: number, y: number, len: number, h: number, fill: PaletteSlot = 'extra'): Prim[] {
  const d = `M${x} ${y - h * 0.3}C${x - len * 0.5} ${y - h * 0.9} ${x - len * 1.05} ${y - h * 0.8} ${x - len} ${y}C${x - len * 1.05} ${y + h * 0.8} ${x - len * 0.5} ${y + h * 0.9} ${x} ${y + h * 0.3}Z`;
  return [
    pa(fill, d),
    lw(`M${x - len * 0.15} ${y - h * 0.1}L${r1(x - len * 0.8)} ${r1(y - h * 0.5)}`, 0.6),
    lw(`M${x - len * 0.15} ${y}L${r1(x - len * 0.9)} ${y}`, 0.6),
    lw(`M${x - len * 0.15} ${y + h * 0.1}L${r1(x - len * 0.8)} ${r1(y + h * 0.5)}`, 0.6),
  ];
}

/** A fin with a stiff leading spine and rays: base (x, y) to tip (tx, ty). */
function spinedFin(
  x: number,
  y: number,
  tx: number,
  ty: number,
  w: number,
  fill: PaletteSlot = 'extra',
): Prim[] {
  return [
    lf(fill, x, y, tx, ty, w, 4),
    lw(`M${x} ${y}L${r1(x + (tx - x) * 0.85)} ${r1(y + (ty - y) * 0.85 - 3)}`, 0.9),
    lw(
      `M${r1(x + (tx - x) * 0.1)} ${r1(y + 4)}L${r1(x + (tx - x) * 0.6)} ${r1(y + (ty - y) * 0.7 + 4)}`,
      0.6,
    ),
  ];
}

/** A small fin with rays along its length, from (x, y) to (tx, ty). */
const rayFin = (
  x: number,
  y: number,
  tx: number,
  ty: number,
  w: number,
  bend: number,
  rays: number,
): Prim[] => {
  const out: Prim[] = [lf('base', x, y, tx, ty, w, bend)];
  for (let i = 1; i <= rays; i++) {
    const t = i / (rays + 1);
    const px0 = x + (tx - x) * t;
    const py0 = y + (ty - y) * t;
    out.push(lw(`M${r1(px0)} ${r1(py0 + w * 0.2)}L${r1(px0 - 4)} ${r1(py0 - w * 0.25)}`, 0.5));
  }
  return out;
};

/** A forked tail fin rooted at (x, y): upper lobe tip `a`, lower lobe tip `b`, with rays. */
function forkTail(x: number, y: number, a: XY, b: XY, fill: PaletteSlot = 'base'): Prim[] {
  const mx = r1((a[0] + b[0]) / 2 + (x - (a[0] + b[0]) / 2) * 0.45);
  const my = r1((a[1] + b[1]) / 2 + (y - (a[1] + b[1]) / 2) * 0.45);
  return [
    pa(
      fill,
      `M${x} ${y - 8}Q${r1((x + a[0]) / 2)} ${r1((y + a[1]) / 2 - 10)} ${a[0]} ${a[1]}L${mx} ${my}L${b[0]} ${b[1]}Q${r1((x + b[0]) / 2)} ${r1((y + b[1]) / 2 + 10)} ${x} ${y + 8}Z`,
    ),
    lw(`M${x - 4} ${y - 2}L${r1(x + (a[0] - x) * 0.8)} ${r1(y + (a[1] - y) * 0.8)}`, 0.6),
    lw(`M${x - 4} ${y + 2}L${r1(x + (b[0] - x) * 0.8)} ${r1(y + (b[1] - y) * 0.8)}`, 0.6),
  ];
}

/** Cablefry: a tadpole-like fry, an oversized round head on a short tapering tail with a fin fold. */
const cablefry = form({
  id: 'cablefry',
  family,
  plan: 'swimmer',
  cls: 'xs',
  palette,
  batch: 'P02',
  pieces: [
    pc('tail', 'tail2', 1, ...tailFin(-62, -100, 44, 64, 'base')),
    pc('finF', 'wingF', 1, lf('base', 30, -56, 8, -30, 18, 3)),
    px(
      'body',
      'body',
      2,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.36 } },
      pa(
        'base',
        tube([
          [10, -92, 40],
          [-30, -96, 28],
          [-70, -100, 14],
        ]),
      ),
      el('base', 40, -90, 58, 52, -4),
      zband(-8, -128, -58, 11, 6, 3),
      lw('M98 -76Q86 -66 70 -68', 0.9),
      lw('M14 -126Q2 -96 14 -54', 0.7),
    ),
    pc('fin', 'wingN', 4, ...spinedFin(36, -52, 10, -22, 22, 'base')),
    px(
      'barbels',
      'jaw',
      5,
      { role: 'hook' },
      ...whisker([
        [94, -84, 6],
        [110, -82, 6],
        [124, -74, 6],
      ]),
      ...whisker(
        [
          [90, -66, 6],
          [102, -56, 6],
          [112, -44, 6],
        ],
        7,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [50, -108],
      [74, -108],
    ],
    size: 28,
    iris: 'accent',
  },
  head: [46, -92],
  mouth: [96, -74],
  center: [10, -88],
  dx: -6,
  dy: 6,
  motion: motion('swim', 'lunge', 0.6, 0.045),
  anatomy: ['fins', 'tail', 'noLegs'],
  hook: 'two thin barbels tipped with small yellow sparks on a big-headed fry',
});

/** Cablebarb: a sleek, long-finned catfish banking upward, tail swept high and fins spread. */
const cablebarb = form({
  id: 'cablebarb',
  family,
  plan: 'swimmer',
  cls: 'm',
  palette,
  batch: 'P02',
  pieces: [
    pc('tail', 'tail2', 1, ...forkTail(-80, -116, [-116, -160], [-128, -106], 'base')),
    pc('finF', 'wingF', 1, lf('base', 40, -64, 20, -26, 18, 3)),
    pc('dorsal', 'crest', 1, ...rayFin(14, -114, -26, -150, 22, -6, 3)),
    pc('adipose', 'tail1', 1, lf('base', -40, -104, -66, -112, 12, -4)),
    pc('anal', 'tail1', 1, ...rayFin(-10, -66, -72, -100, 18, 6, 4)),
    px(
      'body',
      'body',
      2,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.34 } },
      pa(
        'base',
        'M112 -80C110 -104 86 -122 50 -122C14 -122 -20 -114 -50 -106C-64 -104 -74 -112 -84 -124L-80 -106C-76 -92 -60 -66 -36 -56C-6 -44 30 -44 62 -48C94 -52 112 -62 112 -80Z',
      ),
      zband(-40, -110, -70, 12, 4, 2),
      zband(-10, -118, -60, 12, 5, 3),
      zband(20, -122, -52, 12, 5, 3),
      sub(el('second', 98, -70, 16, 7, -8), 0.45),
      lw('M112 -78Q100 -66 84 -70', 0.9),
      lw('M44 -118Q34 -92 42 -56', 0.7),
      lw('M34 -86Q-20 -88 -70 -106', 0.5),
    ),
    pc('fin', 'wingN', 4, ...spinedFin(52, -60, 26, -14, 24, 'base')),
    px(
      'barbels',
      'jaw',
      5,
      { role: 'hook' },
      ...whisker([
        [104, -90, 6.4],
        [120, -88, 6.2],
        [132, -80, 6.1],
      ]),
      ...whisker([
        [106, -70, 6.4],
        [118, -60, 6.2],
        [128, -48, 6.1],
      ]),
      ...whisker(
        [
          [92, -56, 6.2],
          [102, -46, 6.1],
        ],
        0,
      ),
      ...whisker(
        [
          [80, -54, 6.2],
          [88, -44, 6.1],
        ],
        0,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [70, -102],
      [90, -102],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [70, -90],
  mouth: [104, -70],
  center: [0, -86],
  k: 0.86,
  dx: 2,
  dy: 4,
  motion: motion('swim', 'lunge', 0.45, 0.035),
  anatomy: ['fins', 'tail', 'noLegs'],
  hook: 'four lip barbels, the long pair tipped with yellow sparks',
});

/** Cablemaw: a giant blunt-headed catfish cruising level, a huge flat head and a long tapering tail. */
const cablemaw = form({
  id: 'cablemaw',
  family,
  plan: 'swimmer',
  cls: 'l',
  palette,
  batch: 'P02',
  pieces: [
    pc('tail', 'tail2', 1, ...tailFin(-84, -84, 26, 50, 'base')),
    pc('finF', 'wingF', 1, lf('base', 40, -70, 22, -40, 20, 3)),
    pc('dorsal', 'crest', 1, ...rayFin(22, -128, -10, -164, 22, -6, 2)),
    pc('adipose', 'tail1', 1, lf('base', -36, -108, -62, -112, 13, -4)),
    pc('anal', 'tail1', 1, ...rayFin(-4, -64, -84, -72, 20, 8, 5)),
    px(
      'body',
      'body',
      2,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.32 } },
      pa(
        'base',
        tube([
          [50, -96, 42],
          [10, -95, 36],
          [-30, -91, 24],
          [-62, -87, 15],
          [-86, -84, 11],
        ]),
      ),
      el('base', 74, -94, 52, 44, -3),
      zband(-48, -112, -70, 12, 4, 2),
      zband(-16, -124, -62, 12, 5, 3),
      zband(16, -132, -60, 12, 5, 3),
      lw('M46 -128Q36 -96 46 -62', 0.7),
      lw('M124 -84Q102 -70 76 -76', 1),
      lw('M30 -96Q-20 -94 -80 -84', 0.5),
    ),
    pc('fin', 'wingN', 4, ...spinedFin(52, -66, 24, -34, 24, 'base')),
    px(
      'barbels',
      'jaw',
      5,
      { role: 'hook' },
      ...forked(
        [
          [118, -92, 6],
          [134, -88, 6],
          [148, -76, 6],
        ],
        [
          [138, -86, 6],
          [152, -94, 6],
        ],
      ),
      ...whisker([
        [114, -70, 6],
        [128, -60, 6],
        [138, -46, 6],
      ]),

    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [88, -116],
      [104, -116],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [74, -96],
  mouth: [122, -82],
  center: [0, -92],
  k: 0.88,
  dx: -14,
  dy: 2,
  motion: motion('swim', 'lunge', 0.35, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'long spark-tipped barbels, one forking into twin sparks, on a huge flat catfish head',
});

/** An angular stone scute with a small thorn, a sub-part with a fine seam. */
const scute = (x: number, y: number, s: number) =>
  sub(po('second', x - s, y, x - s * 0.2, y - s * 0.7, x + s, y - s * 0.1, x + s * 0.1, y + s * 0.6), 0.5);

/** A low dorsal fin ridged with spines along the back from (x0, y0) to (x1, y1). */
function ridge(x0: number, y0: number, x1: number, y1: number, n: number, h: number): Prim[] {
  const d: number[] = [x0, y0 + 10];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t;
    const hh = h * (1 - 0.45 * t);
    d.push(r1(x + 4), r1(y - hh), r1(x - (x1 - x0) / n / -2 + 2), r1(y - hh * 0.45));
  }
  d.push(x1, y1 + 10);
  return [po('extra', ...d)];
}

/** Cablecrag: a long armoured rapids catfish, a row of stone scutes and a spined ridge along its back. */
const cablecrag = form({
  id: 'cablecrag',
  family,
  plan: 'swimmer',
  cls: 'l',
  palette: crag,
  batch: 'P02',
  pieces: [
    pc('tail', 'tail2', 1, ...forkTail(-84, -74, [-108, -116], [-110, -34], 'base')),
    pc('finF', 'wingF', 1, ...spinedFin(56, -46, 34, -18, 20, 'base')),
    pc('ridge', 'crest', 1, ...ridge(34, -100, -72, -90, 8, 28)),
    px(
      'body',
      'body',
      2,
      { surface: 'stone', belly: { fill: 'second', depth: 0.28 } },
      pa(
        'base',
        tube([
          [56, -64, 34],
          [18, -72, 34],
          [-22, -77, 28],
          [-58, -76, 20],
          [-86, -74, 12],
        ]),
      ),
      el('base', 78, -60, 40, 31, 4),
      zband(-36, -98, -56, 12, 4, 2),
      zband(2, -102, -46, 12, 5, 2),
      ...[
        [52, -68, 10],
        [28, -74, 10],
        [4, -78, 10],
        [-20, -80, 9],
        [-44, -80, 8],
        [-66, -77, 7],
      ].map(([x, y, s]) => scute(x as number, y as number, s as number)),
      sub(el('second', 106, -40, 11, 6, 10), 0.45),
      lw('M114 -54Q100 -44 88 -46', 0.9),
      lw('M60 -90Q50 -64 58 -38', 0.7),
    ),
    pc('pelvic', 'tail1', 4, ...spinedFin(-20, -56, -44, -34, 16, 'base')),
    pc('fin', 'wingN', 4, ...spinedFin(64, -42, 40, -10, 22, 'base')),
    px(
      'barbels',
      'jaw',
      5,
      { role: 'hook' },
      ...whisker([
        [110, -60, 6],
        [126, -56, 6],
        [140, -46, 6],
      ]),
      ...whisker(
        [
          [100, -38, 6],
          [112, -26, 6],
          [120, -14, 6],
        ],
        7,
      ),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [84, -76],
      [98, -74],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [80, -62],
  mouth: [110, -46],
  center: [0, -74],
  k: 0.92,
  dx: -10,
  motion: motion('swim', 'lunge', 0.3, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'spark-tipped whisker barbels on a long armoured catfish with a row of stone scutes and a spined dorsal ridge',
});

export default {
  provenance: provenance('content/families/cablefry/brief.ts', 'T23d', 3),
  arts: [cablefry, cablebarb, cablemaw, cablecrag],
} satisfies FormArtModule;
