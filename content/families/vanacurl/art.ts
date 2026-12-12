import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  claws,
  el,
  form,
  lf,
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
  sub,
} from '../../art/plans/kit';

const family = 'vanacurl';
/** Dark gunmetal fur and quills, pale steel quill tips and crest, rust-ore tips and incisors, umber nose and claws. */
const palette = { base: '#5C6676', second: '#DDE2E8', accent: '#C0652F', extra: '#3A332E' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;
const rad = (d: number) => (d * Math.PI) / 180;

/**
 * The quill coat: quills rooted along an arc of the body ellipse (cx, cy, rx, ry) between angles
 * r0 and r1 (degrees, 180 = rump, 270 = top), each swept back by `sweep` degrees from the outward
 * normal, `w` wide and `len` long (cycled). Each quill is a dark shaft with a pale steel tip (every
 * third tip rust-ore), drawn rear first as sub-parts so the coat layers forward with fine seams.
 */
const coat = (
  e: [number, number, number, number],
  r0: number,
  r1d: number,
  n: number,
  sweep: number,
  len: number[],
  w: number,
): Prim[] => {
  const [cx, cy, rx, ry] = e;
  const out: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const t = rad(r0 + ((r1d - r0) * i) / Math.max(1, n - 1));
    const bx = cx + Math.cos(t) * rx * 0.7;
    const by = cy + Math.sin(t) * ry * 0.7;
    const a = t - rad(sweep);
    const l = len[i % len.length] ?? 60;
    const ex = bx + Math.cos(a) * l;
    const ey = by + Math.sin(a) * l;
    const mx = bx + Math.cos(a) * l * 0.58;
    const my = by + Math.sin(a) * l * 0.58;
    out.push(sub(lf('base', r1(bx), r1(by), r1(ex), r1(ey), w, 0), 0.45));
    out.push(sub(lf(i % 3 === 1 ? 'accent' : 'second', r1(mx), r1(my), r1(ex), r1(ey), w * 0.62, 0), 0.4));
  }
  return out;
};

/** The crest: long pale quills fanning back from the crown, as sub-parts with fine seams. */
const crest = (c: XY, a0: number, a1: number, len: number[], w: number): Prim[] =>
  len.map((l, i) => {
    const a = rad(a0 + ((a1 - a0) * i) / Math.max(1, len.length - 1));
    return sub(lf('second', c[0], c[1], r1(c[0] + Math.cos(a) * l), r1(c[1] + Math.sin(a) * l), w, -2), 0.45);
  });

/**
 * The porcupine head: a deep, blunt dark-umber face with a long rounded Roman-nosed muzzle, a big
 * round nose and two rust-orange chisel incisors below it; the tiny ear hides in the fur.
 */
const head = (x: number, y: number, s: number): Prim[] => {
  const tx = x + s * 1.02;
  const ty = y + s * 0.5;
  const tw = Math.max(12, s * 0.3);
  const tl = Math.max(16, s * 0.46);
  return [
    po(
      'accent',
      r1(tx - tw / 2),
      r1(ty),
      r1(tx + tw / 2),
      r1(ty),
      r1(tx + tw / 2),
      r1(ty + tl),
      r1(tx - tw / 2),
      r1(ty + tl - 4),
    ),
    pa(
      'base',
      `M${r1(x - s * 0.9)} ${r1(y + s * 0.3)}C${r1(x - s * 0.9)} ${r1(y - s * 0.7)} ${r1(x + s * 0.2)} ${r1(y - s * 0.95)} ${r1(x + s * 0.8)} ${r1(y - s * 0.45)}C${r1(x + s * 1.2)} ${r1(y - s * 0.15)} ${r1(x + s * 1.4)} ${r1(y + s * 0.2)} ${r1(x + s * 1.3)} ${r1(y + s * 0.45)}C${r1(x + s * 1.15)} ${r1(y + s * 0.7)} ${r1(x + s * 0.4)} ${r1(y + s * 0.8)} ${r1(x - s * 0.2)} ${r1(y + s * 0.75)}C${r1(x - s * 0.7)} ${r1(y + s * 0.7)} ${r1(x - s * 0.9)} ${r1(y + s * 0.55)} ${r1(x - s * 0.9)} ${r1(y + s * 0.3)}Z`,
    ),
    // A pale steel blaze from the brow down the muzzle brightens the face.
    mk(
      pa(
        'second',
        `M${r1(x - s * 0.1)} ${r1(y - s * 0.7)}Q${r1(x + s * 0.7)} ${r1(y - s * 0.6)} ${r1(x + s * 1.3)} ${r1(y + s * 0.2)}L${r1(x + s * 1.3)} ${r1(y + s * 0.8)}L${r1(x + s * 0.3)} ${r1(y + s * 0.8)}Q${r1(x + s * 0.2)} ${r1(y + s * 0.1)} ${r1(x - s * 0.5)} ${r1(y + s * 0.05)}Q${r1(x - s * 0.5)} ${r1(y - s * 0.45)} ${r1(x - s * 0.1)} ${r1(y - s * 0.7)}Z`,
      ),
    ),
    ...muzzle('second', r1(x + s * 0.95), r1(y + s * 0.22), r1(s * 0.42), r1(s * 0.34), {
      nose: 'extra',
      rot: -14,
    }),
    lw(
      `M${r1(x + s * 0.15)} ${r1(y - s * 0.6)}Q${r1(x + s * 0.55)} ${r1(y - s * 0.5)} ${r1(x + s * 0.8)} ${r1(y - s * 0.15)}`,
      0.7,
    ),
  ];
};

/** A stout dark leg on a broad paw with pale claws (claws kept above the ground line). */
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
      fill: 'base',
      foot: 'paw',
      toes: 2,
      footLen: foot,
    }),
    ...claws(
      'second',
      [
        [front - 3, -h * 0.75],
        [front - foot * 0.2, -h * 0.7],
      ],
      Math.max(10, t * 0.55),
      -6,
      0.25,
    ),
  ];
};

/** A thick, angular rattle quill at the tail: a stone-capped hollow stub (the rock cue). */
const rattle = (x: number, y: number, a: number, l: number, w: number): Prim[] => {
  const t = rad(a);
  const ux = Math.cos(t);
  const uy = Math.sin(t);
  const P = (u: number, v: number): number[] => [r1(x + ux * u - uy * v), r1(y + uy * u + ux * v)];
  return [
    po(
      'second',
      ...P(0, -w * 0.35),
      ...P(l * 0.75, -w * 0.55),
      ...P(l, -w * 0.15),
      ...P(l * 0.96, w * 0.35),
      ...P(l * 0.75, w * 0.55),
      ...P(0, w * 0.35),
    ),
  ];
};

const quillOpts = { surface: 'metal' } as const;

/** The porcupette: a round, low quill ball on stubby legs, a short pale crest on the crown. */
const vanacurl = form({
  id: 'vanacurl',
  family,
  plan: 'round',
  batch: 'art2-d',
  cls: 'xs',
  k: 1,
  dx: 4,
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legBN',
      1,
      ...leg([-48, -40], [-50, -24], [-52, -14], 14, 28),
      ...leg([24, -40], [26, -24], [24, -14], 14, 28),
    ),
    px('body', 'body', 2, {}, el('base', -12, -66, 64, 50, -4)),
    px(
      'quills',
      'body',
      3,
      { ...quillOpts, role: 'feature' },
      ...coat([-12, -66, 64, 50], 165, 295, 8, 46, [60, 72, 80, 84, 78, 70, 60, 50], 20),
      el('base', -18, -82, 50, 34, -8),
    ),
    px('rattle', 'body', 3.5, { surface: 'stone' }, ...rattle(-64, -52, 172, 30, 20)),
    px(
      'legs',
      'legFN',
      4,
      {},
      ...leg([-30, -40], [-30, -24], [-32, -14], 16, 32),
      ...leg([38, -42], [42, -26], [42, -14], 16, 32),
    ),
    px('head', 'head', 5, {}, ...head(50, -84, 36)),
    px(
      'crest',
      'head',
      6,
      { role: 'hook', surface: 'metal' },
      ...crest([40, -112], 206, 246, [50, 58, 52, 42], 12),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [58, -96],
      [78, -98],
    ],
    size: 24,
  },
  head: [50, -84],
  mouth: [96, -68],
  center: [-12, -66],
  motion: motion('bob', 'pounce', 0.5, 0.04),
  anatomy: ['legs', 'claws', 'jaws'],
  hook: 'a crest of pale steel quills sweeping back from the crown, over a low ball of rust-banded gunmetal quills',
});

/**
 * A tail club: a thick tail swung up behind the rump, ending in a knot of fat stone-capped rattle
 * quills (the rock cue), drawn as one heavy club the guardian shakes at a threat.
 */
const club = (root: XY, tip: XY, w: number): Prim[] => {
  const a = Math.atan2(tip[1] - root[1], tip[0] - root[0]);
  const deg = (a * 180) / Math.PI;
  return [
    ca('base', root[0], root[1], tip[0], tip[1], r1(w * 0.55), r1(w * 0.45)),
    ...rattle(tip[0], tip[1], deg - 34, w * 1.5, w * 1.1),
    ...rattle(tip[0], tip[1], deg + 30, w * 1.4, w * 1.05),
    ...rattle(tip[0], tip[1], deg, w * 1.8, w * 1.2),
    sub(
      el(
        'second',
        r1(tip[0] + Math.cos(a) * w * 0.3),
        r1(tip[1] + Math.sin(a) * w * 0.3),
        r1(w * 0.75),
        r1(w * 0.65),
        r1(deg),
      ),
      0.45,
    ),
  ];
};

/**
 * The guardian: rump hoisted high on long hind legs, head dropped low between braced forelegs,
 * the quills raised into a tall banded fan and the tail swung up into a stone rattle club.
 */
const vanaguard = form({
  id: 'vanaguard',
  family,
  plan: 'round',
  batch: 'art2-d',
  cls: 'm',
  k: 0.84,
  dx: 10,
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legBN',
      1,
      ...leg([-56, -96], [-74, -56], [-70, -16], 18, 34),
      ...leg([30, -70], [44, -44], [46, -16], 18, 34),
    ),

    px('body', 'body', 2, {}, el('base', -10, -100, 70, 44, 16)),
    px(
      'quills',
      'body',
      3,
      { ...quillOpts, role: 'hook' },
      ...coat([-10, -108, 66, 46], 200, 312, 8, 2, [70, 104, 128, 140, 134, 118, 96, 72], 24),
      el('base', -12, -112, 54, 34, 16),
    ),
    px('rattle', 'body', 3.5, { surface: 'stone', role: 'feature' }, ...club([-60, -104], [-112, -128], 26)),
    px(
      'legs',
      'legFN',
      4,
      {},
      ...leg([-36, -96], [-48, -54], [-42, -16], 22, 40),
      ...leg([50, -72], [66, -44], [68, -16], 22, 40),
    ),
    px('head', 'head', 5, {}, ...head(74, -62, 34)),
    px(
      'crest',
      'head',
      6,
      { role: 'feature', surface: 'metal' },
      ...crest([62, -88], 214, 254, [70, 86, 88, 70], 13),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [82, -72],
      [100, -74],
    ],
    size: 22,
  },
  head: [74, -62],
  mouth: [116, -46],
  center: [-10, -100],
  motion: motion('breathe', 'slam', 0.4, 0.03),
  anatomy: ['legs', 'claws', 'jaws', 'tail'],
  hook: 'a tall pale steel crest and a raised fan of rust-banded gunmetal quills, rump high, the tail swung up into a stone rattle club',
});

export default {
  provenance: provenance('content/families/vanacurl/brief.ts', 'art2-d', 2),
  arts: growingStages([vanacurl, vanaguard], ['vanaspire', 4, 1, 9, 0, 'm']),
} satisfies FormArtModule;
