import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, lw, mk, motion, pa, pc, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'peatsnail';
/** Umber peat shell, pale clay-cream snail skin, grass green tufts, dark peat roots and strata. */
const palette = { base: '#B07D45', second: '#E6DDB2', accent: '#7DB043', extra: '#5B3A22' };
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Grass tufts on the clod: pointed blades fanning up from the soil. */
const grass = (pts: [number, number, number, number][]) =>
  pts.map(([x, y, h, w]) => tuft('accent', [x, y], [x + h * 0.15, y - h], 4, w, false));

/**
 * The torn underside of the clod: a dark band of peat along the flat bottom from x0 to x1 at y,
 * fringed with root tips hanging down (`tips`: x, length, lean).
 */
function roots(x0: number, x1: number, y: number, band: number, tips: [number, number, number][]) {
  let d = `M${x0} ${y - band}L${x1} ${y - band}L${x1} ${y}`;
  for (const [x, len, lean] of [...tips].sort((p, q) => q[0] - p[0])) {
    d += `L${x + 7} ${y}Q${x + 4 + lean * 0.5} ${r1(y + len * 0.6)} ${x + lean} ${y + len}Q${x - 2 + lean * 0.3} ${r1(y + len * 0.5)} ${x - 7} ${y}`;
  }
  d += `L${x0} ${y}Z`;
  return sub(pa('extra', d), 0.45);
}

/** A spiral whorl drawn into the side of the clod: the shell's growth line. */
const whorl = (cx: number, cy: number, r: number) =>
  lw(
    `M${cx} ${cy}Q${r1(cx + r * 0.45)} ${r1(cy - r * 0.05)} ${r1(cx + r * 0.35)} ${r1(cy + r * 0.4)}Q${r1(cx)} ${r1(cy + r * 0.8)} ${r1(cx - r * 0.55)} ${r1(cy + r * 0.3)}Q${r1(cx - r * 0.85)} ${r1(cy - r * 0.45)} ${r1(cx - r * 0.05)} ${r1(cy - r * 0.8)}Q${r1(cx + r * 0.95)} ${r1(cy - r * 0.95)} ${r1(cx + r * 1.05)} ${r1(cy + r * 0.1)}`,
    0.9,
  );

/** Two eye stalks with bulb tips and two short lower feelers. */
function stalks(hx: number, hy: number, h: number, t: number, bulb: number) {
  return [
    ca('second', hx - 10, hy, hx - 14, hy - h, t, t * 0.9),
    ca('second', hx + 6, hy + 2, hx + 18, hy - h + 4, t, t * 0.9),
    sub(ci('second', hx - 14, hy - h - bulb * 0.4, bulb), 0.5),
    sub(ci('second', hx + 18, hy - h + 4 - bulb * 0.4, bulb), 0.5),
  ];
}

const peatsnail = form({
  id: 'peatsnail',
  family,
  plan: 'shelled',
  cls: 'm',
  palette,
  surface: 'matte',
  pieces: [
    px(
      'body',
      'body',
      1,
      { surface: 'gel', belly: { fill: 'base', depth: 0.14 } },
      pa('second', 'M-128 -3Q-116 -18 -88 -26L56 -40Q74 -42 82 -26L92 -8Q60 0 -90 0Z'),
      lw('M-70 -10Q-10 -16 60 -12', 0.6),
      lw('M30 -30L34 -20', 0.55),
      lw('M50 -32L54 -22', 0.55),
    ),
    px(
      'head',
      'head',
      2,
      { surface: 'gel' },
      ca('second', 56, -24, 94, -68, 24, 27),
      ca('second', 108, -58, 124, -50, 6, 5.5),
      lw('M90 -38Q100 -30 110 -38', 0.8),
      lw('M60 -48Q66 -54 64 -62', 0.6),
      ...stalks(94, -84, 44, 6.5, 14),
    ),
    px(
      'shell',
      'crest',
      3,
      { surface: 'stone', role: 'hook' },
      pa(
        'base',
        'M-108 -36L64 -36Q76 -70 58 -104Q46 -134 22 -146Q4 -162 -22 -160Q-48 -168 -66 -152Q-98 -136 -104 -96Q-114 -66 -108 -36Z',
      ),
      mk(el('extra', -26, -170, 100, 30)),
      lw('M-108 -62Q-70 -54 -30 -62Q20 -70 62 -60', 0.7),
      sub(ci('base', -24, -96, 32), 0.5),
      whorl(-24, -96, 28),
      sub(el('second', 30, -82, 8, 6.5), 0.45),
      sub(el('second', -86, -110, 7, 6), 0.45),
      sub(el('second', 16, -46, 7, 6), 0.45),
      roots(-106, 62, -30, 12, [
        [-92, 20, -5],
        [-70, 13, 3],
        [-40, 17, -4],
        [24, 14, 4],
        [48, 19, 5],
      ]),
    ),
    pc(
      'grass',
      'crest',
      4,
      ...grass([
        [-56, -152, 34, 32],
        [4, -150, 30, 28],
      ]),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [80, -136],
      [112, -132],
    ],
    size: 24,
  },
  head: [80, -60],
  mouth: [100, -40],
  center: [-20, -70],
  k: 0.92,
  motion: motion('breathe', 'slam', 0.3, 0.02),
  anatomy: ['shell', 'noLegs', 'roots'],
  hook: 'a flat-bottomed clod of peat for a shell, with grass on top and roots hanging below',
  batch: 'P11',
});

const peatbarrow = form({
  id: 'peatbarrow',
  family,
  plan: 'shelled',
  cls: 'l',
  palette,
  surface: 'matte',
  pieces: [
    px(
      'body',
      'body',
      1,
      { surface: 'gel', belly: { fill: 'base', depth: 0.14 } },
      pa('second', 'M-134 -3Q-122 -20 -94 -30L60 -46Q80 -48 88 -30L100 -8Q64 0 -96 0Z'),
      lw('M-80 -10Q-10 -16 66 -12', 0.6),
      lw('M34 -36L38 -24', 0.55),
      lw('M56 -38L60 -26', 0.55),
    ),
    px(
      'head',
      'head',
      2,
      { surface: 'gel' },
      ca('second', 62, -28, 104, -82, 28, 31),
      ca('second', 120, -72, 138, -62, 7, 6.5),
      lw('M100 -46Q112 -36 124 -46', 0.8),
      lw('M66 -56Q72 -62 70 -72', 0.6),
      ...stalks(104, -100, 54, 7.5, 15),
    ),
    px(
      'sapling',
      'earN',
      3,
      { role: 'feature' },
      ca('extra', -34, -126, -44, -196, 8, 6),
      ca('extra', -40, -170, -18, -190, 7, 6.5),
      lf('accent', -44, -196, -80, -214, 28, -4),
      lf('accent', -44, -196, -32, -236, 28, 4),
      lf('accent', -18, -190, 8, -214, 24, 4),
      lw('M-48 -200L-70 -211', 0.55),
      lw('M-42 -204L-34 -226', 0.55),
    ),
    px(
      'shell',
      'crest',
      4,
      { surface: 'stone', role: 'hook' },
      pa('base', 'M-116 -42L76 -42Q88 -72 70 -100Q48 -128 0 -132Q-56 -138 -92 -118Q-124 -98 -116 -42Z'),
      mk(el('extra', -14, -140, 110, 20)),
      lw('M-116 -70Q-60 -62 -20 -70Q30 -78 80 -68', 0.7),
      sub(ci('base', 10, -90, 30), 0.5),
      whorl(10, -90, 26),
      sub(el('second', 52, -96, 8, 6.5), 0.45),
      sub(el('second', -84, -96, 7, 6), 0.45),
      sub(el('second', -50, -58, 8, 6), 0.45),
      roots(-114, 74, -32, 16, [
        [-100, 24, -6],
        [-76, 16, 4],
        [-46, 22, -5],
        [-14, 14, 3],
        [30, 18, 4],
        [58, 24, 6],
      ]),
      lw(
        'M-108 -46L-90 -34M-90 -46L-72 -34M-72 -46L-54 -34M-54 -46L-36 -34M-36 -46L-18 -34M-18 -46L0 -34M0 -46L18 -34M18 -46L36 -34M36 -46L54 -34M54 -46L70 -34',
        0.6,
      ),
      lw('M-108 -34L-90 -46M-72 -34L-54 -46M-36 -34L-18 -46M0 -34L18 -46M36 -34L54 -46', 0.6),
    ),
    pc(
      'grass',
      'crest',
      5,
      ...grass([
        [-86, -122, 30, 28],
        [18, -132, 32, 30],
        [60, -112, 26, 24],
      ]),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [90, -164],
      [122, -160],
    ],
    size: 26,
  },
  head: [90, -80],
  mouth: [112, -44],
  center: [-20, -80],
  k: 0.85,
  dx: -4,
  motion: motion('breathe', 'slam', 0.25, 0.02),
  anatomy: ['shell', 'noLegs', 'roots'],
  hook: 'a long grassy barrow-mound shell with a sapling on top and a root lattice beneath',
  batch: 'P11',
});

export default {
  provenance: provenance('content/families/peatsnail/brief.ts', 'P11', 1),
  arts: [peatsnail, peatbarrow],
} satisfies FormArtModule;
