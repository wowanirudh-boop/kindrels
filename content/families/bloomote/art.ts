import type { ArtPiece, FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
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
 * A flower-cup bell: a low, wide dome from (-hw, rim) over `top` to (hw, rim), its rim cut into
 * `n` pointed petal lappets `drop` deep; the two outer petals flare out by `flare`.
 */
function flowerBell(hw: number, rim: number, top: number, n: number, drop: number, flare: number) {
  const h = rim - top;
  let d = `M${-hw} ${rim}C${r(-hw - 4)} ${r(rim - h * 0.62)} ${r(-hw * 0.62)} ${top} 0 ${top}`;
  d += `C${r(hw * 0.62)} ${top} ${r(hw + 4)} ${r(rim - h * 0.62)} ${hw} ${rim}`;
  const step = (2 * hw) / n;
  for (let i = 0; i < n; i++) {
    const a = hw - step * i;
    const b = a - step;
    const out = i === 0 ? flare : i === n - 1 ? -flare : 0;
    const tx = (a + b) / 2 + out;
    const ty = rim + drop - Math.abs(out) * 0.5;
    d += `Q${r(a + out * 0.6)} ${r(rim + drop * 0.55)} ${r(tx)} ${r(ty)}`;
    d += `Q${r(b + out * 0.3)} ${r(rim + drop * 0.55)} ${r(b)} ${r(rim)}`;
  }
  return `${d}Z`;
}

/**
 * The bloom on the crown, seen through the bell: five bold magenta petals radiating from a glowing
 * cream core at the top of the dome, like a flower drawn on the bell.
 */
function bloom(hw: number, rim: number, top: number, cx = 0): Prim[] {
  const h = rim - top;
  const core: XY = [cx, top + h * 0.16];
  const out: Prim[] = [];
  for (const f of [-0.78, -0.4, 0, 0.4, 0.78]) {
    const ex = cx + f * hw * 0.92;
    const ey = top + h * (0.5 + 0.3 * Math.abs(f)) - (f === 0 ? h * 0.12 : 0);
    out.push(mk({ k: 'leaf', d: [core[0], core[1], r(ex), r(ey), r(hw * 0.27), 0], fill: 'accent' } as Prim));
  }
  out.push(
    mk({
      k: 'ellipse',
      d: [core[0], core[1], r(hw * 0.17), r(Math.max(hw * 0.11, 7))],
      fill: 'extra',
    } as Prim),
  );
  return out;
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
      ribbon(-54, -124, -62, -40, 24, 3, -8),
      ribbon(54, -124, 62, -40, 24, 3, 8),
      ribbon(-26, -122, -28, -12, 26, 4, 8),
      ribbon(26, -122, 28, -12, 26, 4, -8),
    ),
    px(
      'arms',
      'tail1',
      2,
      { surface: 'glossy' },
      sub(ribbon(0, -122, 0, -2, 30, 4, 10), 0.5),
      lw('M0 -104Q4 -64 0 -24', 0.5),
    ),
    px(
      'bell',
      'body',
      3,
      { surface: 'gel', role: 'hook', belly: { fill: 'extra', depth: 0.15 } },
      pa('base', flowerBell(108, -138, -222, 5, 26, 14)),
      ...bloom(108, -138, -222),
    ),
    pc('face', 'head', 4, ln('M-6 -142Q0 -137 6 -142')),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [-24, -160],
      [24, -160],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [0, -160],
  mouth: [0, -140],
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
      ribbon(-104, -146, -150, -40, 26, 5, -14),
      ribbon(-56, -144, -96, -14, 28, 6, 12),
      ribbon(60, -144, 48, -20, 26, 5, -12),
      ribbon(106, -146, 116, -50, 24, 4, 10),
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
      { surface: 'gel', role: 'hook', belly: { fill: 'extra', depth: 0.18 } },
      pa('base', flowerBell(146, -156, -232, 6, 26, 16)),
      ...bloom(146, -156, -232, -16),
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
  k: 0.7,
  dx: 10,
  dy: 3,
  hook: 'a wide coral saucer bell tilted in a glide, the magenta bloom on its top, trailing long pale ribbon arms',
});

export default {
  provenance: provenance('content/families/bloomote/brief.ts', 'P01', 2),
  arts: growingStages([bloomote, bloomjelly], ['bloomdust', 0, 0.8988, -1, -1, 'm']),
} satisfies FormArtModule;
