import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ci,
  claws,
  el,
  form,
  lf,
  limb,
  lw,
  motion,
  muzzle,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'vanacurl';
/** Gunmetal quills banded in rust-ore, dark umber fur and face, a pale steel crest. */
const palette = { base: '#6E7A8C', second: '#4A3F38', accent: '#C0652F', extra: '#E2E6EC' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;
const rad = (d: number) => (d * Math.PI) / 180;

/**
 * A fan of quills from `c` between angles a0 and a1 (degrees, 180 = back, 270 = up), each a long
 * pointed leaf `w` wide; lengths follow `len` (cycled). Drawn back to front as sub-parts so each
 * quill keeps a fine seam; the piece's `bands` marking rings them in rust.
 */
const quills = (
  fill: 'base' | 'second',
  c: XY,
  a0: number,
  a1: number,
  n: number,
  len: number[],
  w: number,
): Prim[] => {
  const out: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / Math.max(1, n - 1));
    const l = len[i % len.length] ?? 60;
    const bx = c[0] + Math.cos(a) * 14;
    const by = c[1] + Math.sin(a) * 14;
    out.push(
      sub(lf(fill, r1(bx), r1(by), r1(c[0] + Math.cos(a) * l), r1(c[1] + Math.sin(a) * l), w, 0), 0.45),
    );
  }
  return out;
};

/**
 * The porcupine head: a blunt, deep dark-umber face with a broad muzzle and a big round nose, a
 * small round ear, and two rust-orange chisel incisors under the muzzle.
 */
const head = (x: number, y: number, s: number): Prim[] => [
  po(
    'accent',
    r1(x + s * 0.92),
    r1(y + s * 0.5),
    r1(x + s * 1.12),
    r1(y + s * 0.5),
    r1(x + s * 1.1),
    r1(y + s * 0.5 + Math.max(12, s * 0.32)),
    r1(x + s * 0.94),
    r1(y + s * 0.5 + Math.max(10, s * 0.26)),
  ),
  el('extra', x, y, s * 1.02, s * 0.88, -6),
  ...muzzle('extra', r1(x + s * 0.72), r1(y + s * 0.26), r1(s * 0.5), r1(s * 0.42), {
    nose: 'base',
    rot: -10,
  }),
];

/** A small round ear with a pale rim. */
const ear = (x: number, y: number, s: number): Prim[] => [
  el('extra', x, y, s, s * 0.9),
  sub(el('base', x + 1, y + 1, s * 0.55, s * 0.5), 0.4),
];

/** A stout leg on a broad paw with pale claws (claws kept above the ground line). */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, foot: number): Prim[] => {
  const front = ankle[0] + foot * 0.72;
  const h = Math.max(11, t * 0.72 * 1.25);
  return [
    ...limb({
      hip,
      knee,
      ankle,
      thigh: t,
      shin: t * 0.72,
      fill: 'extra',
      foot: 'paw',
      toes: 3,
      footLen: foot,
    }),
    ...claws(
      'second',
      [
        [front - 3, -h * 0.75],
        [front - foot * 0.2, -h * 0.7],
      ],
      Math.max(10, t * 0.6),
      -6,
      0.25,
    ),
  ];
};

/** A thick, angular rattle quill at the tail: a stone-capped hollow stub (rock cue). */
const rattle = (x: number, y: number, a: number, l: number, w: number): Prim[] => {
  const t = rad(a);
  const ux = Math.cos(t);
  const uy = Math.sin(t);
  const P = (u: number, v: number): number[] => [r1(x + ux * u - uy * v), r1(y + uy * u + ux * v)];
  return [
    sub(
      po(
        'second',
        ...P(0, -w * 0.4),
        ...P(l * 0.8, -w * 0.55),
        ...P(l, -w * 0.2),
        ...P(l, w * 0.3),
        ...P(l * 0.8, w * 0.55),
        ...P(0, w * 0.4),
      ),
      0.45,
    ),
    lw(`M${P(l * 0.78, -w * 0.5).join(' ')}L${P(l * 0.78, w * 0.5).join(' ')}`, 0.6),
  ];
};

/** The porcupette: a round ball of short banded quills on stubby legs, a short pale crest on the crown. */
const vanacurl = form({
  id: 'vanacurl',
  family,
  plan: 'round',
  batch: 'p15',
  cls: 'xs',
  k: 0.98,
  dx: 2,
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legBN',
      1,
      ...leg([-46, -40], [-48, -24], [-50, -14], 15, 30),
      ...leg([30, -40], [32, -24], [30, -14], 15, 30),
    ),
    px(
      'quills',
      'body',
      2,
      { surface: 'metal', marking: { kind: 'bands', fill: 'accent', n: 3, size: 0.12, seed: 2 } },
      ...quills('base', [-14, -82], 150, 300, 9, [74, 86, 80, 92, 84, 88, 76, 70, 62], 18),
    ),
    px('body', 'body', 3, { belly: { fill: 'extra', depth: 0.35 } }, ci('base', -14, -76, 58)),
    px(
      'legs',
      'legFN',
      4,
      {},
      ...leg([-30, -40], [-30, -24], [-32, -14], 17, 34),
      ...leg([40, -44], [44, -26], [44, -14], 17, 34),
    ),
    pc('ear', 'earN', 5, ...ear(28, -118, 14)),
    px('head', 'head', 6, {}, ...head(58, -94, 40)),
    px(
      'crest',
      'head',
      7,
      { role: 'hook', surface: 'metal' },
      ...quills('second', [34, -122], 206, 250, 4, [52, 60, 56, 46], 12),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [62, -104],
      [82, -106],
    ],
    size: 24,
  },
  head: [58, -94],
  mouth: [96, -76],
  center: [-14, -76],
  motion: motion('bob', 'pounce', 0.5, 0.04),
  anatomy: ['legs', 'claws', 'jaws'],
  hook: 'a crest of pale steel quills sweeping back from the crown, over a ball of rust-banded gunmetal quills',
});

/**
 * The guardian: up on long legs with the quills raised in a huge banded fan, the pale crest
 * standing tall from the nape, the head held low and stone rattle quills shaking at the tail.
 */
const vanaguard = form({
  id: 'vanaguard',
  family,
  plan: 'round',
  batch: 'p15',
  cls: 'm',
  k: 0.92,
  dx: 4,
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legBN',
      1,
      ...leg([-50, -70], [-60, -40], [-56, -16], 18, 36),
      ...leg([34, -66], [40, -40], [36, -16], 18, 36),
    ),
    px(
      'quills',
      'body',
      2,
      {
        surface: 'metal',
        role: 'feature',
        marking: { kind: 'bands', fill: 'accent', n: 4, size: 0.1, seed: 4 },
      },
      ...quills(
        'base',
        [-26, -104],
        150,
        300,
        13,
        [118, 136, 128, 146, 132, 150, 140, 148, 134, 140, 120, 108, 96],
        20,
      ),
    ),
    pc('rattle', 'body', 2.5, ...rattle(-84, -86, 196, 40, 22), ...rattle(-80, -70, 168, 42, 22)),
    px('body', 'body', 3, { belly: { fill: 'extra', depth: 0.4 } }, el('base', -12, -94, 68, 50, -8)),
    px(
      'legs',
      'legFN',
      4,
      {},
      ...leg([-34, -76], [-42, -42], [-38, -16], 22, 42),
      ...leg([48, -72], [56, -42], [52, -16], 22, 42),
    ),
    pc('ear', 'earN', 5, ...ear(46, -118, 14)),
    px('head', 'head', 6, {}, ...head(74, -90, 38)),
    px(
      'crest',
      'head',
      7,
      { role: 'hook', surface: 'metal' },
      ...quills('second', [42, -118], 214, 262, 5, [82, 96, 104, 92, 74], 13),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [80, -100],
      [98, -102],
    ],
    size: 22,
  },
  head: [74, -90],
  mouth: [110, -72],
  center: [-12, -94],
  motion: motion('breathe', 'slam', 0.4, 0.03),
  anatomy: ['legs', 'claws', 'jaws', 'tail'],
  hook: 'a tall crest of pale steel quills over a raised fan of rust-banded gunmetal quills, stone rattle quills at the tail',
});

export default {
  provenance: provenance('content/families/vanacurl/brief.ts', 'p15', 2),
  arts: [vanacurl, vanaguard],
} satisfies FormArtModule;
