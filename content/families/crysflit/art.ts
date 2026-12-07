import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  jointLeg,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'crysflit';
/** Pale frost cyan, deep frost blue, static yellow, snow white. */
const palette = { base: '#CDEBF5', second: '#3F6A9E', accent: '#FFD23C', extra: '#FFFFFF' } as const;
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const r = Math.round;
const shift = (pts: XY[], dx: number, dy: number): XY[] => pts.map(([x, y]) => [x + dx, y + dy]);

/** A zigzag vein: a polyline with mitred joins, half-width tapering from w0 to w1. */
function zig(pts: XY[], w0: number, w1: number, fill: 'accent' | 'base' = 'accent'): Prim {
  const left: number[] = [];
  const right: XY[] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [x, y] = pts[i] as XY;
    const [ax, ay] = pts[Math.max(0, i - 1)] as XY;
    const [bx, by] = pts[Math.min(n - 1, i + 1)] as XY;
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const w = (w0 + ((w1 - w0) * i) / (n - 1)) / 2;
    const nx = (-(by - ay) / l) * w;
    const ny = ((bx - ax) / l) * w;
    left.push(r(x + nx), r(y + ny));
    right.unshift([r(x - nx), r(y - ny)]);
  }
  return sub(po(fill, ...left, ...right.flat()), 0.4);
}

/** A flat hexagon frost facet. */
const hex = (x: number, y: number, s: number, fill: 'extra' | 'base' = 'extra') => {
  const d: number[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + Math.PI / 6;
    d.push(r(x + Math.cos(a) * s), r(y + Math.sin(a) * s));
  }
  return sub(po(fill, ...d), 0.4);
};

/** A spark fork: a small four-point star. */
const spark = (x: number, y: number, s: number): Prim =>
  sub(
    po(
      'accent',
      x,
      y - s,
      x + s * 0.3,
      y - s * 0.3,
      x + s,
      y,
      x + s * 0.3,
      y + s * 0.3,
      x,
      y + s,
      x - s * 0.3,
      y + s * 0.3,
      x - s,
      y,
      x - s * 0.3,
      y - s * 0.3,
    ),
    0.4,
  );

/**
 * A lobed outline: each edge bows outward by `lobe` × its length into a rounded frost-fern lobe
 * (0 keeps it straight). Points run anticlockwise on screen.
 */
function lobed(pts: XY[], lobe: number[]): string {
  let d = `M${r(pts[0]?.[0] ?? 0)} ${r(pts[0]?.[1] ?? 0)}`;
  for (let i = 1; i <= pts.length; i++) {
    const a = pts[i - 1] as XY;
    const b = pts[i % pts.length] as XY;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const k = (lobe[i - 1] ?? 0) * l;
    if (!k) {
      d += `L${r(b[0])} ${r(b[1])}`;
      continue;
    }
    const nx = -(b[1] - a[1]) / l;
    const ny = (b[0] - a[0]) / l;
    d += `Q${r((a[0] + b[0]) / 2 + nx * k)} ${r((a[1] + b[1]) / 2 + ny * k)} ${r(b[0])} ${r(b[1])}`;
  }
  return `${d}Z`;
}

/** A feathery comb antenna from `a` to `b`, `w` wide, with barbs and a spark at the tip. */
function antenna(a: XY, b: XY, w: number, near: boolean): Prim[] {
  const out: Prim[] = [lf('second', a[0], a[1], b[0], b[1], w, 3)];
  if (near) {
    for (const t of [0.35, 0.6]) {
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      out.push(lw(`M${r(x - w * 0.45)} ${r(y + 2)}L${r(x + w * 0.45)} ${r(y - 2)}`, 0.55));
    }
  }
  out.push(spark(b[0] + 2, b[1] - 4, near ? 13 : 10));
  return out;
}

interface MothOpts {
  id: string;
  cls: 's' | 'm';
  /** Forewing outline from the root, anticlockwise, with a lobe fraction per edge. */
  fore: XY[];
  foreLobe: number[];
  hind: XY[];
  hindLobe: number[];
  /** Dark frost tip patch on the forewing (clipped to the wing). */
  tip: string;
  /** The zigzag rachis of the frost fern and its white pinnae [x1, y1, x2, y2, w]. */
  rachis: XY[];
  pinnae: [number, number, number, number, number][];
  veins: string[];
  facets: [number, number, number][];
  hindFacet: XY;
  tail?: Prim[];
  /** Thorax and abdomen scale. */
  plump: number;
  k: number;
  dx?: number;
  dy?: number;
  hook: string;
}

function moth(o: MothOpts) {
  const p = o.plump;
  /** Thickness compensation for the form's uniform scale. */
  const t = 1 / o.k;
  return form({
    id: o.id,
    family,
    plan: 'moth',
    cls: o.cls,
    palette,
    batch: 'P02',
    pieces: [
      pc(
        'wingF',
        'wingF',
        1,
        pa('base', lobed(shift(o.fore, 14, -12), o.foreLobe)),
        pa('base', lobed(shift(o.hind, 12, -8), o.hindLobe)),
      ),
      pc('antF', 'crest', 2, ...antenna([42, -164], [58, -218], 16, false)),
      px(
        'hind',
        'wingN',
        3,
        { role: 'hook' },
        pa('base', lobed(o.hind, o.hindLobe)),
        ...o.veins.map((v) => lw(v, 0.55)),
        ...(o.tail ?? []),
        hex(o.hindFacet[0], o.hindFacet[1], 8),
      ),
      px(
        'wing',
        'wingN',
        3,
        { role: 'hook' },
        pa('base', lobed(o.fore, o.foreLobe)),
        mk(pa('second', o.tip)),
        ...o.pinnae.map(([x1, y1, x2, y2, w]) => sub(lf('extra', x1, y1, x2, y2, w * t, 0), 0.4)),
        zig(o.rachis, 11 * t, 10 * t),
        ...o.facets.map(([x, y, s]) => hex(x, y, s)),
      ),
      px(
        'body',
        'body',
        4,
        fur,
        ca('base', 0, -104, -22 * p, -104 + 56 * p, 24 * p, 15 * p),
        lw(`M${r(-14 * p)} ${r(-104 + 22 * p)}Q0 ${r(-98 + 24 * p)} ${r(12 * p)} ${r(-108 + 22 * p)}`, 0.6),
        lw(
          `M${r(-20 * p)} ${r(-104 + 38 * p)}Q${r(-8 * p)} ${r(-100 + 40 * p)} ${r(4 * p)} ${r(-108 + 36 * p)}`,
          0.6,
        ),
        sub(el('base', 12, -116, 32 * p, 34 * p, -20), 0.55),
        lw('M-4 -136Q-12 -118 -6 -98', 0.55),
      ),
      px(
        'head',
        'head',
        5,
        fur,
        tuft('extra', [18, -120], [50, -98], 5, 48),
        ci('base', 46, -142, 26),
        sub(tuft('extra', [40, -160], [44, -176], 3, 22), 0.45),
        ...antenna([52, -164], [92, -214], 22, true),
      ),
      pc(
        'legs',
        'legFN',
        6,
        ...jointLeg(
          'second',
          [
            [32, -102],
            [50, -86],
            [56, -62],
          ],
          6.5 * t,
          { hook: 'second' },
        ),
        ...jointLeg(
          'second',
          [
            [16, -94],
            [26, -72],
            [20, -50],
          ],
          6.5 * t,
          { hook: 'second' },
        ),
      ),
    ],
    eyes: {
      style: 'compound',
      at: [
        [52, -146],
        [66, -142],
      ],
      size: 24,
      iris: 'accent',
    },
    head: [46, -142],
    mouth: [68, -128],
    center: [0, -104],
    k: o.k,
    dx: o.dx,
    dy: o.dy,
    motion: motion('hover', 'swoop', 0.7, 0.04),
    anatomy: ['wings', 'floating', 'legs'],
    hook: o.hook,
  });
}

const crysflit = moth({
  id: 'crysflit',
  cls: 's',
  fore: [
    [2, -128],
    [-30, -186],
    [-72, -218],
    [-108, -222],
    [-126, -196],
    [-122, -164],
    [-100, -142],
    [-70, -128],
    [-36, -116],
    [-6, -110],
  ],
  foreLobe: [0.06, 0.08, 0.42, 0.45, 0.45, 0.45, 0.45, 0.4, 0.3, 0],
  hind: [
    [0, -106],
    [-50, -114],
    [-86, -98],
    [-98, -66],
    [-76, -42],
    [-44, -44],
    [-16, -70],
  ],
  hindLobe: [0.1, 0.3, 0.35, 0.35, 0.3, 0.2, 0],
  tip: 'M-160 -260L-84 -260Q-86 -204 -110 -186Q-126 -176 -132 -140L-160 -140Z',
  rachis: [
    [0, -124],
    [-24, -158],
    [-36, -150],
    [-58, -188],
    [-70, -182],
    [-90, -208],
  ],
  pinnae: [
    [-22, -150, -52, -138, 13],
    [-34, -156, -40, -186, 12],
    [-56, -180, -86, -166, 13],
  ],
  veins: ['M-6 -104L-60 -92', 'M-8 -100L-58 -60', 'M-20 -76L-74 -66'],
  facets: [
    [-110, -204, 8],
    [-116, -170, 6],
  ],
  hindFacet: [-74, -84],
  plump: 1,
  k: 1,
  dx: 16,
  hook: 'broad lobed frost-fern wings with a yellow zigzag vein in each forewing',
});

const crystatic = moth({
  id: 'crystatic',
  cls: 'm',
  fore: [
    [2, -128],
    [-30, -192],
    [-78, -236],
    [-128, -252],
    [-150, -232],
    [-140, -200],
    [-116, -170],
    [-86, -146],
    [-52, -126],
    [-20, -112],
  ],
  foreLobe: [0.05, 0.06, 0.1, 0.45, 0.45, 0.45, 0.45, 0.45, 0.35, 0],
  hind: [
    [0, -106],
    [-50, -116],
    [-88, -104],
    [-104, -76],
    [-98, -50],
    [-66, -40],
    [-30, -58],
  ],
  hindLobe: [0.1, 0.3, 0.35, 0.3, 0.3, 0.25, 0],
  tip: 'M-180 -280L-104 -280Q-104 -224 -128 -206Q-146 -194 -152 -160L-180 -160Z',
  rachis: [
    [0, -124],
    [-24, -160],
    [-38, -152],
    [-62, -196],
    [-76, -188],
    [-110, -232],
  ],
  pinnae: [
    [-22, -152, -54, -140, 13],
    [-36, -158, -44, -190, 12],
    [-60, -188, -94, -172, 13],
    [-74, -196, -84, -226, 12],
  ],
  veins: ['M-6 -104L-64 -96', 'M-8 -100L-66 -56', 'M-24 -72L-86 -70'],
  facets: [
    [-132, -230, 8],
    [-138, -196, 6],
  ],
  hindFacet: [-80, -84],
  tail: [
    zig(
      [
        [-84, -50],
        [-102, -34],
        [-90, -26],
        [-110, -6],
        [-98, -2],
        [-118, 18],
      ],
      26,
      14,
      'base',
    ),
    spark(-120, 22, 14),
  ],
  plump: 1.12,
  k: 0.78,
  dx: 34,
  dy: -30,
  hook: 'long pointed frost-fern wings with yellow zigzag veins and hindwing tails like frozen lightning',
});

export default {
  provenance: provenance('content/families/crysflit/brief.ts', 'P02', 1),
  arts: [crysflit, crystatic],
} satisfies FormArtModule;
