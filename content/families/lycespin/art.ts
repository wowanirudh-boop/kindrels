import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, carapace, fangs, type XY } from '../../art/plans/arachnid';
import { growingStages } from '../../art/plans/growth';
import { ca, claws, el, form, lf, lw, mk, motion, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'lycespin';
/** Flower-yellow body, scarlet side stripes and leg bands, white petals, stem green. */
const palette = { base: '#F2D445', second: '#D4363F', accent: '#FFF8E8', extra: '#5F9C3A' };

/** A thick crab arm (leg pair I or II): yellow with a red band below the knee and a red tip. */
const arm = (pts: XY[], r: number, near = true) =>
  aLeg('base', pts, r, near ? { band: 'second', claw: 'second' } : { claw: 'base' });
/** A short rear leg. */
const stub = (pts: XY[], r: number, near: boolean) => aLeg('base', pts, r, near ? { band: 'second' } : {});

/**
 * The flat, broad crab-spider abdomen, widest at the rear, with scarlet side stripes along its
 * flank (`n` stripes: one on the juvenile, two on the grown form) and a pale mid line.
 */
function abdomen(x: number, y: number, rx: number, ry: number, tilt: number, n: 1 | 2) {
  const t = (tilt * Math.PI) / 180;
  const P = (u: number, v: number): [number, number] => [
    Math.round(x + u * Math.cos(t) - v * Math.sin(t)),
    Math.round(y + u * Math.sin(t) + v * Math.cos(t)),
  ];
  const stripe = (v: number, w: number): Prim => {
    const a = P(-rx * 0.95, v);
    const b = P(rx * 0.75, v + ry * 0.12);
    return mk(ca('second', a[0], a[1], b[0], b[1], w, w * 0.7));
  };
  const out: Prim[] = [el('base', x, y, rx, ry, tilt), stripe(ry * 0.34, 9)];
  if (n === 2) out.push(stripe(-ry * 0.12, 8.5));
  const m0 = P(-rx * 0.8, -ry * 0.62);
  const m1 = P(rx * 0.55, -ry * 0.7);
  out.push(mk(lf('accent', m0[0], m0[1], m1[0], m1[1], ry * 0.34, 0)));
  return px('abdomen', 'tail1', 2, { surface: 'glossy' }, ...out);
}

/** Spines along a raised arm: short red hooks standing off the shin. */
const spines = (at: XY[], angle: number) => claws('second', at, 15, angle, 0.25);

/* Lycespin: a small flower-yellow crab spider in ambush, both front pairs held wide like crab arms. */
const lycespin = form({
  id: 'lycespin',
  family,
  plan: 'arachnid',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...arm(
        [
          [30, -64],
          [34, -116],
          [62, -138],
          [86, -134],
        ],
        8,
        false,
      ),
      ...stub(
        [
          [-12, -50],
          [-50, -80],
          [-82, -46],
          [-88, -10],
        ],
        7,
        false,
      ),
    ),
    abdomen(-34, -60, 48, 40, 8, 1),
    pc(
      'body',
      'body',
      3,
      ...carapace('base', 30, -52, 32, 28, -6),
      ...fangs('base', 'second', 54, -36, 0.9, 14),
    ),
    pc(
      'legsN',
      'legBN',
      4,
      ...stub(
        [
          [4, -36],
          [-8, -62],
          [-24, -32],
          [-28, -5],
        ],
        8,
        true,
      ),
      ...stub(
        [
          [-8, -38],
          [-34, -64],
          [-62, -32],
          [-70, -5],
        ],
        8,
        true,
      ),
    ),
    px(
      'arms',
      'legFN',
      5,
      { role: 'hook' },
      ...arm(
        [
          [36, -40],
          [74, -70],
          [106, -58],
          [116, -34],
        ],
        9,
      ),
      ...arm(
        [
          [42, -54],
          [60, -106],
          [94, -124],
          [112, -108],
        ],
        9.5,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [34, -64],
      [54, -60],
    ],
    size: 26,
    iris: 'second',
  },
  head: [42, -58],
  mouth: [56, -22],
  center: [-10, -60],
  dx: -8,
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a flower-yellow crab spider with a big round face, its thick front leg pairs held wide open like crab arms',
});

/** A daisy bloom seen from the side: a wide fan of white petals on a green cup and stem. */
function bloom(cx: number, cy: number, rx: number, ry: number): Prim[] {
  const out: Prim[] = [
    ca('extra', cx + 6, cy + 10, cx + 2, -10, 9, 10),
    lf('extra', cx + 4, cy + 34, cx + 54, cy + 22, 22, 0.3),
  ];
  const n = 7;
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (i / (n - 1));
    const tx = Math.round(cx - rx * Math.cos(a));
    const ty = Math.round(cy - ry * Math.sin(a) * 0.6 + ry * 0.2);
    out.push(i === 0 ? lf('accent', cx, cy, tx, ty, 24, 0) : sub(lf('accent', cx, cy, tx, ty, 24, 0), 0.5));
  }
  // The near petals hang towards the viewer, under the cup.
  for (const [tx, ty] of [
    [cx - 60, cy + 26],
    [cx + 62, cy + 24],
  ] as XY[])
    out.push(sub(lf('accent', cx, cy, tx, ty, 24, 0), 0.5));
  out.push(sub(el('extra', cx, cy + 12, 26, 12, 0), 0.5));
  out.push(lw(`M${cx - 54} ${cy - 2}Q${cx} ${cy + 8} ${cx + 56} ${cy - 2}`, 0.5));
  return out;
}

/* Lyceweaver: reared up on a white bloom, spiny front arms raised and spread wide to grab. */
const lyceweaver = form({
  id: 'lyceweaver',
  family,
  plan: 'arachnid',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    px('bloom', 'root', 0, { role: 'feature', surface: 'matte' }, ...bloom(-6, -56, 92, 28)),
    pc(
      'legsF',
      'legBF',
      1,
      ...arm(
        [
          [24, -128],
          [22, -182],
          [52, -214],
          [78, -212],
        ],
        8.5,
        false,
      ),
      ...stub(
        [
          [-18, -102],
          [-60, -130],
          [-90, -94],
          [-94, -66],
        ],
        7.5,
        false,
      ),
    ),
    abdomen(-40, -102, 56, 44, 18, 2),
    pc(
      'body',
      'body',
      3,
      ...carapace('base', 22, -114, 32, 28, -24),
      ...fangs('base', 'second', 46, -104, 0.95, 16),
    ),
    pc(
      'legsN',
      'legBN',
      4,
      ...stub(
        [
          [2, -90],
          [-10, -116],
          [-26, -84],
          [-28, -62],
        ],
        8.5,
        true,
      ),
      ...stub(
        [
          [-12, -90],
          [-40, -116],
          [-68, -84],
          [-76, -62],
        ],
        8.5,
        true,
      ),
    ),
    px(
      'arms',
      'legFN',
      5,
      { role: 'hook' },
      ...arm(
        [
          [36, -98],
          [80, -124],
          [116, -112],
          [126, -88],
        ],
        9.5,
      ),
      ...spines(
        [
          [92, -126],
          [108, -122],
        ],
        -80,
      ),
      ...arm(
        [
          [36, -118],
          [52, -172],
          [92, -200],
          [118, -188],
        ],
        10,
      ),
      ...spines(
        [
          [62, -186],
          [78, -198],
        ],
        -130,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [24, -128],
      [44, -122],
    ],
    size: 26,
    iris: 'second',
  },
  head: [32, -120],
  mouth: [50, -84],
  center: [-10, -110],
  dx: -14,
  motion: motion('sway', 'pounce', 0.45, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'reared up on a white bloom, its spiny red-banded front arms raised and spread wide, red stripes down its flanks',
});

export default {
  provenance: provenance('content/families/lycespin/brief.ts', 'ART2-C', 2),
  arts: growingStages([lycespin, lyceweaver], ['lycewhirl', 0, 1, -10, -1, 'm']),
} satisfies FormArtModule;
