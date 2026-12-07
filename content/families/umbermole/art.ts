import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lf,
  limb,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'umbermole';
/** Umber fur, pale root-cream paws and rootlets, a pink star nose, dark packed soil. */
const palette = { base: '#8A6A4A', second: '#E8D2AE', accent: '#E8848E', extra: '#584330' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];

/** The star nose: a fan of fleshy pink rays around a nose disc. */
function star(cx: number, cy: number, r: number, n: number) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = ((-150 + (300 * i) / (n - 1)) * Math.PI) / 180;
    out.push(sub(lf('accent', cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 14, 0), 0.4));
  }
  out.push(sub(ci('accent', cx, cy, r * 0.42), 0.4));
  return out;
}

/**
 * A mound of packed soil sitting flat on the back from `l` to `r`: a domed, clod-lumpy top `h`
 * high and a lumpy underside, a strata seam, and pale rootlets (long roots and fringes) hanging
 * from the underside.
 */
function soil(l: XY, r: XY, h: number, lumps: number, roots: [number, number, number][], fringe: XY[]) {
  const at = (t: number): XY => [
    l[0] + (r[0] - l[0]) * t,
    l[1] + (r[1] - l[1]) * t - h * Math.sin(Math.PI * t) ** 0.45,
  ];
  let d = `M${l[0]} ${l[1]}`;
  for (let i = 1; i <= lumps; i++) {
    const p = at(i / lumps);
    const m = at((i - 0.5) / lumps);
    d += `Q${m[0].toFixed(1)} ${(m[1] - 9).toFixed(1)} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  }
  for (let i = 1; i <= lumps; i++) {
    const x0 = r[0] + (l[0] - r[0]) * ((i - 1) / lumps);
    const y0 = r[1] + (l[1] - r[1]) * ((i - 1) / lumps);
    const x1 = r[0] + (l[0] - r[0]) * (i / lumps);
    const y1 = r[1] + (l[1] - r[1]) * (i / lumps);
    d += `Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + 14} ${x1} ${y1}`;
  }
  const out = [pa('extra', `${d}Z`)];
  const s0 = at(0.18);
  const s1 = at(0.82);
  out.push(lw(`M${s0[0].toFixed(1)} ${(s0[1] + h * 0.3).toFixed(1)}Q${at(0.5)[0].toFixed(1)} ${(at(0.5)[1] + h * 0.2).toFixed(1)} ${s1[0].toFixed(1)} ${(s1[1] + h * 0.3).toFixed(1)}`, 0.7));
  for (const [x, y, len] of roots)
    out.push(
      sub(
        pa(
          'second',
          tube([
            [x, y, 7],
            [x - 6, y + len * 0.45, 6.5],
            [x + 4, y + len * 0.8, 6.5],
            [x - 2, y + len, 6.5],
          ]),
        ),
        0.45,
      ),
    );
  for (const [x, y] of fringe) out.push(sub(tuft('second', [x, y], [x - 2, y + 32], 3, 22), 0.45));
  return out;
}

/** A shovel forepaw: arm, a broad pale palm turned out with two seams, four long pale claws. */
function spade(sh: XY, el0: XY, wr: XY, t: number, ang: number) {
  const a = (ang * Math.PI) / 180;
  const c: XY = [wr[0] + Math.cos(a) * t * 0.9, wr[1] + Math.sin(a) * t * 0.9];
  const n: XY = [-Math.sin(a), Math.cos(a)];
  const tips: XY[] = [-1.1, -0.4, 0.3, 1].map((v) => [
    c[0] + Math.cos(a) * t * 0.9 + n[0] * v * t * 0.62,
    c[1] + Math.sin(a) * t * 0.9 + n[1] * v * t * 0.62,
  ]);
  const seam = (v: number) =>
    lw(
      `M${c[0] + n[0] * v * t} ${c[1] + n[1] * v * t}l${Math.cos(a) * t * 0.8} ${Math.sin(a) * t * 0.8}`,
      0.6,
    );
  return [
    ca('base', sh[0], sh[1], el0[0], el0[1], t * 1.05, t * 0.85),
    sub(ca('base', el0[0], el0[1], wr[0], wr[1], t * 0.85, t * 0.7), 0.5),
    sub(el('second', c[0], c[1], t * 1.25, t * 0.9, ang), 0.5),
    seam(-0.3),
    seam(0.35),
    ...claws('second', tips, t * 1.1, ang, 0.3),
  ];
}

const hind = (hip: XY, knee: XY, ankle: XY, t: number, len = 2.6) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.55,
    fill: 'base',
    foot: 'paw',
    footFill: 'second',
    footLen: t * 0.55 * len,
  });

/** Velvet fur seams: short arcs. */
const seams = (pts: [number, number, number][]) =>
  pts.map(([x, y, r]) => lw(`M${x - r} ${y}Q${x} ${y + r * 0.7} ${x + r} ${y}`, 0.6));

const umbermole = form({
  id: 'umbermole',
  family,
  plan: 'quadruped',
  batch: 'P12',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...hind([-82, -70], [-56, -34], [-76, -12], 17),
      ...spade([30, -54], [42, -32], [52, -16], 15, 0),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ca('base', -96, -74, -104, -98, 11, 7),
      sub(tuft('base', [-102, -92], [-108, -114], 3, 16), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.26 } },
      pa(
        'base',
        'M-108 -60C-110 -96 -70 -114 -20 -114C30 -114 60 -100 76 -80L70 -34C40 -20 -40 -18 -84 -26C-102 -32 -108 -44 -108 -60Z',
      ),
      ...seams([
        [-82, -84, 10],
        [-40, -78, 11],
        [0, -84, 10],
        [-60, -58, 10],
        [-18, -56, 11],
      ]),
    ),
    px(
      'clod',
      'body',
      4,
      { surface: 'stone', role: 'hook' },
      ...soil(
        [-80, -100],
        [14, -110],
        44,
        4,
        [
          [-78, -100, 42],
          [20, -110, 30],
        ],
        [[-30, -104]],
      ),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...hind([-66, -72], [-30, -34], [-50, -12], 17),
      ...spade([46, -60], [62, -36], [72, -17], 17, -4),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      el('base', 66, -92, 44, 36, -22),
      sub(ca('base', 90, -110, 110, -136, 20, 14), 0.5),
      lw('M100 -106Q110 -116 114 -126', 0.7),
      sub(tuft('base', [36, -112], [34, -134], 3, 26), 0.45),
      sub(tuft('second', [70, -66], [80, -54], 3, 20), 0.45),
      ...star(117, -146, 17, 7),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [78, -110],
      [96, -116],
    ],
    size: 23,
    iris: 'extra',
  },
  head: [66, -94],
  mouth: [112, -112],
  center: [-14, -70],
  motion: motion('breathe', 'lunge', 0.5, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a pink star nose and a flat clod of packed soil on its back, trailing pale rootlets',
  k: 0.86,
});

const umberdelve = form({
  id: 'umberdelve',
  family,
  plan: 'quadruped',
  batch: 'P12',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...hind([-90, -70], [-62, -36], [-88, -12], 22),
      ...spade([30, -110], [58, -70], [76, -22], 20, -4),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ca('base', -110, -44, -132, -30, 12, 8),
      sub(tuft('base', [-126, -34], [-142, -24], 3, 18), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.26 } },
      pa(
        'base',
        'M-118 -40C-124 -84 -96 -132 -50 -164C-14 -190 30 -200 58 -186L80 -136C78 -96 60 -58 34 -36C-6 -18 -72 -14 -100 -20C-112 -24 -118 -32 -118 -40Z',
      ),
      ...seams([
        [-88, -66, 11],
        [-56, -90, 12],
        [-50, -50, 11],
        [-12, -70, 12],
        [20, -96, 11],
        [40, -130, 11],
      ]),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...hind([-80, -92], [-22, -40], [-48, -12], 21, 3.3),
      ...spade([48, -140], [92, -124], [120, -100], 22, 24),
    ),
    px(
      'head',
      'head',
      5,
      fur,
      el('base', 86, -176, 46, 34, 26),
      sub(ca('base', 106, -162, 128, -140, 21, 14), 0.5),
      lw('M110 -142Q120 -134 126 -132', 0.7),
      sub(tuft('second', [78, -148], [84, -132], 3, 20), 0.45),
      ...star(138, -130, 19, 9),
    ),
    px(
      'mantle',
      'body',
      6,
      { surface: 'stone', role: 'hook' },
      ...soil(
        [-96, -122],
        [40, -192],
        50,
        5,
        [
          [-90, -126, 52],
          [-56, -144, 46],
          [-20, -162, 40],
          [30, -186, 30],
        ],
        [
          [-74, -134],
          [-38, -152],
          [4, -172],
        ],
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [92, -186],
      [110, -180],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [92, -176],
  mouth: [132, -126],
  center: [-20, -100],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a slab of packed earth over the shoulders, fringed with hanging rootlets; one shovel paw raised to dig',
  k: 0.74,
  dx: -14,
});

export default {
  provenance: provenance('content/families/umbermole/brief.ts', 'P12', 1),
  arts: [umbermole, umberdelve],
} satisfies FormArtModule;
