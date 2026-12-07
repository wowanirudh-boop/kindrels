import type { FormArtModule, PaletteSlot, Prim } from '../../../src/contracts/art';
import { ca, el, form, lf, lw, mk, motion, pa, pc, po, provenance, px, sub } from '../../art/plans/kit';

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
    ca('base', x, y, tx, ty, r, Math.max(5.6, r * 0.8)),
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

/** Cablebarb: a sleek, long-finned catfish banking upward, tail swept high and fins spread. */
const cablebarb = form({
  id: 'cablebarb',
  family,
  plan: 'swimmer',
  cls: 'm',
  palette,
  batch: 'P02',
  pieces: [
    pc('tail', 'tail2', 1, ...forkTail(-80, -116, [-118, -170], [-128, -112], 'base')),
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
      ...barbel(102, -64, 116, -34, 8.5, 11),
      ...barbel(104, -98, 116, -126, 8.5, 11),
      ca('base', 90, -54, 104, -40, 7, 6),
      ca('base', 76, -52, 88, -38, 7, 6),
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
  hook: 'four lip barbels, the long pair crackling into yellow sparks',
});

/** Cablemaw: a giant blunt-headed catfish lunging upward, maw agape and full of sparks. */
const cablemaw = form({
  id: 'cablemaw',
  family,
  plan: 'swimmer',
  cls: 'l',
  palette,
  batch: 'P02',
  pieces: [
    pc('tail', 'tail2', 1, ...tailFin(-86, -40, 26, 40, 'base')),
    pc('finF', 'wingF', 1, lf('base', 40, -78, 24, -36, 20, 3)),
    pc('dorsal', 'crest', 1, ...rayFin(14, -146, -18, -170, 20, -6, 2)),
    pc('anal', 'tail1', 1, ...rayFin(-6, -64, -80, -38, 20, 6, 4)),
    px(
      'body',
      'body',
      2,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.3 } },
      pa(
        'base',
        'M124 -112C126 -140 106 -164 70 -166C30 -168 0 -150 -24 -126C-46 -102 -64 -70 -86 -52L-84 -30C-60 -36 -30 -48 0 -60C30 -70 70 -72 100 -76C118 -80 124 -94 124 -112Z',
      ),
      zband(-44, -100, -46, 12, 4, 2),
      zband(-12, -134, -60, 12, 5, 3),
      zband(22, -154, -70, 12, 6, 3),
      sub(el('second', 72, -94, 30, 9, -8), 0.45),
      lw('M52 -160Q40 -116 52 -76', 0.7),
      lw('M40 -112Q-20 -100 -76 -46', 0.5),
      lw('M70 -146Q84 -142 92 -148', 0.5),
    ),
    px(
      'maw',
      'jaw',
      3,
      { surface: 'glossy' },
      pa('extra', 'M126 -116L64 -102Q90 -86 120 -88Z'),
      sub(po('accent', 96, -104, 104, -98, 100, -96, 110, -92, 100, -94, 92, -100), 0.4),
    ),
    pc('fin', 'wingN', 4, ...spinedFin(54, -80, 30, -30, 26, 'base')),
    px(
      'barbels',
      'jaw',
      5,
      { role: 'hook' },
      ...barbel(118, -124, 130, -158, 8.5, 11, true),
      ...barbel(114, -86, 124, -54, 8.5, 11),
      ca('base', 98, -80, 108, -58, 7, 6),
      ca('base', 82, -78, 90, -56, 7, 6),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [88, -134],
      [106, -134],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [80, -120],
  mouth: [116, -100],
  center: [0, -96],
  k: 0.85,
  dx: -12,
  dy: 2,
  motion: motion('swim', 'lunge', 0.35, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'long straight barbels that fork into twin crackling sparks over a gaping maw',
});

/** An angular stone plate, a sub-part with a fine seam. */
const plate = (...d: number[]) => sub(po('second', ...d), 0.5);

/** Cablecrag: a flat, stone-plated rapids catfish clinging low with a sucker disc and splayed fins. */
const cablecrag = form({
  id: 'cablecrag',
  family,
  plan: 'swimmer',
  cls: 'l',
  palette: crag,
  batch: 'P02',
  pieces: [
    pc('tail', 'tail2', 1, ...forkTail(-92, -38, [-128, -78], [-126, -6], 'base')),
    pc('finF', 'wingF', 1, ...spinedFin(30, -34, 58, -2, 20, 'base')),
    pc(
      'sail',
      'crest',
      1,
      po('base', -54, -66, -40, -146, 10, -152, 34, -76),
      lw('M-40 -142L-44 -72', 0.9),
      lw('M-20 -146L-22 -72', 0.6),
      lw('M0 -148L0 -74', 0.6),
      lw('M16 -138L16 -78', 0.6),
    ),
    px(
      'body',
      'body',
      2,
      { surface: 'stone', belly: { fill: 'extra', depth: 0.13 } },
      pa(
        'base',
        'M118 -20C116 -52 90 -82 46 -86C6 -90 -40 -78 -92 -50L-92 -28C-40 -16 10 -12 60 -12C96 -12 118 -12 118 -20Z',
      ),
      plate(-70, -46, -50, -58, -32, -48, -50, -36),
      plate(-40, -64, -16, -74, 0, -60, -22, -48),
      plate(-8, -72, 18, -80, 32, -64, 8, -52),
      plate(-40, -40, -18, -48, -2, -36, -24, -26),
      plate(-4, -44, 22, -52, 34, -36, 12, -26),
      plate(44, -80, 70, -76, 80, -58, 52, -56),
      plate(80, -64, 100, -56, 106, -40, 86, -42),
      lw('M44 -82Q34 -52 42 -16', 0.6),
    ),
    px(
      'disc',
      'jaw',
      3,
      { surface: 'glossy' },
      el('second', 110, -12, 18, 10, 0),
      sub(el('extra', 112, -12, 10, 7, 0), 0.4),
    ),
    pc('pelvic', 'tail1', 4, ...spinedFin(-30, -22, -8, 0, 18, 'base')),
    pc('fin', 'wingN', 4, ...spinedFin(48, -28, 84, 0, 24, 'base')),
    px(
      'barbels',
      'jaw',
      5,
      { role: 'hook' },
      ...barbel(112, -30, 132, -46, 8.5, 11),
      ...barbel(104, -56, 116, -84, 8.5, 11),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [72, -68],
      [90, -66],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [74, -56],
  mouth: [110, -14],
  center: [-6, -44],
  k: 0.8,
  dx: -10,
  dy: -2,
  motion: motion('swim', 'lunge', 0.3, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'crackling spark barbels on a stone-plated rapids catfish clinging low under a tall sail fin',
});

export default {
  provenance: provenance('content/families/cablefry/brief.ts', 'P02', 2),
  arts: [cablefry, cablebarb, cablemaw, cablecrag],
} satisfies FormArtModule;
