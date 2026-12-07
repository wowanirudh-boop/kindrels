import type { FormArtModule, Prim } from "../../../src/contracts/art";
import {
  ci,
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

const family = "nettlepuff";
type P3 = [number, number, number];
type XY = [number, number];
/** Pale-blue gas float, magenta stinging tentacles, a sky-blue sail, pale-pink stinging knots. */
const palette = {
  base: "#9FD6F2",
  second: "#C83E9E",
  accent: "#4C7FE0",
  extra: "#F9D0EC",
};
const r = Math.round;

/**
 * The gas float: an elongated bladder lying along the wind, tilted `rot` degrees nose-up, centre
 * (cx, cy), half-length L, half-height H, with its front end drawn out into a blunt upturned tip.
 */
function float(
  cx: number,
  cy: number,
  L: number,
  H: number,
  rot: number,
): Prim[] {
  const a = (rot * Math.PI) / 180;
  const tx = r(cx + Math.cos(a) * L * 1.28);
  const ty = r(cy + Math.sin(a) * L * 1.28 - H * 0.35);
  return [
    el("base", cx, cy, L, H, rot),
    lf(
      "base",
      r(cx - Math.cos(a) * L * 0.2),
      r(cy - Math.sin(a) * L * 0.2),
      tx,
      ty,
      H * 1.5,
      -6,
    ),
  ];
}

/**
 * The crest (sail) along the top of the float from `a` (rear) to `b` (front), arching `h` high
 * with the peak swept back, the top edge crimped in `n` scallops and a pleat seam from each notch.
 */
function sail(a: XY, b: XY, h: number, n: number): Prim[] {
  const top = (t: number): XY => [
    a[0] + (b[0] - a[0]) * t - h * 0.3 * Math.sin(Math.PI * t),
    a[1] +
      (b[1] - a[1]) * t -
      h * Math.sin(Math.PI * (0.12 + 0.88 * t)) * (1 - 0.3 * t),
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
        lw(
          `M${r(x)} ${r(y + 3)}Q${r((x + bx) / 2 - 5)} ${r((y + by) / 2)} ${r(bx)} ${r(by)}`,
          0.55,
        ),
      );
    }
  }
  return [pa("accent", `${d}L${b[0]} ${b[1]}Z`), ...pleats];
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
    pts.push([
      r(px0 + wave * nx),
      r(py0 + wave * ny),
      Math.max(6.5, r((w - 1.8 * t) * 10) / 10),
    ]);
  }
  return [
    pa("second", tube(pts)),
    ...knots.map((t) => {
      const [kx, ky] = at(t);
      return sub(ci("extra", r(kx), r(ky), 6.5), 0.45);
    }),
  ];
}

/**
 * The polyp cluster under the float: a band of short magenta feeding polyps, each a rounded knot,
 * with pale-pink stinging buds between them. The two front knots carry the eye spots.
 */
const polyps = (pts: P3[]): Prim[] =>
  pts.map(([x, y, rad], i) =>
    sub(ci(i % 3 === 2 ? "extra" : "second", x, y, rad), 0.45),
  );

const nettlepuff = form({
  id: "nettlepuff",
  family,
  batch: "P10",
  plan: "tentacled",
  cls: "s",
  palette,
  surface: "gel",
  pieces: [
    pc(
      "tentF",
      "armF",
      1,
      ...tentacle(-50, -118, -20, 10, 5, 6, 5.5, [0.45]),
      ...tentacle(-18, -112, -4, 6, 5, 6, 5.5, [0.6]),
      ...tentacle(8, -116, -30, 4, 4, 5, 5.5),
    ),
    px(
      "sail",
      "body",
      2,
      { role: "hook" },
      ...sail([-78, -160], [48, -186], 46, 6),
    ),
    pc(
      "tentN",
      "armN",
      3,
      ...tentacle(-60, -120, -44, 20, 4, 7, 6.5, [0.5]),
      ...tentacle(-34, -108, 0, 14, 5, 8, 7, [0.38, 0.72]),
      ...tentacle(-4, -110, -18, 10, 5, 7, 6.5, [0.5]),
    ),
    px(
      "float",
      "body",
      4,
      { surface: "gel", belly: { fill: "extra", depth: 0.22 } },
      ...float(-16, -150, 72, 46, -10),
      lw("M-80 -146Q-14 -162 60 -172", 0.5),
    ),
    px(
      "polyps",
      "head",
      5,
      { surface: "gel" },
      ...polyps([
        [-56, -124, 9],
        [-40, -116, 11],
        [-24, -118, 8],
        [-46, -102, 8],
        [-6, -116, 10],
        [-30, -104, 9],
        [12, -120, 10],
        [28, -128, 10],
        [-14, -104, 7],
      ]),
    ),
  ],
  eyes: {
    style: "compound",
    at: [
      [12, -120],
      [28, -128],
    ],
    size: 18,
    iris: "second",
  },
  head: [20, -124],
  mouth: [10, -110],
  center: [0, -150],
  motion: motion("hover", "strike", 0.3, 0.04),
  anatomy: ["tentacles", "noLegs", "floating"],
  hook: "a crimped blue sail crest on a pale-blue gas float, over a knot of polyps and hanging magenta stinging tentacles",
});

const nettlesail = form({
  id: "nettlesail",
  family,
  batch: "P10",
  plan: "tentacled",
  cls: "m",
  palette,
  surface: "gel",
  pieces: [
    pc(
      "tentF",
      "armF",
      1,
      ...tentacle(-6, -146, -60, 112, 7, 10, 6.5, [0.4, 0.75]),
      ...tentacle(16, -146, -36, 124, 7, 10, 6.5, [0.55]),
      ...tentacle(40, -150, -88, 96, 6, 10, 6.5, [0.45]),
    ),
    px(
      "sail",
      "body",
      2,
      { role: "hook" },
      ...sail([-38, -184], [96, -222], 72, 8),
    ),
    pc(
      "tentN",
      "armN",
      3,
      ...tentacle(-16, -148, -90, 100, 6, 12, 7, [0.35, 0.7]),
      ...tentacle(4, -142, -14, 130, 8, 12, 7.5, [0.3, 0.6, 0.85]),
      ...tentacle(26, -140, -34, 120, 8, 12, 7.5, [0.4, 0.75]),
      ...tentacle(48, -146, -56, 104, 7, 12, 7, [0.5]),
    ),
    px(
      "float",
      "body",
      4,
      { surface: "gel", belly: { fill: "extra", depth: 0.22 } },
      ...float(30, -176, 84, 46, -18),
      lw("M-50 -164Q30 -186 116 -214", 0.5),
    ),
    px(
      "polyps",
      "head",
      5,
      { surface: "gel" },
      ...polyps([
        [-30, -150, 9],
        [-14, -144, 11],
        [2, -144, 8],
        [-20, -128, 8],
        [20, -144, 10],
        [-2, -128, 9],
        [42, -150, 10],
        [60, -158, 10],
        [16, -128, 7],
      ]),
    ),
  ],
  eyes: {
    style: "compound",
    at: [
      [42, -150],
      [60, -158],
    ],
    size: 24,
    iris: "second",
  },
  head: [50, -154],
  mouth: [20, -130],
  center: [20, -160],
  k: 0.78,
  dx: 4,
  motion: motion("hover", "strike", 0.26, 0.04),
  anatomy: ["tentacles", "noLegs", "floating"],
  hook: "a towering crimped sail crest on a long gas float, its stinging tentacle curtain streaming far behind in the wind",
});

export default {
  provenance: provenance("content/families/nettlepuff/brief.ts", "T23d", 2),
  arts: [nettlepuff, nettlesail],
} satisfies FormArtModule;
