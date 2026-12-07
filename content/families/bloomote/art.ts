import type { FormArtModule } from '../../../src/contracts/art';
import { form, ln, lw, mk, motion, pa, pc, po, provenance, px, sub, tube } from '../../art/plans/kit';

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
      ...gonads(-2, -170, 46, 16, 19, 12),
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
  hook: 'four glowing rose crescents in a ring seen through a broad scalloped lilac bell',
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
          [-54, -148, 6],
          [-74, -118, 5.5],
          [-84, -84, 5.5],
          [-112, -56, 5],
        ],
        [
          [-34, -142, 6],
          [-52, -108, 5.5],
          [-60, -76, 5.5],
          [-84, -44, 5],
        ],
        [
          [78, -142, 6],
          [70, -106, 5.5],
          [74, -74, 5.5],
          [60, -40, 5],
        ],
        [
          [96, -148, 6],
          [96, -112, 5.5],
          [102, -80, 5.5],
          [92, -50, 5],
        ],
      ]),
    ),
    px(
      'arms',
      'tail1',
      2,
      { surface: 'glossy' },
      pa('second', frill(-16, -146, -110, -24, 36, 9, -16)),
      pa('second', frill(62, -146, 34, -40, 26, 6, -8)),
      pa('second', frill(40, -146, -14, -20, 32, 8, -12)),
      sub(pa('second', frill(12, -146, -62, -16, 38, 9, 14)), 0.5),
      lw('M-20 -132Q-60 -86 -96 -34', 0.6),
      lw('M10 -132Q-20 -80 -54 -22', 0.6),
      lw('M38 -132Q20 -80 -6 -30', 0.6),
      lw('M60 -132Q54 -96 40 -56', 0.6),
    ),
    px(
      'bell',
      'body',
      3,
      { surface: 'gel', role: 'hook', belly: { fill: 'extra', depth: 0.1 } },
      pa('base', bell(-64, 104, -146, -244, 10, 14)),
      mk(pa('extra', 'M-38 -150C-40 -200 82 -200 80 -150Z')),
      ...gonads(20, -212, 42, 14, 17, 11),
      lw('M-36 -196Q-52 -176 -56 -152', 0.6),
      lw('M-10 -202Q-26 -186 -34 -170', 0.5),
      lw('M76 -202Q92 -180 96 -152', 0.6),
      lw('M50 -204Q62 -190 68 -176', 0.5),
    ),
    pc('face', 'head', 4, ln('M30 -156Q36 -151 42 -156')),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [16, -170],
      [54, -170],
    ],
    size: 22,
    iris: 'second',
  },
  head: [36, -170],
  mouth: [36, -154],
  center: [20, -190],
  motion: motion('hover', 'swoop', 0.3, 0.05),
  anatomy: ['floating', 'noLegs', 'tentacles'],
  hook: 'a tall lilac dome with an inner bell and a ring of glowing rose crescents, trailing long ruffled curtains',
});

export default {
  provenance: provenance('content/families/bloomote/brief.ts', 'P01', 1),
  arts: [bloomote, bloomjelly],
} satisfies FormArtModule;
