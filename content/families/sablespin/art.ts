import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  claws,
  el,
  form,
  jointLeg,
  lw,
  mk,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'sablespin';
/** Gunmetal iron, silver crescent and rings, crimson eyes and spinnerets, slate plate faces. */
const palette = { base: '#3C4250', second: '#C9CFD9', accent: '#A3304A', extra: '#6A7384' };
const iron = { surface: 'metal' } as const;

type XY = [number, number];

/** A rebar leg: femur and tibia through hip, knee and foot, a silver ring at the knee. */
function rebar(hip: XY, knee: XY, foot: XY, r: number, ring = true) {
  const out = jointLeg('base', [hip, knee, foot], r, ring ? { hook: 'accent' } : {});
  if (ring) out.push(sub(ci('second', knee[0], knee[1], r * 1.15), 0.45));
  return out;
}

/** Rebar ribs: short ticks across a segment from a to b, as one interior line. */
function ribs(a: XY, b: XY, r: number, n = 3) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const nx = (-dy / len) * r * 0.8;
  const ny = (dx / len) * r * 0.8;
  let d = '';
  for (let i = 1; i <= n; i++) {
    const t = 0.2 + (0.6 * i) / (n + 1);
    const x = a[0] + dx * t;
    const y = a[1] + dy * t;
    d += `M${Math.round(x - nx + dx * 0.04)} ${Math.round(y - ny + dy * 0.04)}L${Math.round(x + nx - dx * 0.04)} ${Math.round(y + ny - dy * 0.04)}`;
  }
  return lw(d, 0.6);
}

/** A crescent: an outer arc and an inner arc between two horns. */
const crescent = (fill: 'second', d: string) => mk(pa(fill, d));

const sablespin = form({
  id: 'sablespin',
  family,
  plan: 'arachnid',
  cls: 's',
  palette,
  surface: 'metal',
  pieces: [
    px(
      'legsF',
      'legBF',
      1,
      iron,
      ...rebar([44, -80], [92, -146], [112, -8], 7, false),
      ...rebar([32, -80], [50, -156], [62, -8], 7, false),
      ...rebar([10, -74], [-92, -112], [-122, -8], 7, false),
    ),
    px(
      'abdomen',
      'body',
      2,
      { surface: 'chitin', role: 'hook' },
      el('base', -42, -122, 64, 56, -22),
      crescent(
        'second',
        'M-14 -164C-70 -176 -98 -116 -64 -82C-44 -64 -16 -68 -2 -84C-30 -84 -58 -98 -58 -126C-56 -148 -38 -160 -14 -164Z',
      ),
      sub(el('accent', -100, -84, 12, 9, -40), 0.45),
    ),
    px(
      'legs',
      'legBN',
      3,
      iron,
      ...rebar([54, -74], [100, -130], [124, -6], 8),
      ...rebar([40, -68], [70, -122], [86, -6], 8),
      ...rebar([24, -62], [-18, -98], [-50, -6], 8),
      ...rebar([12, -60], [-72, -80], [-110, -6], 8),
      ribs([100, -130], [124, -6], 8),
      ribs([70, -122], [86, -6], 8),
      ribs([-18, -98], [-50, -6], 8),
      ribs([-72, -80], [-110, -6], 8),
    ),
    px(
      'head',
      'head',
      5,
      iron,
      el('base', 34, -78, 42, 32, -8),
      sub(el('extra', 30, -94, 26, 12, -8), 0.45),
      lw('M8 -84Q24 -72 44 -70', 0.6),
      ...jointLeg(
        'base',
        [
          [60, -70],
          [86, -78],
          [96, -50],
        ],
        7,
      ),
      ...claws(
        'second',
        [
          [66, -54],
          [52, -52],
        ],
        30,
        96,
        -0.7,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [44, -82],
      [64, -78],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [36, -78],
  mouth: [64, -40],
  center: [-20, -90],
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a high raised gunmetal abdomen marked with a big silver crescent',
  k: 0.9,
  dx: 0,
});

const sabletrap = form({
  id: 'sabletrap',
  family,
  plan: 'arachnid',
  cls: 'l',
  palette,
  surface: 'metal',
  pieces: [
    px(
      'legsF',
      'legBF',
      1,
      iron,
      ...rebar([50, -100], [64, -190], [104, -226], 8, false),
      ...rebar([40, -86], [74, -150], [92, -8], 8, false),
      ...rebar([12, -80], [-96, -126], [-124, -8], 8, false),
    ),
    px(
      'dome',
      'body',
      2,
      { surface: 'metal', role: 'hook' },
      po('base', -120, -70, -118, -122, -94, -162, -50, -182, -4, -172, 22, -140, 24, -100, 2, -68, -60, -56),
      sub(
        po('base', -100, -116, -80, -148, -46, -162, -14, -154, 2, -128, -8, -100, -50, -86, -88, -92),
        0.45,
      ),
      sub(
        pa(
          'second',
          'M-4 -164C-66 -184 -112 -126 -84 -82C-64 -56 -26 -56 -6 -76C-44 -78 -70 -100 -66 -128C-62 -148 -36 -160 -4 -164Z',
        ),
        0.45,
      ),
      lw(
        'M-118 -122L-100 -116M-94 -162L-80 -148M-50 -182L-46 -162M-4 -172L-14 -154M22 -140L2 -128M24 -100L-8 -100',
        0.7,
      ),
      sub(po('accent', -122, -84, -112, -96, -104, -80, -114, -70), 0.45),
    ),
    px(
      'legs',
      'legBN',
      3,
      iron,
      ...rebar([60, -96], [86, -180], [124, -198], 9),
      ...rebar([48, -80], [98, -136], [122, -9], 9),
      ...rebar([28, -72], [-10, -116], [-44, -9], 9),
      ...rebar([14, -68], [-78, -96], [-116, -9], 9),
      ribs([60, -96], [86, -180], 9),
      ribs([98, -136], [122, -9], 9),
      ribs([-10, -116], [-44, -9], 9),
      ribs([-78, -96], [-116, -9], 9),
    ),
    px(
      'head',
      'head',
      5,
      iron,
      el('base', 44, -88, 44, 34, -10),
      sub(el('extra', 38, -106, 28, 12, -10), 0.45),
      lw('M16 -92Q32 -80 54 -78', 0.6),
      ...jointLeg(
        'base',
        [
          [72, -82],
          [98, -94],
          [108, -66],
        ],
        7.5,
      ),
      ...claws(
        'second',
        [
          [78, -64],
          [62, -60],
        ],
        40,
        96,
        -0.8,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [56, -94],
      [76, -90],
    ],
    size: 24,
    iris: 'accent',
    lid: 0.2,
  },
  head: [46, -88],
  mouth: [76, -44],
  center: [-30, -110],
  motion: motion('breathe', 'pounce', 0.45, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a bevelled plated dome abdomen with a big silver crescent; reared up with the front legs raised over long hooked fangs',
  k: 0.88,
  dx: -2,
});

export default {
  provenance: provenance('content/families/sablespin/brief.ts', 'P13', 1),
  arts: [sablespin, sabletrap],
} satisfies FormArtModule;
