import type { FormArtModule, MarkingSpec, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, claws, el, form, lw, motion, pa, pc, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'micaflit';
/** Pale sky-slate fur, silver mica, amber eyes and bronze glints, granite grey. */
const palette = { base: '#9BB3C4', second: '#EEF2EC', accent: '#D6A85E', extra: '#647688' };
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

/**
 * The colugo head: a round skull, a short rounded snout with a dark button nose, small round ears
 * and a pale cheek tuft, so the big eyes lead the face.
 */
const head = (x: number, y: number, s: number, z: number) =>
  px(
    'head',
    'head',
    z,
    fur,
    el('base', x, y, s, s * 0.92),
    sub(el('second', r(x + s * 0.56), r(y + s * 0.4), r(s * 0.38), r(s * 0.3), -8), 0.5),
    sub(el('extra', r(x + s * 0.86), r(y + s * 0.3), 6.5, 5.5), 0.4),
    lw(
      `M${r(x + s * 0.86)} ${r(y + s * 0.5)}Q${r(x + s * 0.7)} ${r(y + s * 0.64)} ${r(x + s * 0.46)} ${r(y + s * 0.58)}`,
      0.8,
    ),
    sub(
      tuft('second', [r(x - s * 0.3), r(y + s * 0.6)], [r(x - s * 0.55), r(y + s * 0.95)], 3, r(s * 0.7)),
      0.45,
    ),
    el('base', r(x - s * 0.62), r(y - s * 0.66), r(s * 0.34), r(s * 0.32), -20),
    sub(el('second', r(x - s * 0.6), r(y - s * 0.62), r(s * 0.22), r(s * 0.2), -20), 0.4),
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
      ...membrane(o.far, o.farSag, [bx, by + 20], Math.max(1, o.per - 1), o.size * 0.85, 'base'),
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

/** A bent limb (upper, lower) ending in a pale palm with dark claws gripping towards +x. */
const bent = (a: XY, k: XY, b: XY, t: number, clawAng = 0): Prim[] => [
  ca('base', a[0], a[1], k[0], k[1], t, t * 0.85),
  sub(ca('base', k[0], k[1], b[0], b[1], t * 0.85, t * 0.7), 0.5),
  sub(el('second', b[0], b[1], t * 1.05, t * 0.85), 0.45),
  ...claws(
    'extra',
    [
      [b[0] + 4, b[1] - 6],
      [b[0] + 6, b[1]],
      [b[0] + 4, b[1] + 6],
    ],
    12,
    clawAng,
    0.45,
  ),
];

/** Points along a cubic curve, for placing mica flakes on a hem. */
const onCubic = (p0: XY, c1: XY, c2: XY, p1: XY, ts: number[]): XY[] =>
  ts.map((t) => {
    const u = 1 - t;
    const f = (i: 0 | 1) => u ** 3 * p0[i] + 3 * u * u * t * c1[i] + 3 * u * t * t * c2[i] + t ** 3 * p1[i];
    return [f(0), f(1)];
  });

/**
 * Stage 1 clings side-on to a trunk (on its right, unseen): the body lies diagonal, rump low and
 * shoulders high; the forelimb reaches high up the trunk and the hind limb grips low, both with
 * dark claws; the slack membrane hangs from forearm to hind leg like a loose cloak along the
 * flank, its hem flaking into mica; the tail and tail membrane hang below; the head turns to the
 * viewer over the shoulder.
 */
const HEM: [XY, XY, XY, XY] = [
  [54, -146],
  [62, -10],
  [-30, 0],
  [-50, -74],
];
const micaflit = form({
  id: 'micaflit',
  family,
  plan: 'chiropter',
  cls: 's',
  palette,
  batch: 'P09',
  pieces: [
    pc(
      'limbsF',
      'legBF',
      1,
      ...bent([40, -140], [58, -150], [80, -176], 8, -10),
      ...bent([-20, -78], [14, -62], [70, -56], 8, 10),
    ),
    px(
      'tail',
      'tail1',
      2,
      fur,
      pa('base', 'M-38 -80Q-70 -60 -62 -8Q-34 -26 -4 -54Z'),
      ca('base', -42, -70, -62, -12, 11, 7),
      lw('M-46 -60Q-40 -40 -50 -18', 0.6),
      flake(-50, -30, 11, 120),
      flake(-26, -42, 11, 140),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.3 }, marking: granite(4) },
      el('base', 0, -106, 70, 32, -50),
    ),
    px(
      'wing',
      'wingN',
      2,
      { ...fur, role: 'hook' },
      pa(
        'base',
        `M${HEM[0].join(' ')}C${HEM[1].join(' ')} ${HEM[2].join(' ')} ${HEM[3].join(' ')}Q-40 -100 22 -150Z`,
      ),
      lw('M40 -110Q34 -50 10 -24', 0.7),
      lw('M-6 -70Q-14 -40 -24 -20', 0.7),
      ...onCubic(...HEM, [0.3, 0.5, 0.7, 0.88]).map(([x, y], i) =>
        flake(x, y + 2, i % 2 ? 13 : 15, 150 - i * 30),
      ),
    ),
    pc(
      'limbs',
      'legBN',
      5,
      ...bent([34, -132], [56, -164], [76, -202], 10, -20),
      ...bent([-34, -70], [-4, -48], [64, -80], 11, 0),
    ),
    head(34, -178, 30, 6),
  ],
  eyes: {
    style: 'round',
    at: [
      [34, -184],
      [58, -184],
    ],
    size: 32,
    iris: 'accent',
  },
  head: [34, -178],
  mouth: [58, -162],
  center: [0, -106],
  dx: -8,
  motion: motion('sway', 'swoop', 0.4, 0.03),
  anatomy: ['wings', 'jaws', 'floating', 'claws', 'tail'],
  hook: 'clings side-on to a trunk with its furred membrane hanging like a loose cloak along the flank, the hem flaking into silver mica sheets',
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
  provenance: provenance('content/families/micaflit/brief.ts', 'P09', 2),
  arts: growingStages([micaflit, micaglide], ['micaglint', 0, 1, -4, 5, 'm']),
} satisfies FormArtModule;
