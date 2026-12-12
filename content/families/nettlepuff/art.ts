import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ci, el, form, lf, lw, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'nettlepuff';
type P3 = [number, number, number];
type XY = [number, number];
/** Pale-blue gas float, magenta stinging tentacles, a sky-blue sail, pale-pink stinging knots. */
const palette = {
  base: '#9FD6F2',
  second: '#C83E9E',
  accent: '#4C7FE0',
  extra: '#F9D0EC',
};
const r = Math.round;

/**
 * The gas float: an elongated bladder lying along the wind, tilted `rot` degrees nose-up, centre
 * (cx, cy), half-length L, half-height H, with its front end drawn out into a blunt upturned tip.
 */
function float(cx: number, cy: number, L: number, H: number, rot: number): Prim[] {
  const a = (rot * Math.PI) / 180;
  const tx = r(cx + Math.cos(a) * L * 1.28);
  const ty = r(cy + Math.sin(a) * L * 1.28 - H * 0.35);
  return [
    el('base', cx, cy, L, H, rot),
    lf('base', r(cx - Math.cos(a) * L * 0.2), r(cy - Math.sin(a) * L * 0.2), tx, ty, H * 1.5, -6),
  ];
}

/**
 * The crest (sail) along the top of the float from `a` (rear) to `b` (front), arching `h` high
 * with the peak swept back, the top edge crimped in `n` scallops and a pleat seam from each notch.
 */
function sail(a: XY, b: XY, h: number, n: number): Prim[] {
  const top = (t: number): XY => [
    a[0] + (b[0] - a[0]) * t - h * 0.3 * Math.sin(Math.PI * t),
    a[1] + (b[1] - a[1]) * t - h * Math.sin(Math.PI * (0.12 + 0.88 * t)) * (1 - 0.3 * t),
  ];
  const [x0, y0] = top(0);
  let d = `M${a[0]} ${a[1]}L${r(x0)} ${r(y0)}`;
  const pleats: Prim[] = [];
  for (let i = 1; i <= n; i++) {
    const [x, y] = top(i / n);
    const [mx, my] = top((i - 0.5) / n);
    d += `Q${r(mx + 4)} ${r(my - 16)} ${r(x)} ${r(y)}`;
    if (i < n) {
      const bx = a[0] + ((b[0] - a[0]) * i) / n;
      const by = a[1] + ((b[1] - a[1]) * i) / n;
      pleats.push(
        lw(`M${r(x)} ${r(y + 3)}Q${r((x + bx) / 2 - 5)} ${r((y + by) / 2)} ${r(bx)} ${r(by)}`, 0.55),
      );
    }
  }
  return [pa('accent', `${d}L${b[0]} ${b[1]}Z`), ...pleats];
}

/**
 * A stinging tentacle from (x, y): `n` bends of `amp` down to `end`, drifting `drift` back
 * (negative x) as it falls; knots (pale-pink stinging beads) at the fractions `knots`.
 */
function tentacle(
  x: number,
  y: number,
  end: number,
  drift: number,
  n: number,
  amp: number,
  w: number,
  knots: number[] = [],
): Prim[] {
  const pts: P3[] = [];
  const at = (t: number): XY => [x - drift * t * t, y + (end - y) * t];
  const len = Math.hypot(drift, end - y) || 1;
  const nx = (end - y) / len;
  const ny = drift / len;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const wave = i === 0 || i === n ? 0 : i % 2 ? amp : -amp * 0.6;
    const [px0, py0] = at(t);
    pts.push([r(px0 + wave * nx), r(py0 + wave * ny), Math.max(6.5, r((w - 1.8 * t) * 10) / 10)]);
  }
  return [
    pa('second', tube(pts)),
    ...knots.map((t) => {
      const [kx, ky] = at(t);
      return sub(ci('extra', r(kx), r(ky), 7), 0.45);
    }),
  ];
}

/**
 * The polyp cluster under the float: a band of short magenta feeding polyps, each a rounded knot,
 * with pale-pink stinging buds between them.
 */
const polyps = (pts: P3[]): Prim[] =>
  pts.map(([x, y, rad], i) => sub(ci(i % 3 === 2 ? 'extra' : 'second', x, y, rad), 0.45));

const nettlepuff = form({
  id: 'nettlepuff',
  family,
  batch: 'ART2-C',
  plan: 'tentacled',
  cls: 's',
  palette,
  surface: 'gel',
  pieces: [
    pc(
      'tentF',
      'armF',
      1,
      ...tentacle(-36, -96, -26, 6, 4, 5, 6.5, [0.5]),
      ...tentacle(-6, -90, -14, 4, 4, 5, 6.5),
      ...tentacle(22, -92, -36, 2, 3, 5, 6.5),
    ),
    // A low crimped sail along the crown of the float.
    px('sail', 'body', 2, { role: 'hook' }, ...sail([-46, -166], [34, -176], 30, 4)),
    pc(
      'tentN',
      'armN',
      3,
      ...tentacle(-46, -100, -40, 8, 3, 6, 7.5, [0.5]),
      ...tentacle(-22, -90, -2, 6, 4, 6, 8, [0.4, 0.75]),
      ...tentacle(8, -88, -20, 4, 4, 6, 7.5, [0.55]),
    ),
    px(
      'float',
      'body',
      4,
      { surface: 'gel', belly: { fill: 'extra', depth: 0.12 } },
      ...float(-6, -136, 62, 52, -6),
      lw('M-60 -140Q-6 -164 54 -168', 0.5),
    ),
    px(
      'polyps',
      'head',
      5,
      { surface: 'gel' },
      ...polyps([
        [-40, -94, 10],
        [-22, -88, 11],
        [-4, -88, 8],
        [12, -90, 10],
      ]),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [16, -112],
      [38, -116],
    ],
    size: 32,
    iris: 'accent',
    lid: 0.15,
  },
  head: [28, -116],
  mouth: [10, -92],
  center: [-6, -130],
  motion: motion('hover', 'strike', 0.3, 0.04),
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'a crimped blue sail crest on a pale-blue gas float, with two wide eyes under its brow and hanging magenta stinging tentacles',
});

const nettlesail = form({
  id: 'nettlesail',
  family,
  batch: 'ART2-C',
  plan: 'tentacled',
  cls: 'm',
  palette,
  surface: 'gel',
  pieces: [
    pc(
      'tentF',
      'armF',
      1,
      ...tentacle(-10, -132, -90, 150, 6, 8, 6.5, [0.4, 0.75]),
      ...tentacle(40, -130, -60, 130, 6, 8, 6.5, [0.55]),
    ),
    // The tall crimped sail crest towering over the float, swept back.
    px('sail', 'body', 2, { role: 'hook' }, ...sail([-60, -186], [100, -232], 70, 7)),
    pc(
      'tentN',
      'armN',
      3,
      ...tentacle(-24, -136, -110, 120, 5, 8, 7.5, [0.4, 0.75]),
      // The long fishing tentacle: a heavy stinging trail streaming far behind.
      ...tentacle(6, -126, -14, 176, 8, 10, 10, [0.25, 0.5, 0.72, 0.9]),
      ...tentacle(30, -124, -60, 150, 7, 9, 8, [0.4, 0.75]),
    ),
    px(
      'float',
      'body',
      4,
      { surface: 'gel', belly: { fill: 'extra', depth: 0.22 } },
      ...float(24, -172, 96, 56, -14),
      lw('M-60 -164Q24 -190 118 -214', 0.5),
    ),
    px(
      'polyps',
      'head',
      5,
      { surface: 'gel' },
      ...polyps([
        [-30, -136, 10],
        [-10, -130, 11],
        [10, -128, 8],
        [30, -128, 11],
        [-20, -118, 8],
        [2, -116, 9],
      ]),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [60, -158],
      [84, -166],
    ],
    size: 36,
    iris: 'accent',
  },
  head: [72, -166],
  mouth: [20, -130],
  center: [20, -170],
  k: 0.76,
  dx: 18,
  motion: motion('hover', 'strike', 0.26, 0.04),
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'a towering crimped sail crest on a long gas float, its heavy stinging tentacle trail streaming far behind in the wind',
});

export default {
  provenance: provenance('content/families/nettlepuff/brief.ts', 'ART2-C', 2),
  arts: growingStages([nettlepuff, nettlesail], ['nettleruff', 0, 0.969, 5, -1, 'm']),
} satisfies FormArtModule;
