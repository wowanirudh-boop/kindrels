import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ci,
  claws,
  el,
  form,
  lf,
  lw,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'cragpup';
/** Warm grey hide, cream belly and muzzle, sand-grey stone plates, dark nose and claws. */
const palette = { base: '#968C84', second: '#EEE6D8', accent: '#C7B38C', extra: '#4A403C' };
const r = (v: number) => Math.round(v);

/**
 * An angular stone plate: an irregular polygon of `n` facets around (cx, cy) of radius `s`,
 * tilted by `rot` degrees, as a sub-part, with one bevel seam from the top vertex to the centre.
 */
function rock(cx: number, cy: number, s: number, rot = 0, n = 5, inner = 0.5) {
  const pts: number[] = [];
  const jit = [1, 0.82, 0.96, 0.78, 0.9, 0.86, 1];
  let top: [number, number] = [cx, cy];
  for (let i = 0; i < n; i++) {
    const a = ((rot - 90 + (360 * i) / n) * Math.PI) / 180;
    const rr = s * (jit[i % jit.length] as number);
    const p: [number, number] = [r(cx + Math.cos(a) * rr), r(cy + Math.sin(a) * rr)];
    if (i === 0) top = p;
    pts.push(...p);
  }
  return [
    sub(po('accent', ...pts), inner),
    lw(
      `M${r(top[0] + (cx - top[0]) * 0.25)} ${r(top[1] + (cy - top[1]) * 0.25)}L${r(cx + s * 0.1)} ${r(cy + s * 0.15)}L${r(cx + s * 0.75)} ${r(cy + s * 0.3)}`,
      0.6,
    ),
  ];
}

/**
 * A tilted stone slab standing on the back at (x, y): `w` wide at the base, `h` tall, its peak
 * leaning `lean` units towards the tail; one bevel seam from the peak down the face.
 */
function slab(x: number, y: number, w: number, h: number, lean: number) {
  const top: [number, number] = [x - lean, y - h];
  return [
    sub(
      po(
        'accent',
        x - w / 2,
        y + 4,
        r(x - w * 0.45 - lean * 0.3),
        r(y - h * 0.55),
        top[0],
        top[1],
        r(x + w * 0.42),
        r(y - h * 0.5),
        x + w / 2,
        y + 6,
      ),
      0.5,
    ),
    lw(
      `M${r(top[0] + (x - top[0]) * 0.12)} ${r(top[1] + (y - top[1]) * 0.12)}L${r(x + w * 0.05)} ${r(y - h * 0.3)}L${r(x + w * 0.42)} ${r(y - h * 0.5)}`,
      0.6,
    ),
  ];
}

/** A barnacle: a small cream cone with a dark slit at its top. */
const barnacle = (x: number, y: number, s: number) => [
  sub(
    po(
      'second',
      x - s,
      y + s * 0.6,
      x - s * 0.45,
      y - s * 0.7,
      x + s * 0.45,
      y - s * 0.7,
      x + s,
      y + s * 0.6,
    ),
    0.4,
  ),
];

/**
 * A fore flipper from the shoulder (x0, y0) to the tip (x1, y1), `w` wide: a broad paddle with
 * digit seams fanning to the tip and small dark claws along the leading edge.
 */
function foreFlipper(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  w: number,
  fill: 'base' | 'second' = 'base',
) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const at = (u: number, v: number) => `${r(x0 + ux * u + nx * v)} ${r(y0 + uy * u + ny * v)}`;
  const out = [lf(fill, x0, y0, x1, y1, w, 4)];
  for (const v of [-0.22, 0, 0.22])
    out.push(lw(`M${at(len * 0.45, v * w * 0.6)}L${at(len * 0.9, v * w)}`, 0.6));
  out.push(
    ...claws(
      'extra',
      [
        [r(x0 + ux * len * 0.86 + nx * w * 0.16), r(y0 + uy * len * 0.86 + ny * w * 0.16)],
        [r(x0 + ux * len * 0.78 + nx * w * 0.28), r(y0 + uy * len * 0.78 + ny * w * 0.28)],
      ],
      Math.max(11, w * 0.42),
      (Math.atan2(uy, ux) * 180) / Math.PI - 30,
      0.25,
    ),
  );
  return out;
}

/** Hind flippers: two fanned webbed paddles from the tail tip, each with two digit seams. */
function hindFlippers(x: number, y: number, len: number, w: number) {
  const up: [number, number] = [x - len, y - len * 0.5];
  const dn: [number, number] = [x - len * 0.95, y + len * 0.42];
  return [
    lf('base', x, y - 2, up[0], up[1], w, 5),
    lw(`M${r(x - len * 0.35)} ${r(y - len * 0.2)}L${r(up[0] + 6)} ${r(up[1] - 2)}`, 0.6),
    lw(`M${r(x - len * 0.35)} ${r(y - len * 0.13)}L${r(up[0] + 4)} ${r(up[1] + 8)}`, 0.6),
    sub(lf('base', x, y + 2, dn[0], dn[1], w * 0.92, -5), 0.5),
    lw(`M${r(x - len * 0.4)} ${r(y + len * 0.16)}L${r(dn[0] + 6)} ${r(dn[1] - 4)}`, 0.6),
  ];
}

const cragpup = form({
  id: 'cragpup',
  family,
  batch: 'P02',
  plan: 'pinniped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('flipperF', 'legFF', 1, ...foreFlipper(24, -40, 50, -4, 22)),
    pc('tail', 'tail1', 2, ...hindFlippers(-92, -20, 40, 22)),
    px(
      'body',
      'body',
      3,
      {
        belly: { fill: 'second', depth: 0.34 },
        marking: { kind: 'spots', fill: 'accent', n: 7, size: 0.1, seed: 3, area: [0.05, 0, 0.7, 0.55] },
      },
      pa(
        'base',
        tube([
          [-96, -20, 12],
          [-70, -32, 28],
          [-28, -48, 44],
          [16, -66, 44],
          [42, -96, 34],
        ]),
      ),
    ),
    px(
      'pebbles',
      'crest',
      4,
      { surface: 'stone', role: 'hook' },
      ...rock(-4, -112, 18, 10, 5),
      ...rock(22, -128, 20, -12, 6),
      ...rock(42, -148, 15, 20, 5),
    ),
    pc('flipper', 'legFN', 5, ...foreFlipper(36, -60, 84, -6, 30)),
    px(
      'head',
      'head',
      6,
      { surface: 'fur' },
      ci('base', 64, -118, 40),
      ...muzzle('second', 98, -102, 24, 18, { nose: 'extra', rot: -8 }),
      lw('M46 -86Q58 -80 70 -84', 0.6),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [70, -128],
      [92, -130],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [64, -118],
  mouth: [112, -98],
  center: [-14, -50],
  motion: motion('breathe', 'slam', 0.4, 0.03),
  anatomy: ['fins', 'jaws', 'tail', 'claws'],
  hook: 'a round grey pup with a cap of three faceted pebble plates on its nape',
  k: 0.9,
  dx: 6,
  dy: -2,
});

const cragmantle = form({
  id: 'cragmantle',
  family,
  batch: 'P02',
  plan: 'pinniped',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc('flipperF', 'legFF', 1, ...foreFlipper(6, -58, 34, -4, 26)),
    pc('tail', 'tail1', 2, ...hindFlippers(-118, -20, 44, 22)),
    px(
      'body',
      'body',
      3,
      {
        belly: { fill: 'second', depth: 0.3 },
        marking: { kind: 'spots', fill: 'accent', n: 6, size: 0.08, seed: 7, area: [0.05, 0.1, 0.5, 0.6] },
      },
      pa(
        'base',
        tube([
          [-124, -20, 12],
          [-94, -38, 36],
          [-44, -64, 60],
          [8, -102, 66],
          [40, -148, 52],
          [60, -176, 38],
        ]),
      ),
      lw('M66 -140Q78 -134 88 -142', 0.7),
      lw('M60 -118Q74 -110 84 -118', 0.7),
    ),
    px(
      'mantle',
      'crest',
      4,
      { surface: 'stone', role: 'hook' },
      ...slab(-60, -112, 40, 32, 10),
      ...slab(-26, -134, 46, 46, 12),
      ...slab(10, -162, 46, 50, 12),
      ...slab(42, -192, 36, 38, 10),
      ...rock(-2, -126, 22, 20, 5),
      ...barnacle(-26, -166, 9),
      ...barnacle(8, -198, 10),
    ),
    pc('flipper', 'legFN', 5, ...foreFlipper(30, -88, 82, -6, 34)),
    px(
      'head',
      'head',
      6,
      { surface: 'fur' },
      el('base', 80, -188, 38, 27, -16),
      ...muzzle('second', 120, -168, 34, 20, { nose: 'extra', rot: -24 }),
      lw('M64 -152Q78 -146 92 -152', 0.6),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [80, -194],
      [98, -198],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [78, -186],
  mouth: [134, -164],
  center: [-20, -70],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['fins', 'jaws', 'tail', 'claws'],
  hook: 'a huge roman-nosed bull under a barnacle-crusted mantle of angular rock plates on neck and shoulders',
  k: 0.75,
  dx: 4,
  dy: -2,
});

export default {
  provenance: provenance('content/families/cragpup/brief.ts', 'P02', 1),
  arts: growingStages([cragpup, cragmantle], ['cragruff', 0, 1, -2, -1, 'm']),
} satisfies FormArtModule;
