import type { FormArtModule, PaletteSlot } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'chasmole';
/** Plum-black velvet, pink skin, a magenta star nose, a lavender ring of mind-light. */
const palette = { base: '#3A2C44', second: '#F0C4CF', accent: '#E65CA8', extra: '#B7A6F0' };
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
      fur,
      el('base', -10, -64, 60, 56, -8),
      lw('M-46 -96Q-38 -88 -30 -94', 0.6),
      lw('M-12 -110Q-4 -102 4 -108', 0.6),
      lw('M-56 -58Q-48 -50 -40 -56', 0.6),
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
        [-34, -26, 15],
        [-66, -14, 12],
        [-94, -10, 8],
      ]),
    ),
    pc('armF', 'legFF', 2, ...spade([4, -150], [34, -126], 20, 14, -40, -40, 18, 'second', 'second', 13)),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -6, -104, 56, 84, 6),
      lw('M-40 -150Q-32 -142 -24 -148', 0.6),
      lw('M-48 -100Q-40 -92 -32 -98', 0.6),
      lw('M-26 -62Q-18 -54 -10 -60', 0.6),
    ),
    pc('legB', 'legBN', 4, ...hind([-10, -40], [12, -10], 24, 'second', 'second')),
    px(
      'head',
      'head',
      5,
      fur,
      el('base', 30, -186, 42, 36, -8),
      ca('base', 50, -186, 76, -182, 18, 14),
      lw('M0 -212Q-14 -188 2 -160', 0.8),
      lw('M42 -164Q56 -160 70 -168', 0.6),
    ),
    px(
      'halo',
      'earN',
      6,
      { surface: 'glossy', role: 'hook' },
      star('extra', 96, -184, 18, 22, 58, 10),
      ...nose(96, -184, 18, 16, 40),
      ring(96, -184, 30, 0.6),
    ),
    pc('arm', 'legFN', 7, ...spade([20, -140], [50, -112], 24, 16, -36, -34, 20, 'second', 'second', 15)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [42, -198],
      [58, -200],
    ],
    size: 21,
  },
  head: [34, -186],
  mouth: [82, -170],
  center: [-6, -104],
  motion: motion('sway', 'lunge', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'claws', 'hands'],
  hook: 'sits up with folded spade hands under a full halo rosette of pink and lavender rays',
  k: 0.9,
  dx: 2,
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
      {
        ...fur,
        marking: { kind: 'dapples', fill: 'second', n: 6, size: 0.16, seed: 4, area: [0, 0, 1, 0.5] },
      },
      el('base', -14, -84, 76, 62, -14),
      lw('M-70 -70Q-62 -62 -54 -68', 0.6),
      lw('M-34 -42Q-26 -34 -18 -40', 0.6),
    ),
    pc(
      'legB',
      'legBN',
      5,
      sub(el('base', -52, -46, 30, 24, -20), 0.5),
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
  hook: 'a braced digger with a raised iron-clawed spade hand, a riveted brow plate and clay caked on its back',
  k: 0.9,
  dx: 2,
  dy: -5,
});

export default {
  provenance: provenance('content/families/chasmole/brief.ts', 'P02', 1),
  arts: [chasmole, chasmseer, chasmspade],
} satisfies FormArtModule;
