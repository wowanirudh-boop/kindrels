import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, lw, mk, motion, pa, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'peatsnail';
/** Umber peat shell, pale clay-cream snail skin, grass green tufts, dark peat roots and strata. */
const palette = { base: '#B07D45', second: '#E6DDB2', accent: '#7DB043', extra: '#5B3A22' };
const r1 = (v: number) => Math.round(v * 10) / 10;
type XY = [number, number];

/** Grass tufts on the clod: pointed blades fanning up from the soil. */
const grass = (pts: [number, number, number, number][]) =>
  pts.map(([x, y, h, w]) => tuft('accent', [x, y], [x + h * 0.15, y - h], 4, w, false));

/** Dangling roots: dark strands of two kinked segments each. */
const roots = (pts: [number, number, number, number][]) =>
  pts.flatMap(([x, y, len, bend]) => [
    sub(ca('extra', x, y, r1(x + bend), r1(y + len * 0.55), 6, 5.5), 0.45),
    sub(ca('extra', r1(x + bend), r1(y + len * 0.55), r1(x - bend * 0.3), r1(y + len), 5.5, 5.2), 0.45),
  ]);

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
      pa('second', 'M-104 -4Q-112 -20 -88 -26L56 -40Q74 -42 82 -26L92 -8Q60 0 -90 0Q-102 0 -104 -4Z'),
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
        'M-124 -32L64 -32Q76 -70 58 -104Q46 -134 22 -146Q4 -162 -22 -160Q-48 -168 -66 -152Q-104 -136 -112 -96Q-126 -66 -124 -32Z',
      ),
      mk(el('extra', -26, -170, 100, 30)),
      lw('M-118 -62Q-70 -54 -30 -62Q20 -70 62 -60', 0.7),
      sub(ci('base', -24, -96, 32), 0.5),
      whorl(-24, -96, 28),
      sub(el('second', 30, -82, 8, 6.5), 0.45),
      sub(el('second', -86, -110, 7, 6), 0.45),
      sub(el('second', 16, -46, 7, 6), 0.45),
      ...roots([
        [-118, -34, 30, -6],
        [-104, -32, 22, 5],
        [58, -34, 20, 5],
      ]),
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
