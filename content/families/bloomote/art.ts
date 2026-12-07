import type { FormArtModule } from '../../../src/contracts/art';
import { el, form, lf, ln, lw, mk, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'bloomote';
/** Lilac bell, deep-violet oral arms, glowing pink ring, pale rim and tentacles. */
const palette = { base: '#D9A6E0', second: '#9460B5', accent: '#FF5FA8', extra: '#F7E9FA' };
const r = Math.round;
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

/** The four-leaf ring seen at a slant: four glowing petals around (cx, cy). */
const ring = (cx: number, cy: number, rx: number, ry: number, w: number) => [
  ...[
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ].map(([a = 0, b = 0]) =>
    mk(lf('accent', r(cx + a * rx * 0.2), r(cy + b * ry * 0.2), r(cx + a * rx), r(cy + b * ry), w, 0)),
  ),
  mk(el('extra', cx, cy, w * 0.4, w * 0.3)),
];

/** Six wavy tentacles hanging from the rim, each through three or four points. */
const fringe = (sets: XYR[][]) => sets.map(tentacle);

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
          [-92, -110, 6],
          [-100, -88, 5.5],
          [-92, -66, 5.5],
        ],
        [
          [-66, -106, 6],
          [-74, -82, 5.5],
          [-66, -58, 5.5],
        ],
        [
          [-40, -104, 6],
          [-46, -84, 5.5],
          [-40, -66, 5.5],
        ],
        [
          [54, -104, 6],
          [60, -84, 5.5],
          [54, -62, 5.5],
        ],
        [
          [78, -106, 6],
          [86, -84, 5.5],
          [80, -60, 5.5],
        ],
        [
          [98, -110, 6],
          [106, -92, 5.5],
          [100, -74, 5.5],
        ],
      ]),
    ),
    px(
      'arms',
      'tail1',
      2,
      { surface: 'glossy' },
      pa('second', frill(-28, -110, -74, -28, 28, 5, -10)),
      pa('second', frill(34, -110, 56, -42, 24, 4, -8)),
      sub(pa('second', frill(4, -110, -6, -8, 30, 5, 10)), 0.5),
      lw('M-32 -96Q-50 -72 -64 -44', 0.6),
      lw('M4 -96Q8 -60 -2 -28', 0.6),
      lw('M34 -96Q42 -78 50 -58', 0.6),
    ),
    px(
      'bell',
      'body',
      3,
      { surface: 'gel', role: 'hook', belly: { fill: 'extra', depth: 0.14 } },
      pa('base', bell(-104, 104, -112, -210, 9, 14)),
      ...ring(-2, -168, 56, 20, 26),
      lw('M-56 -160Q-74 -142 -86 -118', 0.6),
      lw('M-30 -154Q-40 -136 -44 -116', 0.6),
      lw('M62 -158Q78 -140 88 -118', 0.6),
      lw('M-74 -186Q-90 -170 -98 -146', 0.5),
    ),
    pc('face', 'head', 4, ln('M18 -124Q24 -119 30 -124')),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [4, -138],
      [44, -138],
    ],
    size: 26,
    iris: 'second',
  },
  head: [22, -140],
  mouth: [24, -122],
  center: [0, -150],
  motion: motion('hover', 'swoop', 0.4, 0.05),
  anatomy: ['floating', 'noLegs', 'tentacles'],
  hook: 'a glowing pink four-leaf ring on a broad scalloped lilac bell',
});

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
          [-42, -150, 6],
          [-66, -128, 5.5],
          [-80, -96, 5.5],
          [-106, -76, 5],
        ],
        [
          [-22, -142, 6],
          [-46, -108, 5.5],
          [-56, -72, 5.5],
          [-84, -48, 5],
        ],
        [
          [94, -144, 6],
          [80, -108, 5.5],
          [70, -76, 5.5],
          [44, -52, 5],
        ],
        [
          [112, -150, 6],
          [104, -112, 5.5],
          [100, -80, 5.5],
          [80, -54, 5],
        ],
      ]),
    ),
    px(
      'arms',
      'tail1',
      2,
      { surface: 'glossy' },
      pa('second', frill(6, -144, -96, -18, 34, 7, -14)),
      pa('second', frill(58, -144, 10, -28, 28, 6, -12)),
      sub(pa('second', frill(30, -144, -46, -4, 34, 7, 14)), 0.5),
      lw('M2 -130Q-36 -90 -78 -36', 0.6),
      lw('M28 -130Q-4 -80 -34 -22', 0.6),
      lw('M56 -130Q40 -90 18 -46', 0.6),
    ),
    px(
      'bell',
      'body',
      3,
      { surface: 'gel', role: 'hook', belly: { fill: 'extra', depth: 0.12 } },
      pa('base', bell(-54, 124, -144, -238, 9, 14)),
      ...ring(32, -200, 54, 20, 26),
      lw('M-22 -192Q-38 -172 -44 -150', 0.6),
      lw('M2 -186Q-6 -168 -8 -148', 0.6),
      lw('M90 -190Q104 -170 112 -150', 0.6),
      lw('M-36 -212Q-48 -196 -52 -176', 0.5),
    ),
    pc('face', 'head', 4, ln('M50 -156Q56 -151 62 -156')),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [36, -170],
      [74, -170],
    ],
    size: 22,
    iris: 'second',
  },
  head: [56, -172],
  mouth: [56, -154],
  center: [30, -190],
  motion: motion('hover', 'swoop', 0.3, 0.05),
  anatomy: ['floating', 'noLegs', 'tentacles'],
  hook: 'a lilac bell crowned by a glowing four-leaf ring, trailing long frilled curtains as it drifts',
});

export default {
  provenance: provenance('content/families/bloomote/brief.ts', 'P01', 1),
  arts: [bloomote, bloomjelly],
} satisfies FormArtModule;
