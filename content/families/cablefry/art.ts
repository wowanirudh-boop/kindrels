import type { FormArtModule, PaletteSlot, Prim } from '../../../src/contracts/art';
import { el, form, lf, lw, mk, motion, pa, pc, po, provenance, px, sub, tube } from '../../art/plans/kit';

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

/** A barbel: a smooth tapering whisker from the lip whose tip crackles into a yellow zigzag and a spark. */
function barbel(pts: [number, number, number][], crackle: XY[], s: number): Prim[] {
  const t = crackle[crackle.length - 1] as XY;
  return [
    pa('base', tube(pts.map(([x, y, r]) => [x, y, Math.max(6, r)] as [number, number, number]))),
    sub(zig(crackle, 12, 11, 'accent'), 0.4),
    spark(t[0], t[1], s),
  ];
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

const cablefry = form({
  id: 'cablefry',
  family,
  plan: 'swimmer',
  cls: 'xs',
  palette,
  batch: 'P02',
  pieces: [
    pc('tail', 'tail2', 1, ...tailFin(-70, -72, 40, 52, 'base')),
    pc('finF', 'wingF', 1, lf('base', 14, -50, -12, -24, 20, 3)),
    px(
      'body',
      'body',
      2,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.34 } },
      pa(
        'base',
        'M104 -70C102 -100 72 -122 30 -122C-10 -122 -42 -100 -76 -84L-76 -60C-42 -46 -10 -34 30 -34C70 -34 102 -46 104 -70Z',
      ),
      zband(-30, -110, -40, 11, 6, 3),
      sub(el('second', 90, -62, 16, 8, -8), 0.45),
      lw('M104 -68Q92 -58 76 -62', 0.9),
      lw('M18 -112Q6 -84 16 -54', 0.6),
      lw('M-56 -78L-52 -66', 0.6),
    ),
    pc('fin', 'wingN', 4, ...spinedFin(24, -48, -6, -16, 24, 'base')),
    px(
      'barbels',
      'jaw',
      5,
      { role: 'hook' },
      ...barbel(
        [
          [94, -60, 7],
          [110, -48, 6],
          [110, -30, 5.5],
          [100, -20, 5],
        ],
        [
          [100, -20],
          [90, -10],
          [82, -18],
          [72, -8],
        ],
        12,
      ),
      ...barbel(
        [
          [96, -90, 7],
          [110, -110, 6],
          [102, -128, 5.5],
          [88, -134, 5],
        ],
        [
          [88, -134],
          [80, -146],
          [72, -136],
          [62, -146],
        ],
        12,
      ),
      sub(
        pa(
          'base',
          tube([
            [74, -40, 6],
            [76, -26, 5.5],
            [70, -16, 5],
          ]),
        ),
        0.45,
      ),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [50, -98],
      [72, -98],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [50, -84],
  mouth: [94, -62],
  center: [-6, -78],
  dx: -6,
  dy: -6,
  motion: motion('swim', 'lunge', 0.55, 0.04),
  anatomy: ['fins', 'tail', 'noLegs'],
  hook: 'two short barbels whose tips crackle into yellow sparks',
});

const cablebarb = form({
  id: 'cablebarb',
  family,
  plan: 'swimmer',
  cls: 'm',
  palette,
  batch: 'P02',
  pieces: [
    pc('tail', 'tail2', 1, ...tailFin(-86, -70, 29, 48, 'base')),
    pc('finF', 'wingF', 1, lf('base', 24, -52, -2, -26, 18, 3)),
    pc('dorsal', 'crest', 1, lf('base', -6, -104, -40, -126, 20, -6), lw('M-10 -106L-32 -120', 0.6)),
    pc('anal', 'tail1', 1, lf('base', -30, -50, -80, -54, 16, 4), lw('M-36 -51L-70 -53', 0.6)),
    px(
      'body',
      'body',
      2,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.34 } },
      pa(
        'base',
        'M108 -70C106 -96 80 -114 42 -114C2 -114 -40 -100 -90 -80L-90 -60C-40 -46 2 -40 42 -40C80 -40 106 -50 108 -70Z',
      ),
      zband(-56, -96, -50, 10, 4, 2),
      zband(-26, -106, -44, 10, 5, 3),
      zband(4, -112, -40, 11, 5, 3),
      sub(el('second', 94, -60, 16, 7, -8), 0.45),
      lw('M108 -68Q96 -58 80 -62', 0.9),
      lw('M32 -110Q22 -84 32 -50', 0.6),
    ),
    pc('fin', 'wingN', 4, ...spinedFin(40, -50, 4, -20, 22, 'base')),
    px(
      'barbels',
      'jaw',
      5,
      { role: 'hook' },
      ...barbel(
        [
          [98, -60, 7],
          [114, -48, 6],
          [112, -30, 6],
          [92, -20, 6],
          [64, -18, 6],
        ],
        [
          [64, -18],
          [54, -8],
          [44, -18],
          [34, -8],
        ],
        11,
      ),
      ...barbel(
        [
          [100, -90, 7],
          [116, -110, 6],
          [106, -132, 6],
          [80, -140, 6],
          [54, -138, 6],
        ],
        [
          [54, -138],
          [44, -148],
          [34, -138],
          [24, -148],
        ],
        11,
      ),
      sub(
        pa(
          'base',
          tube([
            [80, -44, 6],
            [84, -30, 5.5],
            [78, -18, 5],
          ]),
        ),
        0.45,
      ),
      sub(
        pa(
          'base',
          tube([
            [66, -42, 6],
            [66, -28, 5.5],
            [60, -20, 5],
          ]),
        ),
        0.45,
      ),
    ),
  ],
  eyes: {
    style: 'gentle',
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
  dy: -9,
  motion: motion('swim', 'lunge', 0.45, 0.035),
  anatomy: ['fins', 'tail', 'noLegs'],
  hook: 'long barbels whose tips crackle into yellow sparks',
});

const cablemaw = form({
  id: 'cablemaw',
  family,
  plan: 'swimmer',
  cls: 'l',
  palette,
  batch: 'P02',
  pieces: [
    pc('tail', 'tail2', 1, ...tailFin(-86, -76, 26, 56, 'base')),
    pc('finF', 'wingF', 1, lf('base', 20, -48, -8, -16, 20, 3)),
    pc('dorsal', 'crest', 1, lf('base', -4, -122, -42, -146, 22, -6), lw('M-10 -124L-34 -140', 0.6)),
    pc('anal', 'tail1', 1, lf('base', -30, -50, -82, -56, 18, 4), lw('M-38 -51L-72 -55', 0.6)),
    px(
      'body',
      'body',
      2,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.34 } },
      pa(
        'base',
        'M110 -66C110 -106 76 -132 30 -130C-12 -128 -50 -110 -90 -88L-90 -64C-50 -46 -12 -36 30 -36C76 -36 110 -40 110 -66Z',
      ),
      zband(-58, -104, -54, 10, 4, 2),
      zband(-28, -118, -44, 10, 5, 3),
      zband(2, -126, -38, 11, 6, 3),
    ),
    px(
      'head',
      'head',
      3,
      { surface: 'glossy' },
      sub(el('second', 80, -54, 30, 8, -4), 0.45),
      lw('M110 -64Q92 -58 56 -62', 1.1),
      lw('M26 -124Q12 -88 24 -44', 0.6),
    ),
    pc('fin', 'wingN', 4, ...spinedFin(36, -46, -2, -10, 24, 'base')),
    px(
      'barbels',
      'jaw',
      5,
      { role: 'hook' },
      pa(
        'base',
        tube([
          [104, -58, 8],
          [118, -42, 7],
          [112, -22, 6],
          [90, -12, 6],
        ]),
      ),
      ...barbel(
        [
          [90, -12, 6],
          [66, -10, 6],
        ],
        [
          [66, -10],
          [56, 0],
          [46, -10],
          [36, 0],
        ],
        11,
      ),
      ...barbel(
        [
          [90, -12, 6],
          [88, 2, 6],
        ],
        [
          [88, 2],
          [96, 12],
          [86, 18],
        ],
        10,
      ),
      pa(
        'base',
        tube([
          [106, -98, 8],
          [120, -120, 7],
          [110, -144, 6],
          [86, -152, 6],
        ]),
      ),
      ...barbel(
        [
          [86, -152, 6],
          [60, -152, 6],
        ],
        [
          [60, -152],
          [50, -162],
          [40, -152],
          [30, -162],
        ],
        11,
      ),
      ...barbel(
        [
          [86, -152, 6],
          [82, -166, 6],
        ],
        [
          [82, -166],
          [90, -176],
          [80, -182],
        ],
        10,
      ),
      sub(
        pa(
          'base',
          tube([
            [78, -40, 6],
            [82, -26, 5.5],
            [76, -14, 5],
          ]),
        ),
        0.45,
      ),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [62, -106],
      [82, -106],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [60, -86],
  mouth: [100, -62],
  center: [-10, -82],
  dx: -4,
  dy: -29,
  motion: motion('swim', 'lunge', 0.35, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'long barbels that fork into twin crackling sparks',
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
    pc('tail', 'tail2', 1, ...tailFin(-86, -70, 27, 50, 'base')),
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
      ...barbel(
        [
          [98, -44, 7],
          [114, -36, 6],
          [118, -20, 5.5],
          [106, -10, 5],
        ],
        [
          [106, -10],
          [96, -2],
          [88, -10],
          [78, -2],
        ],
        11,
      ),
      ...barbel(
        [
          [100, -78, 7],
          [114, -98, 6],
          [106, -118, 5.5],
          [88, -124, 5],
        ],
        [
          [88, -124],
          [80, -136],
          [70, -126],
          [60, -136],
        ],
        11,
      ),
      sub(
        pa(
          'base',
          tube([
            [76, -30, 6],
            [80, -18, 5.5],
            [74, -8, 5],
          ]),
        ),
        0.45,
      ),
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
  dy: -10,
  motion: motion('swim', 'lunge', 0.3, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'crackling spark barbels on a stone-plated rapids catfish with a tall sail fin',
});

export default {
  provenance: provenance('content/families/cablefry/brief.ts', 'P02', 1),
  arts: [cablefry, cablebarb, cablemaw, cablecrag],
} satisfies FormArtModule;
