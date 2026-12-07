import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, lw, motion, pa, pc, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'peatsnail';
/** Umber peat shell, pale clay-cream snail skin, grass green tufts, dark peat roots and strata. */
const palette = { base: '#B07D45', second: '#E6DDB2', accent: '#7DB043', extra: '#5B3A22' };
const r1 = (v: number) => Math.round(v * 10) / 10;
type XY = [number, number];

/** Grass tufts on the clod: pointed blades fanning up from the soil. */
const grass = (pts: [number, number, number, number][]) =>
  pts.map(([x, y, h, w]) => tuft('accent', [x, y], [x + h * 0.15, y - h], 4, w, false));

/** Dangling roots: tapering dark strands, each with a kink. */
const roots = (pts: [number, number, number, number][]) =>
  pts.map(([x, y, len, bend]) => sub(lf('extra', x, y, r1(x + bend), r1(y + len), 11, bend * 0.4), 0.45));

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
      pa('second', 'M-116 -6Q-122 -22 -96 -28L56 -40Q74 -42 82 -26L92 -8Q60 0 -100 0Q-114 0 -116 -6Z'),
      lw('M-80 -10Q-10 -16 60 -12', 0.6),
    ),
    px(
      'head',
      'head',
      2,
      { surface: 'gel' },
      ca('second', 56, -24, 92, -66, 22, 24),
      ca('second', 104, -60, 122, -52, 6, 5.5),
      lw('M86 -40Q96 -34 104 -40', 0.8),
      lw('M60 -46Q66 -52 64 -60', 0.6),
      ...stalks(92, -82, 46, 6.5, 13),
    ),
    px(
      'shell',
      'crest',
      3,
      { surface: 'stone', role: 'hook', marking: { kind: 'dapples', fill: 'extra', n: 5, size: 0.08, seed: 3 } },
      pa('base', 'M-104 -30L62 -30Q70 -86 38 -134Q-6 -178 -56 -156Q-108 -128 -104 -30Z'),
      whorl(-20, -92, 36),
      lw('M-98 -54Q-20 -46 60 -56', 0.7),
      ...roots([
        [-92, -34, 24, -6],
        [-64, -32, 18, 4],
        [36, -32, 22, 6],
      ]),
      ...grass([
        [-50, -150, 34, 30],
        [10, -152, 30, 26],
      ]),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [78, -136],
      [110, -132],
    ],
    size: 22,
  },
  head: [80, -60],
  mouth: [100, -40],
  center: [-20, -70],
  k: 0.95,
  motion: motion('breathe', 'slam', 0.3, 0.02),
  anatomy: ['shell', 'noLegs', 'roots'],
  hook: 'a flat-bottomed clod of peat for a shell, with grass on top and roots hanging below',
  batch: 'P11',
});

export default {
  provenance: provenance('content/families/peatsnail/brief.ts', 'P11', 1),
  arts: [peatsnail],
} satisfies FormArtModule;
