import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  hemBand,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  strata,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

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
  return [
    sub(el('base', cx, cy, r * 1.06, r * 0.98), 0.5),
    lw(`M${pts.join('L')}`, 1),
    lw(growth.join(''), 0.6),
  ];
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
      { surface: 'gel', belly: { fill: 'base', depth: 0.16 } },
      pa('second', 'M-104 -3Q-94 -18 -70 -26L52 -38Q70 -40 78 -24L88 -6Q54 0 -76 0Z'),
      hemBand('base', -110, 92, -9, 12, { n: 5, h: 6, jag: true }),
      lw('M-60 -14L-56 -5M-30 -15L-26 -6M20 -18L24 -8', 0.55),
    ),
    px(
      'head',
      'head',
      2,
      { surface: 'gel' },
      ca('second', 54, -22, 78, -50, 24, 26),
      ca('second', 92, -44, 106, -38, 6, 5.5),
      lw('M76 -30Q86 -24 94 -32', 0.8),
      ...stalks(78, -64, 30, 7, 14),
    ),
    px(
      'shell',
      'crest',
      3,
      { surface: 'stone', role: 'hook' },
      clod(-14, -30, 156, 160, 5),
      ...strata('extra', -100, 72, [-156, -74], 12, 5),
      underside(-14, -30, 156, 12),
      ...coil(-16, -112, 36),
      sub(el('second', 34, -146, 7, 6), 0.45),
      sub(lf('extra', -84, -38, -92, -12, 11, -3), 0.45),
      sub(lf('extra', 42, -38, 50, -14, 11, 3), 0.45),
      threads(-30, [
        [-62, 20, -5],
        [-30, 15, 4],
        [2, 22, -4],
        [30, 14, 4],
      ]),
    ),
    pc(
      'grass',
      'crest',
      5,
      ...grass([
        [-60, -180, 24, 24],
        [-18, -196, 34, 30],
        [30, -180, 22, 22],
      ]),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [64, -100],
      [96, -96],
    ],
    size: 26,
  },
  head: [70, -50],
  mouth: [94, -32],
  center: [-14, -90],
  k: 0.96,
  dx: 2,
  motion: motion('breathe', 'slam', 0.3, 0.02),
  anatomy: ['shell', 'noLegs', 'roots'],
  hook: 'a tall lumpy peat-clod shell with a snail coil in its side, soil strata, grass on top and roots hanging below',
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
      pa('second', 'M-176 -3Q-164 -20 -136 -28L36 -40Q60 -42 70 -26L76 -8Q40 0 -138 0Z'),
      pa(
        'second',
        tube([
          [44, -16, 28],
          [70, -62, 27],
          [86, -112, 25],
          [92, -150, 23],
        ]),
      ),
      hemBand('base', -182, 90, -10, 14, { n: 7, h: 7, jag: true }),
      lw('M70 -60Q86 -66 96 -58', 0.6),
      lw('M80 -104Q94 -108 104 -100', 0.6),
    ),
    px(
      'head',
      'head',
      2,
      { surface: 'gel' },
      ca('second', 88, -150, 112, -144, 25, 21),
      ca('second', 124, -140, 140, -132, 7, 6.5),
      lw('M110 -132Q122 -126 132 -134', 0.8),
      ...stalks(98, -170, 50, 7.5, 15),
    ),
    px(
      'sapling',
      'earN',
      3,
      { role: 'feature' },
      ca('extra', -62, -136, -72, -206, 8, 6),
      ca('extra', -68, -180, -46, -200, 7, 6.5),
      lf('accent', -72, -206, -108, -224, 28, -4),
      lf('accent', -72, -206, -60, -246, 28, 4),
      lf('accent', -46, -200, -20, -224, 24, 4),
      lw('M-76 -210L-98 -221', 0.55),
      lw('M-70 -214L-62 -236', 0.55),
    ),
    px(
      'shell',
      'crest',
      4,
      { surface: 'stone', role: 'hook' },
      clod(-56, -36, 236, 104, 7),
      ...strata('extra', -176, 64, [-108, -70], 12, 5),
      underside(-56, -36, 236, 14),
      ...coil(-10, -86, 34, 2.4),
      sub(el('second', -126, -110, 7.5, 6), 0.45),
      threads(-36, [
        [-140, 30, -5],
        [-106, 24, 5],
        [-72, 34, -4],
        [-38, 24, 4],
        [-4, 30, -5],
        [24, 24, 4],
      ]),
    ),
    pc(
      'grass',
      'crest',
      5,
      ...grass([
        [-136, -122, 24, 24],
        [-14, -132, 30, 26],
        [26, -118, 22, 22],
      ]),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [84, -226],
      [116, -222],
    ],
    size: 26,
  },
  head: [100, -150],
  mouth: [128, -136],
  center: [-50, -80],
  k: 0.9,
  dx: 16,
  motion: motion('breathe', 'slam', 0.25, 0.02),
  anatomy: ['shell', 'noLegs', 'roots'],
  hook: 'a long low barrow-mound shell with soil strata and a small sapling on top, roots hanging beneath, and the front of the foot reared up tall',
  batch: 'P11',
});

export default {
  provenance: provenance('content/families/peatsnail/brief.ts', 'P11', 1),
  arts: [peatsnail, peatbarrow],
} satisfies FormArtModule;
