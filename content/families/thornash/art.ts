import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  limb,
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
} from '../../art/plans/kit';

const family = 'thornash';
/** Red-orange hide, pale sand belly and saddle, ember-yellow spine tips, dark cinder bands. */
const palette = { base: '#D9572B', second: '#F2C98E', accent: '#FFD447', extra: '#6B2A1C' };
const hide = { surface: 'matte' } as const;
type XY = [number, number];
const r = (v: number) => Math.round(v * 10) / 10;

/** A conical spine at (x, y) pointing `a` degrees (0 = right, -90 = up), its tip glowing ember. */
function spine(x: number, y: number, a: number, h: number, w: number, glow = true): Prim[] {
  const t = (a * Math.PI) / 180;
  const [ux, uy, nx, ny] = [Math.cos(t), Math.sin(t), -Math.sin(t), Math.cos(t)];
  const P = (u: number, v: number) => [r(x + ux * u + nx * v), r(y + uy * u + ny * v)];
  const out = [po('base', ...P(-3, w / 2), ...P(h, 0), ...P(-3, -w / 2))];
  if (glow) out.push(sub(po('accent', ...P(h * 0.45, w * 0.32), ...P(h, 0), ...P(h * 0.45, -w * 0.32)), 0.4));
  return out;
}

/** Spines round an ellipse rim (cx, cy, rx, ry) from angle a0 to a1 (-90 = top); every other one glows. */
function rim(c: number[], a0: number, a1: number, n: number, h: number, w: number, glowAll = false) {
  const [cx = 0, cy = 0, rx = 1, ry = 1] = c;
  const out: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const t = ((a0 + ((a1 - a0) * i) / Math.max(1, n - 1)) * Math.PI) / 180;
    const a = (Math.atan2(Math.sin(t) / ry, Math.cos(t) / rx) * 180) / Math.PI;
    const big = glowAll || i % 2 === 0;
    out.push(
      ...spine(cx + rx * Math.cos(t) * 0.94, cy + ry * Math.sin(t) * 0.94, a, h * (big ? 1 : 0.75), w, big),
    );
  }
  return out;
}

/** A sprawled lizard leg: haunch, shin bent out and down, a long-toed clawed foot. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, dir: 1 | -1 = 1) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: Math.max(13, t * 0.72),
    fill: 'base',
    foot: 'sole',
    toes: 2,
    claws: 'second',
    footLen: t * 2.6,
    dir,
  });

/** A blunt lizard head with brow spines over the eye, a pale lip and a jaw seam. */
const head = (x: number, y: number, s: number): Prim[] => [
  el('base', x, y, 30 * s, 19 * s, -8),
  sub(el('second', x + 6 * s, y + 10 * s, 24 * s, 8 * s, -6), 0.45),
  lw(`M${r(x - 8 * s)} ${r(y + 6 * s)}Q${r(x + 12 * s)} ${r(y + 12 * s)} ${r(x + 28 * s)} ${r(y)}`, 0.8),
  ...spine(x - 4 * s, y - 14 * s, -118, 18 * s, 12 * s),
  ...spine(x + 10 * s, y - 16 * s, -96, 13 * s, 11 * s, false),
];

/** The spiny false-head knob on the neck: a dome with a dark eye-like patch and two spines. */
const knob = (x: number, y: number, s: number): Prim[] => [
  ci('base', x, y, 16 * s),
  mk(el('extra', x - 2 * s, y + 2 * s, 9 * s, 10 * s)),
  ...spine(x - 6 * s, y - 12 * s, -112, 16 * s, 12 * s),
  ...spine(x + 8 * s, y - 12 * s, -70, 16 * s, 12 * s, false),
];

const tailBands = { kind: 'bands', fill: 'extra', n: 4, size: 0.16, angle: 70 } as const;

const thornash = form({
  id: 'thornash',
  family,
  plan: 'saurian',
  cls: 's',
  palette,
  surface: 'matte',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([30, -48], [52, -40], [60, -14], 13),
      ...leg([-50, -48], [-72, -40], [-66, -14], 13, -1),
    ),
    px(
      'tail',
      'tail1',
      2,
      { ...hide, marking: tailBands },
      pa(
        'base',
        tube([
          [-50, -54, 19],
          [-90, -42, 13],
          [-122, -34, 9],
          [-140, -44, 6],
        ]),
      ),
      ...spine(-90, -54, -110, 14, 12, false),
    ),
    px('spines', 'body', 3, { ...hide, role: 'hook' }, ...rim([-8, -56, 60, 28], -165, -15, 7, 26, 17)),
    px(
      'body',
      'body',
      4,
      { ...hide, belly: { fill: 'second', depth: 0.3 } },
      el('base', -8, -56, 62, 28, -4),
      mk(el('extra', -32, -60, 15, 9, -10)),
      mk(el('extra', 14, -62, 15, 9, 8)),
      mk(el('second', -8, -74, 54, 7, -2)),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([22, -46], [46, -32], [52, -14], 14),
      ...leg([-38, -46], [-60, -32], [-54, -14], 15, -1),
    ),
    px('knob', 'crest', 6, { ...hide, role: 'feature' }, ...knob(50, -86, 1)),
    px('head', 'head', 7, hide, ca('base', 38, -62, 62, -80, 19, 16), ...head(82, -88, 1)),
  ],
  eyes: {
    style: 'slit',
    at: [
      [82, -95],
      [95, -97],
    ],
    size: 22,
    iris: 'accent',
    lid: 0.15,
  },
  head: [82, -88],
  mouth: [110, -84],
  center: [-8, -56],
  k: 0.86,
  dx: 4,
  motion: motion('breathe', 'lunge', 0.4, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a low red lizard bristling with conical spines whose tips glow like embers',
});

const kilnthorn = form({
  id: 'kilnthorn',
  family,
  plan: 'saurian',
  cls: 'm',
  palette,
  surface: 'matte',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([34, -60], [52, -40], [58, -14], 15),
      ...leg([-56, -52], [-80, -44], [-74, -14], 16, -1),
    ),
    px(
      'tail',
      'tail1',
      2,
      { ...hide, marking: tailBands },
      pa(
        'base',
        tube([
          [-50, -60, 28],
          [-94, -46, 22],
          [-128, -34, 15],
          [-150, -40, 10],
        ]),
      ),
    ),
    px('spines', 'body', 3, { ...hide, role: 'hook' }, ...rim([-10, -66, 66, 36], -170, -25, 7, 30, 19)),
    px(
      'body',
      'body',
      4,
      {
        ...hide,
        belly: { fill: 'second', depth: 0.3 },
        marking: { kind: 'bands', fill: 'extra', n: 3, size: 0.1, angle: 14, area: [0.1, 0, 0.85, 0.7] },
      },
      el('base', -10, -66, 68, 38, -10),
    ),
    px(
      'frill',
      'crest',
      5,
      { ...hide, role: 'feature' },
      ...rim([48, -114, 30, 32], -205, -15, 7, 32, 16, true),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...leg([30, -58], [48, -36], [54, -14], 17),
      ...leg([-40, -52], [-66, -36], [-60, -14], 18, -1),
    ),
    px('head', 'head', 7, hide, ca('base', 30, -78, 58, -106, 24, 20), ...head(88, -122, 1.1)),
  ],
  eyes: {
    style: 'slit',
    at: [
      [88, -130],
      [102, -132],
    ],
    size: 23,
    iris: 'accent',
    lid: 0.25,
  },
  head: [88, -122],
  mouth: [120, -118],
  center: [-10, -66],
  k: 0.86,
  dx: 6,
  motion: motion('breathe', 'lunge', 0.35, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'ember-tipped spines down a heavy cinder-banded body and a raised heat-shimmer frill of spines round the neck',
});

export default {
  provenance: provenance('content/families/thornash/brief.ts', 'pilot-b', 1),
  arts: growingStages([thornash, kilnthorn], ['thorncoal', 1, 1, 10, 0, 'm']),
} satisfies FormArtModule;
