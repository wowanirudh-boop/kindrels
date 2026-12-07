import type { FormArtModule, MarkingSpec, Prim } from '../../../src/contracts/art';
import { ca, claws, el, form, lf, lw, motion, pa, pc, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'micaflit';
/** Pale sky-slate fur, silver mica, amber eyes and bronze glints, granite grey. */
const palette = { base: '#9BB3C4', second: '#EEF2EC', accent: '#D6A85E', extra: '#647688' };
const mo = motion('hover', 'swoop', 0.5, 0.04);
const fur = { surface: 'fur' } as const;
const r = Math.round;
type XY = [number, number];

/** Granite flecks clipped to a piece. */
const granite = (seed: number): MarkingSpec => ({
  kind: 'spots',
  fill: 'extra',
  n: 5,
  size: 0.06,
  seed,
  area: [0.1, 0.1, 0.8, 0.6],
});

/**
 * A glide membrane stretched between limb anchors (closed). Each edge i (anchor i to i + 1) sags
 * towards `inside` by `sags[i]` of its length as one concave curve (0: a straight attachment line,
 * hidden under the body). Mica flakes hang along the sagging edges, `per` to an edge.
 */
function membrane(
  pts: XY[],
  sags: number[],
  inside: XY,
  per: number,
  size: number,
  fill: 'base' | 'extra' = 'base',
): Prim[] {
  let d = `M${pts[0]?.[0]} ${pts[0]?.[1]}`;
  const fl: Prim[] = [];
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i] as XY;
    const [x, y] = pts[(i + 1) % pts.length] as XY;
    const sg = sags[i] ?? 0;
    if (sg <= 0) {
      d += `L${x} ${y}`;
      continue;
    }
    const mx = (x + x0) / 2;
    const my = (y + y0) / 2;
    const len = Math.hypot(x - x0, y - y0);
    const k = (2 * sg * len) / Math.hypot(inside[0] - mx, inside[1] - my);
    const qx = mx + (inside[0] - mx) * k;
    const qy = my + (inside[1] - my) * k;
    d += `Q${r(qx)} ${r(qy)} ${x} ${y}`;
    for (let j = 0; j < per; j++) {
      const t = (j + 0.6) / (per + 0.2);
      const bx = (1 - t) ** 2 * x0 + 2 * t * (1 - t) * qx + t * t * x;
      const by = (1 - t) ** 2 * y0 + 2 * t * (1 - t) * qy + t * t * y;
      const a = (Math.atan2(y - y0, x - x0) * 180) / Math.PI + (j % 2 ? 16 : -12);
      fl.push(flake(bx, by, size * (j % 2 ? 0.85 : 1), a));
    }
  }
  return [pa(fill, `${d}Z`), ...fl];
}

/** One mica flake: a rhombus sheet centred on (x, y), tilted by `a` degrees. */
function flake(x: number, y: number, s: number, a: number): Prim {
  const t = (a * Math.PI) / 180;
  const u = (p: number, q: number) =>
    `${r(x + Math.cos(t) * p - Math.sin(t) * q)} ${r(y + Math.sin(t) * p + Math.cos(t) * q)}`;
  return sub(
    pa('second', `M${u(-s, s * 0.1)}L${u(-s * 0.2, -s * 0.5)}L${u(s, -s * 0.15)}L${u(s * 0.15, s * 0.55)}Z`),
    0.45,
  );
}

/** A limb along a membrane edge: a furred bone, a pale palm and small dark claws at the end. */
const reach = (a: XY, b: XY, t: number, clawAng: number): Prim[] => [
  ca('base', a[0], a[1], b[0], b[1], t, t * 0.7),
  sub(el('second', b[0], b[1], t, t * 0.8), 0.45),
  ...claws('extra', [b, [b[0] - 4, b[1] + 4]], 10, clawAng, 0.4),
];

/** The head: an oval skull, a long narrow tapering muzzle with a dark nose, small round ears. */
const head = (x: number, y: number, s: number, z: number) =>
  px(
    'head',
    'head',
    z,
    fur,
    el('base', x, y, s * 1.05, s * 0.9, 6),
    sub(
      ca(
        'second',
        r(x + s * 0.5),
        r(y + s * 0.35),
        r(x + s * 1.45),
        r(y + s * 0.55),
        r(s * 0.36),
        r(s * 0.2),
      ),
      0.5,
    ),
    sub(el('extra', r(x + s * 1.5), r(y + s * 0.48), 6, 5.5), 0.4),
    lw(
      `M${r(x + s * 1.35)} ${r(y + s * 0.68)}Q${r(x + s * 1.0)} ${r(y + s * 0.75)} ${r(x + s * 0.7)} ${r(y + s * 0.62)}`,
      0.8,
    ),
    sub(
      tuft('second', [r(x - s * 0.3), r(y + s * 0.6)], [r(x - s * 0.6), r(y + s * 1.0)], 3, r(s * 0.7)),
      0.45,
    ),
    lf('base', r(x - s * 0.5), r(y - s * 0.7), r(x - s * 0.72), r(y - s * 1.1), r(s * 0.6), -2),
    sub(
      lf('second', r(x - s * 0.53), r(y - s * 0.77), r(x - s * 0.68), r(y - s * 1.0), r(s * 0.36), -2),
      0.4,
    ),
  );

/**
 * One glider: the far membrane peeking above the back, the near membrane hanging between wrist,
 * ankle and tail tip, the limbs spread at its corners, the body and head on top.
 */
function glider(o: {
  near: XY[];
  nearSag: number[];
  far: XY[];
  farSag: number[];
  per: number;
  size: number;
  body: [number, number, number, number];
  extra?: ReturnType<typeof px>[];
}) {
  const [bx, by, brx, bry] = o.body;
  const inside: XY = [bx, by];
  const [nNeck, nWrist, nAnkle, nTail] = o.near as [XY, XY, XY, XY];
  const [, fWrist, fAnkle] = o.far as [XY, XY, XY];
  return [
    px(
      'wingF',
      'wingF',
      1,
      fur,
      ...membrane(o.far, o.farSag, [bx, by + 20], Math.max(1, o.per - 1), o.size * 0.85, 'extra'),
      ...reach([bx + brx * 0.6, by - bry * 0.6], fWrist, 8, -60),
      ...reach([bx - brx * 0.6, by - bry * 0.5], fAnkle, 8, -130),
    ),
    px(
      'wing',
      'wingN',
      2,
      { ...fur, role: 'hook' },
      ...membrane(o.near, o.nearSag, inside, o.per, o.size),
      lw(
        `M${r(bx - brx * 0.8)} ${r(by + 4)}Q${r((bx - brx + nTail[0]) / 2)} ${r(by + 8)} ${nTail[0] + 8} ${nTail[1]}`,
        0.8,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.3 }, marking: granite(4) },
      el('base', bx, by, brx, bry, -8),
    ),
    pc(
      'limbs',
      'legBN',
      4,
      ...reach([nNeck[0] - 8, nNeck[1] + 2], nWrist, 8, 40),
      ...reach([bx - brx * 0.55, by + bry * 0.3], nAnkle, 9, 120),
    ),
    ...(o.extra ?? []),
  ];
}

const micaflit = form({
  id: 'micaflit',
  family,
  plan: 'chiropter',
  cls: 's',
  palette,
  batch: 'P09',
  pieces: glider({
    near: [
      [52, -112],
      [96, -32],
      [-52, -18],
      [-118, -96],
      [-40, -104],
    ],
    nearSag: [0.1, 0.2, 0.16, 0.08, 0],
    far: [
      [36, -130],
      [66, -200],
      [-66, -196],
      [-40, -126],
    ],
    farSag: [0.06, 0.16, 0.06, 0],
    per: 2,
    size: 13,
    body: [-4, -114, 52, 26],
    extra: [head(66, -132, 28, 5)],
  }),
  eyes: {
    style: 'round',
    at: [
      [72, -140],
      [92, -140],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [66, -132],
  mouth: [102, -116],
  center: [-4, -114],
  dx: 6,
  motion: mo,
  anatomy: ['wings', 'jaws', 'floating', 'claws', 'tail'],
  hook: 'a furred membrane hanging between wrist, ankle and tail tip, its scalloped edges flaking into silver mica sheets',
});

/** Stone shoulder plates: overlapping granite scales over the shoulder, each with a seam. */
const plates = (x: number, y: number): Prim[] =>
  [
    [x - 26, y + 4, 17, -24],
    [x - 6, y - 4, 18, -14],
    [x + 12, y + 4, 16, -4],
  ].map(([px0 = 0, py = 0, s0 = 0, a = 0]) => {
    const t = (a * Math.PI) / 180;
    const u = (p: number, q: number) =>
      `${r(px0 + Math.cos(t) * p - Math.sin(t) * q)} ${r(py + Math.sin(t) * p + Math.cos(t) * q)}`;
    return sub(
      pa(
        'extra',
        `M${u(-s0, 0)}L${u(-s0 * 0.4, -s0 * 0.7)}L${u(s0 * 0.6, -s0 * 0.6)}L${u(s0, s0 * 0.1)}L${u(0, s0 * 0.6)}Z`,
      ),
      0.5,
    );
  });

const micaglide = form({
  id: 'micaglide',
  family,
  plan: 'chiropter',
  cls: 'm',
  palette,
  batch: 'P09',
  pieces: glider({
    near: [
      [56, -114],
      [112, -58],
      [-78, -42],
      [-126, -98],
      [-44, -104],
    ],
    nearSag: [0.1, 0.2, 0.16, 0.08, 0],
    far: [
      [38, -134],
      [100, -188],
      [-100, -184],
      [-44, -128],
    ],
    farSag: [0.06, 0.14, 0.06, 0],
    per: 3,
    size: 12,
    body: [-6, -116, 56, 28],
    extra: [
      px('plates', 'body', 4, { surface: 'stone', role: 'feature' }, ...plates(22, -138)),
      head(70, -134, 30, 5),
    ],
  }),
  eyes: {
    style: 'round',
    at: [
      [76, -142],
      [97, -142],
    ],
    size: 31,
    iris: 'accent',
  },
  head: [70, -134],
  mouth: [108, -118],
  center: [-6, -116],
  k: 0.94,
  dx: 2,
  motion: motion('hover', 'swoop', 0.4, 0.04),
  anatomy: ['wings', 'jaws', 'floating', 'claws', 'tail'],
  hook: 'a broad membrane slung between spread limbs, fringed all along with silver mica flakes, below stone-plated shoulders',
});

export default {
  provenance: provenance('content/families/micaflit/brief.ts', 'P09', 1),
  arts: [micaflit, micaglide],
} satisfies FormArtModule;
