import type { FormArtModule, PaletteSlot } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'chasmole';
/** Plum-black velvet over a plum-grey belly, pink skin, a magenta star nose. */
const palette = { base: '#3A2C44', second: '#F0C4CF', accent: '#E65CA8', extra: '#7C6C8E' };
/** The Tidewater branch: the same velvet, ochre river clay, iron spades, the pink star kept. */
const spadePalette = { base: '#3A2C44', second: '#C48A3A', accent: '#8D99A6', extra: '#E65CA8' };
const fur = { surface: 'fur' } as const;
const r = (v: number) => Math.round(v * 10) / 10;
type XY = [number, number];

/**
 * A star nose: `n` fleshy rounded rays of length `ro` around a hub of radius `ri` at (cx, cy),
 * as one path (rotated by `rot` degrees).
 */
function star(
  fill: PaletteSlot,
  cx: number,
  cy: number,
  n: number,
  ri: number,
  ro: number,
  rot = 0,
  sx = 0.62,
) {
  const step = (2 * Math.PI) / n;
  const P = (a: number, d: number) => `${r(cx + Math.cos(a) * d * sx)} ${r(cy + Math.sin(a) * d)}`;
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (rot * Math.PI) / 180 + i * step;
    const b0 = a - step * 0.32;
    const b1 = a + step * 0.32;
    d += `${i === 0 ? 'M' : 'L'}${P(b0, ri)}C${P(a - step * 0.42, ro * 1.06)} ${P(a + step * 0.42, ro * 1.06)} ${P(b1, ri)}`;
  }
  return pa(fill, `${d}Z`);
}

/** A ring line: an ellipse (foreshortened like the star) stroked as an interior line. */
const ring = (cx: number, cy: number, rad: number, w = 0.7, sx = 0.62) => {
  const a = rad * sx;
  const k = 0.552;
  return lw(
    `M${r(cx - a)} ${cy}C${r(cx - a)} ${r(cy - rad * k)} ${r(cx - a * k)} ${r(cy - rad)} ${cx} ${r(cy - rad)}C${r(cx + a * k)} ${r(cy - rad)} ${r(cx + a)} ${r(cy - rad * k)} ${r(cx + a)} ${cy}C${r(cx + a)} ${r(cy + rad * k)} ${r(cx + a * k)} ${r(cy + rad)} ${cx} ${r(cy + rad)}C${r(cx - a * k)} ${r(cy + rad)} ${r(cx - a)} ${r(cy + rad * k)} ${r(cx - a)} ${cy}`,
    w,
  );
};

/** The star nose with its ringed hub: rays, a hub disc and one ring. */
const nose = (cx: number, cy: number, n: number, ri: number, ro: number, rays: PaletteSlot = 'accent') => [
  star(rays, cx, cy, n, ri, ro, 0),
  sub(el(rays, cx, cy, ri * 0.75, ri * 1.1), 0.45),
  ring(cx, cy, ri * 0.6, 0.6, 0.5),
];

/**
 * A spade hand: a short arm from the shoulder, a broad outward-turned palm and four long
 * hooked claws fanning from its front edge, with digit seams.
 */
function spade(
  sh: XY,
  palm: XY,
  rx: number,
  ry: number,
  rot: number,
  clawDeg: number,
  clawLen: number,
  skin: PaletteSlot,
  nail: PaletteSlot,
  arm = 15,
) {
  const a = (rot * Math.PI) / 180;
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const pts: XY[] = [];
  for (let i = 0; i < 4; i++) {
    const v = -0.75 + i * 0.5;
    pts.push([r(palm[0] + ux * rx * 0.78 - uy * ry * v), r(palm[1] + uy * rx * 0.78 + ux * ry * v)]);
  }
  return [
    ca('base', sh[0], sh[1], palm[0] - ux * rx * 0.4, palm[1] - uy * rx * 0.4, arm, arm * 0.85),
    sub(el(skin, palm[0], palm[1], rx, ry, rot), 0.5),
    ...pts
      .slice(1, 3)
      .map(([x, y]) =>
        lw(`M${r(x - ux * rx * 0.6)} ${r(y - uy * rx * 0.6)}L${r(x - ux * 3)} ${r(y - uy * 3)}`, 0.6),
      ),
    ...claws(nail, pts, clawLen, clawDeg, 0.4),
  ];
}

/** A thick fleshy tail with ring seams. */
const tail = (pts: [number, number, number][]) => {
  const out = [pa('base', tube(pts))];
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y, w] = pts[i] as [number, number, number];
    out.push(lw(`M${r(x - 2)} ${r(y - w * 0.8)}Q${r(x + 3)} ${y} ${r(x - 2)} ${r(y + w * 0.8)}`, 0.6));
  }
  return out;
};

/** A small hind foot: a haunch over the body and a pink sole with toe claws. */
const hind = (hip: XY, foot: XY, t: number, skin: PaletteSlot, nail: PaletteSlot) => [
  sub(el('base', hip[0], hip[1], t * 1.25, t, -20), 0.5),
  sub(el(skin, foot[0], foot[1], t * 1.1, t * 0.48), 0.5),
  ...claws(nail, [[foot[0] + t, foot[1] - 2]], 11, 10, 0.3),
];

const chasmole = form({
  id: 'chasmole',
  family,
  batch: 'P02',
  plan: 'quadruped',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'tail',
      'tail1',
      1,
      ...tail([
        [-56, -60, 13],
        [-76, -74, 11],
        [-84, -96, 8],
      ]),
    ),
    pc('legsF', 'legFF', 2, ...spade([22, -58], [48, -24], 18, 13, 10, 40, 16, 'second', 'second', 12)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'extra', depth: 0.3 } },
      el('base', -10, -64, 60, 56, -8),
      sub(tuft('base', [-40, -104], [-62, -118], 3, 26), 0.45),
      lw('M-12 -110Q-4 -102 4 -108', 0.6),
      lw('M-30 -90Q-22 -82 -14 -88', 0.6),
      lw('M-60 -50Q-46 -36 -28 -34', 0.7),
    ),
    pc('legB', 'legBN', 4, ...hind([-36, -30], [-22, -9], 18, 'second', 'second')),
    px(
      'head',
      'head',
      5,
      fur,
      el('base', 46, -88, 42, 38, -22),
      ca('base', 66, -94, 88, -108, 18, 14),
      lw('M14 -118Q2 -92 14 -62', 0.8),
      lw('M62 -66Q74 -68 86 -80', 0.6),
    ),
    px('star', 'earN', 6, { surface: 'glossy', role: 'hook' }, ...nose(98, -114, 14, 12, 32)),
    pc(
      'paw',
      'legFN',
      7,
      sub(el('base', 30, -54, 22, 26, -10), 0.55),
      ...spade([36, -48], [64, -22], 24, 17, 14, 44, 20, 'second', 'second', 15),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [56, -104],
      [72, -108],
    ],
    size: 23,
  },
  head: [50, -90],
  mouth: [94, -96],
  center: [-10, -64],
  motion: motion('breathe', 'lunge', 0.5, 0.03),
  anatomy: ['legs', 'tail', 'claws', 'hands'],
  hook: 'a plump plum-black mole on pink spade hands, lifting a radial pink star nose',
  k: 1.04,
  dx: 2,
  dy: -15,
});

const chasmseer = form({
  id: 'chasmseer',
  family,
  batch: 'P02',
  plan: 'quadruped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'tail',
      'tail1',
      1,
      ...tail([
        [-44, -24, 14],
        [-64, -16, 12],
        [-82, -12, 9],
      ]),
    ),
    pc('armF', 'legFF', 2, ...spade([2, -138], [42, -134], 20, 14, -60, -60, 18, 'second', 'second', 13)),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -8, -98, 54, 82, 8),
      mk(el('extra', 30, -96, 28, 70, 10)),
      sub(tuft('base', [-48, -150], [-70, -164], 3, 30), 0.45),
      sub(tuft('base', [-58, -110], [-80, -116], 3, 26), 0.45),
      lw('M-30 -170Q-22 -162 -14 -168', 0.6),
      lw('M-36 -128Q-28 -120 -20 -126', 0.6),
    ),
    pc(
      'legB',
      'legBN',
      4,
      sub(el('base', -18, -46, 40, 32, -14), 0.55),
      lw('M-46 -64Q-30 -78 -6 -72', 0.7),
      sub(el('second', 14, -10, 30, 11), 0.5),
      lw('M30 -18L32 -2', 0.6),
      lw('M20 -19L22 -2', 0.6),
      ...claws(
        'second',
        [
          [42, -14],
          [36, -8],
        ],
        12,
        8,
        0.3,
      ),
    ),
    px(
      'head',
      'head',
      5,
      fur,
      el('base', 26, -184, 40, 34, -10),
      ca('base', 44, -190, 80, -180, 16, 13),
      lw('M50 -200Q64 -204 78 -194', 0.6),
      lw('M-4 -208Q-16 -186 -2 -158', 0.8),
      lw('M40 -160Q54 -158 68 -168', 0.6),
    ),
    px(
      'halo',
      'earN',
      6,
      { surface: 'glossy', role: 'hook' },
      star('second', 92, -178, 18, 22, 54, 10),
      ...nose(92, -178, 18, 16, 38),
      ring(92, -178, 30, 0.6),
    ),
    pc('arm', 'legFN', 7, ...spade([18, -124], [54, -112], 24, 16, -58, -58, 20, 'second', 'second', 15)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [34, -196],
      [50, -198],
    ],
    size: 21,
  },
  head: [30, -184],
  mouth: [76, -166],
  center: [-8, -98],
  motion: motion('sway', 'lunge', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'claws', 'hands'],
  hook: 'sits up on its haunches, spade hands raised before the chest, the star nose opened into a halo rosette',
  k: 0.92,
  dx: 4,
  dy: -1,
});

const chasmspade = form({
  id: 'chasmspade',
  family,
  batch: 'P02',
  plan: 'quadruped',
  cls: 'm',
  palette: spadePalette,
  surface: 'fur',
  pieces: [
    pc(
      'tail',
      'tail1',
      1,
      ...tail([
        [-80, -66, 15],
        [-102, -80, 12],
        [-110, -104, 9],
      ]),
    ),
    pc('legsF', 'legFF', 2, ...spade([24, -76], [48, -26], 22, 15, 10, 30, 20, 'second', 'accent', 14)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.32 } },
      el('base', -14, -84, 76, 62, -14),
      sub(tuft('base', [-60, -130], [-84, -146], 3, 30), 0.45),
      lw('M-22 -140Q-14 -132 -6 -138', 0.6),
      lw('M-70 -70Q-62 -62 -54 -68', 0.6),
      lw('M-34 -42Q-26 -34 -18 -40', 0.6),
    ),
    pc(
      'legB',
      'legBN',
      5,
      sub(el('base', -52, -46, 30, 24, -20), 0.5),
      mk(pa('second', 'M-82 -40Q-64 -54 -40 -46Q-26 -40 -24 -24L-80 -24Z')),
      ...hind([-46, -32], [-30, -10], 22, 'second', 'accent'),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      el('base', 46, -122, 46, 40, -24),
      ca('base', 68, -130, 94, -146, 19, 15),
      lw('M10 -150Q-2 -124 12 -94', 0.8),
      lw('M62 -96Q76 -98 90 -112', 0.6),
    ),
    px(
      'brow',
      'head',
      7,
      { surface: 'metal', role: 'feature' },
      po('accent', 14, -148, 24, -166, 64, -168, 78, -154, 34, -142),
      sub(ci('accent', 32, -154, 6), 0.4),
      sub(ci('accent', 54, -160, 6), 0.4),
    ),
    px('star', 'earN', 8, { surface: 'glossy', role: 'hook' }, ...nose(106, -152, 14, 13, 36, 'extra')),
    px(
      'paw',
      'legFN',
      9,
      { surface: 'fur' },
      sub(el('base', 30, -76, 24, 30, -10), 0.55),
      ...spade([40, -76], [86, -70], 26, 18, -30, 20, 28, 'second', 'accent', 16),
      mk(pa('second', 'M40 -66Q52 -80 66 -74L70 -60Q56 -54 44 -58Z')),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [56, -138],
      [72, -142],
    ],
    size: 22,
  },
  head: [50, -122],
  mouth: [100, -134],
  center: [-14, -84],
  motion: motion('breathe', 'slam', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'claws', 'hands'],
  hook: 'a braced digger with a raised iron-clawed spade hand, a riveted brow plate and river clay caked on its belly and arms',
  k: 0.9,
  dx: 2,
  dy: -5,
});

export default {
  provenance: provenance('content/families/chasmole/brief.ts', 'P02', 1),
  arts: growingStages([chasmole, chasmseer, chasmspade], ['chasmdig', 2, 1, -14, -1, 'm']),
} satisfies FormArtModule;
