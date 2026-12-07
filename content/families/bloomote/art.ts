import type { ArtPiece, FormArtModule, Prim } from '../../../src/contracts/art';
import { form, ln, lw, mk, motion, pa, pc, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'bloomote';
/** Lilac bell, deep-violet oral arms, glowing pink ring, pale rim and tentacles. */
const palette = { base: '#D9A6E0', second: '#9460B5', accent: '#FF5FA8', extra: '#F7E9FA' };
const r = Math.round;
type XY = [number, number];
type XYR = [number, number, number];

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

/** A fine tentacle: a wavy tube through the given points. */
const tentacle = (pts: XYR[]) => pa('base', tube(pts));

/**
 * A gonad crescent seen through the bell: a horseshoe ring of radius `R` and band width `t`,
 * its gap facing `open` degrees (0 = right, 90 = down), squashed to `sq` in height by the slant.
 */
function crescent(cx: number, cy: number, R: number, t: number, open: number, sq = 0.8) {
  const out: number[] = [];
  const inner: number[] = [];
  const a0 = ((open + 50) * Math.PI) / 180;
  const a1 = ((open + 310) * Math.PI) / 180;
  for (let i = 0; i <= 10; i++) {
    const a = a0 + ((a1 - a0) * i) / 10;
    out.push(r(cx + Math.cos(a) * R), r(cy + Math.sin(a) * R * sq));
    inner.unshift(r(cy + Math.sin(a) * (R - t) * sq));
    inner.unshift(r(cx + Math.cos(a) * (R - t)));
  }
  return mk(po('accent', ...out, ...inner));
}

/** The four gonad crescents in a ring around the bell centre, seen at a slant. */
const gonads = (cx: number, cy: number, rx: number, ry: number, R: number, t: number) => [
  crescent(cx, cy - ry, R * 0.8, t * 0.9, 270, 0.7),
  crescent(cx - rx, cy, R, t, 180),
  crescent(cx + rx, cy, R, t, 0),
  crescent(cx, cy + ry, R * 1.1, t, 90),
];

/** Six wavy tentacles hanging from the rim, each through three or four points. */
const fringe = (sets: XYR[][]) => sets.map(tentacle);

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
      { surface: 'gel' },
      ...fringe([
        [
          [-84, -96, 6],
          [-94, -76, 5.5],
          [-88, -58, 5],
        ],
        [
          [-60, -92, 6],
          [-66, -72, 5.5],
          [-60, -54, 5],
        ],
        [
          [60, -92, 6],
          [66, -72, 5.5],
          [60, -54, 5],
        ],
        [
          [84, -96, 6],
          [94, -76, 5.5],
          [88, -58, 5],
        ],
      ]),
    ),
    px(
      'arms',
      'tail1',
      2,
      { surface: 'glossy' },
      pa('second', frill(-26, -96, -40, -30, 30, 3, -6)),
      pa('second', frill(26, -96, 40, -30, 30, 3, 6)),
      sub(pa('second', frill(0, -96, 0, -18, 34, 3, 8)), 0.5),
      lw('M-26 -84Q-32 -64 -36 -44', 0.6),
      lw('M26 -84Q32 -64 36 -44', 0.6),
    ),
    px(
      'bell',
      'body',
      3,
      { surface: 'gel', role: 'hook', belly: { fill: 'extra', depth: 0.1 } },
      pa('base', bell(-94, 94, -98, -232, 8, 12)),
      ...gonads(0, -188, 38, 14, 17, 11),
      lw('M-56 -206Q-76 -176 -82 -130', 0.6),
      lw('M56 -206Q76 -176 82 -130', 0.6),
    ),
    pc('face', 'head', 4, ln('M-6 -116Q0 -111 6 -116')),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [-20, -134],
      [20, -134],
    ],
    size: 28,
    iris: 'second',
  },
  head: [0, -136],
  mouth: [0, -114],
  center: [0, -150],
  motion: motion('hover', 'swoop', 0.45, 0.05),
  anatomy: ['floating', 'noLegs', 'tentacles'],
  hook: 'four glowing rose crescents in a ring seen through a small round lilac dome',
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
      { surface: 'gel' },
      ...fringe([
        [
          [-132, -150, 7],
          [-150, -130, 6.5],
          [-162, -104, 6],
        ],
        [
          [-90, -146, 7],
          [-108, -120, 6.5],
          [-116, -92, 6],
        ],
        [
          [-62, -144, 7],
          [-78, -116, 6.5],
          [-82, -88, 6],
        ],
        [
          [62, -144, 7],
          [52, -118, 6.5],
          [56, -92, 6],
        ],
        [
          [92, -146, 7],
          [86, -120, 6.5],
          [92, -96, 6],
        ],
        [
          [132, -150, 7],
          [130, -126, 6.5],
          [136, -100, 6],
        ],
      ]),
    ),
    px(
      'arms',
      'tail1',
      2,
      { surface: 'glossy' },
      pa('second', frill(-20, -148, -150, -30, 34, 9, -22)),
      pa('second', frill(20, -148, -56, -4, 32, 8, 16)),
      pa('second', frill(36, -148, 24, -28, 26, 6, -14)),
      sub(pa('second', frill(0, -148, -104, -8, 36, 9, 10)), 0.5),
      lw('M-24 -134Q-80 -100 -126 -46', 0.6),
      lw('M2 -134Q-40 -80 -86 -26', 0.6),
      lw('M18 -134Q-8 -80 -40 -24', 0.6),
      lw('M36 -134Q40 -90 28 -50', 0.6),
    ),
    px(
      'bell',
      'body',
      3,
      { surface: 'gel', role: 'hook', belly: { fill: 'extra', depth: 0.08 } },
      pa('base', bell(-144, 144, -150, -218, 16, 12)),
      ...gonads(-34, -192, 50, 12, 21, 14),
      lw('M-112 -192Q-130 -178 -138 -156', 0.6),
      lw('M112 -192Q130 -178 138 -156', 0.6),
      lw('M-66 -208Q-84 -200 -94 -186', 0.5),
      lw('M66 -208Q84 -200 94 -186', 0.5),
    ),
    pc('face', 'head', 4, ln('M62 -157Q68 -152 74 -157')),
  ].map(glide.piece),
  eyes: {
    style: 'gentle',
    at: [glide.P([50, -171]), glide.P([86, -171])],
    size: 27,
    iris: 'second',
  },
  head: glide.P([68, -171]),
  mouth: glide.P([68, -155]),
  center: glide.P([0, -170]),
  motion: motion('hover', 'swoop', 0.3, 0.05),
  anatomy: ['floating', 'noLegs', 'tentacles'],
  k: 0.74,
  dx: 14,
  dy: 8,
  hook: 'a wide, flat lilac saucer bell tilted in a glide, the ring of glowing rose crescents on its top, trailing long ruffled arms',
});

export default {
  provenance: provenance('content/families/bloomote/brief.ts', 'P01', 2),
  arts: [bloomote, bloomjelly],
} satisfies FormArtModule;
