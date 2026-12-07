import type { FormArtModule } from '../../../src/contracts/art';
import { ca, claws, el, form, lf, ln, lw, motion, pa, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'slushtusk';
/** Pale ice hide, deep navy flippers and waterline, white faceted ice. */
const palette = { base: '#BFE3EE', second: '#213A5C', accent: '#F4FCFF' };
const ice = { surface: 'glossy' } as const;

const r1 = (v: number) => Math.round(v);

/**
 * A pack-ice floe: an irregular hexagonal slab tilted by `rot` (degrees), with its bevelled top
 * face as a sub-part and one facet seam, so the slab reads as cut ice.
 */
function floe(cx: number, cy: number, rx: number, ry: number, rot: number, j: number[]) {
  const a0 = (rot * Math.PI) / 180;
  const pts: number[] = [];
  const top: number[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + Math.PI / 6;
    const k = j[i] ?? 1;
    const x = Math.cos(a) * rx * k;
    const y = Math.sin(a) * ry * k;
    pts.push(r1(cx + x * Math.cos(a0) - y * Math.sin(a0)), r1(cy + x * Math.sin(a0) + y * Math.cos(a0)));
    const x2 = x * 0.54;
    const y2 = y * 0.5 - ry * 0.26;
    top.push(r1(cx + x2 * Math.cos(a0) - y2 * Math.sin(a0)), r1(cy + x2 * Math.sin(a0) + y2 * Math.cos(a0)));
  }
  return [po('base', ...pts), sub(po('accent', ...top), 0.4)];
}

/** A faceted ice tusk from a root to a tip: a long hexagonal blade with a ridge facet seam. */
function tusk(x0: number, y0: number, x1: number, y1: number, w: number) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const l = Math.hypot(dx, dy);
  const nx = (-dy / l) * w;
  const ny = (dx / l) * w;
  const at = (t: number, s: number) => [r1(x0 + dx * t + nx * s), r1(y0 + dy * t + ny * s)];
  return [
    po(
      'accent',
      ...at(0, 1),
      ...at(0.55, 0.9),
      ...at(0.86, 0.55),
      ...at(1, 0),
      ...at(0.82, -0.6),
      ...at(0.5, -0.95),
      ...at(0, -1),
    ),
    lw(`M${at(0.04, 0.2).join(' ')}L${at(0.84, 0.05).join(' ')}L${at(1, 0).join(' ')}`, 0.6),
    lw(`M${at(0.55, 0.9).join(' ')}L${at(0.5, 0.1).join(' ')}`, 0.5),
  ];
}

/** A flipper: a broad navy leaf with digit seams, and short ice nails along its front edge. */
function flipper(x: number, y: number, tx: number, ty: number, w: number, bend: number, nails: number) {
  const out = [
    lf('second', x, y, tx, ty, w, bend),
    lw(
      `M${r1(x + (tx - x) * 0.25)} ${r1(y + (ty - y) * 0.25 - 3)}L${r1(x + (tx - x) * 0.85)} ${r1(y + (ty - y) * 0.85 - 5)}`,
      0.6,
    ),
    lw(
      `M${r1(x + (tx - x) * 0.25)} ${r1(y + (ty - y) * 0.25 + 4)}L${r1(x + (tx - x) * 0.85)} ${r1(y + (ty - y) * 0.85 + 3)}`,
      0.6,
    ),
  ];
  if (nails > 0) {
    const pts: [number, number][] = [];
    for (let i = 0; i < nails; i++) pts.push([tx - 8 - i * 11, ty - 6 - i * 1.5]);
    out.push(...claws('accent', pts, 11, 8, 0.3));
  }
  return out;
}

/** A fore limb: the thick upper arm in the hide colour, then the planted flipper with nails. */
function foreLimb(
  sh: [number, number],
  wr: [number, number],
  tip: [number, number],
  t: number,
  nails: number,
) {
  return [
    ca('base', sh[0], sh[1], wr[0], wr[1], t, t * 0.8),
    lw(
      `M${r1(wr[0] - t * 0.7)} ${r1(wr[1] - t * 0.6)}Q${r1(wr[0])} ${r1(wr[1] - t * 0.1)} ${r1(wr[0] + t * 0.7)} ${r1(wr[1] - t * 0.6)}`,
      0.6,
    ),
    ...flipper(wr[0] - 4, wr[1] + 4, tip[0], tip[1], t * 1.9, 4, nails),
  ];
}

const body =
  'M-132 -14C-118 -38 -84 -70 -46 -98C-18 -120 10 -138 42 -140C66 -142 86 -160 104 -168L128 -140C122 -108 112 -80 100 -62C88 -42 64 -34 34 -28C-18 -18 -80 -8 -112 -8C-126 -8 -132 -10 -132 -14Z';

const slushtusk = form({
  id: 'slushtusk',
  family,
  plan: 'pinniped',
  surface: 'glossy',
  cls: 'xl',
  palette,
  pieces: [
    px('flipperF', 'legFF', 1, ice, ...foreLimb([40, -84], [52, -34], [92, -14], 13, 2)),
    px(
      'hindFlippers',
      'tail1',
      1,
      ice,
      ...flipper(-126, -16, -160, -42, 24, 6, 0),
      ...flipper(-126, -14, -162, -20, 22, -6, 0),
    ),
    px(
      'floes',
      'crest',
      3.5,
      { ...ice, role: 'hook' },
      ...floe(-34, -116, 15, 20, -38, [1, 0.8, 1.15, 1, 0.85, 1.1]),
      ...floe(64, -150, 13, 17, 40, [0.9, 1.1, 1, 0.8, 1.1, 1]),
      ...floe(-6, -136, 26, 30, -14, [1.1, 0.9, 1, 1.15, 0.8, 1]),
      ...floe(40, -150, 17, 24, 24, [1, 1.2, 0.85, 1, 1.1, 0.8]),
      ...floe(18, -158, 20, 22, 6, [0.85, 1, 1.15, 0.9, 1, 1.1]),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.1 } },
      pa('base', body),
      lw('M70 -144Q84 -118 84 -92', 0.8),
      lw('M86 -150Q100 -122 98 -96', 0.7),
      lw('M98 -100Q106 -84 100 -66', 0.6),
      lw('M-76 -22Q-62 -16 -48 -20', 0.6),
    ),
    px('flipper', 'legFN', 4, ice, ...foreLimb([70, -88], [84, -36], [130, -14], 15, 3)),
    px(
      'head',
      'head',
      5,
      ice,
      el('base', 114, -150, 30, 25),
      sub(el('base', 134, -132, 24, 16, -6), 0.5),
      lw('M124 -140L128 -139', 1),
      lw('M134 -142L138 -141', 1),
      lw('M130 -132L134 -131', 1),
      lw('M142 -128L146 -127', 1),
      lw('M134 -148Q136 -136 134 -118', 0.6),
      ln('M114 -118Q132 -112 152 -124'),
    ),
    px(
      'tusks',
      'jaw',
      7,
      { ...ice, role: 'feature' },
      ...tusk(124, -120, 118, -40, 8),
      ...tusk(142, -118, 152, -36, 10),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [110, -162],
      [126, -163],
    ],
    size: 25,
    iris: 'second',
  },
  head: [114, -150],
  mouth: [134, -120],
  center: [-10, -60],
  k: 0.74,
  dx: 6,
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['fins', 'jaws', 'tail', 'horns', 'claws'],
  hook: 'a jumble of tilted hexagonal pack-ice floes on the shoulder hump of a colossal walrus',
  batch: 'P13',
});

export default {
  provenance: provenance('content/families/slushtusk/brief.ts', 'P13', 1),
  arts: [slushtusk],
} satisfies FormArtModule;
