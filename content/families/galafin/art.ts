import type { FormArtModule, MarkingSpec } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ci,
  el,
  form,
  lf,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  scaleRows,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'galafin';
/** Cobalt scales, a pale aqua belly and jaw, star-gold comet fins, white star flecks. */
const palette = { base: '#2546A8', second: '#A9E6E4', accent: '#F7C843', extra: '#FFFFFF' };
type XY = [number, number];
const r = Math.round;
const flecks: MarkingSpec = {
  kind: 'spots',
  fill: 'extra',
  n: 9,
  size: 0.05,
  seed: 7,
  area: [0.05, 0.05, 0.7, 0.6],
};

/**
 * A comet tail fin: long star-gold rays streaming back from the peduncle (the middle ones longest),
 * a white glow streak along the longest ray, and a round glowing fin root.
 */
const comet = (root: XY, mid: number, spread: number, n: number, len: number, w: number) => {
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1) - 0.5;
    const a = ((mid + t * spread) * Math.PI) / 180;
    const l = len * (1 - Math.abs(t) * 0.9);
    out.push(
      sub(
        lf('accent', root[0], root[1], r(root[0] + Math.cos(a) * l), r(root[1] + Math.sin(a) * l), w, t * 8),
        0.45,
      ),
    );
  }
  const a = (mid * Math.PI) / 180;
  out.push(
    sub(
      lf(
        'extra',
        r(root[0] + Math.cos(a) * len * 0.15),
        r(root[1] + Math.sin(a) * len * 0.15),
        r(root[0] + Math.cos(a) * len * 0.8),
        r(root[1] + Math.sin(a) * len * 0.8),
        Math.max(14, r(w * 0.45)),
        0,
      ),
      0.4,
    ),
    sub(ci('accent', root[0], root[1], w * 0.62), 0.45),
  );
  return out;
};

/** A rayed fin: a leaf with `n` ray seams from its root. */
const fin = (fill: 'second' | 'accent' | 'base', a: XY, b: XY, w: number, bend: number, n: number) => {
  const out = [lf(fill, a[0], a[1], b[0], b[1], w, bend)];
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  for (let i = 0; i < n; i++) {
    const o = (i / Math.max(1, n - 1) - 0.5) * w * 0.7;
    out.push(
      lw(
        `M${r(a[0] + dx * 0.1)} ${r(a[1] + dy * 0.1)}L${r(a[0] + dx * 0.8 - (dy / L) * o)} ${r(a[1] + dy * 0.8 + (dx / L) * o)}`,
        0.55,
      ),
    );
  }
  return out;
};

/** Head detail: an upturned aqua jaw, a gill seam and a mouth line, around the snout at (x, y). */
const face = (x: number, y: number, s: number) => [
  sub(
    pa(
      'second',
      `M${x - 40 * s} ${y + 8 * s}C${x - 20 * s} ${y + 22 * s} ${x + 6 * s} ${y + 18 * s} ${x + 14 * s} ${y - 2 * s}C${x} ${y + 2 * s} ${x - 22 * s} ${y + 2 * s} ${x - 40 * s} ${y + 8 * s}Z`,
    ),
    0.5,
  ),
  lw(
    `M${x - 46 * s} ${y - 46 * s}C${x - 60 * s} ${y - 20 * s} ${x - 60 * s} ${y + 10 * s} ${x - 44 * s} ${y + 34 * s}`,
    0.9,
  ),
  lw(
    `M${x - 54 * s} ${y - 40 * s}C${x - 68 * s} ${y - 16 * s} ${x - 68 * s} ${y + 10 * s} ${x - 54 * s} ${y + 30 * s}`,
    0.6,
  ),
];

const galafin = form({
  id: 'galafin',
  family,
  plan: 'swimmer',
  cls: 'xs',
  palette,
  surface: 'glossy',
  pieces: [
    px('tail', 'tail2', 1, { surface: 'gel', role: 'hook' }, ...comet([-80, -86], 180, 50, 5, 96, 24)),
    pc('finF', 'wingN', 1, ...fin('second', [-20, -38], [-46, -4], 24, 4, 3)),
    px('dorsal', 'crest', 2, {}, ...fin('second', [-40, -126], [-86, -140], 34, -6, 3)),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.3 }, marking: flecks },
      el('base', -4, -86, 84, 66),
      ...scaleRows('base', -24, -86, 54, 58, 3, 20, { span: [0.05, 0.75], rim: 0 }),
    ),
    px('head', 'head', 4, {}, ...face(76, -80, 1)),
    pc('fin', 'wingN', 5, ...fin('second', [26, -64], [-8, -36], 26, 6, 3)),
  ],
  eyes: {
    style: 'round',
    at: [
      [44, -104],
      [66, -106],
    ],
    size: 28,
    iris: 'accent',
  },
  head: [50, -92],
  mouth: [88, -82],
  center: [-4, -86],
  motion: motion('swim', 'lunge', 0.5, 0.04),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'a glowing star-gold comet tail fin streaming behind a deep cobalt pupfish',
  batch: 'P05',
  k: 0.9,
  dx: 32,
});

const galacomet = form({
  id: 'galacomet',
  family,
  plan: 'swimmer',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    px('tail', 'tail2', 1, { surface: 'gel', role: 'hook' }, ...comet([-92, -96], 184, 40, 5, 90, 22)),
    pc('finF', 'wingN', 1, ...fin('second', [10, -76], [-40, -40], 22, 6, 3)),
    px(
      'sail',
      'crest',
      2,
      { marking: { kind: 'spots', fill: 'extra', n: 7, size: 0.05, seed: 2 }, role: 'feature' },
      pa(
        'base',
        'M-90 -100C-84 -130 -72 -158 -50 -176Q-40 -164 -28 -184Q-16 -168 -4 -188Q8 -170 20 -184Q28 -164 42 -170Q46 -150 62 -146L64 -116Z',
      ),
      lw('M-70 -112L-48 -170', 0.55),
      lw('M-46 -114L-28 -178', 0.55),
      lw('M-22 -116L-4 -182', 0.55),
      lw('M2 -118L20 -178', 0.55),
      lw('M26 -118L42 -164', 0.55),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.32 }, marking: flecks },
      pa(
        'base',
        tube([
          [-96, -96, 13],
          [-60, -100, 28],
          [-10, -106, 40],
          [44, -110, 40],
          [92, -112, 28],
        ]),
      ),
      el('base', 96, -112, 30, 28),
      ...scaleRows('base', -14, -104, 58, 36, 4, 18, { span: [0.05, 0.75], rim: 0 }),
    ),
    px('head', 'head', 4, {}, ...face(120, -108, 0.9)),
    pc('fin', 'wingN', 5, ...fin('second', [60, -96], [18, -60], 22, 6, 3)),
    px('streamer', 'wingN', 5, { surface: 'gel' }, sub(lf('accent', 10, -72, -84, -40, 14, 8), 0.5)),
  ],
  eyes: {
    style: 'round',
    at: [
      [90, -124],
      [108, -126],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [96, -114],
  mouth: [128, -108],
  center: [0, -106],
  motion: motion('swim', 'lunge', 0.35, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'a long trailing star-gold comet tail fin and a long starry dorsal sail along the back',
  batch: 'P05',
  k: 0.76,
  dx: 20,
});

export default {
  provenance: provenance('content/families/galafin/brief.ts', 'P05', 1),
  arts: growingStages([galafin, galacomet], ['galatail', 0, 0.9942, 7, 3, 'm']),
} satisfies FormArtModule;
