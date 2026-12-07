import type { ArtPiece, FormArtModule, Prim } from '../../../src/contracts/art';
import { form, ln, lw, mk, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'bloomote';
/**
 * A warm coral-rose bell, pale peach ribbon arms, a glowing magenta bloom on top and a cream rim.
 * The values run opposite to the lilac jelly lines (a mid-tone bell over pale ribbons).
 */
const palette = { base: '#FF8A9A', second: '#FFE2D4', accent: '#C81F78', extra: '#FFF5EC' };
const r = Math.round;
type XY = [number, number];

/**
 * A bell: a dome from (x0, rim) over `top` to (x1, rim), with `n` scalloped lappets back along
 * the rim, each `drop` deep.
 */
function bell(x0: number, x1: number, rim: number, top: number, n: number, drop: number) {
  const w = x1 - x0;
  let d = `M${x0} ${rim}C${r(x0 - w * 0.02)} ${r(top + (rim - top) * 0.15)} ${r(x0 + w * 0.22)} ${top} ${r(x0 + w / 2)} ${top}C${r(x1 - w * 0.22)} ${top} ${r(x1 + w * 0.02)} ${r(top + (rim - top) * 0.15)} ${x1} ${rim}`;
  for (let i = n - 1; i >= 0; i--) {
    const a = x0 + (w * i) / n;
    d += `Q${r(a + w / n / 2)} ${rim + drop} ${r(a)} ${rim}`;
  }
  return `${d}Z`;
}

/** A frilled oral arm: a ruffled ribbon from (x0, y0) to (x1, y1), `w` wide at the root. */
function frill(x0: number, y0: number, x1: number, y1: number, w: number, n: number, bend = 0) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const ux = (x1 - x0) / len;
  const uy = (y1 - y0) / len;
  const nx = -uy;
  const ny = ux;
  const at = (t: number, off: number): string => {
    const b = Math.sin(Math.PI * t) * bend;
    return `${r(x0 + ux * len * t + nx * (off + b))} ${r(y0 + uy * len * t + ny * (off + b))}`;
  };
  const half = (t: number) => (w / 2) * (1 - 0.55 * t);
  let d = `M${at(0, half(0))}`;
  for (let i = 1; i <= n; i++) {
    const t0 = (i - 1) / n;
    const t1 = i / n;
    d += `Q${at((t0 + t1) / 2, half(t0) * 2)} ${at(t1, half(t1))}`;
  }
  d += `Q${at(1.04, 0)} ${at(1, -half(1))}`;
  for (let i = n; i >= 1; i--) {
    const t0 = i / n;
    const t1 = (i - 1) / n;
    d += `Q${at((t0 + t1) / 2, -half(t1) * 2)} ${at(t1, -half(t1))}`;
  }
  return `${d}Z`;
}

/**
 * The bloom seen through the bell: a glowing round core ringed by four solid crescent petals, all
 * squashed to `sq` in height by the slant. Bold enough to read at icon size.
 */
function bloom(cx: number, cy: number, R: number, sq = 0.62): Prim[] {
  const petal = (a: number) => {
    const rad = (a * Math.PI) / 180;
    const ox = Math.cos(rad);
    const oy = Math.sin(rad) * sq;
    const px0 = cx + ox * R * 0.55;
    const py0 = cy + oy * R * 0.55;
    const px1 = cx + ox * R * 1.35;
    const py1 = cy + oy * R * 1.35;
    return mk({ k: 'leaf', d: [r(px0), r(py0), r(px1), r(py1), r(R * 0.62), 0], fill: 'accent' } as Prim);
  };
  return [
    petal(-90),
    petal(180),
    petal(0),
    petal(90),
    mk({ k: 'ellipse', d: [cx, cy, r(R * 0.42), r(R * 0.42 * sq)], fill: 'accent' } as Prim),
    mk({ k: 'ellipse', d: [cx - 2, r(cy - R * 0.08), r(R * 0.16), r(R * 0.16 * sq)], fill: 'extra' } as Prim),
  ];
}

/** Bell ribs: fine seams from near the crown out to the rim. */
const ribs = (cx: number, top: number, rim: number, xs: number[]) =>
  xs.map((x) =>
    lw(
      `M${r(cx + x * 0.35)} ${r(top + 14)}Q${r(cx + x * 0.9)} ${r((top + rim) / 2)} ${r(cx + x)} ${rim - 4}`,
      0.5,
    ),
  );

/** A ribbon arm: a flat ruffled pale ribbon from the rim. */
const ribbon = (x0: number, y0: number, x1: number, y1: number, w: number, n: number, bend: number) =>
  pa('second', frill(x0, y0, x1, y1, w, n, bend));

/**
 * Tilts a stage drawn upright: every prim, piece marking and socket turns by `deg` degrees about
 * `pivot` (negative lifts the right side). Paths here use only absolute M, L, Q, C and Z commands.
 */
function tilt(deg: number, pivot: XY) {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const P = ([x, y]: XY): XY => {
    const dx = x - pivot[0];
    const dy = y - pivot[1];
    return [rr(pivot[0] + dx * c - dy * s), rr(pivot[1] + dx * s + dy * c)];
  };
  const prim = (p: Prim): Prim => {
    if (typeof p.d === 'string') {
      const nums = p.d.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? [];
      let i = 0;
      let x = 0;
      const d = p.d.replace(/-?(?:\d+\.?\d*|\.\d+)/g, () => {
        const k = i++;
        if (k % 2 === 0) {
          x = Number(nums[k]);
          const [nx] = P([x, Number(nums[k + 1])]);
          return String(nx);
        }
        return String(P([x, Number(nums[k])])[1]);
      });
      return { ...p, d };
    }
    const d = [...p.d];
    const pts = p.k === 'poly' ? d.length / 2 : p.k === 'capsule' || p.k === 'leaf' ? 2 : 1;
    for (let i = 0; i < pts; i++) {
      const [nx, ny] = P([d[2 * i] as number, d[2 * i + 1] as number]);
      d[2 * i] = nx;
      d[2 * i + 1] = ny;
    }
    if (p.k === 'ellipse') d[4] = ((d[4] as number | undefined) ?? 0) + deg;
    return { ...p, d };
  };
  return {
    P,
    piece: (pc0: ArtPiece): ArtPiece => ({
      ...pc0,
      prims: pc0.prims.map(prim),
      ...(pc0.marking ? { marking: { ...pc0.marking, angle: (pc0.marking.angle ?? 0) + deg } } : {}),
    }),
  };
}

const rr = (v: number) => Math.round(v * 10) / 10;

const bloomote = form({
  id: 'bloomote',
  family,
  batch: 'P01',
  plan: 'floater',
  cls: 'xs',
  palette,
  surface: 'gel',
  pieces: [
    px(
      'tentacles',
      'armN',
      1,
      { surface: 'glossy' },
      ribbon(-70, -112, -86, -34, 24, 3, -8),
      ribbon(70, -112, 86, -34, 24, 3, 8),
      ribbon(-34, -110, -40, -16, 26, 4, 8),
      ribbon(34, -110, 40, -16, 26, 4, -8),
    ),
    px(
      'arms',
      'tail1',
      2,
      { surface: 'glossy' },
      sub(ribbon(0, -110, 0, -2, 30, 4, 10), 0.5),
      lw('M0 -96Q4 -60 0 -24', 0.5),
    ),
    px(
      'bell',
      'body',
      3,
      { surface: 'gel', role: 'hook', belly: { fill: 'extra', depth: 0.12 } },
      pa('base', bell(-104, 104, -112, -222, 5, 20)),
      ...ribs(0, -222, -112, [-84, -44, 44, 84]),
      ...bloom(0, -190, 26),
    ),
    pc('face', 'head', 4, ln('M-6 -128Q0 -123 6 -128')),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [-22, -146],
      [22, -146],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [0, -148],
  mouth: [0, -126],
  center: [0, -150],
  motion: motion('hover', 'swoop', 0.45, 0.05),
  anatomy: ['floating', 'noLegs', 'tentacles'],
  hook: 'a magenta bloom of four petals round a glowing core seen through a wide coral flower-cup bell',
});

/** Bloomjelly is drawn level, then tilted into a gliding pulse, its arms streaming behind. */
const glide = tilt(12, [0, -150]);

const bloomjelly = form({
  id: 'bloomjelly',
  family,
  batch: 'P01',
  plan: 'floater',
  cls: 'm',
  palette,
  surface: 'gel',
  pieces: [
    px(
      'tentacles',
      'armN',
      1,
      { surface: 'glossy' },
      ribbon(-120, -146, -170, -40, 26, 5, -14),
      ribbon(-74, -144, -112, -14, 28, 6, 12),
      ribbon(74, -144, 60, -20, 26, 5, -12),
      ribbon(120, -146, 128, -50, 24, 4, 10),
    ),
    px(
      'arms',
      'tail1',
      2,
      { surface: 'glossy' },
      sub(ribbon(-6, -144, -52, 4, 34, 7, 16), 0.5),
      lw('M-8 -128Q-30 -70 -46 -12', 0.5),
    ),
    px(
      'bell',
      'body',
      3,
      { surface: 'gel', role: 'hook', belly: { fill: 'extra', depth: 0.1 } },
      pa('base', bell(-150, 150, -148, -228, 7, 20)),
      ...ribs(0, -228, -148, [-120, -66, 66, 120]),
      ...bloom(-30, -200, 30, 0.5),
    ),
    pc('face', 'head', 4, ln('M62 -157Q68 -152 74 -157')),
  ].map(glide.piece),
  eyes: {
    style: 'gentle',
    at: [glide.P([50, -173]), glide.P([86, -173])],
    size: 27,
    iris: 'accent',
  },
  head: glide.P([68, -173]),
  mouth: glide.P([68, -155]),
  center: glide.P([0, -170]),
  motion: motion('hover', 'swoop', 0.3, 0.05),
  anatomy: ['floating', 'noLegs', 'tentacles'],
  k: 0.74,
  dx: 14,
  dy: 8,
  hook: 'a wide coral saucer bell tilted in a glide, the magenta bloom on its top, trailing long pale ribbon arms',
});

export default {
  provenance: provenance('content/families/bloomote/brief.ts', 'P01', 2),
  arts: [bloomote, bloomjelly],
} satisfies FormArtModule;
