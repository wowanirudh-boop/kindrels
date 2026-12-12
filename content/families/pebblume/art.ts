import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ci, el, form, lf, limb, lw, motion, pa, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'pebblume';
/** Indigo stone hide, pale lavender geode rind, pale gold star light, violet crystal. */
const palette = { base: '#3D3F8F', second: '#CFCBE6', accent: '#FFF1B0', extra: '#7C82E8' };
const stone = { surface: 'stone' } as const;

type XY = [number, number];

/** A stubby stone leg with a clawed paw. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.78,
    fill: 'base',
    foot: 'paw',
    toes: 3,
    claws: 'second',
    footLen: t * 2.2,
  });

/** A crystal point: a narrow kite from its root on the rind to its tip, as a sub-part. */
const crystal = (root: XY, tip: XY, w: number) => {
  const dx = tip[0] - root[0];
  const dy = tip[1] - root[1];
  const l = Math.hypot(dx, dy) || 1;
  const nx = (-dy / l) * (w / 2);
  const ny = (dx / l) * (w / 2);
  const mx = root[0] + dx * 0.35;
  const my = root[1] + dy * 0.35;
  return sub(
    po(
      'extra',
      root[0] + nx * 0.6,
      root[1] + ny * 0.6,
      Math.round(mx + nx),
      Math.round(my + ny),
      tip[0],
      tip[1],
      Math.round(mx - nx),
      Math.round(my - ny),
      root[0] - nx * 0.6,
      root[1] - ny * 0.6,
    ),
    0.45,
  );
};

/** A cluster of three pale star dots. */
const dots = (x: number, y: number) => [
  sub(ci('accent', x, y, 5), 0.3),
  sub(ci('accent', x + 11, y + 6, 5), 0.3),
  sub(ci('accent', x - 2, y + 12, 5), 0.3),
];

/** A four-point star of light. */
const star = (x: number, y: number, r: number) =>
  sub(
    po(
      'accent',
      x,
      y - r,
      x + r * 0.28,
      y - r * 0.28,
      x + r,
      y,
      x + r * 0.28,
      y + r * 0.28,
      x,
      y + r,
      x - r * 0.28,
      y + r * 0.28,
      x - r,
      y,
      x - r * 0.28,
      y - r * 0.28,
    ),
    0.4,
  );

/** A small round ear with a pale inner ear (sub-part). */
const ear = (base: XY, tip: XY, w: number) => [
  lf('base', base[0], base[1], tip[0], tip[1], w, -2),
  sub(
    lf(
      'second',
      base[0] + (tip[0] - base[0]) * 0.2,
      base[1] + (tip[1] - base[1]) * 0.2,
      tip[0],
      tip[1],
      w * 0.6,
      -2,
    ),
    0.4,
  ),
];

/** A pointed hedgehog snout with a dark nose and a mouth seam. */
const snout = (x: number, y: number, len: number, h: number) => [
  sub(
    pa(
      'second',
      `M${x} ${y - h}C${x + len * 0.5} ${y - h * 0.9} ${x + len * 0.9} ${y - h * 0.3} ${x + len} ${y}C${x + len * 0.7} ${y + h * 0.5} ${x + len * 0.3} ${y + h * 0.8} ${x} ${y + h * 0.7}Z`,
    ),
    0.5,
  ),
  sub(ci('base', x + len - 2, y - 3, 7), 0.4),
  lw(`M${x + len * 0.85} ${y + 4}Q${x + len * 0.5} ${y + h * 0.5} ${x + len * 0.15} ${y + h * 0.3}`, 0.7),
];

const pebblume = form({
  id: 'pebblume',
  family,
  plan: 'mineral',
  cls: 's',
  palette,
  surface: 'stone',
  pieces: [
    px(
      'legsF',
      'legBF',
      1,
      stone,
      ...leg([-50, -40], [-58, -26], [-56, -14], 14),
      ...leg([34, -40], [40, -26], [40, -14], 13),
    ),
    px(
      'geode',
      'crest',
      2,
      { surface: 'gel', role: 'hook' },
      crystal([-66, -104], [-90, -140], 20),
      crystal([-44, -120], [-54, -166], 22),
      crystal([-16, -126], [-14, -178], 24),
      crystal([12, -122], [26, -166], 22),
      crystal([36, -108], [58, -140], 20),
      ...dots(-56, -148),
      ...dots(-20, -160),
    ),
    px(
      'body',
      'body',
      3,
      { ...stone, belly: { fill: 'second', depth: 0.26 } },
      el('base', -10, -70, 80, 52),
      sub(
        pa(
          'second',
          'M-88 -72C-86 -114 -48 -136 -12 -136C26 -136 58 -116 66 -86L54 -84C46 -108 22 -120 -12 -120C-44 -120 -70 -102 -74 -70Z',
        ),
        0.5,
      ),
      lw('M-56 -110L-50 -96', 0.7),
      lw('M30 -116L24 -102', 0.7),
    ),
    px(
      'head',
      'head',
      4,
      stone,
      ...ear([50, -88], [42, -112], 18),
      el('base', 58, -64, 38, 32, -8),
      ...snout(80, -62, 36, 16),
    ),
    px(
      'legs',
      'legFN',
      5,
      stone,
      ...leg([-36, -38], [-42, -24], [-40, -14], 15),
      ...leg([42, -36], [48, -24], [48, -14], 14),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [64, -74],
      [84, -76],
    ],
    size: 18,
    iris: 'accent',
  },
  head: [62, -66],
  mouth: [108, -58],
  center: [-10, -72],
  motion: motion('pulse', 'slam', 0.5, 0.02),
  anatomy: ['legs', 'claws', 'jaws'],
  hook: 'a split geode on its back with violet crystal spines and pale star dots',
  batch: 'P11',
});

/** A band along part of a tilted ellipse (an orbit ring), between angles t0 and t1 (degrees). */
function orbit(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rot: number,
  t0: number,
  t1: number,
  w: number,
) {
  const a = (rot * Math.PI) / 180;
  const pt = (t: number, k: number): [number, number] => {
    const r = (t * Math.PI) / 180;
    const x = Math.cos(r) * (rx + k);
    const y = Math.sin(r) * (ry + k);
    return [
      Math.round(cx + x * Math.cos(a) - y * Math.sin(a)),
      Math.round(cy + x * Math.sin(a) + y * Math.cos(a)),
    ];
  };
  const out: number[] = [];
  const back: number[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = t0 + ((t1 - t0) * i) / 12;
    out.push(...pt(t, w / 2));
    back.unshift(...pt(t, -w / 2).reverse());
  }
  const b: number[] = [];
  for (let i = 0; i < back.length; i += 2) b.push(back[i + 1] as number, back[i] as number);
  return po('second', ...out, ...b);
}

const pebbastral = form({
  id: 'pebbastral',
  family,
  plan: 'mineral',
  cls: 'm',
  palette,
  surface: 'stone',
  pieces: [
    px('ringB', 'tail1', 0, { surface: 'metal' }, orbit(-8, -138, 86, 22, -6, 180, 360, 11)),
    px(
      'legsF',
      'legBF',
      1,
      stone,
      ...leg([-56, -42], [-64, -26], [-62, -14], 16),
      ...leg([38, -42], [46, -26], [46, -14], 15),
    ),
    px(
      'crown',
      'crest',
      2,
      { surface: 'gel', role: 'hook' },
      star(-84, -164, 18),
      star(-52, -196, 19),
      star(-12, -214, 20),
      star(28, -194, 19),
      star(58, -160, 18),
      crystal([-70, -110], [-86, -150], 22),
      crystal([-44, -126], [-50, -178], 24),
      crystal([-14, -132], [-12, -192], 26),
      crystal([16, -128], [26, -176], 24),
      crystal([40, -114], [56, -150], 22),
      ...dots(-34, -150),
    ),
    px(
      'body',
      'body',
      3,
      { ...stone, belly: { fill: 'second', depth: 0.26 } },
      el('base', -10, -76, 88, 58),
      sub(
        pa(
          'second',
          'M-96 -76C-94 -124 -52 -146 -12 -146C30 -146 64 -124 72 -92L58 -90C50 -114 24 -128 -12 -128C-46 -128 -76 -108 -80 -74Z',
        ),
        0.5,
      ),
      lw('M-62 -118L-56 -104', 0.7),
      lw('M34 -124L28 -110', 0.7),
      lw('M-70 -60Q-60 -44 -44 -40', 0.7),
    ),
    px(
      'head',
      'head',
      4,
      stone,
      ...ear([54, -98], [44, -124], 20),
      el('base', 64, -70, 42, 36, -8),
      ...snout(88, -68, 38, 18),
    ),
    px(
      'legs',
      'legFN',
      5,
      stone,
      ...leg([-40, -40], [-46, -26], [-44, -14], 17),
      ...leg([46, -38], [54, -26], [54, -14], 16),
    ),
    px(
      'ringN',
      'tail2',
      6,
      { surface: 'metal', role: 'feature' },
      orbit(-8, -138, 86, 22, -6, 0, 180, 11),
      ci('extra', 50, -126, 15),
      ci('extra', -92, -134, 14),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [70, -82],
      [92, -84],
    ],
    size: 19,
    iris: 'accent',
  },
  head: [68, -72],
  mouth: [118, -64],
  center: [-10, -80],
  motion: motion('pulse', 'slam', 0.4, 0.02),
  anatomy: ['legs', 'claws', 'jaws'],
  hook: 'the geode opens into a crown of light points, and two Astra stones orbit on a ring',
  batch: 'P11',
  dx: -8,
});

export default {
  provenance: provenance('content/families/pebblume/brief.ts', 'P11', 1),
  arts: growingStages([pebblume, pebbastral], ['pebpetal', 3, 1, -15, -1, 'm']),
} satisfies FormArtModule;
