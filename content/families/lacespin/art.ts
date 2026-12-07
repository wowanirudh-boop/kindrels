import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lf,
  ln,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'lacespin';
/** Heather magenta, dark plum legs, cream lace, dew aqua. */
const palette = { base: '#B04A86', second: '#4E2147', accent: '#F6E7D8', extra: '#8FD6E8' };
type XY = [number, number];

/** A spider leg: femur (magenta on the near side), tibia and tarsus in plum, a knee cap at each bend. */
function leg(near: boolean, pts: XY[], r: number, knee: 'base' | 'second' = 'second'): Prim[] {
  const out: Prim[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i] as XY;
    const b = pts[i + 1] as XY;
    const r0 = Math.max(6, r * (1 - 0.12 * i));
    const seg = ca(near && i === 0 ? 'base' : 'second', a[0], a[1], b[0], b[1], r0, Math.max(6, r0 * 0.88));
    out.push(i === 0 ? seg : sub(seg, 0.45));
  }
  const k = pts[1] as XY;
  out.push(sub(ci(knee, k[0], k[1], r * 1.15), 0.45));
  return out;
}

/** A silk thread (a thin ribbon) through points. */
const silk = (pts: XY[], r = 6) => tube(pts.map(([x, y]) => [x, y, r] as [number, number, number]));

/** Dew beads along a thread. */
const dew = (pts: [number, number, number][]) => pts.map(([x, y, r]) => sub(ci('extra', x, y, r), 0.4));

/** The lace folium: a cream leaf pattern with a magenta core and scalloped lace edges. */
function lace(x0: number, y0: number, x1: number, y1: number, w: number): Prim[] {
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2;
  const out: Prim[] = [
    mk(lf('accent', x0, y0, x1, y1, w, 0)),
    mk(
      lf(
        'base',
        x0 + (x1 - x0) * 0.14,
        y0 + (y1 - y0) * 0.14,
        x1 - (x1 - x0) * 0.12,
        y1 - (y1 - y0) * 0.12,
        w * 0.5,
        0,
      ),
    ),
    mk(ci('accent', mx, my, w * 0.13)),
  ];
  // Scalloped lace edge: small arcs along both flanks.
  const dx = (x1 - x0) / 5;
  const dy = (y1 - y0) / 5;
  const len = Math.hypot(dx, dy);
  const nx = (-dy / len) * w * 0.5;
  const ny = (dx / len) * w * 0.5;
  let d = '';
  for (const s of [1, -1])
    for (let i = 1; i < 5; i++) {
      const t = 1 - Math.abs(i - 2.5) / 2.5;
      const cx = x0 + dx * i + s * nx * (0.55 + 0.45 * t);
      const cy = y0 + dy * i + s * ny * (0.55 + 0.45 * t);
      d += `M${Math.round(cx - dx * 0.4)} ${Math.round(cy - dy * 0.4)}Q${Math.round(cx + s * nx * 0.4)} ${Math.round(cy + s * ny * 0.4)} ${Math.round(cx + dx * 0.4)} ${Math.round(cy + dy * 0.4)}`;
    }
  out.push(lw(d, 0.6));
  return out;
}

/** Cephalothorax with a carapace groove, two small side eyes and tiny fangs. */
function head(x: number, y: number, rx: number, ry: number): Prim[] {
  return [
    el('base', x, y, rx, ry, -8),
    lw(
      `M${x - rx * 0.7} ${y - ry * 0.2}Q${x - rx * 0.1} ${y - ry * 0.75} ${x + rx * 0.35} ${y - ry * 0.85}`,
      0.6,
    ),
    sub(ci('second', x + rx * 0.05, y - ry * 0.92, 6), 0.4),
    sub(ci('second', x + rx * 0.4, y - ry * 1.0, 6), 0.4),
    ...claws(
      'accent',
      [
        [x + rx * 0.72, y + ry * 0.55],
        [x + rx * 0.5, y + ry * 0.75],
      ],
      11,
      100,
      0.45,
    ),
  ];
}

const lacespin = form({
  id: 'lacespin',
  family,
  batch: 'P08',
  plan: 'arachnid',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg(
        false,
        [
          [40, -70],
          [64, -120],
          [84, -140],
          [98, -152],
        ],
        6,
      ),
      ...leg(
        false,
        [
          [30, -60],
          [74, -112],
          [102, -66],
          [108, -5],
        ],
        6,
      ),
      ...leg(
        false,
        [
          [16, -60],
          [22, -114],
          [0, -62],
          [4, -5],
        ],
        6,
      ),
      ...leg(
        false,
        [
          [0, -58],
          [-62, -114],
          [-96, -60],
          [-102, -5],
        ],
        6,
      ),
    ),
    px(
      'abdomen',
      'body',
      2,
      { surface: 'glossy' },
      el('base', -46, -94, 58, 54, -20),
      lw('M-94 -66Q-104 -92 -90 -120', 0.6),
      lw('M-102 -84Q-106 -108 -92 -130', 0.6),
      ...lace(-96, -82, 0, -120, 44),
      sub(el('second', -100, -70, 10, 8, -30), 0.45),
    ),
    pc(
      'legs',
      'legBN',
      3,
      ...leg(
        true,
        [
          [0, -48],
          [-50, -96],
          [-82, -52],
          [-88, -5],
        ],
        6.5,
      ),
      ...leg(
        true,
        [
          [14, -50],
          [2, -102],
          [-18, -58],
          [-22, -5],
        ],
        6.5,
      ),
      ...leg(
        true,
        [
          [30, -52],
          [62, -102],
          [88, -62],
          [94, -5],
        ],
        6.5,
      ),
    ),
    px(
      'thread',
      'armN',
      4,
      { surface: 'gel', role: 'hook' },
      ...leg(
        true,
        [
          [44, -56],
          [84, -80],
          [106, -90],
          [120, -98],
        ],
        6.5,
      ),
      pa(
        'accent',
        silk([
          [98, -152],
          [118, -146],
          [130, -124],
          [120, -98],
        ]),
      ),
      ...dew([
        [114, -148, 8.5],
        [129, -128, 10.5],
        [126, -106, 8.5],
      ]),
    ),
    px('head', 'head', 5, { surface: 'glossy' }, ...head(28, -58, 36, 27), ln('M50 -40Q57 -35 64 -41')),
  ],
  eyes: {
    style: 'round',
    at: [
      [32, -66],
      [54, -63],
    ],
    size: 26,
    iris: 'second',
  },
  head: [30, -60],
  mouth: [58, -38],
  center: [-26, -80],
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a dew-beaded silk thread held up between the forelegs',
  k: 0.94,
  dx: -14,
});

/** A small orb web: radial spokes and two rings of silk, in one ribbon path. */
function web(cx: number, cy: number, r: number, n = 6): string {
  const at = (a: number, rr: number): XY => [
    Math.round(cx + Math.cos(a) * rr),
    Math.round(cy + Math.sin(a) * rr),
  ];
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n + 0.2;
    d += silk([[cx, cy], at(a, r)]);
  }
  for (const rr of [r]) {
    const ring: XY[] = [];
    for (let i = 0; i <= n; i++) ring.push(at((i * 2 * Math.PI) / n + 0.2, rr));
    for (let i = 0; i < n; i++) d += silk([ring[i] as XY, ring[i + 1] as XY]);
  }
  return d;
}

const laceweaver = form({
  id: 'laceweaver',
  family,
  batch: 'P08',
  plan: 'arachnid',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg(
        false,
        [
          [40, -112],
          [48, -160],
          [58, -184],
          [66, -194],
        ],
        6.5,
      ),
      ...leg(
        false,
        [
          [32, -102],
          [78, -160],
          [108, -92],
          [114, -5],
        ],
        6.5,
      ),
      ...leg(
        false,
        [
          [18, -100],
          [24, -162],
          [-2, -92],
          [2, -5],
        ],
        6.5,
      ),
      ...leg(
        false,
        [
          [0, -98],
          [-62, -160],
          [-94, -84],
          [-100, -5],
        ],
        6.5,
      ),
    ),
    px(
      'abdomen',
      'body',
      2,
      { surface: 'glossy' },
      el('base', -48, -150, 62, 54, -32),
      lw('M-94 -110Q-110 -136 -104 -168', 0.6),
      lw('M-104 -126Q-110 -152 -96 -182', 0.6),
      ...lace(-92, -118, -10, -194, 48),
      sub(el('second', -96, -106, 10, 8, -50), 0.45),
    ),
    pc(
      'legs',
      'legBN',
      3,
      ...leg(
        true,
        [
          [0, -90],
          [-56, -144],
          [-84, -78],
          [-90, -5],
        ],
        7,
        'base',
      ),
      ...leg(
        true,
        [
          [14, -92],
          [4, -150],
          [-24, -88],
          [-28, -5],
        ],
        7,
        'base',
      ),
      ...leg(
        true,
        [
          [30, -92],
          [68, -148],
          [94, -88],
          [100, -5],
        ],
        7,
        'base',
      ),
    ),
    px(
      'web',
      'armN',
      4,
      { surface: 'gel', role: 'hook' },
      pa('accent', web(100, -176, 54)),
      ...dew([
        [100, -176, 11],
        [140, -194, 8],
        [64, -164, 8],
        [124, -132, 9],
      ]),
      ...leg(
        true,
        [
          [46, -100],
          [84, -122],
          [110, -136],
          [122, -150],
        ],
        7,
        'base',
      ),
    ),
    px('head', 'head', 5, { surface: 'glossy' }, ...head(28, -98, 40, 30), ln('M52 -78Q60 -72 68 -78')),
  ],
  eyes: {
    style: 'round',
    at: [
      [34, -108],
      [58, -104],
    ],
    size: 27,
    iris: 'second',
  },
  head: [30, -100],
  mouth: [62, -76],
  center: [-26, -120],
  motion: motion('sway', 'pounce', 0.45, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a small dew-beaded orb web held out in the forelegs like a fan',
  k: 0.86,
  dx: -16,
});

export default {
  provenance: provenance('content/families/lacespin/brief.ts', 'P08', 1),
  arts: [lacespin, laceweaver],
} satisfies FormArtModule;
