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
 * The peat clod shell: a lumpy rounded mound whose sides bulge and taper into the foot, with a
 * ragged lumpy underside. `cx` centre, `by` the underside line, `w` width, `h` height.
 */
function clod(cx: number, by: number, w: number, h: number, lumps: number) {
  const L = cx - w / 2;
  const R = cx + w / 2;
  const T = by - h;
  const P = (x: number, y: number) => `${r1(x)} ${r1(y)}`;
  let d = `M${P(cx - w * 0.36, by)}`;
  d += `Q${P(L - 6, by - h * 0.12)} ${P(L, by - h * 0.44)}`;
  d += `Q${P(L + 2, by - h * 0.8)} ${P(cx - w * 0.34, T + h * 0.14)}`;
  d += `Q${P(cx - w * 0.28, T - 6)} ${P(cx - w * 0.14, T + h * 0.05)}`;
  d += `Q${P(cx - w * 0.03, T - 8)} ${P(cx + w * 0.09, T + h * 0.03)}`;
  d += `Q${P(cx + w * 0.24, T)} ${P(cx + w * 0.32, T + h * 0.16)}`;
  d += `Q${P(R + 4, by - h * 0.74)} ${P(R, by - h * 0.4)}`;
  d += `Q${P(R - 2, by - h * 0.08)} ${P(cx + w * 0.36, by)}`;
  const x0 = cx + w * 0.36;
  const step = (w * 0.72) / lumps;
  for (let i = 0; i < lumps; i++) {
    const xa = x0 - step * i;
    const xb = xa - step;
    d += `Q${P((xa + xb) / 2 + (i % 2 ? 3 : -3), by + (i % 2 ? 11 : 8))} ${P(xb, by)}`;
  }
  return pa('base', `${d}Z`);
}

/** The dark torn underside: a band clipped to the clod whose upper edge is ragged and lumpy. */
function underside(cx: number, by: number, w: number, depth: number) {
  const P = (x: number, y: number) => `${r1(x)} ${r1(y)}`;
  const L = cx - w / 2;
  let d = `M${P(L - 8, by - depth)}`;
  const n = 7;
  for (let i = 0; i < n; i++) {
    const xa = L - 8 + ((w + 16) * i) / n;
    const xb = L - 8 + ((w + 16) * (i + 1)) / n;
    const dip = i % 3 === 0 ? 7 : i % 3 === 1 ? -5 : 3;
    d += `Q${P((xa + xb) / 2, by - depth - 9 + dip)} ${P(xb, by - depth + (i % 2 ? 4 : -2))}`;
  }
  d += `L${P(cx + w / 2 + 8, by + 16)}L${P(L - 8, by + 16)}Z`;
  return mk(pa('extra', d));
}

/** Root threads hanging from the underside: fine wavy strands (`x`, length, sway). */
const threads = (by: number, pts: [number, number, number][]) =>
  lw(
    pts
      .map(
        ([x, len, sw]) =>
          `M${x} ${by + 4}Q${x + sw} ${r1(by + len * 0.4)} ${x} ${r1(by + len * 0.65)}T${x + sw * 0.6} ${by + len}`,
      )
      .join(''),
    1.3,
  );

/** A snail coil pressed into the clod: a spiral of `turns` turns, with radial growth lines. */
function coil(cx: number, cy: number, r: number, turns = 2.2) {
  const pts: string[] = [];
  const n = Math.round(turns * 14);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = -Math.PI / 2 + t * turns * 2 * Math.PI;
    const rr = r * (0.12 + 0.88 * t);
    pts.push(`${r1(cx + Math.cos(a) * rr)} ${r1(cy + Math.sin(a) * rr * 0.92)}`);
  }
  const growth = [0.15, 0.45, 0.75].map((f) => {
    const a = -Math.PI / 2 + f * 2 * Math.PI;
    const c = Math.cos(a);
    const sn = Math.sin(a) * 0.92;
    return `M${r1(cx + c * r * 0.68)} ${r1(cy + sn * r * 0.68)}L${r1(cx + c * r * 0.97)} ${r1(cy + sn * r * 0.97)}`;
  });
  return [sub(el('base', cx, cy, r * 1.06, r * 0.98), 0.5), lw(`M${pts.join('L')}`, 1), lw(growth.join(''), 0.6)];
}

/** Two eye stalks with bulb tips and two short lower feelers. */
function stalks(hx: number, hy: number, h: number, t: number, bulb: number) {
  return [
    ca('second', hx - 10, hy, hx - 14, hy - h, t, t * 0.9),
    ca('second', hx + 6, hy + 2, hx + 18, hy - h + 4, t, t * 0.9),
    sub(ci('second', hx - 14, hy - h - bulb * 0.4, bulb), 0.5),
    sub(ci('second', hx + 18, hy - h + 4 - bulb * 0.4, bulb), 0.5),
    lw(
      `M${hx - 12 - t} ${r1(hy - h * 0.4)}l${t * 2} 1M${hx + 9 - t} ${r1(hy - h * 0.38)}l${t * 2} -1M${hx - 13 - t} ${r1(hy - h * 0.7)}l${t * 2} 1`,
      0.6,
    ),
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
      sub(el('second', -22, -30, 76, 9), 0.5),
      lw('M-112 -6Q-10 -14 84 -8', 0.6),
      lw('M-96 -12L-92 -4M-64 -14L-60 -5M-32 -15L-28 -6M30 -18L34 -8M56 -20L60 -10', 0.55),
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
      clod(-22, -34, 172, 130, 6),
      underside(-22, -34, 172, 12),
      ...coil(-26, -96, 40),
      lw('M-100 -60Q-92 -40 -70 -36', 0.6),
      sub(el('second', 44, -112, 7, 6), 0.45),
      sub(el('second', -92, -122, 7.5, 6), 0.45),
      sub(el('second', 30, -64, 6.5, 6), 0.45),
      sub(lf('extra', -96, -40, -104, -14, 11, -3), 0.45),
      sub(lf('extra', 50, -40, 58, -18, 11, 3), 0.45),
      threads(-34, [
        [-74, 22, -5],
        [-44, 16, 4],
        [-12, 24, -4],
        [18, 15, 4],
        [36, 20, -3],
      ]),
    ),
    pc(
      'mantle',
      'body',
      4,
      sub(el('second', 52, -38, 18, 10, -20), 0.5),
      lw('M42 -34Q52 -30 62 -38', 0.55),
    ),
    pc(
      'grass',
      'crest',
      5,
      ...grass([
        [-76, -146, 26, 24],
        [-36, -162, 38, 30],
        [26, -150, 22, 22],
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
  hook: 'a lumpy peat-clod shell with a snail coil in its side, grass on top and roots hanging below',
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
      clod(-18, -40, 206, 112, 7),
      underside(-18, -40, 206, 14),
      ...coil(14, -94, 38, 2.4),
      lw('M-110 -66Q-102 -46 -80 -42', 0.6),
      sub(el('second', 64, -104, 8, 6.5), 0.45),
      sub(el('second', -88, -102, 7.5, 6), 0.45),
      threads(-40, [
        [-92, 34, -5],
        [-62, 26, 5],
        [-30, 36, -4],
        [0, 24, 4],
        [30, 32, -5],
        [58, 26, 4],
      ]),
    ),
    pc(
      'grass',
      'crest',
      5,
      ...grass([
        [-90, -128, 24, 24],
        [22, -150, 36, 30],
        [64, -130, 22, 22],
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
  hook: 'a long lumpy barrow-mound shell with a small sapling on top and roots hanging beneath',
  batch: 'P11',
});

export default {
  provenance: provenance('content/families/peatsnail/brief.ts', 'P11', 1),
  arts: [peatsnail, peatbarrow],
} satisfies FormArtModule;
