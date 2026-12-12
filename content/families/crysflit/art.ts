import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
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
/** The far wing seen raised on the other side: mirrored, foreshortened, reversed to stay anticlockwise. */
const mirror = (pts: XY[], sx: number, sy: number): XY[] =>
  pts.map(([x, y]): XY => [r(16 + (2 - x) * sx), r(-130 + (y + 128) * sy)]).reverse();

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

/**
 * The frost-fern vein pattern: a narrow yellow zigzag rachis from `root` to `tip` (the static
 * vein), with white fern leaflets branching back from its bends, each with a midrib.
 */
function fern(root: XY, tip: XY, n: number, amp: number, leaf: number, t: number): Prim[] {
  const dx = tip[0] - root[0];
  const dy = tip[1] - root[1];
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  // Trailing side of the wing: rotate the vein direction towards the body's rear and down.
  const px0 = -uy;
  const py0 = ux;
  const side = py0 > 0 ? 1 : -1;
  const pts: XY[] = [];
  for (let i = 0; i <= n; i++) {
    const a = i === 0 || i === n ? 0 : (i % 2 ? amp : -amp) * side;
    pts.push([r(root[0] + dx * (i / n) + px0 * a), r(root[1] + dy * (i / n) + py0 * a)]);
  }
  const out: Prim[] = [];
  for (let i = 1; i < n; i++) {
    const [x, y] = pts[i] as XY;
    const L = leaf * (1 - (i / n) * 0.35);
    const ex = r(x + (px0 * side * 0.8 + ux * 0.6) * L);
    const ey = r(y + (py0 * side * 0.8 + uy * 0.6) * L);
    out.push(sub(lf('extra', x, y, ex, ey, 11 * t, 0), 0.4));
    out.push(lw(`M${x} ${y}L${r(x + (ex - x) * 0.8)} ${r(y + (ey - y) * 0.8)}`, 0.5));
  }
  out.push(zig(pts, 10.5 * t, 10 * t));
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
  /** The fern vein: root, tip, bends, amplitude, leaflet length. */
  fern: [XY, XY, number, number, number];
  hindVeins: string[];
  facets: [number, number, number][];
  hindFacet: XY;
  /** Where the far pair sits relative to the near pair; `mirror` raises it forward instead. */
  far: XY;
  mirror?: boolean;
  farVeins: string[];
  tail?: Prim[];
  /** Near and far antenna tips, antenna width and barb count. */
  ant: [XY, XY, number, number];
  /** Thorax and abdomen scale. */
  plump: number;
  k: number;
  dx?: number;
  dy?: number;
  hook: string;
}

/** A feathery comb antenna from `a` to `b`, `w` wide, with `barbs` barbs and a spark at the tip. */
function antenna(a: XY, b: XY, w: number, barbs: number): Prim[] {
  const out: Prim[] = [lf('second', a[0], a[1], b[0], b[1], w, 3)];
  for (let i = 1; i <= barbs; i++) {
    const t = 0.15 + (0.65 * i) / (barbs + 1);
    const x = a[0] + (b[0] - a[0]) * t;
    const y = a[1] + (b[1] - a[1]) * t;
    out.push(lw(`M${r(x - w * 0.42)} ${r(y + 3)}L${r(x + w * 0.42)} ${r(y - 3)}`, 0.55));
  }
  out.push(spark(b[0] + 2, b[1] - 4, barbs ? 13 : 10));
  return out;
}

function moth(o: MothOpts) {
  const p = o.plump;
  /** Thickness compensation for the form's uniform scale. */
  const t = 1 / o.k;
  const [fx, fy] = o.far;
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
        ...(o.mirror
          ? [pa('base', lobed(mirror(o.fore, fx, fy), [...o.foreLobe].reverse()))]
          : [
              pa('base', lobed(shift(o.fore, fx, fy), o.foreLobe)),
              pa('base', lobed(shift(o.hind, fx * 0.8, fy * 0.6), o.hindLobe)),
            ]),
        ...o.farVeins.map((v) => lw(v, 0.55)),
      ),
      pc('antF', 'crest', 2, ...antenna([42, -164], o.ant[1], o.ant[2] * 0.8, 0)),
      px(
        'hind',
        'wingN',
        3,
        { role: 'hook' },
        pa('base', lobed(o.hind, o.hindLobe)),
        ...o.hindVeins.map((v) => lw(v, 0.55)),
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
        ...fern(...o.fern, t),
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
        sub(tuft('base', [-4, -84 + 30 * (p - 1)], [-30, -60 + 50 * (p - 1)], 4, 36 * p), 0.45),
      ),
      px(
        'head',
        'head',
        5,
        fur,
        tuft('extra', [18, -120], [50, -98], 5, 48 * p),
        ci('base', 46, -142, 26),
        sub(tuft('extra', [40, -160], [44, -176], 3, 22), 0.45),
        ...antenna([52, -164], o.ant[0], o.ant[2], o.ant[3]),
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
      size: Math.max(24, 18.5 / o.k),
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
    [-24, -172],
    [-60, -198],
    [-92, -196],
    [-106, -170],
    [-100, -144],
    [-78, -126],
    [-48, -114],
    [-16, -108],
  ],
  foreLobe: [0.08, 0.12, 0.4, 0.45, 0.45, 0.45, 0.42, 0.35, 0],
  hind: [
    [0, -106],
    [-44, -110],
    [-74, -94],
    [-80, -66],
    [-60, -48],
    [-32, -54],
    [-12, -76],
  ],
  hindLobe: [0.1, 0.35, 0.4, 0.4, 0.35, 0.25, 0],
  tip: 'M-140 -230L-70 -230Q-74 -186 -94 -172Q-106 -162 -112 -136L-140 -136Z',
  fern: [[0, -124], [-74, -184], 4, 6, 34],
  hindVeins: ['M-6 -104L-58 -92', 'M-8 -98L-52 -60'],
  facets: [
    [-94, -182, 7],
    [-100, -156, 6],
  ],
  hindFacet: [-60, -80],
  far: [22, -10],
  farVeins: ['M20 -142Q4 -176 -14 -192', 'M-22 -200Q-44 -212 -62 -212'],
  ant: [[70, -198], [54, -198], 18, 1],
  plump: 1.25,
  k: 1.04,
  dx: 12,
  hook: 'small round frost-fern wings with a yellow zigzag vein and white fern leaflets',
});

const crystatic = moth({
  id: 'crystatic',
  cls: 'm',
  fore: [
    [2, -128],
    [-20, -196],
    [-66, -246],
    [-120, -264],
    [-160, -250],
    [-172, -214],
    [-150, -178],
    [-112, -150],
    [-66, -128],
    [-24, -112],
  ],
  foreLobe: [0.04, 0.06, 0.12, 0.42, 0.45, 0.45, 0.45, 0.42, 0.35, 0],
  hind: [
    [0, -106],
    [-56, -112],
    [-104, -100],
    [-130, -72],
    [-120, -44],
    [-82, -36],
    [-36, -58],
  ],
  hindLobe: [0.1, 0.35, 0.4, 0.4, 0.4, 0.3, 0],
  tip: 'M-200 -300L-110 -300Q-120 -250 -140 -236Q-162 -220 -170 -190L-200 -190Z',
  fern: [[0, -124], [-128, -234], 6, 7, 40],
  hindVeins: ['M-6 -104L-80 -96', 'M-8 -98L-90 -54', 'M-20 -76L-60 -42'],
  facets: [
    [-150, -238, 8],
    [-156, -210, 6],
  ],
  hindFacet: [-92, -76],
  far: [0.42, 0.8],
  mirror: true,
  farVeins: ['M18 -134L66 -206', 'M20 -132L80 -168'],
  ant: [[116, -238], [86, -242], 24, 4],
  tail: [
    zig(
      [
        [-104, -50],
        [-122, -30],
        [-108, -22],
        [-128, 2],
        [-114, 6],
        [-134, 28],
      ],
      26,
      14,
      'base',
    ),
    spark(-136, 32, 14),
  ],
  plump: 1.1,
  k: 0.66,
  dx: 40,
  dy: -32,
  hook: 'wide raised frost-fern wings with branching yellow zigzag veins, long feathery antennae and hindwing tails like frozen lightning',
});

export default {
  provenance: provenance('content/families/crysflit/brief.ts', 'P02', 1),
  arts: growingStages([crysflit, crystatic], ['crysglide', 1, 1, 1, 15, 'm']),
} satisfies FormArtModule;
