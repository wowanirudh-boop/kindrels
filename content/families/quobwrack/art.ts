import type { FormArtModule, Prim } from "../../../src/contracts/art";
import {
  el,
  form,
  lf,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from "../../art/plans/kit";

const family = "quobwrack";
/** Sea-grass green frond rims, a light translucent green inside, olive-gold bladders, umber holdfast. */
const palette = {
  base: "#6E9A2E",
  second: "#D8BE52",
  accent: "#6B4E2E",
  extra: "#B2CE62",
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
        0.5 *
        (2 * b +
          (d - a) * t +
          (2 * a - 5 * b + 4 * d - e) * t * t +
          (3 * b - a - 3 * d + e) * t ** 3);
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
  return `M${L.join("L")}L${R.reverse().join("L")}Z`;
}

/** The light translucent inside of a frond: no outline of its own. */
const glow = (d: string): Prim => ({ ...pa("extra", d), noOutline: true });

/**
 * A flat wrack frond: a wavy-margined ribbon tapering from `w0` to `w1` half-width, its light
 * translucent inside, a midrib, two blunt forked lobes at the tip and paired bladders bulging from
 * the midrib at the fractions `blad`.
 */
function frond(
  pts: XY[],
  w0: number,
  w1: number,
  blad: number[] = [],
  bs = 10,
  inner = true,
) {
  const hw = (t: number) =>
    (w0 + (w1 - w0) * t) *
    (1 + 0.14 * Math.sin(t * Math.PI * 5)) *
    Math.min(1, 0.55 + t * 3);
  const c = line(pts);
  const end = c[c.length - 1] as (typeof c)[number];
  const lobe = (da: number) => {
    const a = Math.atan2(end.d[1], end.d[0]) + (da * Math.PI) / 180;
    const l = w1 * 2.4;
    return lf(
      "base",
      r(end.p[0] - end.d[0] * w1),
      r(end.p[1] - end.d[1] * w1),
      r(end.p[0] + Math.cos(a) * l),
      r(end.p[1] + Math.sin(a) * l),
      w1 * 1.3,
      da > 0 ? -3 : 3,
    );
  };
  const out: Prim[] = [pa("base", ribbon(pts, hw)), lobe(24), lobe(-24)];
  if (inner) out.push(glow(ribbon(pts, (t) => Math.max(5, hw(t) * 0.42))));
  out.push(lw(`M${pts.map(([x, y]) => `${x} ${y}`).join("L")}`, 0.6));
  for (const f of blad) {
    const s = c[Math.round(f * (c.length - 1))] as (typeof c)[number];
    const off = hw(f) * 0.8;
    const ang = r((Math.atan2(s.d[1], s.d[0]) * 180) / Math.PI);
    for (const sg of [1, -1])
      out.push(
        sub(
          el(
            "second",
            r(s.p[0] - s.d[1] * off * sg),
            r(s.p[1] + s.d[0] * off * sg),
            bs,
            r(bs * 0.78),
            ang,
          ),
          0.45,
        ),
      );
  }
  return out;
}

/** The stipe: a slim strap stem from the holdfast up through `pts`, with a midrib. */
const stipe = (pts: XY[], w: number) => [
  pa(
    "base",
    ribbon(pts, () => w),
  ),
  lw(`M${pts.map(([x, y]) => `${x} ${y}`).join("L")}`, 0.5),
];

/** The bladder pair at fraction `f` of the frond through `pts` (the eye slots sit on one such pair). */
function pairAt(pts: XY[], f: number, off: number): XY[] {
  const c = line(pts);
  const s = c[Math.round(f * (c.length - 1))] as (typeof c)[number];
  return [1, -1].map(
    (sg) =>
      [r(s.p[0] - s.d[1] * off * sg), r(s.p[1] + s.d[0] * off * sg)] as XY,
  );
}

/** The holdfast: a knot of umber haptera arching out and hooking down into the rock like claws. */
function holdfast(x: number, h: number, reach: number[]) {
  const out: Prim[] = [el("accent", x, -h, 18, 12)];
  for (const dx of reach) {
    const s = Math.sign(dx) || 1;
    out.push(
      sub(
        pa(
          "accent",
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

/* Quobwrack: a young tuft, a short stipe opening into a low fountain of forked fronds. */
const T1: Record<string, XY[]> = {
  stem: [
    [0, -18],
    [2, -40],
    [0, -62],
  ],
  lowL: [
    [0, -62],
    [-40, -84],
    [-76, -86],
    [-102, -70],
  ],
  upL: [
    [0, -62],
    [-30, -108],
    [-58, -138],
    [-78, -168],
  ],
  mid: [
    [0, -62],
    [-2, -116],
    [8, -160],
    [2, -196],
  ],
  upR: [
    [0, -62],
    [34, -104],
    [62, -132],
    [84, -160],
  ],
  lowR: [
    [0, -62],
    [42, -82],
    [78, -82],
    [102, -64],
  ],
};
const eyes1 = pairAt(T1.upR as XY[], 0.5, 13);

const quobwrack = form({
  id: "quobwrack",
  family,
  plan: "plant",
  cls: "xs",
  palette,
  surface: "matte",
  batch: "P07",
  pieces: [
    pc(
      "frondF",
      "armF",
      1,
      ...frond(T1.upL as XY[], 20, 14, [0.45], 10),
      ...frond(T1.lowL as XY[], 18, 13, [0.55], 9),
    ),
    px("holdfast", "root", 2, {}, ...holdfast(0, 20, [-40, -16, 16, 40])),
    px(
      "stipe",
      "body",
      3,
      {},
      ...stipe(T1.stem as XY[], 9),
      ...frond(T1.mid as XY[], 21, 15, [0.4, 0.75], 10),
    ),
    pc("frondN", "armN", 4, ...frond(T1.lowR as XY[], 18, 13, [0.6], 9)),
    px(
      "frond",
      "head",
      5,
      { role: "hook" },
      ...frond(T1.upR as XY[], 20, 14, [0.82], 10),
    ),
  ],
  eyes: { style: "compound", at: eyes1, size: 20, iris: "second" },
  head: [0, -110],
  mouth: [40, -150],
  center: [0, -100],
  k: 0.9,
  dx: 2,
  motion: motion("sway", "strike", 0.45, 0.04),
  anatomy: ["roots", "hands"],
  hook: "a low fountain of broad forked olive fronds with paired gold air bladders, on a short stipe gripping with an umber holdfast",
});

/*
 * Quobtangle: grown tall into a kelp: a long S-swaying stipe lifted by one big gold float, its long
 * forked blades streaming one way in the current, a paired bladder at each blade base, and a few
 * a young frond still sprouting at the holdfast.
 */
const T2: Record<string, XY[]> = {
  stem: [
    [0, -20],
    [20, -70],
    [4, -128],
    [18, -176],
  ],
  b1: [
    [16, -196],
    [-18, -226],
    [-50, -236],
    [-84, -252],
  ],
  b2: [
    [10, -188],
    [-30, -200],
    [-66, -190],
    [-96, -204],
    [-124, -200],
  ],
  b3: [
    [10, -180],
    [-22, -162],
    [-46, -138],
    [-74, -128],
  ],
  b4: [
    [36, -196],
    [56, -222],
    [54, -248],
  ],
  lowL: [
    [4, -30],
    [-26, -36],
    [-52, -26],
    [-74, -30],
  ],
};
const eyes2 = pairAt(T2.b3 as XY[], 0.24, 12);

const quobtangle = form({
  id: "quobtangle",
  family,
  plan: "plant",
  cls: "m",
  palette,
  surface: "matte",
  batch: "P07",
  pieces: [
    pc(
      "bladesF",
      "armF",
      1,
      ...frond(T2.b1 as XY[], 16, 12, [0.25, 0.65], 9),
      ...frond(T2.b4 as XY[], 14, 11, [0.4], 8),
      ...frond(T2.lowL as XY[], 14, 11, [], 8),
    ),
    px("holdfast", "root", 2, {}, ...holdfast(0, 22, [-48, -22, 20, 46])),
    px("stipe", "body", 3, {}, ...stipe(T2.stem as XY[], 9)),
    pc(
      "bladesN",
      "armN",
      4,
      ...frond(T2.b3 as XY[], 17, 13, [0.65], 9),
      ...frond(T2.b2 as XY[], 17, 13, [0.3, 0.7], 9),
    ),
    px(
      "float",
      "head",
      5,
      { role: "hook" },
      el("second", 22, -190, 24, 20, -20),
      lw("M8 -196Q22 -206 36 -200", 0.5),
    ),
  ],
  eyes: { style: "compound", at: eyes2, size: 21, iris: "second" },
  head: [22, -190],
  mouth: [40, -200],
  center: [0, -130],
  k: 0.88,
  dx: 14,
  motion: motion("sway", "strike", 0.4, 0.03),
  anatomy: ["roots", "hands"],
  hook: "a tall S-swaying stipe lifted by a big gold float, its long forked blades streaming one way, paired gold bladders at their bases",
});

export default {
  provenance: provenance("content/families/quobwrack/brief.ts", "T23d", 2),
  arts: [quobwrack, quobtangle],
} satisfies FormArtModule;
