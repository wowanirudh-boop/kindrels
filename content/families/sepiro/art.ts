import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { el, form, lf, lw, mk, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'sepiro';
/** Pink skin, a pale fin skirt and suckers, violet chromatophore rings (psychic), gold irises. */
const palette = { base: '#E07AB8', second: '#F8DDEC', accent: '#7E46C8', extra: '#F2C75A' };
const r = (v: number) => Math.round(v);
type T = [number, number, number][];

/**
 * The fin skirt: a rippled frill around the ellipse (cx, cy, rx, ry, rot degrees), standing `d`
 * past it with `n` ripples, from angle a0 to a1 (the head end stays clear).
 */
function skirt(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rot: number,
  d: number,
  n: number,
  a0 = 30,
  a1 = 330,
) {
  const c = Math.cos((rot * Math.PI) / 180);
  const s = Math.sin((rot * Math.PI) / 180);
  const at = (a: number, k: number) => {
    const t = (a * Math.PI) / 180;
    const x = (rx + k) * Math.cos(t);
    const y = (ry + k) * Math.sin(t);
    return `${r(cx + x * c - y * s)} ${r(cy + x * s + y * c)}`;
  };
  let p = `M${at(a0, -6)}`;
  const st = (a1 - a0) / n;
  for (let i = 0; i < n; i++) p += `Q${at(a0 + st * (i + 0.5), d * 1.5)} ${at(a0 + st * (i + 1), d * 0.35)}`;
  return `${p}L${at(a1, -6)}Z`;
}

/** Fin rays: short ticks across the skirt (cx, cy, rx, ry, rot), every `st` degrees. */
function rays(cx: number, cy: number, rx: number, ry: number, rot: number, d: number, st = 24) {
  const c = Math.cos((rot * Math.PI) / 180);
  const s = Math.sin((rot * Math.PI) / 180);
  let p = '';
  for (let a = 40; a < 330; a += st) {
    const t = (a * Math.PI) / 180;
    const at = (k: number) => {
      const x = (rx + k) * Math.cos(t);
      const y = (ry + k) * Math.sin(t);
      return `${r(cx + x * c - y * s)} ${r(cy + x * s + y * c)}`;
    };
    p += `M${at(-4)}L${at(d * 0.45)}`;
  }
  return lw(p, 0.5);
}

/** Rings drawn as thick closed bands (outer circle out, inner circle back): [x, y, r, band]. */
function rings(list: [number, number, number, number][]) {
  const circ = (x: number, y: number, q: number, cw: boolean) => {
    const k = q * 0.552;
    const s = cw ? 1 : -1;
    return `M${r(x + q)} ${r(y)}C${r(x + q)} ${r(y + s * k)} ${r(x + k)} ${r(y + s * q)} ${r(x)} ${r(y + s * q)}C${r(x - k)} ${r(y + s * q)} ${r(x - q)} ${r(y + s * k)} ${r(x - q)} ${r(y)}C${r(x - q)} ${r(y - s * k)} ${r(x - k)} ${r(y - s * q)} ${r(x)} ${r(y - s * q)}C${r(x + k)} ${r(y - s * q)} ${r(x + q)} ${r(y - s * k)} ${r(x + q)} ${r(y)}Z`;
  };
  return list.map(([x, y, q, b]) => `${circ(x, y, q, true)}${circ(x, y, q - b, false)}`).join('');
}

/** A long hunting tentacle ending in a sucker club. */
const tentacle = (pts: T, cl: [number, number, number, number]) => [
  pa('base', tube(pts)),
  sub(lf('base', cl[0], cl[1], cl[2], cl[3], 24, 4), 0.5),
  mk(lf('second', cl[0] + (cl[2] - cl[0]) * 0.2, cl[1] + (cl[3] - cl[1]) * 0.2, cl[2], cl[3], 14, 4)),
];

/** An arm: a tapering, curling leaf from the head to its tip. */
const lim = (x1: number, y1: number, x2: number, y2: number, w: number, bend: number) => {
  const mx = (x1 + x2) / 2 - ((y2 - y1) * bend) / 40;
  const my = (y1 + y2) / 2 + ((x2 - x1) * bend) / 40;
  const tx = x2 + (x2 - x1) * 0.22 + ((y2 - y1) * bend) / 160;
  const ty = y2 + (y2 - y1) * 0.22 - ((x2 - x1) * bend) / 160;
  return pa(
    'base',
    tube([
      [x1, y1, w / 2],
      [mx, my, w * 0.4],
      [x2, y2, w * 0.25],
      [tx, ty, 3],
    ]),
  );
};

/** A near arm with a pale sucker strip along its underside (a mark). */
const limS = (x1: number, y1: number, x2: number, y2: number, w: number, bend: number) => {
  const L = Math.hypot(x2 - x1, y2 - y1);
  const o = w * 0.32;
  const nx = (-(y2 - y1) / L) * o;
  const ny = ((x2 - x1) / L) * o;
  return [
    lim(x1, y1, x2, y2, w, bend),
    mk(
      pa(
        'second',
        tube([
          [x1 + nx, y1 + ny, 6],
          [(x1 + x2) / 2 + nx * 0.9, (y1 + y2) / 2 + ny * 0.9, 6],
          [x2 + nx * 0.5, y2 + ny * 0.5, 5],
        ]),
      ),
    ),
  ];
};

/* Stage 1: a young cuttlefish hovering: short mantle with a fin skirt, big head, arms in a cone. */
const sepiro = form({
  id: 'sepiro',
  family,
  plan: 'tentacled',
  cls: 's',
  palette,
  surface: 'gel',
  pieces: [
    pc('armsF', 'armF', 1, lim(80, -128, 132, -124, 20, -6), lim(66, -100, 76, -44, 20, 8)),
    px(
      'tentacles',
      'tail2',
      2,
      { role: 'feature' },
      ...tentacle(
        [
          [70, -98, 7],
          [84, -60, 6],
          [88, -30, 5],
        ],
        [86, -34, 102, -4],
      ),
    ),
    px(
      'mantle',
      'body',
      3,
      { role: 'hook', marking: { kind: 'rings', fill: 'accent', n: 3, size: 0.16, seed: 2 } },
      pa('second', skirt(-34, -130, 80, 48, -8, 9, 16, 24, 336)),
      pa('base', 'M44 -164C4 -184 -86 -184 -112 -146C-124 -124 -110 -98 -78 -88C-40 -78 10 -84 44 -96Z'),
      rays(-34, -130, 80, 48, -8, 9),
      lw('M-108 -124Q-40 -98 30 -112', 0.6),
    ),
    px('head', 'head', 4, {}, el('base', 58, -122, 36, 36), lw('M30 -94Q58 -84 86 -98', 0.7)),
    px(
      'arms',
      'armN',
      5,
      {},
      ...limS(82, -118, 136, -100, 24, -3),
      ...limS(80, -108, 130, -72, 24, 4),
      ...limS(74, -100, 106, -48, 22, 8),
      lw('M98 -104Q118 -98 132 -92M96 -90Q112 -76 124 -66', 0.6),
    ),
  ],
  eyes: {
    style: 'bar',
    at: [
      [46, -128],
      [80, -134],
    ],
    size: 32,
    iris: 'extra',
    lid: 0.22,
    tilt: 0.35,
  },
  head: [58, -122],
  mouth: [100, -90],
  center: [-30, -128],
  motion: motion('swim', 'strike', 0.3, 0.03),
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'a pink mantle ringed with violet chromatophore circles, edged by a rippling pale fin skirt',
  k: 0.86,
  dx: -10,
});

/* Stage 2: a big cuttlefish; hypnotic rings across the mantle, arms raised in a display fan. */
const sepiomind = form({
  id: 'sepiomind',
  family,
  plan: 'tentacled',
  cls: 'l',
  palette,
  surface: 'gel',
  pieces: [
    pc('armsF', 'armF', 1, lim(72, -136, 104, -204, 22, -8), lim(68, -102, 84, -40, 20, 8)),
    px(
      'tentacles',
      'tail2',
      2,
      { role: 'feature' },
      ...tentacle(
        [
          [74, -100, 7],
          [96, -60, 6],
          [104, -26, 5],
        ],
        [102, -30, 124, -4],
      ),
    ),
    px(
      'mantle',
      'body',
      3,
      { role: 'hook' },
      pa('second', skirt(-40, -126, 92, 52, -10, 11, 18, 24, 336)),
      pa('base', 'M44 -166C0 -190 -104 -190 -130 -142C-140 -118 -124 -92 -90 -80C-46 -70 10 -78 44 -92Z'),
      mk(
        pa(
          'accent',
          rings([
            [-52, -122, 40, 14],
            [-52, -122, 10, 10],
            [-106, -110, 17, 13],
            [6, -136, 17, 13],
          ]),
        ),
      ),
      rays(-40, -126, 92, 52, -10, 11, 20),
      lw('M-126 -102Q-40 -82 36 -108', 0.6),
    ),
    px('head', 'head', 4, {}, el('base', 58, -120, 38, 38), lw('M28 -90Q58 -78 92 -94', 0.7)),
    px(
      'arms',
      'armN',
      5,
      {},
      lim(80, -132, 128, -196, 24, -10),
      ...limS(86, -118, 146, -100, 24, 4),
      ...limS(82, -108, 134, -62, 22, 8),
      ...limS(74, -100, 106, -40, 22, 10),
      lw('M106 -114Q126 -108 140 -102', 0.6),
    ),
  ],
  eyes: {
    style: 'bar',
    at: [
      [46, -126],
      [80, -132],
    ],
    size: 32,
    iris: 'extra',
    lid: 0.22,
    tilt: 0.35,
  },
  head: [58, -120],
  mouth: [104, -100],
  center: [-34, -124],
  motion: motion('swim', 'strike', 0.25, 0.03),
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'a long pink mantle covered in concentric violet rings, edged by a wide rippling fin skirt',
  k: 0.78,
  dx: -6,
});

export default {
  provenance: provenance('content/families/sepiro/brief.ts', 'pilot-b', 1),
  arts: growingStages([sepiro, sepiomind], ['seprill', 0, 1, -2, 3, 'm']),
} satisfies FormArtModule;
