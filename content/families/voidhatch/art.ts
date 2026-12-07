import type { ArtPiece, FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lw,
  motion,
  pc,
  provenance,
  px,
  scaleRows,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'voidhatch';
const palette = { base: '#6A3848', second: '#C8A27A', accent: '#F0A830', extra: '#3A1E2A' };
const shell = { surface: 'chitin' } as const;
type XY = [number, number];
type F = 'base' | 'extra';
const r = (v: number) => Math.round(v);

/**
 * A spider leg through hip, knee, ankle and foot: a thick femur tapering into the tibia and a thin
 * metatarsus (fine seams at the joints), a knee cap and a tarsal hook on near legs.
 */
function leg(p: XY[], t: number, fill: F, near = true): Prim[] {
  const [h, k, a, f] = p as [XY, XY, XY, XY];
  const out: Prim[] = [
    ca(fill, h[0], h[1], k[0], k[1], t, t * 0.82),
    sub(ca(fill, k[0], k[1], a[0], a[1], t * 0.78, Math.max(6.4, t * 0.6)), 0.45),
    sub(ca(fill, a[0], a[1], f[0], f[1], Math.max(6.4, t * 0.58), Math.max(6.4, t * 0.48)), 0.45),
  ];
  if (near) {
    out.push(sub(ci(fill, k[0], k[1], t * 0.95), 0.45));
    const dir = f[0] >= a[0] ? 1 : -1;
    out.push(...claws('extra', [[f[0], f[1] - t * 0.3]], t * 1.2, dir === 1 ? 10 : 170, dir * 0.25));
  }
  return out;
}

/** Bristle tufts on the upper femur of a leg (between hip and knee). */
const hairs = (p: XY[], t: number): Prim => {
  const [h, k] = p as [XY, XY];
  const m: XY = [r(h[0] * 0.4 + k[0] * 0.6), r(h[1] * 0.4 + k[1] * 0.6)];
  return sub(tuft('base', m, [m[0] + (k[1] - h[1]) * 0.25, m[1] - t * 1.6], 3, t * 1.6), 0.45);
};

interface Spider {
  abd: [number, number, number, number, number];
  disc: [number, number, number, number, number];
  ceph: [number, number, number, number, number];
  /** Near legs front to back; far legs front to back. */
  legs: XY[][];
  far: XY[][];
  t: number;
  fang: number;
  plates?: boolean;
}

/** A trapdoor spider: dark far legs, a plump abdomen ending in a round lid, carapace, jaws, near legs. */
function spider(s: Spider): ArtPiece[] {
  const [ax, ay, arx, ary, aa] = s.abd;
  const [dx, dy, drx, dry, da] = s.disc;
  const [cx, cy, crx, cry, ca0] = s.ceph;
  const rad = (ca0 * Math.PI) / 180;
  const fx = cx + Math.cos(rad) * crx * 0.92;
  const fy = cy + Math.sin(rad) * crx * 0.92 + cry * 0.35;
  const L = s.legs as XY[][];
  return [
    pc('legsF', 'legBF', 1, ...s.far.flatMap((p) => leg(p, s.t * 0.62, 'base', false))),
    px(
      'abdomen',
      'body',
      2,
      shell,
      el('base', ax, ay, arx, ary, aa),
      ...(s.plates
        ? scaleRows('second', ax + arx * 0.05, ay - ary * 0.1, arx * 0.84, ary * 0.8, 4, 24, { rim: 5 })
        : [
            lw(
              `M${r(ax + arx * 0.6)} ${r(ay - ary * 0.75)}Q${r(ax)} ${r(ay - ary * 0.55)} ${r(ax - arx * 0.75)} ${r(ay - ary * 0.35)}`,
              0.7,
            ),
            lw(
              `M${r(ax + arx * 0.75)} ${r(ay - ary * 0.2)}Q${r(ax)} ${r(ay)} ${r(ax - arx * 0.8)} ${r(ay + ary * 0.15)}`,
              0.7,
            ),
          ]),
    ),
    px(
      'disc',
      'tail1',
      3,
      {
        surface: 'stone',
        role: 'hook',
        marking: { kind: 'dapples', fill: 'base', n: 4, size: 0.16, seed: 5 },
      },
      el('second', dx, dy, drx, dry, da),
      sub(el('second', dx - drx * 0.15, dy, drx * 0.55, dry * 0.62, da), 0.45),
      ...[-0.75, -0.3, 0.3, 0.75].map((v) =>
        lw(
          `M${r(dx - drx * 0.1)} ${r(dy + dry * v * 0.5)}L${r(dx - drx * 0.3)} ${r(dy + dry * v * 0.95)}`,
          0.6,
        ),
      ),
    ),
    pc(
      'legsB',
      'legBN',
      4,
      ...[L[1], L[2], L[3]].flatMap((p) => leg(p ?? [], s.t, 'base')),
      hairs(L[3] ?? [], s.t),
    ),
    px(
      'head',
      'head',
      5,
      shell,
      el('base', cx, cy, crx, cry, ca0),
      sub(el('base', cx + crx * 0.15, cy - cry * 0.8, crx * 0.4, cry * 0.42, ca0), 0.5),
      lw(
        `M${r(cx - crx * 0.7)} ${r(cy)}Q${r(cx - crx * 0.1)} ${r(cy - cry * 0.4)} ${r(cx + crx * 0.4)} ${r(cy - cry * 0.15)}`,
        0.7,
      ),
    ),
    pc('legsN', 'legFN', 6, ...leg(L[0] ?? [], s.t, 'base'), hairs(L[0] ?? [], s.t)),
    px(
      'jaws',
      'jaw',
      7,
      { ...shell, role: 'feature' },
      el('base', fx, fy, crx * 0.4, cry * 0.85, 20),
      ...claws('extra', [[fx + crx * 0.1, fy + cry * 0.6]], s.fang, 100, -0.4),
      ...claws(
        'second',
        [
          [fx + crx * 0.3, fy - cry * 0.25],
          [fx + crx * 0.36, fy + cry * 0.2],
        ],
        s.fang * 0.5,
        -10,
        0.2,
      ),
    ),
  ];
}

const voidhatch = form({
  id: 'voidhatch',
  family,
  plan: 'arachnid',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: spider({
    abd: [-40, -92, 50, 46, -14],
    disc: [-86, -106, 16, 40, -14],
    ceph: [28, -62, 38, 26, -6],
    t: 12,
    fang: 22,
    legs: [
      [
        [50, -48],
        [92, -100],
        [108, -56],
        [110, -8],
      ],
      [
        [32, -50],
        [58, -92],
        [80, -48],
        [86, -8],
      ],
      [
        [14, -48],
        [-8, -88],
        [-32, -46],
        [-40, -8],
      ],
      [
        [4, -50],
        [-30, -92],
        [-66, -46],
        [-82, -8],
      ],
    ],
    far: [
      [
        [40, -64],
        [66, -122],
        [92, -70],
        [100, -12],
      ],
      [
        [26, -60],
        [44, -110],
        [66, -60],
        [70, -12],
      ],
      [
        [10, -60],
        [-18, -108],
        [-46, -62],
        [-54, -12],
      ],
      [
        [0, -60],
        [-40, -112],
        [-84, -64],
        [-98, -12],
      ],
    ],
  }),
  eyes: {
    style: 'round',
    at: [
      [26, -88],
      [44, -86],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [28, -62],
  mouth: [70, -40],
  center: [-24, -72],
  k: 0.96,
  dx: 0,
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a stout plum trapdoor spider whose plump abdomen ends in a round, flat sand-clay lid of soil and stone',
});

const voidlidder = form({
  id: 'voidlidder',
  family,
  plan: 'arachnid',
  cls: 'l',
  palette,
  surface: 'chitin',
  pieces: spider({
    abd: [-52, -86, 64, 56, -14],
    disc: [-108, -100, 20, 50, -14],
    ceph: [32, -96, 46, 30, -24],
    t: 14,
    fang: 36,
    plates: true,
    legs: [
      [
        [64, -100],
        [96, -176],
        [132, -166],
        [144, -128],
      ],
      [
        [38, -90],
        [80, -140],
        [112, -70],
        [120, -8],
      ],
      [
        [14, -80],
        [-10, -116],
        [-38, -62],
        [-50, -8],
      ],
      [
        [2, -78],
        [-40, -112],
        [-90, -60],
        [-110, -8],
      ],
    ],
    far: [
      [
        [52, -110],
        [74, -190],
        [114, -192],
        [132, -160],
      ],
      [
        [28, -98],
        [60, -152],
        [92, -76],
        [98, -10],
      ],
      [
        [10, -92],
        [-20, -128],
        [-52, -74],
        [-64, -12],
      ],
      [
        [0, -90],
        [-44, -128],
        [-98, -76],
        [-116, -12],
      ],
    ],
  }),
  eyes: {
    style: 'stern',
    at: [
      [30, -128],
      [50, -136],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [32, -96],
  mouth: [80, -70],
  center: [-30, -92],
  k: 0.82,
  dx: -4,
  motion: motion('breathe', 'slam', 0.4, 0.02),
  anatomy: ['legs', 'jaws', 'shell'],
  hook: 'a heavy trapdoor spider rearing its front up, fangs bared, its stone-plated abdomen ending in a broad round lid of soil and stone',
});

export default {
  provenance: provenance('content/families/voidhatch/brief.ts', 'p15', 1),
  arts: [voidhatch, voidlidder],
} satisfies FormArtModule;
