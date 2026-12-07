import type { ArtPiece, FormArtModule, SizeClass } from '../../../src/contracts/art';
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
  scaleRows,
  sub,
  tube,
  tubeBelly,
} from '../../art/plans/kit';

type XY = [number, number];
type Seg = [number, number, number];
const family = 'krilljab';
/** Teal shell, a peach underside, coral knuckle clubs and uropods, violet eyes and eyespots. */
const palette = { base: '#2E9E8C', second: '#F4D6AE', accent: '#F2643C', extra: '#7656CF' };
const shell = { surface: 'chitin' } as const;

/** A fan tail: a central telson and two coral uropods with violet eyespots. */
const fan = (x: number, y: number, s: number) => [
  sub(lf('accent', x, y, x - 26 * s, y - 52 * s, 22 * s, -4), 0.45),
  mk(ci('extra', x - 17 * s, y - 34 * s, 6 * s)),
  sub(lf('accent', x, y, x - 52 * s, y - 18 * s, 22 * s, 4), 0.45),
  mk(ci('extra', x - 34 * s, y - 12 * s, 6 * s)),
  sub(lf('base', x, y, x - 42 * s, y - 40 * s, 20 * s, 0), 0.45),
];

/** The segmented body: one tube from tail to thorax with a tergite seam across each segment. */
function segs(pts: Seg[]) {
  const out = [pa('base', tube(pts))];
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y, r] = pts[i] as Seg;
    const a = pts[i - 1] as Seg;
    const b = pts[i + 1] as Seg;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const tx = (b[0] - a[0]) / l;
    const ty = (b[1] - a[1]) / l;
    const P = (u: number, v: number) =>
      `${Math.round(x + tx * u - ty * v)} ${Math.round(y + ty * u + tx * v)}`;
    out.push(lw(`M${P(0, -r)}Q${P(r * 0.45, 0)} ${P(0, r)}`, 0.8));
  }
  return out;
}

/** A folded raptorial limb: a merus, a coral propodus with a knuckle-club heel, a dactyl folded under. */
function club(sh: XY, c: number, ridges: number) {
  const e: XY = [sh[0] + c * 0.4, sh[1] + c * 1.1];
  const f: XY = [e[0] + c * 1.5, e[1] - c * 0.5];
  const out = [
    ca('base', sh[0], sh[1], e[0], e[1], Math.max(7, c * 0.32), Math.max(6, c * 0.28)),
    sub(lf('accent', e[0] - c * 0.2, e[1] + c * 0.1, f[0], f[1], c * 0.8, -2), 0.5),
    lw(
      `M${f[0] - c * 0.2} ${f[1] + c * 0.32}Q${e[0] + c * 0.5} ${e[1] + c * 0.3} ${e[0] + c * 0.1} ${e[1] + c * 0.25}`,
      0.8,
    ),
    sub(ci('accent', f[0], f[1], c * 0.56), 0.5),
  ];
  for (let i = 0; i < ridges; i++)
    out.push(
      lw(
        `M${f[0] - c * (0.05 + 0.15 * i)} ${f[1] - c * 0.45}Q${f[0] - c * (0.15 * i - 0.17)} ${f[1]} ${f[0] - c * (0.05 + 0.15 * i)} ${f[1] + c * 0.45}`,
        0.7,
      ),
    );
  return out;
}

/** Walking legs from the thorax to the ground, knees raised. */
const walk = (xs: number[], y: number, r: number) =>
  xs.flatMap((x, i) =>
    jointLeg(
      'base',
      [
        [x, y],
        [x + 16 - i * 6, y + (0 - y) * 0.35],
        [x + 10 - i * 8, -6],
      ],
      r,
      { hook: 'second' },
    ),
  );

interface Spec {
  id: string;
  cls: SizeClass;
  segs: Seg[];
  cara: [number, number, number, number, number];
  hd: Seg;
  c: number;
  fan: number;
  extra: ArtPiece[];
  stripes?: boolean;
  ridges?: number;
  eye: number;
  k?: number;
  dx?: number;
  hook: string;
}

function shrimp(o: Spec) {
  const [hx, hy, hr] = o.hd;
  const [cx, cy, crx, cry] = o.cara;
  const last = o.segs[o.segs.length - 1] as Seg;
  const t = o.segs[0] as Seg;
  const mark = o.stripes
    ? ({ ...shell, marking: { kind: 'stripes', fill: 'second', n: 5, size: 0.15, angle: 30 } } as const)
    : shell;
  const s1: XY = [hx - hr * 0.1, hy + hr * 0.8];
  const s2: XY = [hx - hr * 0.5, hy + hr * 0.6];
  return form({
    id: o.id,
    family,
    plan: 'crustacean',
    cls: o.cls,
    palette,
    surface: 'chitin',
    pieces: [
      pc(
        'legsF',
        'legBF',
        1,
        ...walk([last[0] - last[2] * 1.4, last[0] - last[2] * 0.4], last[1] + last[2] * 0.6, 6),
      ),
      px('clubF', 'armF', 1, { ...shell, role: 'hook' }, ...club(s2, o.c * 0.9, o.ridges ?? 0)),
      px('tail', 'tail1', 2, shell, ...fan(t[0] + t[2] * 0.2, t[1], o.fan)),
      px('body', 'body', 3, mark, ...segs(o.segs)),
      px('belly', 'body', 3.2, shell, {
        ...pa('second', tube(tubeBelly(o.segs, 0.32, 1).band)),
        noOutline: true,
      }),
      px(
        'cara',
        'body',
        4,
        mark,
        el('base', cx, cy, crx, cry, o.cara[4]),
        sub(el('base', cx + crx * 0.4, cy - cry * 0.3, crx * 0.6, cry * 0.7, o.cara[4]), 0.5),
      ),
      ...o.extra,
      pc('legs', 'legFN', 5, ...walk([last[0] - last[2] * 1.0, last[0]], last[1] + last[2] * 0.7, 6.5)),
      pc(
        'stalks',
        'head',
        6,
        ca('base', hx - hr * 0.2, hy - hr * 0.5, hx - hr * 0.3, hy - hr * 1.6 - o.eye * 0.6 + 5, 6, 5.5),
        ca('base', hx + hr * 0.4, hy - hr * 0.5, hx + hr * 0.6, hy - hr * 1.5 - o.eye * 0.6 + 5, 6, 5.5),
        ...jointLeg(
          'base',
          [
            [hx + hr * 0.7, hy - hr * 0.3],
            [hx + hr * 1.5, hy - hr * 1.5],
            [hx + hr * 2, hy - hr * 1.8],
          ],
          5,
        ),
      ),
      px(
        'head',
        'head',
        7,
        shell,
        ci('base', hx, hy, hr),
        po('base', hx + hr * 0.7, hy - hr * 0.5, hx + hr * 1.35, hy - hr * 0.1, hx + hr * 0.8, hy + hr * 0.2),
        lf('accent', hx + hr * 0.6, hy + hr * 0.1, hx + hr * 2, hy - hr * 0.1, Math.max(14, hr * 0.6), 4),
        lw(
          `M${hx - hr * 0.6} ${hy + hr * 0.5}Q${hx} ${hy + hr * 0.2} ${hx + hr * 0.5} ${hy + hr * 0.7}`,
          0.6,
        ),
      ),
      px('club', 'armN', 8, { ...shell, role: 'hook' }, ...club(s1, o.c, o.ridges ?? 0)),
    ],
    eyes: {
      style: 'compound',
      at: [
        [hx - hr * 0.3, hy - hr * 1.6],
        [hx + hr * 0.6, hy - hr * 1.5],
      ],
      size: o.eye,
      iris: 'extra',
    },
    head: [hx, hy],
    mouth: [hx + hr, hy + hr * 0.4],
    center: [cx, cy],
    motion: motion('bob', 'strike', 0.55, 0.03),
    anatomy: ['claws', 'legs', 'shell', 'tail'],
    hook: o.hook,
    k: o.k,
    dx: o.dx,
  });
}

const krilljab = shrimp({
  id: 'krilljab',
  cls: 'xs',
  segs: [
    [-84, -20, 15],
    [-60, -24, 19],
    [-36, -31, 22],
    [-13, -43, 24],
    [5, -60, 25],
  ],
  cara: [12, -68, 27, 25, -40],
  hd: [24, -100, 25],
  c: 20,
  fan: 0.9,
  extra: [],
  eye: 30,
  dx: 26,
  hook: 'a tiny mantis shrimp with two folded coral knuckle clubs',
});

const krillbrawl = shrimp({
  id: 'krillbrawl',
  cls: 'm',
  segs: [
    [-100, -20, 16],
    [-76, -26, 20],
    [-52, -35, 24],
    [-29, -51, 27],
    [-11, -75, 28],
  ],
  cara: [-2, -88, 29, 29, -55],
  hd: [8, -128, 27],
  c: 28,
  fan: 1.1,
  extra: [],
  stripes: true,
  eye: 28,
  dx: 38,
  hook: 'a boxer mantis shrimp with a cream-striped shell and big coral knuckle clubs',
});

const krillmaul = shrimp({
  id: 'krillmaul',
  cls: 'l',
  segs: [
    [-104, -22, 18],
    [-80, -30, 23],
    [-56, -43, 27],
    [-34, -63, 31],
    [-20, -92, 32],
  ],
  cara: [-12, -108, 33, 33, -62],
  hd: [-2, -154, 29],
  c: 34,
  fan: 1.1,
  stripes: true,
  ridges: 3,
  extra: [
    px(
      'armour',
      'body',
      4.5,
      { surface: 'glossy', role: 'feature' },
      ...scaleRows('base', -32, -74, 36, 50, 4, 22, { to: 'down', span: [0.05, 0.95], rim: 6 }),
    ),
  ],
  eye: 26,
  dx: 38,
  hook: 'an armoured mantis shrimp with huge ridged knuckle clubs',
});

export default {
  provenance: provenance('content/families/krilljab/brief.ts', 'P07', 1),
  arts: [krilljab, krillbrawl, krillmaul],
} satisfies FormArtModule;
