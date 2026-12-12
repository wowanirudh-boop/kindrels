import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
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
      pa('second', 'M-112 -3Q-102 -18 -78 -26L58 -38Q78 -40 88 -24L98 -6Q60 0 -84 0Z'),
      hemBand('base', -116, 102, -7, 7, { n: 5, h: 6, jag: true }),
      lw('M-60 -14L-56 -5M-30 -15L-26 -6M20 -18L24 -8', 0.55),
    ),
    px(
      'head',
      'head',
      2,
      { surface: 'gel' },
      ca('second', 62, -25, 86, -52, 24, 26),
      ca('second', 100, -44, 114, -38, 6, 5.5),
      lw('M84 -30Q94 -24 102 -32', 0.8),
      ...stalks(86, -64, 30, 7, 14),
    ),
    px(
      'shell',
      'crest',
      3,
      { surface: 'stone', role: 'hook' },
      clod(-28, -30, 150, 158, 5),
      ...strata('extra', -110, 50, [-152], 11, 7),
      underside(-28, -30, 150, 12),
      ...coil(-30, -100, 36),
      sub(el('second', 20, -140, 7, 6), 0.45),
      sub(lf('extra', -96, -38, -104, -12, 11, -3), 0.45),
      sub(lf('extra', 28, -38, 36, -14, 11, 3), 0.45),
      threads(-30, [
        [-76, 20, -5],
        [-44, 15, 4],
        [-12, 22, -4],
        [16, 14, 4],
      ]),
    ),
    pc(
      'grass',
      'crest',
      5,
      ...grass([
        [-74, -180, 24, 24],
        [-32, -194, 34, 30],
        [16, -180, 22, 22],
      ]),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [72, -100],
      [104, -96],
    ],
    size: 26,
  },
  head: [78, -50],
  mouth: [102, -32],
  center: [-28, -90],
  k: 0.96,
  dx: 4,
  motion: motion('breathe', 'slam', 0.3, 0.02),
  anatomy: ['shell', 'noLegs', 'roots'],
  hook: 'a tall lumpy peat-clod shell with a snail coil in its side, soil strata, grass on top and roots hanging below',
  batch: 'P11',
});

const peatbarrow = form({
  id: 'peatbarrow',
  legacyOffset: true,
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
      pa('second', 'M-156 -3Q-144 -20 -116 -28L36 -40Q60 -42 70 -26L76 -8Q40 0 -118 0Z'),
      pa(
        'second',
        tube([
          [44, -16, 28],
          [70, -62, 27],
          [86, -112, 25],
          [92, -150, 23],
        ]),
      ),
      hemBand('base', -162, 90, -8, 8, { n: 6, h: 7, jag: true }),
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
      ca('extra', -62, -136, -72, -206, 9, 7),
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
      clod(-46, -36, 204, 104, 7),
      ...strata('extra', -150, 56, [-112], 13, 7),
      underside(-46, -36, 204, 14),
      ...coil(-10, -82, 32, 2.4),
      sub(el('second', -112, -100, 9, 7.5), 0.45),
      threads(-36, [
        [-120, 30, -5],
        [-88, 24, 5],
        [-56, 34, -4],
        [-24, 24, 4],
        [8, 30, -5],
      ]),
    ),
    pc(
      'grass',
      'crest',
      5,
      ...grass([
        [-118, -124, 24, 24],
        [-6, -132, 30, 26],
        [30, -116, 22, 22],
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
  k: 0.78,
  dx: 0,
  motion: motion('breathe', 'slam', 0.25, 0.02),
  anatomy: ['shell', 'noLegs', 'roots'],
  hook: 'a long low barrow-mound shell with soil strata and a small sapling on top, roots hanging beneath, and the front of the foot reared up tall',
  batch: 'P11',
});

export default {
  provenance: provenance('content/families/peatsnail/brief.ts', 'P11', 1),
  arts: growingStages([peatsnail, peatbarrow], ['peatshell', 16, 1, -1, 0, 'm']),
} satisfies FormArtModule;
