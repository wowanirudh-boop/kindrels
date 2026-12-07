import type { ArtPiece, FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  limb,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'oastchick';
/** Soot-dark kiln-brick hide, fired-clay terracotta belly, ember-red glow, a hot coal-yellow core. */
const fire = { base: '#3F302C', second: '#C8693E', accent: '#FF5A1F', extra: '#FFC23D' };
/** The storm branch: slate hide, pale clay belly, the glow turns electric yellow with a white-hot core. */
const volt = { base: '#3E4A5C', second: '#B99A74', accent: '#FFE14A', extra: '#EEF8FF' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;
const P = (p: XY) => `${r1(p[0])} ${r1(p[1])}`;

/** A long running hind leg: haunch, shin and a long-toed sole with terracotta claws. */
const hind = (hip: XY, knee: XY, ankle: XY, t: number, fl: number, dir: 1 | -1 = 1) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.64,
    fill: 'base',
    foot: 'sole',
    footLen: fl,
    toes: 3,
    claws: 'second',
    dir,
  });

/** A slim lizard foreleg or arm: two capsules and a clawed hand. */
const arm = (sh: XY, elb: XY, hand: XY, r: number, down = false): Prim[] => [
  ca('base', sh[0], sh[1], elb[0], elb[1], r, r * 0.85),
  sub(ca('base', elb[0], elb[1], hand[0], hand[1], r * 0.85, r * 0.75), 0.45),
  ...claws(
    'second',
    [
      [hand[0] + 2, hand[1] - 2],
      [hand[0], hand[1] + 3],
    ],
    r * 1.6,
    down ? 20 : 60,
    0.3,
  ),
];

/**
 * A lizard head: neck, long skull, a narrower snout, a terracotta jaw band, a long mouth line and a
 * nostril. `rot` tilts the skull (positive dips the snout).
 */
const head = (neck: XY, x: number, y: number, s: number, rot = 0): Prim[] => {
  const a = (rot * Math.PI) / 180;
  const at = (u: number, v: number): XY => [
    x + (u * Math.cos(a) - v * Math.sin(a)) * s,
    y + (u * Math.sin(a) + v * Math.cos(a)) * s,
  ];
  const [sx, sy] = at(24, 6);
  const [m0, m1, m2] = [at(44, 8), at(22, 15), at(-4, 10)];
  return [
    ca('base', neck[0], neck[1], r1(x - 16 * s), r1(y + 8 * s), 15 * s, 14 * s),
    el('base', x, y, 30 * s, 20 * s, rot),
    sub(el('base', r1(sx), r1(sy), 22 * s, 13 * s, rot), 0.5),
    mk(el('second', r1(at(6, 18)[0]), r1(at(6, 18)[1]), 34 * s, 9 * s, rot)),
    lw(`M${P(m0)}Q${P(m1)} ${P(m2)}`, 0.8),
  ];
};

/**
 * The sail along the back, from the shoulder `f` to the hip `b`, rising `h` at its peak: a dark
 * kiln-crust rim around a glowing ember membrane with a hot core near the spine, crossed by spine
 * rays. Electric: the top edge is jagged instead of scalloped.
 */
function sail(f: XY, b: XY, h: number, n: number, jag = false): Prim[] {
  const dx = b[0] - f[0];
  const dy = b[1] - f[1];
  const len = Math.hypot(dx, dy);
  const nx = dy / len;
  const ny = -dx / len;
  // The normal must point away from the body (upwards on a level back).
  const sgn = ny < 0 || (ny === 0 && nx < 0) ? 1 : -1;
  const at = (t: number, u: number): XY => [f[0] + dx * t + sgn * nx * u, f[1] + dy * t + sgn * ny * u];
  const lift = (t: number) => Math.sin(Math.PI * (0.08 + 0.84 * t)) ** 0.7;
  const shape = (k: number, t0: number, t1: number): string => {
    let d = `M${P(at(t0, -8))}`;
    for (let i = 0; i <= n; i++) {
      const t = t0 + ((t1 - t0) * i) / n;
      const tip = at(t, h * k * lift(t));
      if (i === 0) d += `L${P(tip)}`;
      else {
        const tm = t0 + ((t1 - t0) * (i - 0.5)) / n;
        if (jag) d += `L${P(at(tm, h * k * lift(tm) * 0.72))}L${P(tip)}`;
        else d += `Q${P(at(tm, h * k * lift(tm) * 1.12))} ${P(tip)}`;
      }
    }
    return `${d}L${P(at(t1, -8))}Z`;
  };
  const out: Prim[] = [
    pa('base', shape(1, 0, 1)),
    mk(pa('accent', shape(0.8, 0.1, 0.9))),
    mk(pa('extra', shape(0.38, 0.2, 0.8))),
  ];
  for (let i = 1; i < n; i++) {
    const t = i / n;
    out.push(lw(`M${P(at(t, 0))}L${P(at(t, h * lift(t) * 0.96))}`, 0.6));
  }
  return out;
}

/**
 * The head crest: a cowl rising from the back of the skull and hooking back at the tip, like the
 * cowl on a kiln roof, a dark rim around a glowing core. Electric: it splits into two prongs.
 */
function crest(x: number, y: number, s: number, l: number, fork = false): Prim[] {
  const f: XY = [x + 4 * s, y - 16 * s];
  const b: XY = [x - 26 * s, y - 4 * s];
  const tip: XY = [x - 20 * s - l * 0.35, y - 16 * s - l];
  const hook: XY = [tip[0] - l * 0.3, tip[1] + l * 0.2];
  const outer = fork
    ? `M${P(f)}L${P([tip[0] + l * 0.25, tip[1] + l * 0.05])}L${P([tip[0] + 2, tip[1] + l * 0.42])}L${P(tip)}L${P(hook)}L${P([b[0] - l * 0.12, b[1] - l * 0.3])}L${P(b)}Z`
    : `M${P(f)}C${P([f[0] - 2, f[1] - l * 0.6])} ${P([tip[0] + l * 0.3, tip[1] - l * 0.05])} ${P(tip)}Q${P([tip[0] - l * 0.1, tip[1] - l * 0.06])} ${P(hook)}Q${P([b[0] - l * 0.2, b[1] - l * 0.4])} ${P(b)}Z`;
  const c: XY = [(f[0] + b[0]) / 2 - l * 0.12, f[1] - l * 0.4];
  return [pa('base', outer), mk(el('accent', r1(c[0]), r1(c[1]), r1(10 * s + l * 0.16), r1(l * 0.5), 30))];
}

/* Oastchick: a hatchling on all fours, head raised, a crest nub glowing like a fresh coal. */
const oastchick = form({
  id: 'oastchick',
  family,
  batch: 'P10',
  plan: 'theropod',
  cls: 's',
  palette: fire,
  surface: 'matte',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...hind([-34, -56], [-18, -34], [-34, -16], 13, 28),
      ...arm([30, -62], [34, -36], [44, -12], 8, true),
    ),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-40, -62, 15],
          [-78, -56, 11],
          [-104, -72, 8],
          [-106, -104, 6],
          [-90, -122, 5],
        ]),
      ),
    ),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.34 } }, el('base', -4, -62, 50, 26, -8)),
    pc('legs', 'legBN', 4, ...hind([-22, -54], [0, -32], [-14, -16], 14, 30)),
    pc('arm', 'armN', 5, ...arm([38, -60], [46, -34], [58, -12], 9, true)),
    px('crest', 'crest', 6, { role: 'hook' }, ...crest(66, -112, 1, 22)),
    px('head', 'head', 7, {}, ...head([36, -74], 66, -112, 1.05, -12)),
  ],
  eyes: {
    style: 'round',
    at: [
      [64, -122],
      [82, -128],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [66, -112],
  mouth: [106, -116],
  center: [-4, -62],
  motion: motion('bob', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a glowing ember crest nub on a soot-dark hatchling lizard',
  k: 1.0,
  dy: -2,
});

/* Oastrunner: up on its hind legs in a low, long sprint, tail held straight out, a low sail rising. */
const oastrunner = form({
  id: 'oastrunner',
  family,
  batch: 'P10',
  plan: 'theropod',
  cls: 'm',
  palette: fire,
  surface: 'matte',
  pieces: [
    pc('legsF', 'legBF', 1, ...hind([-22, -100], [-40, -66], [-64, -32], 21, 34)),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-44, -110, 19],
          [-90, -114, 13],
          [-120, -116, 10],
          [-138, -116, 7],
        ]),
      ),
    ),
    px('sail', 'body', 3, { surface: 'gel', role: 'feature' }, ...sail([30, -128], [-50, -126], 44, 4)),
    px('body', 'body', 4, { belly: { fill: 'second', depth: 0.34 } }, el('base', -6, -106, 56, 30, 6)),
    pc('arm', 'armN', 5, ...arm([34, -100], [48, -86], [60, -94], 8)),
    pc('legs', 'legBN', 6, ...hind([6, -98], [40, -78], [28, -24], 21, 36)),
    px('crest', 'crest', 7, { surface: 'gel', role: 'hook' }, ...crest(84, -138, 1, 34)),
    px('head', 'head', 8, {}, ...head([40, -116], 84, -138, 1, 4)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [82, -147],
      [100, -149],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [84, -138],
  mouth: [126, -128],
  center: [-6, -106],
  motion: motion('breathe', 'lunge', 0.5, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a hooked ember crest swept back from the head of a sprinting lizard',
  k: 0.89,
  dx: 6,
});

/* Oastcrown: the tall upright adult, a great ember cowl crest and a high glowing back sail. */
const oastcrown = form({
  id: 'oastcrown',
  family,
  batch: 'P10',
  plan: 'theropod',
  cls: 'l',
  palette: fire,
  surface: 'matte',
  pieces: [
    pc('legsF', 'legBF', 1, ...hind([-18, -92], [16, -60], [-6, -22], 22, 40)),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-28, -96, 20],
          [-62, -52, 14],
          [-98, -22, 9],
          [-132, -10, 6],
        ]),
      ),
    ),
    px('sail', 'body', 3, { surface: 'gel', role: 'feature' }, ...sail([6, -198], [-50, -100], 84, 5)),
    px('body', 'body', 4, { belly: { fill: 'second', depth: 0.36 } }, el('base', -2, -134, 38, 62, 22)),
    pc('legs', 'legBN', 5, ...hind([-2, -90], [30, -58], [12, -22], 24, 42)),
    pc('arm', 'armN', 6, ...arm([22, -160], [42, -136], [58, -148], 8)),
    px('crest', 'crest', 7, { surface: 'gel', role: 'hook' }, ...crest(54, -204, 1.1, 54)),
    px('head', 'head', 8, {}, ...head([12, -176], 54, -204, 1.1, 2)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [52, -214],
      [72, -216],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [54, -204],
  mouth: [100, -192],
  center: [-2, -134],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a great hooked ember cowl crest over a high, coal-glowing back sail',
  k: 0.86,
  dx: 4,
});

/* Oastvolt: crouched to charge, tail coiled high, the sail jagged and crackling, the crest forked. */
const voltPieces: ArtPiece[] = [
  pc('legsF', 'legBF', 1, ...hind([-26, -92], [4, -64], [-24, -22], 20, 38)),
  pc('armF', 'armF', 2, ...arm([30, -100], [52, -82], [70, -90], 8)),
  pc(
    'tail',
    'tail1',
    3,
    pa(
      'base',
      tube([
        [-46, -110, 18],
        [-90, -122, 13],
        [-116, -156, 9],
        [-104, -196, 6],
        [-80, -206, 5],
      ]),
    ),
  ),
  px('sail', 'body', 4, { surface: 'gel', role: 'feature' }, ...sail([28, -128], [-48, -118], 66, 5, true)),
  px('body', 'body', 5, { belly: { fill: 'second', depth: 0.34 } }, el('base', -6, -104, 56, 32, -8)),
  pc('legs', 'legBN', 6, ...hind([-10, -90], [24, -58], [0, -22], 22, 40)),
  pc('arm', 'armN', 7, ...arm([38, -100], [62, -84], [84, -94], 8)),
  px('crest', 'crest', 8, { surface: 'gel', role: 'hook' }, ...crest(92, -134, 1.05, 40, true)),
  px('head', 'head', 9, {}, ...head([42, -116], 92, -134, 1.05, 10)),
];

const oastvolt = form({
  id: 'oastvolt',
  family,
  batch: 'P10',
  plan: 'theropod',
  cls: 'l',
  palette: volt,
  surface: 'matte',
  pieces: voltPieces,
  eyes: {
    style: 'stern',
    at: [
      [90, -143],
      [108, -142],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [92, -134],
  mouth: [134, -118],
  center: [-6, -104],
  motion: motion('breathe', 'strike', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a forked crest crackling over a jagged sail that sparks electric yellow',
  k: 0.9,
  dx: -6,
  dy: -1,
});

export default {
  provenance: provenance('content/families/oastchick/brief.ts', 'P10', 2),
  arts: [oastchick, oastrunner, oastcrown, oastvolt],
} satisfies FormArtModule;
