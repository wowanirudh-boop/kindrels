import type { FormArtModule, Prim } from "../../../src/contracts/art";
import {
  ca,
  ci,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from "../../art/plans/kit";

const family = "fossipinch";
/** Pale limestone dome, umber claws, ochre fossil and knobs, dark umber tips and seams. */
const palette = {
  base: "#CDB58C",
  second: "#7A5A3A",
  accent: "#C8922A",
  extra: "#3E2E22",
};
const stone = { surface: "stone" } as const;
type XY = [number, number];
const r = Math.round;

/** An ammonite set in the stone: an ochre disc, its spiral suture and a few ribs. */
function ammonite(cx: number, cy: number, R: number, ribs = 5): Prim[] {
  const pts: string[] = [];
  for (let i = 0; i <= 22; i++) {
    const t = i / 22;
    const a = -Math.PI / 2 + t * Math.PI * 4;
    const rr = R * 0.84 * (1 - 0.8 * t);
    pts.push(`${r(cx + Math.cos(a) * rr)} ${r(cy + Math.sin(a) * rr)}`);
  }
  const out: Prim[] = [
    sub(ci("accent", cx, cy, R), 0.55),
    lw(`M${pts.join("L")}`, 1),
  ];
  for (let i = 0; i < ribs; i++) {
    const a = Math.PI * (0.1 + (1.8 * i) / ribs);
    const [c, s] = [Math.cos(a), Math.sin(a)];
    out.push(
      lw(
        `M${r(cx + c * R * 0.55)} ${r(cy + s * R * 0.55)}L${r(cx + c * R * 0.92)} ${r(cy + s * R * 0.92)}`,
        0.6,
      ),
    );
  }
  return out;
}

/** The domed limestone carapace: a high rounded front with a scalloped rim and strata seams. */
function dome(
  w: number,
  top: number,
  bot: number,
  crest = 0,
  round = 0,
): Prim[] {
  const mid = (top + bot) / 2;
  const sy = r(top + 10 + round * (bot - top));
  const sx = r(w * (0.35 - round * 0.3));
  let d = `M${-w} ${bot}C${-w - 4} ${sy} ${-w * 0.8} ${top} ${-sx} ${top}`;
  // Stage 2: the crown rises into a fossil crest around the big ammonite.
  if (crest)
    d += `L-34 ${top}Q-30 ${top - crest} 0 ${top - crest}Q30 ${top - crest} 34 ${top}`;
  d += `L${sx} ${top}C${w * 0.8} ${top} ${w + 4} ${sy} ${w} ${bot}Z`;
  return [
    pa("base", d),
    lw(
      `M${r(-w * (0.9 - round * 0.12))} ${r(mid)}Q0 ${r(mid - 18)} ${r(w * (0.9 - round * 0.12))} ${r(mid)}`,
      0.6,
    ),
    lw(
      `M${r(-w * (0.7 - round * 0.3))} ${r(top + 18)}Q0 ${r(top + 6)} ${r(w * (0.7 - round * 0.3))} ${r(top + 18)}`,
      0.5,
    ),
  ];
}

/**
 * A box-crab chela folded flat against the face (side `s` = -1 left, 1 right): a broad umber
 * palm whose upper edge is a crest of teeth, ochre knobs on its face, a dark finger curled under.
 */
function shield(s: number, z: number, y0: number): Prim[] {
  const X = (x: number) => r(s * x * z);
  const Y = (y: number) => r(y0 + y * z);
  const crest: number[] = [];
  const n = 5;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = 74 - 70 * t;
    const y = -72 - 46 * Math.sin((Math.PI / 2) * t);
    crest.push(X(x), Y(y));
    if (i < n) crest.push(X(x - 7), Y(y - 12 + 4 * t));
  }
  return [
    po(
      "second",
      X(4),
      Y(0),
      X(58),
      Y(2),
      X(80),
      Y(-36),
      ...crest,
      X(2),
      Y(-110),
    ),
    lw(`M${X(14)} ${Y(-20)}Q${X(54)} ${Y(-40)} ${X(64)} ${Y(-72)}`, 0.6),
    sub(ci("accent", X(30), Y(-62), 7 * z), 0.4),
    sub(ci("accent", X(52), Y(-48), 6 * z), 0.4),
    sub(ci("accent", X(24), Y(-88), 6 * z), 0.4),
    sub(lf("extra", X(8), Y(-18), X(36), Y(6), 13 * z, s * 4), 0.45),
  ];
}

/**
 * A box-crab chela opened out in threat (side `s`): the arm out from under the dome, the crested
 * palm turned up, fixed and hinged fingers gaping with dark tips.
 */
function opened(s: number, sh: XY, p: XY, z: number, a: number): Prim[] {
  const t = (a * Math.PI) / 180;
  const [c, n] = [Math.cos(t), Math.sin(t)];
  const L = (u: number, v: number): XY => [
    r(p[0] + s * (c * u - n * v) * z),
    r(p[1] + (n * u + c * v) * z),
  ];
  const crest: number[] = [];
  for (let i = 0; i <= 4; i++)
    crest.push(
      ...L(-0.9 + 0.45 * i, -0.62),
      ...(i < 4 ? L(-0.68 + 0.45 * i, -0.92) : []),
    );
  return [
    ca(
      "second",
      sh[0],
      sh[1],
      ...L(-0.8, 0.1),
      r(10 * Math.max(1, z / 30)),
      10,
    ),
    lf(
      "second",
      ...L(0.5, 0.25),
      ...L(1.9, 0.55),
      Math.max(12, r(0.42 * z)),
      6 * s,
    ),
    sub(
      lf(
        "extra",
        ...L(1.3, 0.48),
        ...L(1.95, 0.58),
        Math.max(10, r(0.3 * z)),
        4 * s,
      ),
      0.45,
    ),
    lf(
      "second",
      ...L(0.5, -0.35),
      ...L(1.85, -0.95),
      Math.max(12, r(0.4 * z)),
      -6 * s,
    ),
    sub(
      lf(
        "extra",
        ...L(1.25, -0.72),
        ...L(1.9, -0.96),
        Math.max(10, r(0.28 * z)),
        -4 * s,
      ),
      0.45,
    ),
    po(
      "second",
      ...L(-1, 0.55),
      ...crest,
      ...L(0.9, -0.45),
      ...L(1, 0.4),
      ...L(0.2, 0.7),
    ),
    sub(ci("accent", ...L(-0.2, 0.05), Math.max(6, r(0.16 * z))), 0.4),
    sub(ci("accent", ...L(0.4, -0.15), Math.max(6, r(0.13 * z))), 0.4),
  ];
}

/** Short walking legs splayed out from under the dome, dark tips. */
const legs = (list: XY[][], rad: number) =>
  list.flatMap((p) => jointLeg("base", p, rad, { knees: true, hook: "extra" }));
const mirror = (list: XY[][]): XY[][] =>
  list.map((l) => l.map(([x, y]) => [-x, y] as XY));

const F1: XY[][] = [
  [
    [-66, -48],
    [-96, -66],
    [-104, -6],
  ],
  [
    [-60, -36],
    [-90, -42],
    [-92, -6],
  ],
];

/* Stage 1: a box crab, a tall limestone dome with both crested claws folded up over the face as a shield. */
const fossipinch = form({
  id: "fossipinch",
  family,
  plan: "crustacean",
  cls: "s",
  palette,
  surface: "chitin",
  pieces: [
    pc("legsF", "legBF", 1, ...legs(F1, 7)),
    pc("legs", "legBN", 1, ...legs(mirror(F1), 7.5)),
    px(
      "body",
      "body",
      2,
      { ...stone, belly: { fill: "second", depth: 0.12 } },
      ...dome(92, -176, -30, 0, 1),
      ...ammonite(-42, -126, 18),
    ),
    pc(
      "eyes",
      "head",
      3,
      ca("second", -14, -112, -18, -142, 6, 5.5),
      ca("second", 14, -112, 18, -142, 6, 5.5),
    ),
    pc("clawF", "armF", 4, ...shield(-1, 0.84, -18)),
    px("claw", "armN", 5, { role: "hook" }, ...shield(1, 0.88, -18)),
  ],
  eyes: {
    style: "bead",
    at: [
      [-18, -148],
      [18, -148],
    ],
    size: 20,
  },
  head: [0, -126],
  mouth: [0, -60],
  center: [0, -90],
  motion: motion("breathe", "strike", 0.45, 0.03),
  anatomy: ["claws", "legs", "shell"],
  hook: "a domed limestone box crab with an ammonite in its shell and two crested claws folded over its face like a shield",
});

const F2: XY[][] = [
  [
    [-72, -50],
    [-98, -74],
    [-104, -6],
  ],
  [
    [-64, -38],
    [-92, -46],
    [-94, -6],
  ],
];

/* Stage 2: the claws open out from the shield in threat; the crown rises into limestone blocks around a large ammonite. */
const fossiclast = form({
  id: "fossiclast",
  family,
  plan: "crustacean",
  cls: "m",
  palette,
  surface: "chitin",
  pieces: [
    pc("legsF", "legBF", 1, ...legs(F2, 7.5)),
    pc("legs", "legBN", 1, ...legs(mirror(F2), 8)),
    px(
      "body",
      "body",
      2,
      { ...stone, role: "feature", belly: { fill: "second", depth: 0.14 } },
      ...dome(86, -124, -30, 40),
      ...ammonite(0, -130, 30, 6),
    ),
    pc(
      "eyes",
      "head",
      3,
      ca("second", -22, -70, -34, -92, 6, 5.5),
      ca("second", 22, -70, 34, -92, 6, 5.5),
    ),
    pc("clawF", "armF", 4, ...opened(-1, [-50, -64], [-74, -126], 26, -74)),
    px(
      "claw",
      "armN",
      5,
      { role: "hook" },
      ...opened(1, [50, -64], [78, -130], 28, -74),
    ),
  ],
  eyes: {
    style: "stern",
    at: [
      [-36, -96],
      [36, -96],
    ],
    size: 21,
  },
  head: [0, -90],
  mouth: [0, -50],
  center: [0, -86],
  motion: motion("breathe", "strike", 0.4, 0.03),
  anatomy: ["claws", "legs", "shell"],
  hook: "two crested box-crab claws flung open in threat beside a limestone dome with a large ammonite and a blocky crown",
});

export default {
  provenance: provenance("content/families/fossipinch/brief.ts", "T23d", 3),
  arts: [fossipinch, fossiclast],
} satisfies FormArtModule;
