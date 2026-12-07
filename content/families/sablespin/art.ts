import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, type XY } from '../../art/plans/arachnid';
import { ca, claws, el, form, lw, motion, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'sablespin';
/** Gunmetal blue-grey shell, pale steel fingers and joints, crimson finger tips, dark plate seams. */
const palette = { base: '#5B6A7C', second: '#C8D1DC', accent: '#B8283E', extra: '#343D4A' };
const r = Math.round;

/**
 * A pseudoscorpion pincer arm: upper arm, forearm, a long swollen hand pointing `deg` from the
 * wrist, and two pale steel fingers that gape by `gape`, each tipped crimson.
 */
function pincer(sh: XY, elb: XY, wr: XY, deg: number, s: number, gape: number, seam: boolean): Prim[] {
  const t = (deg * Math.PI) / 180;
  const c = Math.cos(t);
  const sn = Math.sin(t);
  const L = (u: number, v: number): XY => [r(wr[0] + (u * c - v * sn) * s), r(wr[1] + (u * sn + v * c) * s)];
  const hand = L(20, 0);
  const f1 = [L(36, -6), L(52, -12 - gape), L(68, -4 - gape * 0.7)] as const;
  const f2 = [L(36, 6), L(50, 12 + gape), L(64, 4 + gape * 0.7)] as const;
  const out: Prim[] = [
    ca('base', sh[0], sh[1], elb[0], elb[1], 7 * s, 6.5 * s),
    sub(ca('base', elb[0], elb[1], wr[0], wr[1], 6.5 * s, 8 * s), 0.45),
    ca('second', f1[0][0], f1[0][1], f1[1][0], f1[1][1], 6, 5.6),
    sub(ca('second', f1[1][0], f1[1][1], f1[2][0], f1[2][1], 5.6, 5.2), 0.4),
    ca('second', f2[0][0], f2[0][1], f2[1][0], f2[1][1], 6, 5.6),
    sub(ca('second', f2[1][0], f2[1][1], f2[2][0], f2[2][1], 5.6, 5.2), 0.4),
    el('base', hand[0], hand[1], 24 * s, 14 * s, deg),
    ...claws('accent', [f1[2]], 10, deg + 70, 0.3),
    ...claws('accent', [f2[2]], 10, deg - 70, -0.3),
  ];
  if (seam) {
    const a = L(6, 7);
    const m = L(20, 10);
    const b = L(34, 4);
    out.push(lw(`M${a[0]} ${a[1]}Q${m[0]} ${m[1]} ${b[0]} ${b[1]}`, 0.5));
  }
  return out;
}

/** The flat teardrop body: a broad rounded abdomen with plate seams, a small carapace in front. */
function body(ax: number, ay: number, rx: number, ry: number, tilt: number): Prim[] {
  const seam = (u: number) => {
    const x = ax + u * rx;
    const h = ry * Math.sqrt(1 - u * u) * 0.92;
    return lw(`M${r(x)} ${r(ay - h)}Q${r(x - 6)} ${r(ay)} ${r(x)} ${r(ay + h)}`, 0.5);
  };
  return [el('base', ax, ay, rx, ry, tilt), seam(-0.55), seam(-0.25), seam(0.05), seam(0.35)];
}

/** Sablespin: small and low, walking with both long pincers held forward and up. */
const sablespin = form({
  id: 'sablespin',
  family,
  plan: 'arachnid',
  cls: 's',
  surface: 'metal',
  batch: 'T23c',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...aLeg('base', [[30, -36], [50, -60], [66, -18]], 5.6),
      ...aLeg('base', [[14, -34], [24, -62], [34, -18]], 5.6),
      ...aLeg('base', [[-6, -34], [-14, -60], [-22, -18]], 5.6),
      ...aLeg('base', [[-26, -36], [-46, -58], [-60, -18]], 5.6),
    ),
    pc('clawF', 'armF', 2, ...pincer([34, -46], [44, -90], [64, -116], -40, 0.95, 4, false)),
    px(
      'abdomen',
      'tail1',
      3,
      { marking: { kind: 'bands', fill: 'extra', n: 3, size: 0.08, angle: 90 } },
      ...body(-24, -42, 52, 28, 2),
    ),
    pc(
      'head',
      'body',
      4,
      el('base', 28, -44, 24, 18, -8),
      sub(el('second', 40, -50, 10, 7, -8), 0.45),
    ),
    pc(
      'legsN',
      'legBN',
      5,
      ...aLeg('base', [[-26, -26], [-50, -46], [-70, -5]], 6.4, { band: 'second' }),
      ...aLeg('base', [[-6, -24], [-20, -50], [-30, -5]], 6.4, { band: 'second' }),
      ...aLeg('base', [[12, -24], [20, -50], [24, -5]], 6.4, { band: 'second' }),
      ...aLeg('base', [[28, -26], [46, -50], [60, -5]], 6.4, { band: 'second' }),
    ),
    px('claw', 'armN', 6, { role: 'hook' }, ...pincer([40, -36], [62, -78], [84, -96], -30, 1.05, 4, true)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [26, -56],
      [38, -54],
    ],
    size: 18,
  },
  head: [32, -50],
  mouth: [50, -38],
  center: [-10, -50],
  dx: -10,
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'claws'],
  hook: 'two very long pincer arms held forward, swollen hands with pale steel fingers tipped crimson',
});

export default {
  provenance: provenance('content/families/sablespin/brief.ts', 'T23c', 2),
  arts: [sablespin],
} satisfies FormArtModule;
