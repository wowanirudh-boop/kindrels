import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  glowRim,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  rayFrill,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'lumoris';
/** Gold fur, umber eye rings, hands and feet, a cream star-point ruff, an orchid psychic halo. */
const palette = { base: '#F4C84A', second: '#5A3A28', accent: '#FFF3CF', extra: '#C46FD0' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const r = (v: number) => Math.round(v);

/**
 * A star-point fur ruff around the back of the head: n sharp rays (alternating long and short)
 * fanning from angle a0 to a1 (degrees, 0 = right, 90 = down) between radius r0 and r1.
 */
function ruff(
  fill: 'accent' | 'extra',
  cx: number,
  cy: number,
  r0: number,
  r1: number,
  n: number,
  a0: number,
  a1: number,
): Prim {
  const P = (deg: number, rad: number) => [
    r(cx + Math.cos((deg * Math.PI) / 180) * rad),
    r(cy + Math.sin((deg * Math.PI) / 180) * rad),
  ];
  const d: number[] = [...P(a0, r0 * 0.7)];
  const step = (a1 - a0) / n;
  for (let i = 0; i < n; i++) {
    const a = a0 + step * (i + 0.5);
    d.push(...P(a - step * 0.5, r0), ...P(a, i % 2 ? r1 * 0.8 : r1));
  }
  d.push(...P(a1, r0), ...P(a1, r0 * 0.7));
  return po(fill, ...d);
}

/** Soft fur locks fanning round the back of the head: n tufts from angle a0 to a1 (degrees). */
function locks(
  fill: 'accent' | 'extra',
  cx: number,
  cy: number,
  r0: number,
  len: number,
  n: number,
  a0: number,
  a1: number,
): Prim[] {
  const out: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI) / 180;
    const b: [number, number] = [r(cx + Math.cos(a) * r0), r(cy + Math.sin(a) * r0)];
    const t: [number, number] = [r(cx + Math.cos(a) * (r0 + len)), r(cy + Math.sin(a) * (r0 + len))];
    out.push(tuft(fill, b, t, 3, r(len * 0.9)));
  }
  return out;
}

/** A grasping hand or foot: an umber pad with finger seams. */
const grip = (x: number, y: number, rx: number, ry: number, rot: number, fingers: number): Prim[] => {
  const out: Prim[] = [sub(el('second', x, y, rx, ry, rot), 0.5)];
  for (let i = 1; i < fingers; i++) {
    const t = -1 + (2 * i) / fingers;
    const a = (rot * Math.PI) / 180;
    const px0 = x + Math.cos(a) * rx * 0.2 - Math.sin(a) * ry * t;
    const py0 = y + Math.sin(a) * rx * 0.2 + Math.cos(a) * ry * t;
    out.push(
      lw(`M${r(px0)} ${r(py0)}L${r(px0 + Math.cos(a) * rx * 0.75)} ${r(py0 + Math.sin(a) * rx * 0.75)}`, 0.6),
    );
  }
  return out;
};

/** The face: round skull, umber teardrop eye rings, a cream muzzle with an umber nose, small ears. */
const face = (x: number, y: number, s: number, eyes: [XY, XY]): Prim[] => [
  ci('base', x, y, r(36 * s)),
  ...eyes.map(([ex, ey]) => mk(el('second', ex, r(ey + 3 * s), r(17 * s), r(21 * s), 10))),
  ...muzzle('accent', r(x + 22 * s), r(y + 20 * s), r(15 * s), r(11 * s), { nose: 'second' }),
  ci('base', r(x - 26 * s), r(y - 22 * s), r(10 * s)),
];

const lumoris = form({
  id: 'lumoris',
  family,
  plan: 'climber',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'ruff',
      'crest',
      1,
      { role: 'hook', surface: 'matte' },
      rayFrill('accent', [22, -136], 50, 88, 150, 330, 6),
      ruff('accent', 22, -136, 46, 78, 5, 110, 290),
      ...locks('accent', 22, -136, 30, 30, 6, 100, 300),
    ),
    pc('armF', 'armF', 2, ca('base', 10, -86, 30, -52, 11, 10), ...grip(36, -44, 14, 11, 40, 4)),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'accent', depth: 0.32 } },
      el('base', -4, -64, 46, 52, -8),
      glowRim('accent', -4, -64, 46, 52, 11, 200, 320),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...limb({
        hip: [-14, -40],
        knee: [16, -32],
        ankle: [6, -14],
        thigh: 24,
        shin: 13,
        fill: 'base',
        foot: 'none',
      }),
      ...grip(20, -11, 22, 11, 0, 4),
    ),
    pc(
      'arm',
      'armN',
      5,
      ca('base', 24, -84, 52, -64, 12, 10),
      ca('base', 52, -64, 80, -84, 10, 9),
      ...grip(88, -90, 16, 12, -30, 4),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      ...face(22, -136, 1.15, [
        [10, -142],
        [42, -144],
      ]),
      glowRim('accent', 22, -136, 41, 41, 9, 215, 300),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [10, -142],
      [42, -144],
    ],
    size: 42,
    iris: 'second',
  },
  head: [22, -136],
  mouth: [52, -114],
  center: [-4, -64],
  motion: motion('sway', 'pounce', 0.35, 0.03),
  anatomy: ['legs', 'hands', 'jaws'],
  hook: 'a cream star-point ruff glowing around a round face with huge ringed eyes',
  batch: 'pilot-b',
  k: 1.06,
  dx: 4,
});

const solmoris = form({
  id: 'solmoris',
  family,
  plan: 'climber',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'ruff',
      'crest',
      1,
      { role: 'hook', surface: 'matte' },
      rayFrill('accent', [80, -156], 50, 90, 130, 350, 7),
      ruff('accent', 80, -156, 46, 92, 7, 90, 330),
      ...locks('accent', 80, -156, 28, 34, 7, 90, 330),
      ...locks('extra', 80, -156, 34, 24, 5, 120, 300).map((q) => sub(q, 0.4)),
    ),
    pc(
      'armF',
      'armF',
      1,
      ...limb({
        hip: [30, -118],
        knee: [44, -66],
        ankle: [40, -18],
        thigh: 14,
        shin: 11,
        fill: 'base',
        foot: 'none',
        haunch: false,
      }),
      ...grip(48, -10, 20, 10, 0, 4),
    ),
    pc(
      'legsF',
      'legBF',
      1,
      ...limb({
        hip: [-58, -96],
        knee: [-30, -56],
        ankle: [-54, -16],
        thigh: 20,
        shin: 11,
        fill: 'base',
        foot: 'none',
      }),
      ...grip(-42, -10, 22, 10, 0, 4),
    ),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-70, -110, 11],
          [-108, -132, 10],
          [-128, -170, 9],
          [-120, -206, 8],
          [-96, -218, 7],
          [-82, -204, 7],
        ]),
      ),
      sub(tuft('base', [-84, -206], [-74, -186], 3, 18), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'accent', depth: 0.28 } },
      el('base', -10, -106, 70, 40, -14),
      glowRim('accent', -10, -106, 70, 40, 12, 195, 335),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...limb({
        hip: [-40, -94],
        knee: [-12, -54],
        ankle: [-34, -16],
        thigh: 24,
        shin: 12,
        fill: 'base',
        foot: 'none',
      }),
      ...grip(-20, -10, 24, 11, 0, 4),
    ),
    pc(
      'arm',
      'armN',
      5,
      ...limb({
        hip: [46, -120],
        knee: [64, -66],
        ankle: [62, -18],
        thigh: 16,
        shin: 12,
        fill: 'base',
        foot: 'none',
        haunch: false,
      }),
      ...grip(72, -10, 22, 11, 0, 4),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      ...face(80, -156, 1.0, [
        [72, -162],
        [100, -164],
      ]),
      glowRim('accent', 80, -156, 36, 36, 9, 215, 300),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [
      [72, -162],
      [100, -164],
    ],
    size: 32,
    iris: 'extra',
  },
  head: [80, -156],
  mouth: [108, -136],
  center: [-10, -106],
  motion: motion('sway', 'pounce', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'hands', 'jaws'],
  hook: 'a two-layer sunburst ruff of star points around an orchid halo and a ringed face',
  batch: 'pilot-b',
  k: 0.8,
  dx: -10,
});

export default {
  provenance: provenance('content/families/lumoris/brief.ts', 'pilot-b', 1),
  arts: growingStages([lumoris, solmoris], ['lumiglow', 4, 1, -19, 0, 'm']),
} satisfies FormArtModule;
