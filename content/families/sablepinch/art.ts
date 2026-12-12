import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, type XY } from '../../art/plans/arachnid';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, claws, el, form, lw, motion, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'sablepinch';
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
    el('base', hand[0], hand[1], 25 * s, 15 * s, deg),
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

/** A pair of chelicerae: pale steel stubs at the head front, each with two crimson fingers. */
function jaws(x: number, y: number, s: number): Prim[] {
  const one = (cx: number, cy: number, k: number): Prim[] => [
    ca('second', r(cx - 10 * k), r(cy + 1 * k), cx, cy, Math.max(5.4, 6 * k), Math.max(5.2, 5.6 * k)),
    ...claws('accent', [[r(cx + 2 * k), r(cy - 3 * k)]], 10 * k, -12, 0.35),
    ...claws('accent', [[r(cx + 2 * k), r(cy + 3 * k)]], 9 * k, 14, -0.35),
  ];
  return [...one(x + 3 * s, y - 7 * s, 0.9 * s), ...one(x, y + 3 * s, s)];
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

/** Sablepinch: small and low, walking with both long pincers held forward and up. */
const sablepinch = form({
  id: 'sablepinch',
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
      ...aLeg(
        'base',
        [
          [30, -36],
          [50, -60],
          [66, -18],
        ],
        5.6,
      ),
      ...aLeg(
        'base',
        [
          [14, -34],
          [24, -62],
          [34, -18],
        ],
        5.6,
      ),
      ...aLeg(
        'base',
        [
          [-6, -34],
          [-14, -60],
          [-22, -18],
        ],
        5.6,
      ),
      ...aLeg(
        'base',
        [
          [-26, -36],
          [-46, -58],
          [-60, -18],
        ],
        5.6,
      ),
    ),
    pc('clawF', 'armF', 2, ...pincer([30, -44], [38, -84], [56, -104], -32, 0.95, 4, false)),
    px(
      'abdomen',
      'tail1',
      3,
      { marking: { kind: 'bands', fill: 'extra', n: 3, size: 0.15, angle: 90 } },
      ...body(-20, -38, 48, 23, 2),
    ),
    pc('head', 'body', 4, el('base', 32, -48, 34, 26, -8), sub(el('second', 48, -62, 14, 8, -8), 0.45)),
    pc(
      'legsN',
      'legBN',
      5,
      ...aLeg(
        'base',
        [
          [-26, -26],
          [-50, -46],
          [-70, -5],
        ],
        6.4,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [-6, -24],
          [-20, -50],
          [-30, -5],
        ],
        6.4,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [12, -24],
          [20, -50],
          [24, -5],
        ],
        6.4,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [28, -26],
          [46, -50],
          [60, -5],
        ],
        6.4,
        { band: 'second' },
      ),
    ),
    px('claw', 'armN', 6, { role: 'hook' }, ...pincer([36, -34], [52, -68], [70, -80], -20, 1.05, 4, true)),
    pc('jaws', 'body', 7, ...jaws(66, -44, 1)),
  ],
  eyes: {
    style: 'round',
    at: [
      [32, -60],
      [50, -58],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [38, -56],
  mouth: [50, -38],
  center: [-10, -50],
  dx: -14,
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'claws', 'jaws'],
  hook: 'two very long pincer arms held forward, swollen hands with pale steel fingers tipped crimson',
});

/**
 * The grown riveted shell: a pale steel dome over the abdomen (raising the back line), a ridge
 * seam, crimson plates along its crest and two dark rivets between them.
 */
function shell(ax: number, ay: number, rx: number, ry: number): Prim[] {
  const top = ay - ry * 0.55;
  return [
    el('second', ax, top, rx * 0.92, ry * 1.05, 3),
    lw(
      `M${r(ax - rx * 0.7)} ${r(top + 6)}Q${r(ax)} ${r(top - ry * 0.35)} ${r(ax + rx * 0.7)} ${r(top + 2)}`,
      0.5,
    ),
    sub(el('accent', r(ax - rx * 0.42), r(top - ry * 0.55), 16, 10, -14), 0.45),
    sub(el('accent', r(ax + rx * 0.12), r(top - ry * 0.75), 16, 10, 4), 0.45),
    sub(ci('extra', r(ax - rx * 0.15), r(top - ry * 0.4), 5.5), 0.4),
    sub(ci('extra', r(ax + rx * 0.4), r(top - ry * 0.4), 5.5), 0.4),
  ];
}

/** Sabletrap: big and plated, both pincers flung up high and opened wide in a guard. */
const sabletrap = form({
  id: 'sabletrap',
  family,
  plan: 'arachnid',
  cls: 'l',
  surface: 'metal',
  batch: 'T23c',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...aLeg(
        'base',
        [
          [30, -42],
          [56, -70],
          [74, -18],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [12, -40],
          [22, -72],
          [34, -18],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [-12, -40],
          [-22, -70],
          [-30, -18],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [-38, -42],
          [-62, -66],
          [-78, -18],
        ],
        6,
      ),
    ),
    pc('clawF', 'armF', 2, ...pincer([30, -58], [4, -100], [4, -134], -115, 1, 13, false)),
    px('abdomen', 'tail1', 3, {}, ...body(-30, -46, 58, 28, 3)),
    px('shell', 'tail1', 4, { role: 'feature', surface: 'metal' }, ...shell(-30, -46, 58, 28)),
    pc('head', 'body', 5, el('base', 34, -56, 34, 26, -10), sub(el('second', 50, -68, 14, 9, -10), 0.45)),
    pc(
      'legsN',
      'legBN',
      6,
      ...aLeg(
        'base',
        [
          [-36, -30],
          [-66, -52],
          [-92, -5],
        ],
        7.2,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [-12, -28],
          [-30, -58],
          [-44, -5],
        ],
        7.2,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [10, -28],
          [20, -58],
          [24, -5],
        ],
        7.2,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [30, -32],
          [54, -58],
          [72, -5],
        ],
        7.2,
        { band: 'second' },
      ),
    ),
    px('claw', 'armN', 7, { role: 'hook' }, ...pincer([42, -44], [74, -84], [82, -118], -55, 1.1, 13, true)),
    pc('jaws', 'body', 8, ...jaws(72, -52, 1.1)),
  ],
  eyes: {
    style: 'round',
    at: [
      [34, -70],
      [52, -68],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [42, -66],
  mouth: [56, -46],
  center: [-10, -70],
  dx: -15,
  motion: motion('breathe', 'slam', 0.45, 0.03),
  anatomy: ['legs', 'claws', 'jaws'],
  hook: 'two very long pincer arms held forward, swollen hands with pale steel fingers tipped crimson',
});

export default {
  provenance: provenance('content/families/sablepinch/brief.ts', 'T23c', 3),
  arts: growingStages([sablepinch, sabletrap], ['sableclamp', 0, 1, -14, -1, 'm']),
} satisfies FormArtModule;
