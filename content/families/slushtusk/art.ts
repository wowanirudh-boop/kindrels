import type { FormArtModule } from '../../../src/contracts/art';
import { claws, el, form, lf, ln, lw, motion, pa, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'slushtusk';
/** Pale ice hide, deep navy waterline, white faceted ice, a warm bristled muzzle. */
const palette = { base: '#BFE3EE', second: '#213A5C', accent: '#F4FCFF', extra: '#C98A72' };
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
    const x2 = x * 0.6;
    const y2 = y * 0.58 - ry * 0.24;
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

/** A flipper: a broad leaf with digit seams and short nails at its tip. */
function flipper(x: number, y: number, tx: number, ty: number, w: number, bend: number, nails: boolean) {
  const out = [
    lf('second', x, y, tx, ty, w, bend),
    lw(
      `M${r1(x + (tx - x) * 0.3)} ${r1(y + (ty - y) * 0.3)}L${r1(x + (tx - x) * 0.82 - 6)} ${r1(y + (ty - y) * 0.86)}`,
      0.6,
    ),
    lw(
      `M${r1(x + (tx - x) * 0.3 + 8)} ${r1(y + (ty - y) * 0.3)}L${r1(x + (tx - x) * 0.82 + 6)} ${r1(y + (ty - y) * 0.82)}`,
      0.6,
    ),
  ];
  if (nails)
    out.push(
      ...claws(
        'accent',
        [
          [tx - 10, ty - 6],
          [tx + 2, ty - 8],
        ],
        11,
        10,
        0.3,
      ),
    );
  return out;
}

const body =
  'M-126 -14C-116 -46 -84 -86 -40 -110C-6 -130 36 -144 70 -140C100 -136 118 -114 114 -86C110 -62 98 -46 82 -40C62 -32 40 -14 10 -8C-40 -4 -90 -4 -110 -6C-120 -7 -126 -9 -126 -14Z';

const slushtusk = form({
  id: 'slushtusk',
  family,
  plan: 'pinniped',
  surface: 'glossy',
  cls: 'xl',
  palette,
  pieces: [
    px('flipperF', 'legFF', 1, ice, ...flipper(36, -44, 44, -12, 26, 4, true)),
    px(
      'hindFlippers',
      'tail1',
      1,
      ice,
      ...flipper(-116, -18, -152, -46, 24, 6, false),
      ...flipper(-116, -14, -158, -12, 22, -6, false),
    ),
    px(
      'floes',
      'crest',
      2,
      { ...ice, role: 'hook' },
      ...floe(-104, -70, 16, 22, -40, [1, 0.9, 1.1, 1, 0.9, 1.05]),
      ...floe(-72, -104, 22, 32, -26, [1.1, 1, 0.9, 1.05, 1, 0.9]),
      ...floe(-32, -138, 26, 42, -12, [1, 1.1, 1, 0.9, 1.05, 1]),
      ...floe(14, -158, 26, 40, 4, [0.95, 1, 1.1, 1, 0.9, 1.05]),
      ...floe(52, -160, 18, 26, 20, [1, 1.05, 0.9, 1, 1.1, 0.95]),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.1 } },
      pa('base', body),
      lw('M72 -116Q88 -96 88 -70', 0.7),
      lw('M54 -118Q68 -100 68 -78', 0.6),
      lw('M-30 -30Q-14 -22 4 -28', 0.6),
      lw('M-80 -24Q-66 -18 -52 -22', 0.6),
    ),
    px('flipper', 'legFN', 4, ice, ...flipper(62, -66, 84, -12, 34, -8, true)),
    px('head', 'head', 5, ice, el('base', 112, -126, 32, 28), ln('M92 -148Q104 -156 118 -154')),
    px(
      'muzzle',
      'jaw',
      6,
      { surface: 'fur' },
      sub(el('extra', 122, -108, 30, 15, -4), 0.5),
      ln('M128 -122Q126 -110 128 -96'),
      lw('M106 -112L111 -110', 0.9),
      lw('M114 -116L119 -114', 0.9),
      lw('M136 -118L141 -116', 0.9),
      lw('M110 -102L115 -100', 0.9),
      lw('M138 -106L143 -104', 0.9),
      ln('M104 -94Q124 -88 148 -98'),
    ),
    px(
      'tusks',
      'crest',
      7,
      { ...ice, role: 'feature' },
      ...tusk(114, -98, 110, -14, 9),
      ...tusk(134, -96, 144, -10, 11),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [108, -136],
      [128, -136],
    ],
    size: 24,
    iris: 'second',
  },
  head: [112, -126],
  mouth: [128, -96],
  center: [-10, -60],
  k: 0.77,
  dx: 6,
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['fins', 'jaws', 'tail', 'horns', 'claws'],
  hook: 'a pressure ridge of tilted hexagonal pack-ice floes along the back of a colossal walrus',
  batch: 'P13',
});

export default {
  provenance: provenance('content/families/slushtusk/brief.ts', 'P13', 1),
  arts: [slushtusk],
} satisfies FormArtModule;
