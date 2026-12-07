import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, el, form, lf, ln, lw, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'quobwrack';
/** Sea-grass green frond rims, a light translucent green inside, olive-gold bladders, umber holdfast. */
const palette = { base: '#6E9A2E', second: '#D8BE52', accent: '#6B4E2E', extra: '#B2CE62' };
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
    out.push({ p, d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], t: i / (raw.length - 1) });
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
 * The body: a slim swaying stipe that broadens into a frond blade around the face (from `swell` to
 * the top), with its light inside and a midrib below the face.
 */
function body(pts: XY[], stem: number, blade: number, swell: number) {
  const hw = (t: number) => {
    if (t < swell - 0.25) return stem;
    const u = Math.min(1, (t - (swell - 0.25)) / 0.25);
    const top = t > swell ? 1 - ((t - swell) / (1 - swell)) * 0.65 : 1;
    return (
      (stem + (blade - stem) * Math.sin((u * Math.PI) / 2)) * top * (1 + 0.05 * Math.sin(t * Math.PI * 9))
    );
  };
  const c = line(pts);
  const mid = c.filter((q) => q.t < swell - 0.18).map((q) => `${r(q.p[0])} ${r(q.p[1])}`);
  return [
    pa('base', ribbon(pts, hw)),
    glow(ribbon(pts, (t) => Math.max(5, hw(t) * 0.62))),
    lw(`M${mid.join('L')}`, 0.6),
  ];
}

/** The holdfast: a knot of umber haptera arching out and hooking down into the rock like claws. */
function holdfast(x: number, h: number, reach: number[]) {
  const out: Prim[] = [el('accent', x, -h, 18, 12)];
  for (const dx of reach) {
    const s = Math.sign(dx) || 1;
    out.push(
      sub(
        pa(
          'accent',
          tube([
            [x + dx * 0.2, -h, 7.5],
            [x + dx * 0.65, -h - 6, 6.5],
            [x + dx, -h * 0.55, 6],
            [x + dx + s * 2, -3, 5.5],
          ]),
        ),
        0.45,
      ),
    );
  }
  return out;
}

const quobwrack = form({
  id: 'quobwrack',
  family,
  plan: 'plant',
  cls: 'xs',
  palette,
  surface: 'matte',
  pieces: [
    pc(
      'armF',
      'armF',
      1,
      ...frond(
        [
          [-6, -102],
          [-38, -112],
          [-66, -104],
          [-90, -110],
        ],
        16,
        12,
        [0.4],
      ),
    ),
    pc(
      'crown',
      'crest',
      2,
      ...frond(
        [
          [16, -186],
          [0, -204],
          [-26, -210],
        ],
        15,
        12,
        [0.5],
        8,
      ),
      ...frond(
        [
          [8, -184],
          [-14, -192],
          [-40, -186],
        ],
        15,
        12,
        [],
        8,
      ),
    ),
    px('holdfast', 'root', 3, {}, ...holdfast(0, 26, [-48, -22, 20, 46])),
    px(
      'body',
      'body',
      4,
      {},
      ...body(
        [
          [0, -28],
          [-8, -66],
          [-2, -104],
          [10, -148],
          [16, -194],
        ],
        9,
        44,
        0.74,
      ),
      ln('M14 -130Q22 -124 32 -130'),
    ),
    px(
      'arm',
      'armN',
      5,
      { role: 'hook' },
      ...frond(
        [
          [2, -100],
          [36, -110],
          [66, -98],
          [84, -72],
        ],
        18,
        13,
        [0.35, 0.7],
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [0, -152],
      [26, -154],
    ],
    size: 28,
  },
  head: [10, -150],
  mouth: [24, -122],
  center: [0, -100],
  k: 0.96,
  dx: 4,
  motion: motion('sway', 'strike', 0.45, 0.04),
  anatomy: ['roots', 'hands'],
  hook: 'flat forked wrack-frond arms with paired olive-gold bladders on a swaying stipe gripping with a holdfast',
});

const quobtangle = form({
  id: 'quobtangle',
  family,
  plan: 'plant',
  cls: 'm',
  palette,
  surface: 'matte',
  pieces: [
    px(
      'tangle',
      'tail1',
      0,
      {},
      ...frond(
        [
          [-4, -170],
          [-40, -178],
          [-76, -164],
          [-108, -168],
        ],
        15,
        10,
        [0.55],
        8,
        false,
      ),
      ...frond(
        [
          [-8, -118],
          [-42, -110],
          [-74, -96],
          [-106, -98],
        ],
        15,
        10,
        [0.5],
        8,
        false,
      ),
      ...frond(
        [
          [-12, -70],
          [-44, -58],
          [-72, -44],
          [-98, -44],
        ],
        13,
        10,
        [],
        8,
        false,
      ),
    ),
    pc(
      'armF',
      'armF',
      1,
      ...frond(
        [
          [-6, -140],
          [-40, -146],
          [-70, -132],
          [-100, -136],
        ],
        18,
        12,
        [0.4],
      ),
    ),
    pc(
      'floatStalks',
      'crest',
      2,
      ca('base', 16, -214, -30, -232, 7, 7),
      ca('base', 18, -216, -8, -248, 7, 7),
      ca('base', 20, -216, 20, -252, 7, 7),
    ),
    px(
      'floats',
      'crest',
      3,
      { role: 'feature' },
      sub(el('second', -34, -232, 15, 11, -20), 0.45),
      sub(el('second', -10, -250, 13, 15, -10), 0.45),
      sub(el('second', 20, -254, 13, 15, 8), 0.45),
      sub(el('second', 44, -238, 13, 11, 30), 0.45),
    ),
    px('holdfast', 'root', 4, {}, ...holdfast(0, 28, [-48, -24, 22, 46])),
    px(
      'body',
      'body',
      5,
      {},
      ...body(
        [
          [0, -30],
          [-10, -84],
          [-2, -136],
          [12, -180],
          [22, -218],
        ],
        10,
        40,
        0.78,
      ),
      ln('M22 -158Q30 -152 40 -158'),
    ),
    px(
      'arm',
      'armN',
      6,
      { role: 'hook' },
      ...frond(
        [
          [4, -136],
          [42, -146],
          [76, -132],
          [96, -102],
        ],
        19,
        13,
        [0.3, 0.65],
        10,
      ),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [10, -180],
      [34, -182],
    ],
    size: 24,
  },
  head: [18, -178],
  mouth: [32, -156],
  center: [0, -120],
  k: 0.89,
  dx: 6,
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['roots', 'hands'],
  hook: 'a tall swaying stipe in a tangle of fronds streaming in the current, frond arms with paired bladders and a crown of bladder floats',
});

export default {
  provenance: provenance('content/families/quobwrack/brief.ts', 'P07', 1),
  arts: [quobwrack, quobtangle],
} satisfies FormArtModule;
