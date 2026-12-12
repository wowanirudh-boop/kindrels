import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  el,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

type XY = [number, number];
const family = 'spangbask';
const batch = 'art2-d';
/** Warm ochre hide, cream rosette spots, belly, claws and dust, moss-green spine fringe, deep blue display throat. */
const palette = {
  base: '#A0703C',
  second: '#FBF1DC',
  accent: '#6E9B3A',
  extra: '#56688F',
};
const r = (v: number) => Math.round(v * 10) / 10;

/**
 * A sprawling lizard leg: upper limb to the elbow or knee, forearm to the foot. Front feet end in
 * broad pale digging claws (the Terra cue); hind feet in splayed toes.
 */
function leg(hip: XY, knee: XY, foot: XY, t: number, dir: 1 | -1, spade: boolean, k: number): Prim[] {
  const [fx, fy] = foot;
  const q = 6 / k;
  const out: Prim[] = [
    ca('base', hip[0], hip[1], knee[0], knee[1], t, r(t * 0.85)),
    ca('base', knee[0], knee[1], fx, fy, r(t * 0.85), r(t * 0.7)),
    sub(el('base', r(fx + dir * 6), r(fy - 1), r(t * 1.5), r(Math.max(t * 0.8, q))), 0.45),
  ];
  if (spade)
    // Terra cue: three broad, blunt pale digging claws fanned at the front of the forefoot.
    for (const [a, l] of [
      [-4, 3.4],
      [16, 3.6],
      [36, 3],
    ] as const) {
      const ang = ((dir === 1 ? a : 180 - a) * Math.PI) / 180;
      const b: XY = [r(fx + dir * t * 1.2), r(fy - q * 0.8)];
      out.push(
        sub(
          lf(
            'second',
            b[0],
            b[1],
            r(b[0] + Math.cos(ang) * q * l),
            r(b[1] + Math.sin(ang) * q * l),
            r(q * 1.7),
            0.2,
          ),
          0.4,
        ),
      );
    }
  else
    out.push(
      sub(ca('base', fx, fy, r(fx + dir * 18), r(-q - 1), r(q), r(q * 0.95)), 0.45),
      sub(ca('base', fx, fy, r(fx - dir * 8), r(-q - 1), r(q), r(q * 0.95)), 0.45),
    );
  return out;
}

/** A pale star spot (the starred agama's mark): `n` blunt points round (x, y). */
function rosette(x: number, y: number, R: number, n: number, seed: number, rot = 0): Prim {
  // Uneven tips and notches (deterministic), squashed along the body and turned with it.
  const j = (i: number) => (Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453) % 1;
  const t = (rot * Math.PI) / 180;
  const P = (a: number, rr: number) => {
    const u = Math.cos(a) * rr * 1.15;
    const v = Math.sin(a) * rr * 0.85;
    return `${r(x + u * Math.cos(t) - v * Math.sin(t))} ${r(y + u * Math.sin(t) + v * Math.cos(t))}`;
  };
  const step = (2 * Math.PI) / n;
  const a0 = seed;
  let d = `M${P(a0 - step / 2, R * 0.6)}`;
  for (let i = 0; i < n; i++) {
    const a = a0 + step * i + Math.abs(j(i)) * step * 0.25;
    d += `Q${P(a, R * (0.95 + 0.3 * Math.abs(j(i + 7))))} ${P(a0 + step * (i + 0.5), R * (0.55 + 0.12 * Math.abs(j(i + 3))))}`;
  }
  return mk(pa('second', `${d}Z`));
}

/** Rough-tail spines: keeled points standing off the tail's upper edge. */
const spines = (pts: [number, number, number][], h: number): Prim[] =>
  pts.map(([x, y, a]) => {
    const t = (a * Math.PI) / 180;
    const [ux, uy] = [Math.cos(t), Math.sin(t)];
    return sub(
      po('base', r(x - uy * 7), r(y + ux * 7), r(x + ux * h), r(y + uy * h), r(x + uy * 7), r(y - ux * 7)),
      0.45,
    );
  });

/** Moss and lichen fringe along the spine: green tufts rooted in the skin. */
const moss = (specs: [XY, XY, number][]): Prim[] => specs.map(([b, t, w]) => tuft('accent', b, t, 3, w));

/** Terra cue: a pale wavy soil band from `a` to `b`, `w` deep, clipped to the body (a tilted stratum). */
function band(a: XY, b: XY, w: number): Prim {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: XY = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const v: XY = [-u[1], u[0]];
  const P = (s: number, o: number) => `${r(a[0] + u[0] * s + v[0] * o)} ${r(a[1] + u[1] * s + v[1] * o)}`;
  let d = `M${P(0, 0)}`;
  for (let i = 0; i < 3; i++) d += `Q${P((L * (i + 0.5)) / 3, i % 2 ? 4 : -4)} ${P((L * (i + 1)) / 3, 0)}`;
  d += `L${P(L, w)}`;
  for (let i = 2; i >= 0; i--) d += `Q${P((L * (i + 0.5)) / 3, w + (i % 2 ? 3 : -3))} ${P((L * i) / 3, w)}`;
  return mk(pa('second', `${d}Z`));
}

/** A ripe spore capsule on a moss tip: a pale pointed pod (the earthstar echo). */
const capsule = (x: number, y: number, a = -100): Prim => {
  const t = (a * Math.PI) / 180;
  return sub(lf('second', x, y, r(x + Math.cos(t) * 30), r(y + Math.sin(t) * 30), 15, 0), 0.45);
};

/** Terra cue: a low dust cloud kicked up on the ground at `x` (`w` wide, `h` high): one shape, three billows. */
const dust = (x: number, w: number, h: number): Prim =>
  sub(
    pa(
      'second',
      `M${x - w / 2} 0Q${x - w / 2} ${-h * 0.6} ${x - w * 0.25} ${-h * 0.62}Q${x - w * 0.2} ${-h * 1.1} ${x + w * 0.05} ${-h}Q${x + w * 0.3} ${-h * 1.05} ${x + w * 0.3} ${-h * 0.55}Q${x + w / 2} ${-h * 0.5} ${x + w / 2} 0Z`,
    ),
    0.45,
  );

/** Stage 1: a flat, big-headed young agama basking with its belly on warm ground, tail curled up. */
const spangbask = form({
  id: 'spangbask',
  family,
  plan: 'saurian',
  cls: 'xs',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([30, -24], [50, -34], [58, -8], 9, 1, true, 0.9),
      ...leg([-38, -24], [-60, -34], [-62, -8], 9, -1, false, 0.9),
    ),
    px(
      'crest',
      'crest',
      2,
      { role: 'hook' },
      ...moss([
        [[26, -40], [18, -56], 20],
        [[0, -44], [-8, -60], 22],
        [[-26, -42], [-34, -58], 22],
        [[-50, -34], [-60, -50], 18],
      ]),
    ),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-54, -22, 15],
          [-84, -18, 12],
          [-104, -38, 10],
          [-106, -72, 8.5],
          [-90, -98, 7.5],
          [-68, -104, 7],
        ]),
      ),
      ...spines(
        [
          [-78, -29, -100],
          [-98, -40, -135],
          [-104, -64, -170],
        ],
        12,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.22 } },
      el('base', -6, -26, 62, 20, -1),
      // Terra cue: a pale soil band low along the flank, like a layer in a bank of earth.
      band([-66, -20], [50, -16], 12),
      rosette(-34, -34, 13, 7, 1.3),
      rosette(-4, -37, 15, 8, 2.1),
      rosette(26, -32, 11, 6, 0.7),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([26, -18], [44, -28], [50, -8], 9.5, 1, true, 0.9),
      ...leg([-34, -18], [-54, -30], [-50, -8], 10, -1, false, 0.9),
      dust(-80, 40, 22),
    ),
    px(
      'head',
      'head',
      5,
      {},
      ca('base', 36, -28, 56, -34, 19, 17),
      // A big juvenile head held low, snout near the ground.
      el('base', 80, -32, 38, 18, 4),
      sub(el('base', 108, -24, 14, 10, 12), 0.5),
      lw('M118 -20Q98 -16 78 -24', 0.8),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [80, -42],
      [96, -40],
    ],
    size: 22,
  },
  head: [80, -32],
  mouth: [116, -22],
  center: [-6, -26],
  k: 0.9,
  dx: 10,
  motion: motion('breathe', 'lunge', 0.4, 0.025),
  anatomy: ['legs'],
  hook: 'a flat, big-headed ochre agama basking belly-down, its back spotted with pale stars under a short moss fringe',
  batch,
});

/**
 * Stage 2: reared high on straight forelegs in a push-up display: the head tips up, the deep blue
 * throat fan flares, a tall moss crest with spore knobs stands along neck and spine, and the tail
 * streams straight back along the ground. Pale digging claws and a dust kick at the forefeet.
 */
const spangcrest = form({
  id: 'spangcrest',
  family,
  plan: 'saurian',
  cls: 's',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([58, -82], [70, -48], [78, -8], 11, 1, true, 0.7),
      ...leg([-36, -38], [-62, -32], [-64, -8], 11, -1, false, 0.7),
    ),
    px(
      'crest',
      'crest',
      2,
      { role: 'hook' },
      ...moss([
        [[70, -124], [58, -168], 28],
        [[46, -110], [30, -156], 34],
        [[20, -94], [2, -140], 34],
        [[-6, -78], [-26, -118], 32],
        [[-32, -62], [-52, -94], 28],
        [[-54, -48], [-76, -70], 22],
      ]),
      capsule(10, -128, -108),
      capsule(-20, -108, -122),
    ),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-44, -42, 18],
          [-80, -22, 14],
          [-118, -14, 11],
          [-150, -14, 9],
          [-176, -22, 7.5],
        ]),
      ),
      ...spines(
        [
          [-88, -32, -105],
          [-122, -22, -105],
          [-152, -21, -110],
        ],
        13,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.22 } },
      el('base', 8, -64, 66, 27, -28),
      // Terra cue: two pale soil bands along the flank.
      band([-62, -28], [70, -98], 15),
      band([-44, -12], [74, -74], 15),
      rosette(-30, -48, 14, 7, 1.3, -28),
      rosette(4, -68, 17, 8, 2.1, -28),
      rosette(38, -86, 12, 6, 0.7, -28),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([48, -86], [56, -50], [62, -8], 12, 1, true, 0.7),
      ...leg([-30, -34], [-54, -26], [-48, -8], 12, -1, false, 0.7),
      dust(104, 54, 30),
    ),
    px(
      'head',
      'head',
      5,
      {},
      ca('base', 54, -94, 76, -118, 22, 19),
      // The deep blue display throat fan, flared under the raised chin.
      sub(pa('extra', 'M66 -102Q68 -70 90 -70Q112 -80 110 -112Q100 -122 88 -120Q76 -116 66 -102Z'), 0.5),
      lw('M76 -102Q84 -88 98 -80', 0.6),
      lw('M86 -112Q96 -100 106 -96', 0.6),
      el('base', 100, -128, 36, 16, -22),
      sub(el('base', 124, -140, 14, 10, -20), 0.5),
      lw('M134 -140Q114 -124 92 -120', 0.8),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [100, -138],
      [114, -142],
    ],
    size: 26,
  },
  head: [100, -128],
  mouth: [132, -138],
  center: [8, -64],
  k: 0.7,
  dx: 14,
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs'],
  hook: 'reared up on straight forelegs mid head-bob, deep blue throat fan flared, a tall moss crest with pale spore knobs along its star-spotted back',
  batch,
});

export default {
  provenance: provenance('content/families/spangbask/brief.ts', batch, 4),
  arts: growingStages([spangbask, spangcrest], ['spangshield', 2, 1, -13, 0, 's']),
} satisfies FormArtModule;
