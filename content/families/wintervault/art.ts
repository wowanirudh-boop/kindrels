import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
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
      if (((x - cx) / (rx - r * 0.75)) ** 2 + ((y - cy) / (ry - r * 1.2)) ** 2 > 1) continue;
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
      ...spire(-22, -180, 96, 32, -4),
      ...spire(18, -176, 74, 28, 10),
      ...spire(-56, -158, 60, 26, -14),
      ...spire(48, -152, 50, 24, 14),
      sub(po('accent', -28, -228, -22, -268, -16, -228), 0.4),
    ),
    px(
      'legsF',
      'legFF',
      1,
      stone,
      ...column([50, -80], [62, -46], [58, -18], 26),
      ...column([-68, -80], [-80, -46], [-74, -18], 26, -1),
    ),
    px(
      'tail',
      'tail1',
      2,
      { ...stone, role: 'feature' },
      pa(
        'base',
        tube([
          [-90, -76, 22],
          [-112, -70, 16],
          [-124, -66, 13],
        ]),
      ),
      po('second', -126, -82, -134, -108, -116, -84),
      po('second', -142, -70, -164, -72, -142, -58),
      po('second', -130, -50, -136, -28, -118, -52),
      el('base', -130, -66, 20, 18),
      hex(-130, -66, 10),
    ),
    px(
      'shell',
      'body',
      3,
      stone,
      pa('base', 'M-104 -74C-110 -226 92 -226 88 -74Z'),
      ...plates(-8, -74, 96, 132, -84, 22),
      sub(pa('base', 'M-110 -60L-108 -84L92 -84L94 -60Z'), 0.5),
      lw('M-80 -62L-80 -82M-40 -62L-40 -82M0 -62L0 -82M40 -62L40 -82', 0.7),
    ),
    px(
      'icicles',
      'body',
      4,
      ice,
      ...[-92, -62, -26, 14, 52, 80].map((x, i) =>
        sub(po('second', x - 8, -62, x + 8, -62, x + (i % 2 ? 2 : -1), i % 2 ? -40 : -46), 0.45),
      ),
    ),
    px(
      'legs',
      'legFN',
      2,
      stone,
      ...column([70, -76], [84, -42], [80, -16], 30),
      ...column([-50, -76], [-62, -42], [-56, -16], 30, -1),
    ),
    px(
      'head',
      'head',
      5,
      { ...stone, role: 'feature' },
      el('extra', 110, -86, 36, 32, 6),
      sub(el('extra', 138, -70, 20, 18, 10), 0.5),
      sub(pa('base', 'M80 -104Q110 -140 148 -98Q138 -90 116 -94Q96 -94 82 -86Z'), 0.5),
      hex(114, -110, 12),
      lw('M154 -68Q140 -60 124 -64', 0.8),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [114, -90],
      [134, -90],
    ],
    size: 27,
    iris: 'accent',
  },
  head: [110, -88],
  mouth: [150, -66],
  center: [-8, -114],
  k: 0.74,
  dx: 2,
  dy: -1.5,
  motion: motion('breathe', 'slam', 0.25, 0.015),
  anatomy: ['shell', 'legs', 'tail'],
  hook: 'a domed shell of periwinkle hex stone plates with glacier-ice spires growing from its crown',
});

export default {
  provenance: provenance('content/families/wintervault/brief.ts', 'p15', 1),
  arts: growingStages(
    [wintervault],
    ['vaultfrost', 18, 0.9989, 0, 0, 'm'],
    ['winterkit', 2, 0.9989, 0, 0, 'xs'],
  ),
} satisfies FormArtModule;
