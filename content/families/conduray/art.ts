import type { FormArtModule, Prim } from "../../../src/contracts/art";
import {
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
} from "../../art/plans/kit";

const family = "conduray";
/** Electric gold hide, a pale underside, cyan organ glow and sparks, bronze marbling. */
const palette = {
  base: "#E2B23A",
  second: "#FFF2CF",
  accent: "#3FD3EC",
  extra: "#8A5A1E",
};
type XY = [number, number];
const r = Math.round;

/**
 * The disc frame: a round torpedo disc seen from above and in front while it glides, so the circle
 * foreshortens to an ellipse (rx × ry) tilted `rot` degrees nose-up. u runs nose-ward along the
 * midline, v to the near side (both -1..1 of the disc radius).
 */
const CX = 18;
const CY = -116;
const RX = 100;
const RY = 64;
const ROT = -10;
const D = (u: number, v: number): XY => {
  const a = (ROT * Math.PI) / 180;
  const x = u * RX;
  const y = v * RY;
  return [
    r(CX + x * Math.cos(a) - y * Math.sin(a)),
    r(CY + x * Math.sin(a) + y * Math.cos(a)),
  ];
};
const P = (u: number, v: number) => D(u, v).join(" ");

/** A zigzag spark: a polyline with mitred joins, half-width tapering from w0 to w1. */
function spark(pts: XY[], w0: number, w1: number): Prim {
  const left: number[] = [];
  const right: XY[] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [x, y] = pts[i] as XY;
    const [ax, ay] = pts[Math.max(0, i - 1)] as XY;
    const [bx, by] = pts[Math.min(n - 1, i + 1)] as XY;
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const w = (w0 + ((w1 - w0) * i) / (n - 1)) / 2;
    const nx = (-(by - ay) / l) * w;
    const ny = ((bx - ax) / l) * w;
    left.push(r(x + nx), r(y + ny));
    right.unshift([r(x - nx), r(y - ny)]);
  }
  return po("accent", ...left, ...right.flat());
}

/**
 * A kidney-shaped electric organ beside the head, in disc coordinates: centre (u, v), length `a`
 * along the midline, width `b` across, notch towards the midline (s = -1 far side, 1 near side).
 * A pale glowing plate, a cyan core and a zigzag of organ columns.
 */
function organ(u: number, v: number, a: number, b: number, s: number): Prim[] {
  const K = (du: number, dv: number) => P(u + du * a, v + dv * b * s);
  const plate = `M${K(-1, 0)}C${K(-1, 1.2)} ${K(1, 1.2)} ${K(1, 0)}C${K(1, -0.9)} ${K(0.3, -0.9)} ${K(0, -0.35)}C${K(-0.3, -0.9)} ${K(-1, -0.9)} ${K(-1, 0)}Z`;
  const zig = [-0.7, -0.42, -0.14, 0.14, 0.42, 0.7].map((du, i) =>
    D(u + du * a, v + (i % 2 ? 0.55 : 0.05) * b * s),
  );
  return [mk(pa("second", plate)), mk(spark(zig, 13, 13))];
}

/** Short sparks crackling along the disc margin, clipped to the disc (they never float free). */
const edgeSparks = (list: [number, number][]) =>
  list.map(([t0, t1]) => {
    const pts: XY[] = [];
    for (let i = 0; i <= 4; i++) {
      const t = ((t0 + ((t1 - t0) * i) / 4) * Math.PI) / 180;
      const k = i % 2 ? 0.86 : 0.97;
      pts.push(D(Math.cos(t) * k, Math.sin(t) * k));
    }
    return mk(spark(pts, 12, 11));
  });

/** The tail flicks sideways while it glides; seen from above, it curls up-screen behind the disc. */
const TAIL: [number, number, number][] = [
  [-62, -104, 26],
  [-92, -112, 20],
  [-110, -130, 15],
  [-116, -150, 11],
];
/** A flat pelvic fin lobe on one side (s), lying in the disc plane behind the disc. */
const pelvic = (s: number) =>
  `M${P(-0.8, 0.5 * s)}C${P(-1.1, 0.7 * s)} ${P(-1.34, 0.6 * s)} ${P(-1.3, 0.36 * s)}C${P(-1.26, 0.2 * s)} ${P(-1.06, 0.14 * s)} ${P(-0.9, 0.12 * s)}Z`;

const DISC = `M${P(1, 0)}C${P(1, 0.56)} ${P(0.56, 1)} ${P(0, 1)}C${P(-0.56, 1)} ${P(-1, 0.56)} ${P(-1, 0)}C${P(-1, -0.56)} ${P(-0.56, -1)} ${P(0, -1)}C${P(0.56, -1)} ${P(1.02, -0.56)} ${P(1, 0)}Z`;

const conduray = form({
  id: "conduray",
  family,
  plan: "ray",
  cls: "m",
  palette,
  surface: "glossy",
  batch: "P02",
  pieces: [
    pc(
      "pelvicF",
      "wingF",
      1,
      pa("base", pelvic(-1)),
      lw(`M${P(-0.95, -0.3)}L${P(-1.2, -0.5)}`, 0.5),
    ),
    pc(
      "tail",
      "tail1",
      2,
      pa("base", tube(TAIL)),
      sub(lf("base", -94, -116, -82, -142, 16, -4), 0.45),
      sub(lf("base", -106, -134, -94, -156, 13, -3), 0.45),
      sub(
        pa(
          "base",
          "M-108 -150C-102 -176 -118 -196 -130 -186C-140 -176 -136 -158 -124 -148Z",
        ),
        0.45,
      ),
      lw("M-117 -156L-126 -182", 0.5),
      lw("M-120 -154L-132 -168", 0.5),
    ),
    pc(
      "rim",
      "body",
      3,
      pa(
        "second",
        DISC.replace(/-?\d+ -?\d+/g, (m) => {
          const [x, y] = m.split(" ").map(Number) as XY;
          return `${x} ${y + 10}`;
        }),
      ),
    ),
    px(
      "disc",
      "body",
      4,
      { surface: "matte" },
      pa("base", DISC),
      ...organ(0.32, -0.42, 0.3, 0.32, -1),
      ...organ(0.32, 0.38, 0.32, 0.34, 1),
      ...edgeSparks([
        [-75, -25],
        [40, 95],
      ]),
      lw(`M${P(-0.95, 0)}Q${P(0, -0.06)} ${P(0.5, 0)}`, 0.5),
      lw(`M${P(-0.3, -0.84)}Q${P(-0.6, -0.5)} ${P(-0.88, -0.3)}`, 0.5),
      lw(`M${P(-0.3, 0.84)}Q${P(-0.6, 0.5)} ${P(-0.88, 0.3)}`, 0.5),
      lw(`M${P(0.44, -0.18)}l-7 2`, 0.8),
      lw(`M${P(0.46, 0.14)}l-7 2`, 0.8),
    ),
    pc(
      "pelvicN",
      "wingN",
      5,
      pa("base", pelvic(1)),
      lw(`M${P(-0.95, 0.3)}L${P(-1.2, 0.5)}`, 0.5),
    ),
  ],
  eyes: {
    style: "round",
    at: [D(0.6, -0.18), D(0.62, 0.14)],
    size: 20,
    iris: "accent",
  },
  head: D(0.64, 0),
  mouth: D(1, 0.1),
  center: [CX, CY],
  motion: motion("swim", "swoop", 0.45, 0.04),
  anatomy: ["fins", "tail", "floating"],
  hook: "twin kidney organs glowing cyan through a round golden disc, sparks crackling along its rim, a short paddle-finned tail",
  k: 0.93,
  dx: 6,
});

export default {
  provenance: provenance("content/families/conduray/brief.ts", "T23d", 3),
  arts: [conduray],
} satisfies FormArtModule;
