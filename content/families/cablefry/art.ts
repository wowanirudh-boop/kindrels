import type { FormArtModule, PaletteSlot, Prim } from '../../../src/contracts/art';
import { ca, el, form, lf, lw, mk, motion, pa, pc, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'cablefry';
/** Slate teal, pale belly, electric yellow, deep slate fins. */
const palette = { base: '#3E7C84', second: '#DCEDE4', accent: '#FFD640', extra: '#26465A' };
/** The rapids branch: grey-teal hide under sandstone-grey plates. */
const crag = { base: '#4D7478', second: '#C9C2AE', accent: '#FFD640', extra: '#2A3F48' };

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

/**
 * A barbel: a straight tapering capsule from the lip (x, y) to (tx, ty); past the tip it crackles
 * into a short yellow zigzag that ends in a spark.
 */
function barbel(x: number, y: number, tx: number, ty: number, r: number, s: number, fork = false): Prim[] {
  const dx = tx - x;
  const dy = ty - y;
  const l = Math.hypot(dx, dy);
  const ux = dx / l;
  const uy = dy / l;
  const at = (t: number, o: number): XY => [r1(tx + ux * t - uy * o), r1(ty + uy * t + ux * o)];
  const crackle: XY[] = [at(-2, 0), at(7, 6), at(13, -5), at(20, 1)];
  const tip = crackle[3] as XY;
  const out: Prim[] = [
    ca('base', x, y, tx, ty, r, 5.6),
    sub(zig(crackle, 11.5, 11.5, 'accent'), 0.4),
    spark(tip[0], tip[1], s),
  ];
  if (fork) {
    const f: XY[] = [at(-14, 0), at(-6, 12), at(2, 8), at(8, 18)];
    const ft = f[3] as XY;
    out.push(sub(zig(f, 11.5, 11.5, 'accent'), 0.4), spark(ft[0], ft[1], s * 0.8));
  }
  return out;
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

const cablefry = form({
  id: 'cablefry',
  family,
  plan: 'swimmer',
  cls: 'xs',
  palette,
  batch: 'P02',
  pieces: [
    pc(
      'tail',
      'tail2',
      1,
      pa(
        'base',
        'M-34 -96C-60 -124 -96 -118 -110 -90C-118 -76 -104 -62 -92 -66C-100 -54 -84 -36 -60 -46C-46 -52 -38 -60 -30 -66Z',
      ),
      lw('M-40 -82L-96 -96', 0.5),
      lw('M-40 -78L-102 -78', 0.5),
      lw('M-40 -74L-90 -56', 0.5),
    ),
    pc('finF', 'wingF', 1, lf('base', 22, -52, 0, -26, 18, 3)),
    px(
      'body',
      'body',
      2,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.36 } },
      pa(
        'base',
        'M-50 -82C-30 -110 0 -126 36 -128C76 -130 100 -104 100 -78C100 -50 76 -32 40 -32C4 -32 -26 -50 -50 -72Z',
      ),
      zband(-12, -118, -40, 11, 6, 3),
      sub(el('second', 86, -58, 14, 7, -12), 0.45),
      lw('M100 -70Q90 -58 74 -60', 0.9),
      lw('M16 -118Q2 -88 14 -42', 0.7),
      lw('M-36 -78Q-16 -82 4 -80', 0.5),
    ),
    pc('fin', 'wingN', 4, ...spinedFin(30, -48, 4, -20, 22, 'base')),
    px(
      'barbels',
      'jaw',
      5,
      { role: 'hook' },
      ...barbel(88, -58, 98, -34, 7, 11),
      ...barbel(90, -94, 102, -116, 7, 11),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [46, -96],
      [70, -98],
    ],
    size: 28,
    iris: 'accent',
  },
  head: [46, -86],
  mouth: [92, -62],
  center: [10, -80],
  dx: -2,
  dy: -2,
  motion: motion('swim', 'lunge', 0.6, 0.045),
  anatomy: ['fins', 'tail', 'noLegs'],
  hook: 'two short straight barbels whose tips crackle into yellow sparks',
});

const cablebarb = form({
  id: 'cablebarb',
  family,
  plan: 'swimmer',
  cls: 'm',
  palette,
  batch: 'P02',
  pieces: [
    pc('tail', 'tail2', 1, ...tailFin(-90, -72, 22, 50, 'base')),
    pc('finF', 'wingF', 1, lf('base', 26, -52, 0, -26, 18, 3)),
    pc('dorsal', 'crest', 1, ...rayFin(-2, -104, -34, -128, 20, -6, 2)),
    pc('adipose', 'tail1', 1, lf('base', -50, -92, -82, -86, 14, -5)),
    pc('anal', 'tail1', 1, ...rayFin(-34, -50, -80, -56, 16, 4, 2)),
    px(
      'body',
      'body',
      2,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.34 } },
      pa(
        'base',
        'M108 -70C106 -96 80 -114 42 -114C2 -114 -40 -100 -92 -82L-92 -62C-40 -46 2 -40 42 -40C80 -40 106 -50 108 -70Z',
      ),
      zband(-56, -96, -50, 10, 4, 2),
      zband(-26, -106, -44, 10, 5, 3),
      zband(4, -112, -40, 11, 5, 3),
      sub(el('second', 94, -60, 16, 7, -8), 0.45),
      lw('M108 -68Q96 -58 80 -62', 0.9),
      lw('M32 -110Q20 -84 30 -48', 0.7),
      lw('M22 -78Q-30 -80 -84 -72', 0.5),
    ),
    pc('fin', 'wingN', 4, ...spinedFin(40, -50, 2, -18, 22, 'base')),
    px(
      'barbels',
      'jaw',
      5,
      { role: 'hook' },
      ...barbel(96, -58, 108, -32, 7, 11),
      ...barbel(98, -92, 108, -120, 7, 11),
      ca('base', 84, -44, 100, -32, 6, 5),
      ca('base', 70, -42, 84, -30, 6, 5),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [66, -96],
      [86, -96],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [64, -84],
  mouth: [98, -62],
  center: [-8, -76],
  dx: -2,
  dy: -14,
  motion: motion('swim', 'lunge', 0.45, 0.035),
  anatomy: ['fins', 'tail', 'noLegs'],
  hook: 'four lip barbels, the long pair crackling into yellow sparks',
});

const cablemaw = form({
  id: 'cablemaw',
  family,
  plan: 'swimmer',
  cls: 'l',
  palette,
  batch: 'P02',
  pieces: [
    pc('tail', 'tail2', 1, ...tailFin(-90, -78, 18, 40, 'base')),
    pc('finF', 'wingF', 1, lf('base', 34, -48, 8, -20, 20, 3)),
    pc('dorsal', 'crest', 1, ...rayFin(4, -100, -32, -128, 22, -6, 2)),
    pc('adipose', 'tail1', 1, lf('base', -56, -96, -86, -88, 14, -5)),
    pc('anal', 'tail1', 1, ...rayFin(-8, -46, -88, -66, 20, 6, 4)),
    px(
      'body',
      'body',
      2,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.3 } },
      pa(
        'base',
        'M118 -52C122 -76 116 -98 96 -106C70 -114 30 -112 0 -104C-40 -96 -70 -88 -94 -84L-94 -70C-70 -64 -40 -54 -4 -44C30 -34 76 -30 104 -32C114 -34 118 -42 118 -52Z',
      ),
      zband(-60, -98, -60, 10, 4, 2),
      zband(-30, -106, -50, 10, 5, 2),
      zband(0, -110, -44, 11, 6, 3),
      sub(el('second', 80, -40, 38, 9, -2), 0.45),
      lw('M118 -54Q96 -48 42 -50', 1.1),
      lw('M30 -106Q16 -76 28 -40', 0.7),
      lw('M30 -72Q-30 -78 -86 -78', 0.5),
      lw('M44 -98Q60 -94 70 -100', 0.5),
    ),
    pc('fin', 'wingN', 4, ...spinedFin(46, -46, 8, -14, 24, 'base')),
    px(
      'barbels',
      'jaw',
      5,
      { role: 'hook' },
      ...barbel(112, -56, 112, -26, 8, 11, true),
      ...barbel(108, -98, 104, -122, 7.5, 11),
      ca('base', 96, -34, 110, -18, 6, 5),
      ca('base', 76, -32, 88, -16, 6, 5),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [82, -90],
      [100, -88],
    ],
    size: 18,
    iris: 'accent',
  },
  head: [76, -76],
  mouth: [110, -50],
  center: [-10, -74],
  dx: -6,
  dy: -16,
  motion: motion('swim', 'lunge', 0.35, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'long straight barbels that fork into twin crackling sparks',
});

/** An angular stone plate, a sub-part with a fine seam. */
const plate = (...d: number[]) => sub(po('second', ...d), 0.5);

const cablecrag = form({
  id: 'cablecrag',
  family,
  plan: 'swimmer',
  cls: 'l',
  palette: crag,
  batch: 'P02',
  pieces: [
    pc('tail', 'tail2', 1, ...tailFin(-86, -70, 24, 50, 'base')),
    pc('finF', 'wingF', 1, lf('base', 22, -42, -6, -12, 20, 3)),
    pc(
      'sail',
      'crest',
      1,
      po('base', -40, -100, -22, -150, 14, -142, 30, -108),
      lw('M-22 -146L-28 -106', 0.9),
      lw('M-2 -144L-6 -106', 0.6),
      lw('M14 -138L10 -108', 0.6),
    ),
    px(
      'body',
      'body',
      2,
      { surface: 'stone', belly: { fill: 'extra', depth: 0.13 } },
      pa(
        'base',
        'M106 -48C104 -84 74 -112 30 -112C-10 -112 -50 -98 -90 -78L-90 -60C-50 -48 -10 -38 30 -36C70 -34 100 -34 106 -48Z',
      ),
      plate(-60, -84, -40, -94, -24, -84, -40, -72),
      plate(-34, -96, -10, -106, 6, -94, -14, -82),
      plate(-4, -100, 22, -110, 34, -94, 12, -82),
      plate(-68, -64, -48, -72, -30, -62, -50, -54),
      plate(-34, -70, -10, -78, 4, -66, -16, -56),
      plate(0, -72, 26, -80, 36, -64, 14, -54),
      plate(40, -104, 68, -106, 80, -90, 52, -86),
      plate(64, -84, 88, -86, 98, -68, 76, -66),
      sub(el('second', 84, -38, 22, 10, -6), 0.45),
      lw('M70 -38Q84 -32 100 -38', 0.9),
      lw('M30 -108Q22 -80 32 -44', 0.6),
    ),
    pc('fin', 'wingN', 4, ...spinedFin(40, -42, 2, -6, 22, 'base')),
    px(
      'barbels',
      'jaw',
      5,
      { role: 'hook' },
      ...barbel(96, -42, 106, -18, 7, 11),
      ...barbel(98, -78, 108, -104, 7, 11),
      ca('base', 76, -32, 90, -16, 6, 5),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [62, -92],
      [82, -92],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [60, -78],
  mouth: [90, -40],
  center: [-10, -76],
  dx: -2,
  dy: -12,
  motion: motion('swim', 'lunge', 0.3, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'crackling spark barbels on a stone-plated rapids catfish with a tall sail fin',
});

export default {
  provenance: provenance('content/families/cablefry/brief.ts', 'P02', 1),
  arts: [cablefry, cablebarb, cablemaw, cablecrag],
} satisfies FormArtModule;
