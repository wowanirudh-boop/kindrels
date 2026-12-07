import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ci, el, form, lf, lw, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'nettlepuff';
type P3 = [number, number, number];
/** Pale-blue gas float, magenta stinging tentacles, a sky-blue sail, pale-pink stinging knots. */
const palette = { base: '#9FD6F2', second: '#C83E9E', accent: '#4C7FE0', extra: '#F9D0EC' };
const r = Math.round;

/** A swept crescent sail on the float, with ribs and a pale rim stripe along the leading edge. */
function sail(a: [number, number], tip: [number, number], b: [number, number], ribs: number): Prim[] {
  const d = `M${a[0]} ${a[1]}C${r(a[0] - 10)} ${r((a[1] + tip[1]) / 2)} ${r(tip[0] + 10)} ${r(tip[1] + 14)} ${tip[0]} ${tip[1]}C${r(tip[0] + 60)} ${r(tip[1] + 4)} ${r(b[0] - 4)} ${r(b[1] - 40)} ${b[0]} ${b[1]}Z`;
  const out: Prim[] = [pa('accent', d)];
  for (let i = 1; i <= ribs; i++) {
    const f = i / (ribs + 1);
    const x = r(a[0] + (b[0] - a[0]) * f);
    const y = r(a[1] + (b[1] - a[1]) * f);
    out.push(
      lw(
        `M${x} ${y}Q${r(x - 4)} ${r((y + tip[1]) / 2)} ${r(tip[0] + (x - tip[0]) * 0.35)} ${r(tip[1] + 18 + 6 * i)}`,
        0.6,
      ),
    );
  }
  return out;
}

/** The gill-like frill under the float: a scalloped skirt from x0 to x1 hanging from y. */
function frill(x0: number, x1: number, y: number, n: number, drop: number): Prim {
  const step = (x1 - x0) / n;
  let d = `M${x0} ${y - 8}L${x1} ${y - 10}`;
  for (let i = n; i > 0; i--) d += `Q${r(x0 + (i - 0.5) * step)} ${y + drop} ${r(x0 + (i - 1) * step)} ${y}`;
  return pa('second', `${d}Z`);
}

/** Stinging tentacles (wavy tubes) with knotted bead clusters at the given points. */
const tentacles = (list: P3[][], beads: [number, number][] = [], br = 6.5) => [
  ...list.map((pts) => pa('second', tube(pts))),
  ...beads.map(([x, y]) => sub(ci('extra', x, y, br), 0.45)),
];

/** A wavy tentacle from (x, y) trailing back and down to `end`: `n` bends of `amp`, drifting `drift` back. */
const hang = (x: number, y: number, n: number, amp: number, w = 7, end = -6, drift = 26): P3[] => {
  const out: P3[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const wave = i === 0 || i === n ? 0 : i % 2 ? amp : -amp * 0.4;
    out.push([r(x - drift * t * t + wave), r(y + (end - y) * t), Math.max(5, r(w - 2 * t))]);
  }
  return out;
};

/** A small closed mouth and two gill slits behind the face. */
/**
 * A ruffled, pleated crest along the float from `a` (rear) to `b` (front), arching `h` high with
 * the peak swept back, the top edge in `n` scallops and a pleat seam down from each notch.
 */
function ruff(a: [number, number], b: [number, number], h: number, n: number): Prim[] {
  const top = (t: number): [number, number] => [
    a[0] + (b[0] - a[0]) * t - h * 0.25 * Math.sin(Math.PI * t),
    a[1] + (b[1] - a[1]) * t - h * Math.sin(Math.PI * (0.15 + 0.85 * t)) * (1 - 0.35 * t),
  ];
  const [x0, y0] = top(0);
  let d = `M${a[0]} ${a[1]}L${r(x0)} ${r(y0)}`;
  const pleats: Prim[] = [];
  for (let i = 1; i <= n; i++) {
    const [x, y] = top(i / n);
    const [mx, my] = top((i - 0.5) / n);
    d += `Q${r(mx + 6)} ${r(my - 26)} ${r(x)} ${r(y)}`;
    if (i < n) {
      const bx = a[0] + ((b[0] - a[0]) * i) / n;
      const by = a[1] + ((b[1] - a[1]) * i) / n;
      pleats.push(
        lw(`M${r(x)} ${r(y + 2)}Q${r((x + bx) / 2 - 6)} ${r((y + by) / 2)} ${r(bx)} ${r(by)}`, 0.6),
      );
    }
  }
  return [pa('accent', `${d}L${b[0]} ${b[1]}Z`), ...pleats];
}

const face = (x: number, y: number) => [
  lw(`M${x} ${y}Q${x + 6} ${y + 5} ${x + 12} ${y - 1}`, 0.8),
  lw(`M${x - 50} ${y - 44}Q${x - 56} ${y - 26} ${x - 50} ${y - 6}`, 0.6),
  lw(`M${x - 60} ${y - 40}Q${x - 66} ${y - 24} ${x - 60} ${y - 8}`, 0.6),
];

const nettlepuff = form({
  id: 'nettlepuff',
  family,
  batch: 'P10',
  plan: 'tentacled',
  cls: 's',
  palette,
  surface: 'gel',
  pieces: [
    pc(
      'armsF',
      'armF',
      1,
      ...tentacles([
        hang(30, -104, 4, 8, 6, -30),
        hang(-6, -106, 4, 8, 6, -22),
        hang(-42, -108, 3, 8, 6, -40),
      ]),
    ),
    px('sail', 'body', 2, { role: 'hook' }, ...sail([-58, -190], [-100, -240], [30, -198], 3)),
    pc('fin', 'tail1', 2, lf('accent', -78, -158, -116, -140, 24, -4), lw('M-84 -156L-108 -142', 0.6)),
    pc(
      'arms',
      'armN',
      3,
      ...tentacles(
        [
          hang(46, -104, 4, 10),
          hang(14, -104, 4, 10, 7, -10),
          hang(-20, -106, 4, 10, 7, -16),
          hang(-52, -110, 3, 8, 6, -34),
        ],
        [
          [52, -74],
          [20, -74],
          [-14, -78],
          [30, -26],
          [-6, -34],
        ],
        6,
      ),
    ),
    pc('frill', 'tail2', 4, frill(-64, 64, -104, 7, 22)),
    px(
      'float',
      'body',
      5,
      { surface: 'gel', belly: { fill: 'extra', depth: 0.18 } },
      el('base', -4, -156, 84, 50, -6),
    ),
    px('face', 'head', 6, { surface: 'gel' }, sub(el('base', 52, -156, 34, 38, -6), 0.45), ...face(66, -132)),
  ],
  eyes: {
    style: 'round',
    at: [
      [42, -164],
      [68, -166],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [52, -158],
  mouth: [72, -132],
  center: [0, -156],
  motion: motion('hover', 'strike', 0.3, 0.04),
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'a swept blue sail crest on a pale-blue gas float, trailing knotted magenta tentacles',
});

const nettlesail = form({
  id: 'nettlesail',
  family,
  batch: 'P10',
  plan: 'tentacled',
  cls: 'm',
  palette,
  surface: 'gel',
  pieces: [
    pc(
      'armsF',
      'armF',
      1,
      ...tentacles([
        hang(36, -96, 5, 8, 6, -14, 40),
        hang(6, -96, 5, 8, 6, -10, 40),
        hang(-26, -98, 5, 8, 6, -18, 40),
        hang(-58, -100, 4, 8, 6, -40, 36),
      ]),
    ),
    px('sail', 'body', 2, { role: 'hook' }, ...ruff([-60, -160], [44, -168], 78, 5)),
    pc('fin', 'tail1', 2, lf('accent', -78, -126, -118, -100, 24, -4), lw('M-84 -124L-110 -104', 0.6)),
    pc(
      'arms',
      'armN',
      3,
      ...tentacles(
        [
          hang(56, -92, 5, 10, 7, -6, 44),
          hang(26, -92, 5, 10, 7, -8, 44),
          hang(-4, -94, 5, 10, 7, -12, 44),
          hang(-34, -96, 5, 10, 7, -20, 40),
          hang(-62, -100, 4, 8, 6, -44, 34),
        ],
        [
          [64, -70],
          [34, -70],
          [4, -72],
          [44, -30],
          [14, -32],
          [-24, -38],
        ],
        6,
      ),
    ),
    pc('frill', 'tail2', 4, frill(-68, 68, -84, 8, 24)),
    px(
      'float',
      'body',
      5,
      { surface: 'gel', belly: { fill: 'extra', depth: 0.18 } },
      el('base', 0, -134, 82, 46, -6),
    ),
    px('face', 'head', 6, { surface: 'gel' }, sub(el('base', 54, -134, 32, 34, -6), 0.45), ...face(68, -112)),
  ],
  eyes: {
    style: 'round',
    at: [
      [46, -142],
      [70, -144],
    ],
    size: 27,
    iris: 'accent',
  },
  head: [54, -136],
  mouth: [74, -112],
  center: [0, -134],
  motion: motion('hover', 'strike', 0.28, 0.04),
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'a towering swept sail crest over a curtain of knotted magenta stinging tentacles',
});

export default {
  provenance: provenance('content/families/nettlepuff/brief.ts', 'P10', 1),
  arts: [nettlepuff, nettlesail],
} satisfies FormArtModule;
