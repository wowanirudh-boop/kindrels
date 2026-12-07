import type { ArtPiece, FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  claws,
  el,
  form,
  lf,
  ln,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'jutpup';
/** Icy blue-grey hide, brown tidal mud, clear ice tusks, a cream whisker pad. */
const palette = { base: '#A9C6D3', second: '#7A5E48', accent: '#DDF5FF', extra: '#F1E3CF' };
const r = Math.round;

interface Walrus {
  /** Head centre and radius. */
  hx: number;
  hy: number;
  hr: number;
  /** Body length behind x = 0 and hump height. */
  L: number;
  H: number;
  /** Tusk length below the whisker pad. */
  T: number;
  mud?: boolean;
  /** Dried mud cakes clumped on the back and flank. */
  cakes?: boolean;
  floe?: ArtPiece;
  /** Head tipped up by this many degrees. */
  tilt?: number;
  /** Near fore-flipper shoulder. */
  shoulder?: [number, number];
}

/** A tusk: a faceted tapering ice blade with a facet seam. */
const tusk = (x: number, y: number, len: number, w: number, lean: number) => [
  sub(
    po(
      'accent',
      x - w / 2,
      y,
      x + w / 2,
      y,
      r(x + lean + w * 0.18),
      y + len,
      r(x + lean - w * 0.15),
      r(y + len - w * 0.5),
    ),
    0.5,
  ),
  lw(`M${x} ${y + 4}L${r(x + lean)} ${r(y + len - w * 0.4)}`, 0.6),
];

/** A flipper: a leaf with digit seams. */
const flipper = (
  fill: 'base' | 'second',
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  w: number,
  bend: number,
) => {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  return [
    lf(fill, x1, y1, x2, y2, w, bend),
    lw(
      `M${r(mx - w * 0.1)} ${r(my - w * 0.2)}L${r(x2 - (x2 - x1) * 0.25 - w * 0.12)} ${r(y2 - (y2 - y1) * 0.25)}`,
      0.6,
    ),
    lw(
      `M${r(mx + w * 0.1)} ${r(my + w * 0.05)}L${r(x2 - (x2 - x1) * 0.25 + w * 0.12)} ${r(y2 - (y2 - y1) * 0.25)}`,
      0.6,
    ),
  ];
};

/** Dried mud plates on the caked underside: crack seams. */
const cracks = (x0: number, hx: number, H: number) => {
  const y = -r(H * 0.12);
  const w = (hx - x0) / 4;
  return [0, 1, 2].map((i) =>
    lw(`M${r(x0 + w * (i + 0.7))} -4L${r(x0 + w * (i + 0.9))} ${y}L${r(x0 + w * (i + 1.4))} ${y - 6}`, 0.6),
  );
};

/** A point on a cubic Bézier. */
type XY = [number, number];
const bez = ([a, b, c, d]: [XY, XY, XY, XY], t: number): XY => {
  const u = 1 - t;
  const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t] as const;
  const at = (k: 0 | 1) => w[0] * a[k] + w[1] * b[k] + w[2] * c[k] + w[3] * d[k];
  return [at(0), at(1)];
};

/** The back line from the tail to the shoulder (the first curve of the body path). */
const backCurve = (L: number, H: number, hx: number): [XY, XY, XY, XY] => [
  [-L, -18],
  [r(-L * 0.75), -r(H * 0.72)],
  [r(-L * 0.3), -H],
  [r(hx * 0.2), -H],
];

/** Lumpy dried mud cakes clumped on the back and flank, with crack seams. */
function mudCakes(o: Walrus): ArtPiece {
  const bc = backCurve(o.L, o.H, o.hx);
  const prims = [0.35, 0.55, 0.75].flatMap((t, i) => {
    const [x, y] = bez(bc, t);
    const s = 18 - i * 2;
    return [
      sub(el('second', r(x), r(y + s * 1.0), s * 1.7, s * 0.75, -14 + i * 12), 0.5),
      lw(`M${r(x - s * 0.8)} ${r(y + s)}L${r(x)} ${r(y + s * 0.8)}L${r(x + s * 0.6)} ${r(y + s * 1.2)}`, 0.6),
    ];
  });
  const [fx, fy] = bez(bc, 0.6);
  prims.push(sub(el('second', r(fx + 10), r(fy + o.H * 0.45), 28, 12, 6), 0.5));
  return px('mud', 'body', 3.2, { surface: 'matte' }, ...prims);
}

function walrus(o: Walrus): ArtPiece[] {
  const { hx, hy, hr, L, H, T } = o;
  const tilt = ((o.tilt ?? 0) * Math.PI) / 180;
  /** A head-local point (units of the head radius), turned by the head tilt. */
  const F = (u: number, v: number): [number, number] => [
    r(hx + (u * Math.cos(tilt) + v * Math.sin(tilt)) * hr),
    r(hy + (-u * Math.sin(tilt) + v * Math.cos(tilt)) * hr),
  ];
  const P = (u: number, v: number) => F(u, v).join(' ');
  const bc = backCurve(L, H, hx);
  const body = `M${bc[0].join(' ')}C${bc[1].join(' ')} ${bc[2].join(' ')} ${bc[3].join(' ')}C${r(hx * 0.7)} -${H} ${r(hx - hr * 1.1)} ${r(hy + hr * 0.1)} ${hx} ${hy}L${r(hx + hr * 0.05)} -44C${r(hx + hr * 0.1)} -14 ${hx - 14} -2 ${hx - 40} -2L${r(-L * 0.6)} -2C${r(-L * 0.88)} -2 ${-L} -8 ${-L} -18Z`;
  const [tx, ty] = F(0.7, 0.7);
  const lean = T * Math.sin(tilt) * 0.9;
  const sh = o.shoulder ?? [hx - 56, -66];
  const ft: [number, number] = [sh[0] + 46, -8];
  return [
    pc('flipperF', 'legFF', 1, lf('second', sh[0] - 4, sh[1] + 20, sh[0] - 22, -7, 26, 4)),
    pc(
      'tail',
      'tail1',
      2,
      ...flipper('base', -L + 8, -18, -L - 34, -40, 24, 4),
      ...flipper('base', -L + 8, -16, -L - 30, -7, 22, -4).slice(0, 2),
    ),
    px(
      'body',
      'body',
      3,
      {
        belly: { fill: 'second', depth: o.mud ? 0.24 : 0.22 },
        marking: { kind: 'spots', fill: 'extra', n: 7, size: 0.035, seed: 7, area: [0.15, 0.08, 0.7, 0.5] },
      },
      pa('base', body),
      ...[0, 1, 2].map((i) =>
        lw(
          `M${r(hx - hr * (0.55 + i * 0.28))} ${r(hy + hr * (0.6 + i * 0.12))}Q${r(hx - hr * (0.2 + i * 0.25))} ${r(hy + hr * (1.05 + i * 0.15))} ${r(hx + hr * (0.05 - i * 0.12))} ${r(hy + hr * (0.95 + i * 0.25))}`,
          0.7,
        ),
      ),
      lw(`M${r(-L * 0.45)} -${r(H * 0.8)}Q${r(-L * 0.55)} -${r(H * 0.5)} ${r(-L * 0.4)} -${r(H * 0.3)}`, 0.6),
      ...(o.mud ? cracks(-L, hx, H) : []),
    ),
    ...(o.cakes ? [mudCakes(o)] : []),
    ...(o.floe ? [o.floe] : []),
    pc(
      'flipper',
      'legFN',
      4,
      ...flipper('base', sh[0], sh[1], ft[0], ft[1], 36, -6),
      ...claws(
        'extra',
        [
          [ft[0] - 6, ft[1] - 8],
          [ft[0] - 14, ft[1] - 4],
          [ft[0] - 22, ft[1]],
        ],
        11,
        10,
        0.3,
      ),
    ),
    px(
      'tusks',
      'head',
      7,
      { surface: 'glossy', role: 'hook' },
      ...tusk(tx - 18, ty - 6, T * 0.9, Math.max(16, T * 0.22), lean - T * 0.08),
      ...tusk(tx + 6, ty, T, Math.max(17, T * 0.24), lean - T * 0.04),
    ),
    px(
      'head',
      'head',
      6,
      {},
      ci('base', hx, hy, hr),
      sub(el('extra', ...F(0.42, 0.38), r(hr * 0.5), r(hr * 0.42), -8 - (o.tilt ?? 0)), 0.5),
      sub(el('extra', ...F(0.82, 0.32), r(hr * 0.46), r(hr * 0.4), 6 - (o.tilt ?? 0)), 0.5),
      ...[0.3, 0.5].map((v) => lw(`M${P(0.35, v)}Q${P(0.75, v + 0.1)} ${P(1.2, v - 0.05)}`, 0.6)),
      lw(`M${P(0.95, -0.02)}Q${P(1.1, 0.05)} ${P(1.18, 0.12)}`, 0.8),
      ln(`M${P(0.15, 0.78)}Q${P(0.5, 0.9)} ${P(0.95, 0.7)}`),
      lw(`M${P(-0.55, -0.55)}Q${P(-0.8, 0)} ${P(-0.6, 0.55)}`, 0.6),
    ),
  ];
}

/** Hexagonal ice-floe plates lying along the back curve in two staggered rows. */
function floe(L: number, H: number, hx: number, ts: number[], s: number): ArtPiece {
  const bc = backCurve(L, H, hx);
  const cell = (x: number, y: number, z: number) => {
    const pts: number[] = [];
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i + Math.PI / 6;
      pts.push(r(x + Math.cos(a) * z), r(y + Math.sin(a) * z * 0.62));
    }
    return [sub(po('accent', ...pts), 0.5)];
  };
  const prims = [
    ...ts.flatMap((t) => {
      const [x, y] = bez(bc, t);
      return cell(x, y + s * 0.15, s);
    }),
    ...ts.slice(0, -1).flatMap((t, i) => {
      const [x, y] = bez(bc, (t + (ts[i + 1] as number)) / 2);
      return cell(x, y + s * 0.95, s * 0.9);
    }),
  ];
  return px('floe', 'body', 3.5, { surface: 'glossy', role: 'feature' }, ...prims);
}

const eyesAt = (o: { hx: number; hy: number; hr: number; tilt?: number }): [number, number][] => {
  const t = ((o.tilt ?? 0) * Math.PI) / 180;
  const F = (u: number, v: number): [number, number] => [
    r(o.hx + (u * Math.cos(t) + v * Math.sin(t)) * o.hr),
    r(o.hy + (-u * Math.sin(t) + v * Math.cos(t)) * o.hr),
  ];
  return [F(0.02, -0.3), F(0.42, -0.34)];
};

const P1: Walrus = { hx: 46, hy: -96, hr: 50, L: 78, H: 104, T: 42 };
const jutpup = form({
  id: 'jutpup',
  family,
  plan: 'pinniped',
  surface: 'glossy',
  cls: 's',
  palette,
  pieces: walrus(P1),
  eyes: { style: 'wide', at: eyesAt(P1), size: 24 },
  head: [P1.hx, P1.hy],
  mouth: [P1.hx + 44, P1.hy + 30],
  center: [-10, -54],
  k: 1.0,
  dx: -2,
  dy: -2,
  motion: motion('breathe', 'slam', 0.45, 0.035),
  anatomy: ['fins', 'jaws', 'tail'],
  hook: 'two short clear-ice tusk nubs under a big cream whisker pad',
});

const P2: Walrus = {
  hx: 72,
  hy: -166,
  hr: 44,
  L: 128,
  H: 104,
  T: 66,
  mud: true,
  cakes: true,
  tilt: 14,
  shoulder: [40, -96],
};
const jutmire = form({
  id: 'jutmire',
  family,
  plan: 'pinniped',
  surface: 'glossy',
  cls: 'm',
  palette,
  pieces: walrus(P2),
  eyes: { style: 'wide', at: eyesAt(P2), size: 24 },
  head: [P2.hx, P2.hy],
  mouth: [P2.hx + 44, P2.hy + 16],
  center: [-20, -60],
  k: 0.78,
  dx: 12,
  dy: -2,
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['fins', 'jaws', 'tail'],
  hook: 'long ice tusks on a head raised high over a mud-caked chest propped on its fore flippers',
});

const P3: Walrus = {
  hx: 88,
  hy: -160,
  hr: 50,
  L: 140,
  H: 172,
  T: 104,
  mud: true,
  floe: floe(140, 172, 88, [0.22, 0.42, 0.62, 0.82, 0.98], 24),
};
const jutfloe = form({
  id: 'jutfloe',
  family,
  plan: 'pinniped',
  surface: 'glossy',
  cls: 'l',
  palette,
  pieces: walrus(P3),
  eyes: { style: 'wide', at: eyesAt(P3), size: 26 },
  head: [P3.hx, P3.hy],
  mouth: [P3.hx + 42, P3.hy + 30],
  center: [-20, -70],
  k: 0.72,
  dx: 8,
  dy: -2,
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['fins', 'jaws', 'tail'],
  hook: 'long faceted ice tusks and a crust of hexagonal ice-floe plates on the back',
});

export default {
  provenance: provenance('content/families/jutpup/brief.ts', 'P06', 1),
  arts: [jutpup, jutmire, jutfloe],
} satisfies FormArtModule;
