import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ci, el, form, lf, lw, mk, motion, type PieceOpts, pa, po, provenance, px, scarBrow, sub } from '../../art/plans/kit';

const family = 'shockbarb';
/** Deep cobalt scales, iridescent violet fins, electric cyan-white zigzag rims, an inky navy gill beard. */
const palette = { base: '#1F4AA8', second: '#8A5CD8', accent: '#C8F7FF', extra: '#141634' };
const scales = { surface: 'glossy' } as const;
const fin: PieceOpts = {};
const smallFin: PieceOpts = {};
const batch = 'art2-d';

const r = (v: number) => Math.round(v * 10) / 10;
type XY = [number, number];

/** A zigzag ridge: a thin polygon band with sharp mitred turns, as a sub-part over its piece. */
function zig(pts: XY[], w: number): Prim {
  const L: number[] = [];
  const R: number[] = [];
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i] as XY;
    const [ax, ay] = pts[Math.max(0, i - 1)] as XY;
    const [bx, by] = pts[Math.min(pts.length - 1, i + 1)] as XY;
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const nx = (-(by - ay) / l) * (w / 2);
    const ny = ((bx - ax) / l) * (w / 2);
    L.push(r(x + nx), r(y + ny));
    R.unshift(r(y - ny));
    R.unshift(r(x - nx));
  }
  return sub(po('accent', ...L, ...R), 0.4);
}

/** A zigzag along an arc round `c` (radius `rad`, degrees a0 to a1), `n` teeth of depth `d`. */
function zigArc(c: XY, rad: number, a0: number, a1: number, n: number, d: number, w: number): Prim {
  const pts: XY[] = [];
  for (let i = 0; i <= n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    const rr = rad + (i % 2 ? d / 2 : -d / 2);
    pts.push([c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr]);
  }
  return zig(pts, w);
}

/** Ray seams fanning from `c` between angles a0 and a1 (degrees), from radius r0 to r1. */
function rays(c: XY, a0: number, a1: number, n: number, r0: number, r1: number): Prim[] {
  const out: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const a = ((a0 + ((a1 - a0) * (i + 0.5)) / n) * Math.PI) / 180;
    out.push(
      lw(
        `M${r(c[0] + Math.cos(a) * r0)} ${r(c[1] + Math.sin(a) * r0)}L${r(c[0] + Math.cos(a) * r1)} ${r(c[1] + Math.sin(a) * r1)}`,
        0.55,
      ),
    );
  }
  return out;
}

/**
 * A fin fan: a sector round `c` from angle a0 to a1 (degrees) with radius `rad`, its rim waved in
 * `n` soft scallops; filled violet, or cobalt for a tail that blooms violet toward its rim
 * (the bloom is the piece's marking).
 */
function fan(
  c: XY,
  rad: number,
  a0: number,
  a1: number,
  n: number,
  fill: 'base' | 'second' = 'second',
): Prim[] {
  const P = (a: number, rr: number) =>
    `${r(c[0] + Math.cos((a * Math.PI) / 180) * rr)} ${r(c[1] + Math.sin((a * Math.PI) / 180) * rr)}`;
  const rim = (rr: number) => {
    let d = `L${P(a0, rr)}`;
    for (let i = 0; i < n; i++) {
      const a = a0 + ((a1 - a0) * (i + 1)) / n;
      const m = a0 + ((a1 - a0) * (i + 0.5)) / n;
      d += `Q${P(m, rr * 1.07)} ${P(a, rr)}`;
    }
    return d;
  };
  return [pa(fill, `M${c[0]} ${c[1]}${rim(rad)}Z`)];
}

/**
 * The fighting head round a snout at (x, y), scaled by `s`: a cobalt cranium with a pale
 * cyan-white face and throat (so the face reads against the dark beard), a big upturned lower jaw
 * thrust past the snout (the brawler's underbite), the mouth line and a heavy scarred brow.
 */
const face = (x: number, y: number, s: number, eye: XY): Prim[] => [
  el('base', r(x - 22 * s), r(y - 4 * s), r(32 * s), r(30 * s), -6),
  mk(el('accent', r(x - 10 * s), r(y + 22 * s), r(34 * s), r(22 * s), -14)),
  sub(
    pa(
      'accent',
      `M${r(x - 34 * s)} ${r(y + 18 * s)}C${r(x - 10 * s)} ${r(y + 30 * s)} ${r(x + 12 * s)} ${r(y + 20 * s)} ${r(x + 18 * s)} ${r(y - 6 * s)}C${r(x + 4 * s)} ${r(y)} ${r(x - 16 * s)} ${r(y + 4 * s)} ${r(x - 34 * s)} ${r(y + 18 * s)}Z`,
    ),
    0.6,
  ),
  lw(`M${r(x + 16 * s)} ${r(y - 5 * s)}Q${r(x - 2 * s)} ${r(y + 1 * s)} ${r(x - 20 * s)} ${r(y + 6 * s)}`, 1),
  ...scarBrow('base', eye, 12 * s),
];

/**
 * A pectoral fin held like a fist: a broad violet lobe from `root` to `tip` with three knuckle
 * spines bulging along its tip, and its ray seams.
 */
const fist = (root: XY, tip: XY, w: number): Prim[] => {
  const dx = tip[0] - root[0];
  const dy = tip[1] - root[1];
  const l = Math.hypot(dx, dy) || 1;
  const nx = -dy / l;
  const ny = dx / l;
  const k = w * 0.32;
  return [
    lf('second', root[0], root[1], tip[0], tip[1], w, 2),
    ...[-0.42, 0, 0.42].map((t) =>
      sub(ci('second', r(tip[0] - (dx / l) * k * 0.9 + nx * w * t), r(tip[1] - (dy / l) * k * 0.9 + ny * w * t), r(k)), 0.5),
    ),
    lw(`M${r(root[0] + dx * 0.15)} ${r(root[1] + dy * 0.15)}L${r(root[0] + dx * 0.62 + nx * w * 0.2)} ${r(root[1] + dy * 0.62 + ny * w * 0.2)}`, 0.6),
    lw(`M${r(root[0] + dx * 0.15)} ${r(root[1] + dy * 0.15)}L${r(root[0] + dx * 0.62 - nx * w * 0.2)} ${r(root[1] + dy * 0.62 - ny * w * 0.2)}`, 0.6),
  ];
};

/** An arc-white lightning stripe (the electric lateral line), a zigzag band through `pts`. */
const bolt = (pts: XY[], w: number): Prim => {
  const { inner: _inner, ...band } = zig(pts, w);
  return mk(band);
};

/*
 * Shockbarb: a short-finned fighter, level and compact, fins half raised, the gill beard just
 * flaring under the jaw.
 */
const shockbarb = form({
  id: 'shockbarb',
  family,
  plan: 'swimmer',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    // A short round tail fan with a zigzag rim.
    px(
      'tail',
      'tail2',
      1,
      { ...fin, role: 'feature' },
      ...fan([-62, -70], 64, 142, 218, 4),
      ...rays([-62, -70], 146, 214, 5, 14, 50),
      zigArc([-62, -70], 60, 150, 210, 5, 12, 15),
    ),
    px('anal', 'tail1', 1.5, smallFin, ...fan([-6, -48], 40, 96, 152, 3)),
    px('dorsal', 'crest', 2, smallFin, ...fan([-18, -102], 42, 196, 252, 3)),
    px(
      'body',
      'body',
      3,
      scales,
      pa(
        'base',
        'M-70 -62C-60 -96 -10 -110 40 -106C74 -102 96 -88 98 -72C98 -54 74 -40 40 -38C-10 -36 -56 -38 -70 -62Z',
      ),
    ),
    px('head', 'head', 4, scales, ...face(92, -76, 1, [88, -90])),
    px(
      'pectoral',
      'wingN',
      5,
      { role: 'feature' },
      // A short, broad ventral fin swept back under the chest, and the pectoral held like a fist.
      lf('second', 44, -44, 22, -22, 16, 3),
      ...fist([34, -68], [56, -46], 24),
    ),
    // The gill beard: a dark frilled membrane flaring from under the gill cover, past the throat.
    px(
      'beard',
      'head',
      3.5,
      { role: 'hook' },
      pa(
        'extra',
        'M68 -112C50 -110 40 -94 40 -76C40 -56 46 -38 58 -24C66 -24 72 -30 76 -38C66 -50 60 -62 60 -76C60 -90 66 -100 74 -106Z',
      ),
      zigArc([64, -72], 28, 108, 242, 6, 8, 14),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [76, -88],
      [90, -90],
    ],
    size: 24,
    iris: 'second',
  },
  head: [74, -78],
  mouth: [102, -82],
  center: [-10, -72],
  motion: motion('swim', 'lunge', 0.45, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'a dark gill beard rimmed with a cyan-white zigzag, flared under the jutting jaw',
  k: 0.92,
  dx: 8,
  batch,
});

/*
 * Shockveil: the full fighter in display: a half-moon tail fan, a tall sail dorsal and a long
 * anal fin spread into a D, the gill beard flared round the head like a mane, the jaw thrust out.
 */
const shockveil = form({
  id: 'shockveil',
  family,
  plan: 'swimmer',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'tail',
      'tail2',
      1,
      {
        role: 'feature',
        marking: { kind: 'bands', fill: 'second', n: 1, size: 0.5, angle: 0, area: [0, 0, 0.55, 1] },
      },
      ...fan([-50, -100], 96, 106, 254, 7, 'base'),
      ...rays([-50, -100], 110, 250, 9, 20, 80),
      zigArc([-50, -100], 92, 112, 248, 9, 14, 15),
    ),
    px('anal', 'tail1', 1.5, smallFin, ...fan([10, -64], 70, 92, 140, 4)),
    px('dorsal', 'crest', 2, smallFin, ...fan([14, -126], 70, 216, 268, 4)),
    px(
      'body',
      'body',
      3,
      scales,
      pa(
        'base',
        'M-62 -96C-52 -128 -6 -138 38 -130C70 -124 88 -110 90 -94C88 -76 66 -64 34 -64C-8 -62 -50 -70 -62 -96Z',
      ),
      // Electric: an arc-white lightning stripe crackles along the lateral line.
      bolt(
        [
          [-56, -100],
          [-30, -112],
          [-14, -94],
          [12, -110],
          [30, -92],
          [52, -104],
        ],
        11,
      ),
    ),
    px('head', 'head', 4, scales, ...face(88, -98, 1.1, [86, -112])),
    // The gill beard, fully flared: a dark frilled ruff that frames the head from nape to throat.
    px(
      'beard',
      'head',
      3.5,
      { role: 'hook' },
      pa(
        'extra',
        'M62 -136C40 -138 26 -118 28 -98C30 -76 38 -56 58 -44C66 -42 74 -46 78 -54C66 -62 60 -76 60 -94C60 -112 64 -124 72 -130Z',
      ),
      zigArc([62, -94], 38, 106, 240, 9, 9, 12),
    ),
    px(
      'pectoral',
      'wingN',
      6,
      {},
      // Broad violet ventral fins swept back along the belly, and the pectoral thrown forward
      // like a fist.
      lf('second', 40, -68, 6, -36, 20, 4),
      sub(lf('second', 30, -68, -8, -44, 16, 4), 0.45),
      ...fist([26, -92], [62, -60], 30),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [72, -110],
      [88, -112],
    ],
    size: 26,
    iris: 'second',
  },
  head: [70, -100],
  mouth: [100, -104],
  center: [-10, -96],
  motion: motion('swim', 'lunge', 0.35, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'a dark gill beard flared round the head like a mane, rimmed with a cyan-white zigzag',
  k: 0.86,
  dx: 10,
  dy: -8,
  batch,
});

export default {
  provenance: provenance('content/families/shockbarb/brief.ts', batch, 4),
  arts: [shockbarb, shockveil],
} satisfies FormArtModule;
