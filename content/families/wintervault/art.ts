import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { el, form, limb, lw, motion, pa, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'wintervault';
/** Periwinkle slate stone, glacier-ice white, ice-cyan glow, deep slate skin. */
const palette = { base: '#8C9CC8', second: '#E4F2FA', accent: '#5ED0EE', extra: '#4E5A80' };
const stone = { surface: 'stone' } as const;
const ice = { surface: 'gel' } as const;
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A flat-topped hexagonal plate as a sub-part (fine seam all round). */
const hex = (cx: number, cy: number, r: number, fill: 'base' | 'extra' = 'base'): Prim => {
  const pts: number[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i;
    pts.push(r1(cx + Math.cos(a) * r), r1(cy + Math.sin(a) * r * 0.86));
  }
  return sub(po(fill, ...pts), 0.45);
};

/** Hex plates tiling the dome ellipse (cx, cy, rx, ry) above the rim at y = rim. */
const plates = (cx: number, cy: number, rx: number, ry: number, rim: number, r: number) => {
  const out: Prim[] = [];
  const dy = r * 1.5;
  for (let row = 0, y = rim - r * 0.9; y > cy - ry + r * 0.4; row++, y -= dy) {
    for (let x = cx - rx + (row % 2 ? r * 1.7 : r * 0.85); x < cx + rx; x += r * 1.72) {
      if (((x - cx) / (rx - r * 0.7)) ** 2 + ((y - cy) / (ry - r * 0.6)) ** 2 > 1) continue;
      out.push(hex(x, y, r * 0.86));
    }
  }
  return out;
};

/** A glacier spire: a six-sided ice crystal leaning `lean`, with a facet line. */
const spire = (x: number, y: number, h: number, w: number, lean: number): Prim[] => [
  po(
    'second',
    x - w / 2,
    y,
    x - w / 2 + lean * 0.7,
    y - h * 0.72,
    x + lean,
    y - h,
    x + w / 2 + lean * 0.7,
    y - h * 0.72,
    x + w / 2,
    y,
  ),
  lw(`M${x + lean} ${y - h + 4}L${r1(x + lean * 0.55)} ${y - h * 0.5}L${x} ${y - 4}`, 0.6),
];

/** A column leg: heavy haunch, thick shin and a broad padded foot with blunt nails. */
const column = (hip: XY, knee: XY, ankle: XY, t: number, dir: 1 | -1 = 1) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.78,
    fill: 'base',
    foot: 'paw',
    footFill: 'base',
    footLen: t * 2.1,
    toes: 3,
    claws: 'second',
    dir,
  });

const wintervault = form({
  id: 'wintervault',
  family,
  plan: 'shelled',
  cls: 'colossal',
  palette,
  surface: 'stone',
  pieces: [
    px(
      'spires',
      'crest',
      1,
      { ...ice, role: 'hook' },
      ...spire(-20, -150, 92, 30, -4),
      ...spire(18, -146, 70, 26, 10),
      ...spire(-52, -132, 58, 24, -14),
      ...spire(46, -126, 48, 22, 14),
      sub(po('accent', -26, -196, -20, -236, -14, -196), 0.4),
    ),
    px(
      'legsF',
      'legFF',
      1,
      stone,
      ...column([52, -56], [60, -34], [58, -16], 24),
      ...column([-70, -56], [-78, -34], [-74, -16], 24, -1),
    ),
    px(
      'tail',
      'tail1',
      2,
      { ...stone, role: 'feature' },
      pa(
        'base',
        tube([
          [-90, -58, 20],
          [-118, -52, 15],
          [-140, -48, 12],
        ]),
      ),
      po('second', -146, -62, -152, -86, -136, -64),
      po('second', -160, -50, -184, -52, -160, -40),
      po('second', -150, -34, -158, -12, -140, -34),
      el('base', -150, -48, 20, 18),
      hex(-150, -48, 10),
    ),
    px(
      'shell',
      'body',
      3,
      stone,
      pa('base', 'M-104 -44C-110 -196 92 -196 88 -44Z'),
      ...plates(-8, -44, 96, 132, -50, 20),
      sub(pa('base', 'M-110 -30L-108 -54L92 -54L94 -30Z'), 0.5),
      lw('M-86 -42L-86 -52M-50 -42L-50 -52M-14 -42L-14 -52M22 -42L22 -52M58 -42L58 -52', 0.7),
    ),
    px(
      'legs',
      'legFN',
      4,
      stone,
      ...column([70, -50], [80, -30], [78, -14], 27),
      ...column([-52, -50], [-60, -30], [-56, -14], 27, -1),
    ),
    px(
      'head',
      'head',
      5,
      { ...stone, role: 'feature' },
      el('extra', 108, -54, 30, 26, 6),
      sub(el('extra', 130, -42, 17, 15, 10), 0.5),
      sub(pa('base', 'M84 -70Q108 -98 138 -66Q130 -60 112 -62Q96 -62 86 -56Z'), 0.5),
      hex(112, -76, 10),
      lw('M144 -40Q132 -34 118 -38', 0.8),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [112, -58],
      [128, -58],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [108, -56],
  mouth: [140, -40],
  center: [-8, -96],
  k: 0.8,
  dx: 20,
  motion: motion('breathe', 'slam', 0.25, 0.015),
  anatomy: ['shell', 'legs', 'tail'],
  hook: 'a domed shell of periwinkle hex stone plates with glacier-ice spires growing from its crown',
});

export default {
  provenance: provenance('content/families/wintervault/brief.ts', 'p15', 1),
  arts: [wintervault],
} satisfies FormArtModule;
