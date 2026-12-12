import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, el, form, lf, lw, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'quobwrack';
/**
 * A wrack frogfish: a squat fish that lives in drifting bladderwrack and grows the weed's look on
 * its own skin. Sea-grass green body and frond flaps with a light inside, olive-gold air bladders,
 * umber root-like gripping fins.
 */
const palette = {
  base: '#6E9A2E',
  second: '#D8BE52',
  accent: '#6B4E2E',
  extra: '#B2CE62',
};
type XY = [number, number];
const r = (v: number) => Math.round(v);

/** A smooth centre line through `pts` (Catmull-Rom), with the unit direction at each sample. */
function line(pts: XY[], per = 8) {
  const out: { p: XY; d: XY; t: number }[] = [];
  const raw: XY[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)] as XY;
    const p1 = pts[i] as XY;
    const p2 = pts[i + 1] as XY;
    const p3 = pts[Math.min(pts.length - 1, i + 2)] as XY;
    for (let j = 0; j < per; j++) {
      const t = j / per;
      const c = (a: number, b: number, d: number, e: number) =>
        0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3);
      raw.push([c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  raw.push(pts[pts.length - 1] as XY);
  raw.forEach((p, i) => {
    const a = raw[Math.max(0, i - 1)] as XY;
    const b = raw[Math.min(raw.length - 1, i + 1)] as XY;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    out.push({
      p,
      d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      t: i / (raw.length - 1),
    });
  });
  return out;
}

/** A flat ribbon along `pts` whose half-width at t (0 → 1) is `hw(t)`. */
function ribbon(pts: XY[], hw: (t: number) => number): string {
  const c = line(pts);
  const L: string[] = [];
  const R: string[] = [];
  for (const { p, d, t } of c) {
    const w = hw(t);
    L.push(`${r(p[0] - d[1] * w)} ${r(p[1] + d[0] * w)}`);
    R.push(`${r(p[0] + d[1] * w)} ${r(p[1] - d[0] * w)}`);
  }
  return `M${L.join('L')}L${R.reverse().join('L')}Z`;
}

/** The light translucent inside of a frond: no outline of its own. */
const glow = (d: string): Prim => ({ ...pa('extra', d), noOutline: true });

/**
 * A flat wrack frond: a wavy-margined ribbon tapering from `w0` to `w1` half-width, its light
 * translucent inside, a midrib, two blunt forked lobes at the tip and paired bladders bulging from
 * the midrib at the fractions `blad`.
 */
function frond(pts: XY[], w0: number, w1: number, blad: number[] = [], bs = 10, inner = true) {
  const hw = (t: number) =>
    (w0 + (w1 - w0) * t) * (1 + 0.14 * Math.sin(t * Math.PI * 5)) * Math.min(1, 0.55 + t * 3);
  const c = line(pts);
  const end = c[c.length - 1] as (typeof c)[number];
  const lobe = (da: number) => {
    const a = Math.atan2(end.d[1], end.d[0]) + (da * Math.PI) / 180;
    const l = w1 * 2.4;
    return lf(
      'base',
      r(end.p[0] - end.d[0] * w1),
      r(end.p[1] - end.d[1] * w1),
      r(end.p[0] + Math.cos(a) * l),
      r(end.p[1] + Math.sin(a) * l),
      w1 * 1.3,
      da > 0 ? -3 : 3,
    );
  };
  const out: Prim[] = [pa('base', ribbon(pts, hw)), lobe(24), lobe(-24)];
  if (inner) out.push(glow(ribbon(pts, (t) => Math.max(5, hw(t) * 0.42))));
  out.push(lw(`M${pts.map(([x, y]) => `${x} ${y}`).join('L')}`, 0.6));
  for (const f of blad) {
    const s = c[Math.round(f * (c.length - 1))] as (typeof c)[number];
    const off = hw(f) * 0.8;
    const ang = r((Math.atan2(s.d[1], s.d[0]) * 180) / Math.PI);
    for (const sg of [1, -1])
      out.push(
        sub(
          el('second', r(s.p[0] - s.d[1] * off * sg), r(s.p[1] + s.d[0] * off * sg), bs, r(bs * 0.78), ang),
          0.45,
        ),
      );
  }
  return out;
}

/**
 * The pelvic grip: root-like umber fin rays under the belly that arch out and hook into the rock,
 * like a kelp holdfast (the form's roots).
 */
function rootGrip(x: number, h: number, reach: number[]) {
  const out: Prim[] = [el('accent', x, -h, 20, 11)];
  for (const dx of reach) {
    const s = Math.sign(dx) || 1;
    out.push(
      sub(
        pa(
          'accent',
          tube([
            [x + dx * 0.2, -h, 7.5],
            [x + dx * 0.65, -h - 4, 6.5],
            [x + dx, -h * 0.5, 6],
            [x + dx + s * 3, -3, 5.5],
          ]),
        ),
        0.45,
      ),
    );
  }
  return out;
}

/**
 * A pectoral "hand": a stout jointed fin-arm from the shoulder to the elbow, then down to a
 * splayed hand of finger rays braced on the ground, the way a frogfish walks.
 */
function hand(sh: XY, elb: XY, wr: XY, rw: number): Prim[] {
  const fingers: Prim[] = [];
  for (const [i, a] of [-40, -10, 20].entries()) {
    const t = (a * Math.PI) / 180;
    const l = rw * (2.1 - i * 0.2);
    fingers.push(
      sub(
        ca(
          'base',
          wr[0],
          wr[1],
          r(wr[0] + Math.cos(t) * l),
          r(Math.min(-6, wr[1] + 6 + Math.sin(t) * l * 0.3)),
          Math.max(7, rw * 0.6),
          Math.max(7, rw * 0.55),
        ),
        0.45,
      ),
    );
  }
  return [
    ca('base', sh[0], sh[1], elb[0], elb[1], rw * 1.2, rw),
    sub(ca('base', elb[0], elb[1], wr[0], wr[1], rw, rw * 0.85), 0.45),
    ...fingers,
  ];
}

/** A weed flap: a short forked frond sprouting from the skin, two-tone, with one bladder pair. */
const flap = (pts: XY[], w: number, blad: number[] = []) => frond(pts, w, w * 0.7, blad, 8);

/** A gold air bladder bead on the skin. */
const bead = (x: number, y: number, s: number): Prim => sub(el('second', x, y, s, r(s * 0.8)), 0.45);

/**
 * The frogfish body in profile, lifted `b` off the ground: a deep, lumpy head-and-chest with the
 * open mouth notched into the upper front, a humped back, tapering to the tail stalk (x = -tx).
 */
const fishBody = (b: number, tx: number): string =>
  `M92 ${-126 - b}Q80 ${-172 - b} 10 ${-170 - b}Q-48 ${-166 - b} -68 ${-122 - b}` +
  `Q-${tx - 20} ${-100 - b} -${tx} ${-96 - b}Q-${tx - 4} ${-74 - b} -${tx - 20} ${-70 - b}` +
  `Q-50 ${-34 - b} 0 ${-30 - b}Q56 ${-28 - b} 76 ${-66 - b}Q90 ${-88 - b} 90 ${-104 - b}` +
  `Q72 ${-98 - b} 54 ${-108 - b}Q76 ${-112 - b} 92 ${-126 - b}Z`;

/** The pale lower jaw under the open mouth, and the lip line. */
const mouth = (b: number): Prim[] => [
  sub(
    pa(
      'extra',
      `M56 ${-104 - b}Q74 ${-96 - b} 89 ${-102 - b}Q84 ${-84 - b} 70 ${-80 - b}Q60 ${-84 - b} 56 ${-104 - b}Z`,
    ),
    0.5,
  ),
  lw(`M50 ${-110 - b}Q72 ${-118 - b} 90 ${-128 - b}`, 0.7),
];

/* Quobwrack: a young, squat wrack frogfish braced on its hands, weed flaps on its back and tail. */
const quobwrack = form({
  id: 'quobwrack',
  family,
  plan: 'plant',
  cls: 'xs',
  palette,
  surface: 'matte',
  batch: 'ART2-C',
  pieces: [
    pc('handF', 'armF', 1, ...hand([44, -76], [70, -52], [84, -14], 10)),
    px('roots', 'root', 2, {}, ...rootGrip(-12, 30, [-34, -12, 12])),
    px(
      'tail',
      'tail1',
      3,
      {},
      // The tail fin: two forked wrack fronds fanning back from the tail stalk.
      ...frond(
        [
          [-90, -88],
          [-118, -112],
          [-128, -142],
        ],
        18,
        14,
        [],
        9,
        false,
      ),
      ...frond(
        [
          [-90, -80],
          [-120, -72],
          [-140, -52],
        ],
        17,
        13,
        [],
        9,
        false,
      ),
    ),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'extra', depth: 0.1 } },
      pa('base', fishBody(0, 96)),
      ...mouth(0),
      bead(-36, -114, 9),
      bead(-6, -66, 8),
      // A weed tassel under the chin.
      lf('base', 56, -70, 66, -46, 13, 3),
    ),
    px(
      'crest',
      'crest',
      5,
      { role: 'hook' },
      // Weed flaps on the back: forked fronds with a bladder pair.
      ...flap(
        [
          [-4, -164],
          [-14, -194],
          [-4, -216],
        ],
        15,
        [0.55],
      ),
      ...frond(
        [
          [-44, -150],
          [-74, -170],
          [-90, -190],
        ],
        14,
        11,
        [],
        8,
        false,
      ),
      // The brow turrets the eyes sit in.
      sub(ci('base', 38, -150, 17), 0.45),
      sub(ci('base', 56, -144, 18), 0.45),
    ),
    pc('handN', 'armN', 6, ...hand([24, -74], [50, -46], [60, -12], 11)),
  ],
  eyes: {
    style: 'round',
    at: [
      [38, -146],
      [56, -140],
    ],
    size: 24,
    iris: 'second',
  },
  head: [46, -136],
  mouth: [84, -122],
  center: [0, -100],
  k: 0.84,
  dx: 25,
  motion: motion('sway', 'strike', 0.45, 0.04),
  anatomy: ['roots', 'hands'],
  hook: 'a squat green frogfish braced on its hand-fins and umber root grips, its skin sprouting forked wrack fronds and gold air bladders',
});

/* Quobtangle: a big wrack frogfish raised high on long arms, with a frond lure, a crown of gold
 * bladders along its back and long kelp streamers trailing from its back and tail. */
const B = 34;
const quobtangle = form({
  id: 'quobtangle',
  family,
  plan: 'plant',
  cls: 'm',
  palette,
  surface: 'matte',
  batch: 'ART2-C',
  pieces: [
    pc(
      'streamF',
      'armF',
      1,
      // A long kelp streamer from the back, trailing behind as if in the swell.
      ...frond(
        [
          [-30, -196],
          [-74, -220],
          [-116, -212],
          [-150, -228],
        ],
        15,
        11,
        [0.45],
        9,
        false,
      ),
      ...hand([46, -110], [86, -80], [100, -14], 11),
    ),
    px('roots', 'root', 2, {}, ...rootGrip(-10, 30 + B, [-40, -14, 14])),
    px(
      'tail',
      'tail1',
      3,
      {},
      // The tail fin grown into long trailing kelp blades.
      ...frond(
        [
          [-104, -124],
          [-130, -150],
          [-152, -150],
          [-168, -170],
        ],
        18,
        12,
        [0.5],
        9,
        false,
      ),
      ...frond(
        [
          [-104, -114],
          [-132, -100],
          [-150, -78],
          [-170, -72],
        ],
        17,
        12,
        [],
        9,
        false,
      ),
    ),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'extra', depth: 0.2 } },
      pa('base', fishBody(B, 110)),
      ...mouth(B),
      bead(-40, -146, 10),
      bead(-8, -100, 9),
      lf('base', 56, -104, 68, -76, 14, 3),
      lf('base', 38, -100, 40, -72, 14, -3),
    ),
    px(
      'crest',
      'crest',
      5,
      { role: 'hook' },
      // The crown: a row of gold air bladders along the dorsal ridge.
      bead(-48, -190, 12),
      bead(-22, -202, 13),
      bead(6, -206, 13),
      // The lure: a stalk from the forehead ending in a forked frond tip.
      ca('accent', 54, -190, 82, -238, 7.5, 7),
      lf('base', 82, -238, 110, -250, 15, -4),
      lf('base', 82, -238, 104, -222, 14, 4),
      sub(ci('base', 38, -184, 18), 0.45),
      sub(ci('base', 56, -178, 19), 0.45),
    ),
    pc('handN', 'armN', 6, ...hand([22, -104], [56, -70], [70, -12], 12)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [38, -180],
      [56, -174],
    ],
    size: 26,
    iris: 'second',
  },
  head: [46, -170],
  mouth: [84, -156],
  center: [0, -134],
  k: 0.72,
  dx: 25,
  motion: motion('sway', 'strike', 0.4, 0.04),
  anatomy: ['roots', 'hands'],
  hook: 'a big green frogfish raised on its hand-fins, with a frond lure, a crown of gold bladders and long kelp streamers trailing behind',
});

export default {
  provenance: provenance('content/families/quobwrack/brief.ts', 'ART2-C', 2),
  arts: growingStages([quobwrack, quobtangle], ['quobknot', 4, 0.9814, 0, -1, 'm']),
} satisfies FormArtModule;
