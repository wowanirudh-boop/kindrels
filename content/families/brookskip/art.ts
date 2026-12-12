import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, fangs, type XY } from '../../art/plans/arachnid';
import { growingStages } from '../../art/plans/growth';
import { ci, el, form, lf, lw, motion, pa, pc, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'brookskip';
/** Light reed-olive body, dark olive legs and fangs, a cream side stripe and leg bands, water-cyan ripples. */
const palette = { base: '#8A9848', second: '#F1E5C4', accent: '#78D0DC', extra: '#3E4722' };
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A closed ellipse path; `rev` reverses the winding (cuts a hole in a ring). */
function ellPath(cx: number, cy: number, rx: number, ry: number, rev = false): string {
  const k = 0.5523;
  const P = (x: number, y: number) => `${r1(x)} ${r1(y)}`;
  const s = rev ? -1 : 1;
  const q: number[][] = [
    [cx + rx, cy + s * k * ry, cx + k * rx, cy + s * ry, cx, cy + s * ry],
    [cx - k * rx, cy + s * ry, cx - rx, cy + s * k * ry, cx - rx, cy],
    [cx - rx, cy - s * k * ry, cx - k * rx, cy - s * ry, cx, cy - s * ry],
    [cx + k * rx, cy - s * ry, cx + rx, cy - s * k * ry, cx + rx, cy],
  ];
  let d = `M${P(cx + rx, cy)}`;
  for (const [a = 0, b = 0, c = 0, e = 0, f = 0, g = 0] of q) d += `C${P(a, b)} ${P(c, e)} ${P(f, g)}`;
  return `${d}Z`;
}

/** A flat ripple ring on the water film: an outer ellipse with a hole cut in it. */
const ring = (x: number, y: number, rx: number, ry: number, t = 12) =>
  pa('accent', `${ellPath(x, y, rx, ry)}${ellPath(x, y, rx - t * 1.6, ry - t, true)}`);

/** A small solid dimple under a foot. */
const dimple = (x: number, y: number, rx: number) => sub(el('accent', x, y, rx, 5.2), 0.45);

/**
 * A long rowing leg: hip, a knee raised high above the body, an ankle and a foot resting far out on
 * the water film. Near legs are thicker with a cream band below the knee and a dark pad; `fringe`
 * adds the grown spider's pale hair fringe along the shin.
 */
function leg(pts: [XY, XY, XY, XY], near: boolean, fringe = false): Prim[] {
  const out = near ? aLeg('extra', pts, 6, { band: 'second', claw: 'extra' }) : aLeg('extra', pts, 5.2);
  if (fringe) {
    const [, k, a] = pts;
    const m: XY = [r1((k[0] + a[0]) / 2), r1((k[1] + a[1]) / 2)];
    const dir = a[0] >= k[0] ? 1 : -1;
    out.push(sub(tuft('second', m, [r1(m[0] + dir * 14), r1(m[1] + 16)], 3, 22), 0.4));
  }
  return out;
}

/**
 * The spider's body: an oval abdomen behind on a narrow waist, and a distinct round head-thorax in
 * front carrying the big eyes, with the cream stripe running along the side of both.
 */
function body(o: { head: XY; hr: number; abd: [number, number, number, number, number]; spots?: XY[] }): {
  abdomen: Prim[];
  head: Prim[];
  stripe: Prim[];
} {
  const [hx, hy] = o.head;
  const [ax, ay, arx, ary, rot] = o.abd;
  return {
    abdomen: [
      el('base', ax, ay, arx, ary, rot),
      lw(
        `M${r1(ax + arx * 0.4)} ${r1(ay - ary * 0.7)}Q${r1(ax)} ${r1(ay - ary * 0.55)} ${r1(ax - arx * 0.5)} ${r1(ay - ary * 0.65)}`,
        0.55,
      ),
      ...(o.spots ?? []).map(([x, y]) => sub(ci('second', x, y, 5.5), 0.4)),
    ],
    head: [
      // The waist, then the round head-thorax with a lighter crown cap and fine groove.
      el('base', r1(hx - o.hr * 0.95), r1(hy + o.hr * 0.12), r1(o.hr * 0.45), r1(o.hr * 0.4)),
      ci('base', hx, hy, o.hr),
      sub(el('base', r1(hx + o.hr * 0.18), r1(hy - o.hr * 0.42), r1(o.hr * 0.62), r1(o.hr * 0.44), -8), 0.5),
      ...fangs('extra', 'second', r1(hx + o.hr * 0.55), r1(hy + o.hr * 0.72), 0.8, 14),
    ],
    stripe: [
      sub(
        lf(
          'second',
          r1(ax - arx * 0.85),
          r1(ay + ary * 0.05),
          r1(ax + arx * 0.8),
          r1(ay + ary * 0.12),
          13,
          4,
        ),
        0.45,
      ),
      sub(
        lf(
          'second',
          r1(hx - o.hr * 0.86),
          r1(hy + o.hr * 0.5),
          r1(hx + o.hr * 0.3),
          r1(hy + o.hr * 0.66),
          10,
          3,
        ),
        0.45,
      ),
    ],
  };
}

// Stage 1: a small big-headed spiderling standing high on the water film on eight long legs.
const b1 = body({ head: [24, -92], hr: 36, abd: [-40, -90, 30, 26, -10] });

const brookskip = form({
  id: 'brookskip',
  family,
  plan: 'arachnid',
  cls: 'xs',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg(
        [
          [34, -80],
          [62, -136],
          [84, -100],
          [92, -46],
        ],
        false,
      ),
      ...leg(
        [
          [16, -80],
          [30, -144],
          [44, -104],
          [48, -48],
        ],
        false,
      ),
      ...leg(
        [
          [-12, -82],
          [-30, -142],
          [-46, -104],
          [-50, -48],
        ],
        false,
      ),
      ...leg(
        [
          [-26, -84],
          [-58, -134],
          [-82, -100],
          [-90, -46],
        ],
        false,
      ),
    ),
    px('abdomen', 'tail1', 2, { surface: 'fur' }, ...b1.abdomen),
    pc(
      'legsN',
      'legBN',
      3,
      dimple(104, -5.5, 14),
      dimple(50, -5.5, 12),
      dimple(-56, -5.5, 12),
      dimple(-106, -5.5, 14),
      ...leg(
        [
          [34, -74],
          [66, -146],
          [88, -80],
          [100, -12],
        ],
        true,
      ),
      ...leg(
        [
          [12, -70],
          [28, -150],
          [42, -76],
          [48, -12],
        ],
        true,
      ),
      ...leg(
        [
          [-16, -72],
          [-34, -150],
          [-50, -76],
          [-54, -12],
        ],
        true,
      ),
      ...leg(
        [
          [-32, -76],
          [-66, -144],
          [-90, -80],
          [-102, -12],
        ],
        true,
      ),
    ),
    px('body', 'body', 4, { role: 'hook' }, ...b1.head),
    px('stripe', 'body', 5, {}, ...b1.stripe),
  ],
  eyes: {
    style: 'bead',
    at: [
      [28, -102],
      [50, -96],
    ],
    size: 26,
  },
  head: [24, -92],
  mouth: [46, -50],
  center: [-8, -90],
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a big round-headed olive spiderling with a cream stripe down each side, standing high on eight long legs over water dimples',
});

// Stage 2: grown long and low on a wide ring of ripples, the front pair raised to drum the water.
const b2 = body({
  head: [36, -70],
  hr: 29,
  abd: [-40, -76, 56, 34, -8],
  spots: [
    [-10, -100],
    [-36, -104],
    [-62, -98],
  ],
});

const brookripple = form({
  id: 'brookripple',
  family,
  plan: 'arachnid',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    px('ripples', 'root', 0, { surface: 'gel', role: 'feature' }, ring(-6, -18, 96, 18, 13)),
    pc(
      'legsF',
      'legBF',
      1,
      ...leg(
        [
          [48, -58],
          [68, -144],
          [88, -166],
          [98, -148],
        ],
        false,
      ),
      ...leg(
        [
          [10, -58],
          [30, -98],
          [56, -70],
          [66, -34],
        ],
        false,
      ),
      ...leg(
        [
          [-6, -58],
          [-26, -100],
          [-52, -72],
          [-62, -34],
        ],
        false,
      ),
      ...leg(
        [
          [-28, -60],
          [-64, -104],
          [-90, -74],
          [-96, -34],
        ],
        false,
      ),
    ),
    px('abdomen', 'tail1', 2, { surface: 'fur' }, ...b2.abdomen),
    pc(
      'legsN',
      'legBN',
      3,
      ...leg(
        [
          [22, -50],
          [50, -84],
          [80, -50],
          [92, -14],
        ],
        true,
      ),
      ...leg(
        [
          [-8, -48],
          [-34, -80],
          [-68, -48],
          [-80, -14],
        ],
        true,
      ),
      ...leg(
        [
          [-26, -52],
          [-72, -88],
          [-94, -50],
          [-100, -14],
        ],
        true,
      ),
    ),
    px('body', 'body', 4, {}, ...b2.head),
    px('stripe', 'body', 5, {}, ...b2.stripe),
    px(
      'drum',
      'legFN',
      6,
      { role: 'hook' },
      // The front pair raised high and bent forward, ready to drum the water.
      ...leg(
        [
          [56, -50],
          [82, -146],
          [100, -174],
          [108, -150],
        ],
        true,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [40, -80],
      [58, -75],
    ],
    size: 23,
  },
  head: [36, -70],
  mouth: [52, -36],
  center: [-10, -62],
  dx: -2,
  motion: motion('breathe', 'pounce', 0.45, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a long cream-striped raft spider on a wide ring of ripples, fringed legs spread and the front pair raised to drum the water',
});

export default {
  provenance: provenance('content/families/brookskip/brief.ts', 'T23c', 2),
  arts: growingStages([brookskip, brookripple], ['brookbound', 0, 1, 1, 0, 's']),
} satisfies FormArtModule;
