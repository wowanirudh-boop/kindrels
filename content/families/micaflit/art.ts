import type { FormArtModule, MarkingSpec, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lf,
  motion,
  muzzle,
  pa,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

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
 * A membrane through `pts` (closed); the edges from index `from` to `to` sag towards (cx, cy) by
 * `sag` in scallops. Mica flakes (angular silver sheets with a fine seam) sit along the scalloped
 * edges, `per` to a scallop, tilted with the edge.
 */
function membrane(
  pts: XY[],
  from: number,
  to: number,
  sag: number,
  per: number,
  size: number,
  fill: 'base' | 'extra' = 'base',
): Prim[] {
  const [cx, cy] = [0, -112];
  let d = `M${pts[0]?.[0]} ${pts[0]?.[1]}`;
  const fl: Prim[] = [];
  for (let i = 1; i < pts.length; i++) {
    const [x, y] = pts[i] as XY;
    const [x0, y0] = pts[i - 1] as XY;
    if (i > from && i <= to) {
      const mx = (x + x0) / 2;
      const my = (y + y0) / 2;
      const k = sag / Math.hypot(mx - cx, my - cy);
      const qx = mx - (mx - cx) * k;
      const qy = my - (my - cy) * k;
      d += `Q${r(qx)} ${r(qy)} ${x} ${y}`;
      for (let j = 0; j < per; j++) {
        const t = (j + 0.5) / per;
        const bx = (1 - t) ** 2 * x0 + 2 * t * (1 - t) * qx + t * t * x;
        const by = (1 - t) ** 2 * y0 + 2 * t * (1 - t) * qy + t * t * y;
        const a = (Math.atan2(y - y0, x - x0) * 180) / Math.PI + (j % 2 ? 14 : -10);
        fl.push(flake(bx, by, size * (j % 2 ? 0.85 : 1), a));
      }
    } else d += `L${x} ${y}`;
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

/** The head: a round skull, short tapering muzzle with a dark nose, small round ears, cheek fluff. */
const head = (x: number, y: number, s: number, z: number) =>
  px(
    'head',
    'head',
    z,
    fur,
    ci('base', x, y, s),
    ...muzzle('second', r(x + s * 0.82), r(y + s * 0.3), r(s * 0.42), r(s * 0.3), { nose: 'extra', rot: 8 }),
    sub(
      tuft('second', [r(x - s * 0.2), r(y + s * 0.62)], [r(x - s * 0.5), r(y + s * 1.05)], 3, r(s * 0.7)),
      0.45,
    ),
    lf('base', r(x - s * 0.35), r(y - s * 0.75), r(x - s * 0.55), r(y - s * 1.2), r(s * 0.66), -2),
    sub(lf('second', r(x - s * 0.38), r(y - s * 0.82), r(x - s * 0.52), r(y - s * 1.1), r(s * 0.4), -2), 0.4),
  );

const micaflit = form({
  id: 'micaflit',
  family,
  plan: 'chiropter',
  cls: 's',
  palette,
  batch: 'P09',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      fur,
      ...membrane(
        [
          [40, -138],
          [62, -214],
          [-76, -198],
          [-122, -118],
          [-46, -118],
        ],
        1,
        3,
        30,
        2,
        13,
        'extra',
      ),
      ...reach([30, -130], [62, -214], 8, -80),
      ...reach([-40, -120], [-76, -198], 8, -120),
    ),
    px(
      'wing',
      'wingN',
      2,
      { ...fur, role: 'hook' },
      ...membrane(
        [
          [44, -112],
          [100, -30],
          [-52, -20],
          [-122, -118],
          [-30, -100],
        ],
        1,
        3,
        40,
        2,
        14,
      ),
      ...reach([34, -110], [100, -30], 9, 60),
      ...reach([-36, -104], [-52, -20], 9, 100),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.3 }, marking: granite(4) },
      el('base', -4, -116, 54, 30, -14),
      sub(tuft('base', [28, -136], [10, -150], 3, 26), 0.45),
    ),
    head(66, -136, 31, 5),
  ],
  eyes: {
    style: 'round',
    at: [
      [66, -142],
      [89, -142],
    ],
    size: 32,
    iris: 'accent',
  },
  head: [66, -136],
  mouth: [94, -124],
  center: [-4, -116],
  dx: 6,
  motion: mo,
  anatomy: ['wings', 'jaws', 'floating', 'claws', 'tail'],
  hook: 'a furred kite membrane from neck to tail tip, its edges flaking into silver mica sheets',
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
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      fur,
      ...membrane(
        [
          [40, -140],
          [100, -200],
          [-96, -204],
          [-128, -116],
          [-46, -120],
        ],
        1,
        3,
        30,
        3,
        12,
        'extra',
      ),
      ...reach([30, -132], [100, -200], 8, -50),
      ...reach([-40, -122], [-96, -204], 8, -120),
    ),
    px(
      'wing',
      'wingN',
      2,
      { ...fur, role: 'hook' },
      ...membrane(
        [
          [44, -112],
          [114, -66],
          [-72, -40],
          [-128, -116],
          [-30, -100],
        ],
        1,
        3,
        38,
        3,
        13,
      ),
      ...reach([34, -110], [114, -66], 10, 40),
      ...reach([-36, -104], [-72, -40], 10, 110),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.3 }, marking: granite(7) },
      el('base', -6, -118, 58, 32, -14),
    ),
    px('plates', 'body', 4, { surface: 'stone', role: 'feature' }, ...plates(24, -146)),
    head(68, -142, 33, 5),
  ],
  eyes: {
    style: 'round',
    at: [
      [68, -148],
      [93, -148],
    ],
    size: 33,
    iris: 'accent',
  },
  head: [68, -142],
  mouth: [98, -128],
  center: [-6, -118],
  k: 0.94,
  dx: 2,
  motion: motion('hover', 'swoop', 0.4, 0.04),
  anatomy: ['wings', 'jaws', 'floating', 'claws', 'tail'],
  hook: 'a broad kite membrane fringed all along with silver mica flakes, below stone-plated shoulders',
});

export default {
  provenance: provenance('content/families/micaflit/brief.ts', 'P09', 1),
  arts: [micaflit, micaglide],
} satisfies FormArtModule;
