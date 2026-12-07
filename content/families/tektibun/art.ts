import type { FormArtModule, Prim } from "../../../src/contracts/art";
import {
  ci,
  el,
  form,
  lf,
  limb,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from "../../art/plans/kit";

const family = "tektibun";
const batch = "T23d";
/** Night-indigo crust quills, cream face and belly, molten orange seams and crest, deep navy pits and nose. */
const palette = {
  base: "#2F3A66",
  second: "#F2E6D8",
  accent: "#FF8A3A",
  extra: "#1E2240",
};
type XY = [number, number];
const r = (v: number) => Math.round(v * 10) / 10;

/**
 * The quill mantle: a spiky dome over the back, from angle a0 (front) to a1 (rear), degrees
 * counter-clockwise from facing right. The mantle is molten orange underneath; crust plates of
 * quills lie over it with a gap between them, so the seams glow. Each plate ends in `per` quills
 * `len` long, leaning `sweep` degrees towards the rear. `pits` adds a crater pit to each plate.
 */
function mantle(
  c: XY,
  rx: number,
  ry: number,
  a0: number,
  a1: number,
  plates: number,
  per: number,
  len: number,
  sweep: number,
  gap = 9,
  pits = true,
  under: "accent" | "base" = "accent",
): Prim[] {
  const P = (a: number, k: number, l = 0): string => {
    const t = (a * Math.PI) / 180;
    return `${r(c[0] + Math.cos(t) * (rx * k + l))} ${r(c[1] - Math.sin(t) * (ry * k + l))}`;
  };
  const edge = (b0: number, b1: number, n: number): string[] => {
    const out: string[] = [P(b0, 1)];
    const step = (b1 - b0) / n;
    for (let i = 0; i < n; i++) {
      out.push(
        P(
          b0 + step * (i + 0.5) + sweep,
          1,
          len * (0.75 + 0.25 * Math.sin((Math.PI * (i + 0.5)) / n)),
        ),
      );
      out.push(P(b0 + step * (i + 1), 1));
    }
    return out;
  };
  const all = edge(a0, a1, plates * per);
  const out: Prim[] = [
    pa(under, `M${P(a1, 0.05)}L${P(a0, 0.05)}L${all.join("L")}Z`),
  ];
  const span = (a1 - a0) / plates;
  for (let i = 0; i < plates; i++) {
    const b0 = a0 + span * i + (i ? gap / 2 : 0);
    const b1 = a0 + span * (i + 1) - (i < plates - 1 ? gap / 2 : 0);
    const e = edge(b0, b1, per);
    out.push(
      sub(pa("base", `M${P(b1, 0.06)}L${P(b0, 0.06)}L${e.join("L")}Z`), 0.5),
    );
    if (pits) {
      const m = ((b0 + b1) / 2) * (Math.PI / 180);
      out.push(
        sub(
          ci(
            "extra",
            r(c[0] + Math.cos(m) * rx * 0.72),
            r(c[1] - Math.sin(m) * ry * 0.72),
            7.5,
          ),
          0.4,
        ),
      );
    }
  }
  return out;
}

/** A hedgehog face: cream cheek, tapering snout and a dark nose button, with a mouth seam. */
function face(c: XY, rx: number, ry: number, tip: XY, nose: number): Prim[] {
  return [
    el("second", c[0], c[1], rx, ry),
    sub(
      pa(
        "second",
        `M${r(c[0] + rx * 0.3)} ${r(c[1] - ry * 0.75)}Q${r(tip[0] - 8)} ${r(tip[1] - nose * 0.9)} ${tip[0]} ${tip[1]}Q${r(tip[0] - 8)} ${r(tip[1] + nose * 1.2)} ${r(c[0] + rx * 0.3)} ${r(c[1] + ry * 0.7)}Z`,
      ),
      0.5,
    ),
    sub(ci("extra", tip[0], tip[1], nose), 0.4),
    lw(
      `M${r(tip[0] - nose * 1.4)} ${r(tip[1] + nose * 0.9)}Q${r(tip[0] - nose * 3.4)} ${r(tip[1] + nose * 1.9)} ${r(c[0] + rx * 0.45)} ${r(c[1] + ry * 0.35)}`,
      0.7,
    ),
  ];
}

/** A small rounded hedgehog ear. */
const ear = (x: number, y: number, s: number) => [
  el("second", x, y, r(9 * s), r(10 * s), -20),
];

/** The comet crest: swept forehead quills glowing molten, a pale-hot core in the middle lock. */
function crest(base: XY, tip: XY, w: number): Prim[] {
  const mid: XY = [
    r(base[0] + (tip[0] - base[0]) * 0.15),
    r(base[1] + (tip[1] - base[1]) * 0.15),
  ];
  return [
    tuft("accent", base, tip, 3, w),
    sub(
      lf(
        "second",
        mid[0],
        mid[1],
        r(base[0] + (tip[0] - base[0]) * 0.72),
        r(base[1] + (tip[1] - base[1]) * 0.72),
        r(Math.max(14, w * 0.4)),
        0,
      ),
      0.4,
    ),
  ];
}

/** A short hedgehog leg with a dark clawed paw. */
const leg = (hip: XY, ankle: XY, t: number, ground?: number) =>
  limb({
    hip,
    knee: [r((hip[0] + ankle[0]) / 2 + 3), r((hip[1] + ankle[1]) / 2)],
    ankle,
    thigh: t,
    shin: r(t * 0.8),
    fill: "base",
    foot: "paw",
    footFill: "second",
    toes: 3,
    claws: "extra",
    footLen: r(t * 2.4),
    ...(ground === undefined ? {} : { ground }),
  });

const tektibun = form({
  id: "tektibun",
  family,
  plan: "round",
  cls: "s",
  palette,
  surface: "stone",
  pieces: [
    pc("legsF", "legBN", 1, ...leg([-30, -36], [-34, -12], 13)),
    px("body", "body", 2, {}, el("base", 10, -58, 72, 48)),
    px(
      "quills",
      "body",
      3,
      { role: "hook" },
      ...mantle([-8, -82], 78, 72, 62, 228, 5, 2, 24, 6),
    ),
    px(
      "crest",
      "crest",
      4,
      { role: "feature" },
      ...crest([34, -146], [-22, -196], 36),
    ),
    px(
      "head",
      "head",
      5,
      {},
      ...ear(46, -98, 1),
      ...face([66, -60], 32, 28, [114, -52], 9),
    ),
    pc("legs", "legFN", 6, ...leg([54, -36], [60, -12], 13)),
  ],
  eyes: {
    style: "round",
    at: [
      [74, -78],
      [88, -80],
    ],
    size: 20,
  },
  head: [62, -70],
  mouth: [108, -48],
  center: [0, -82],
  k: 1,
  motion: motion("bob", "pounce", 0.55, 0.04),
  anatomy: ["legs", "claws", "tail"],
  hook: "a hoglet curled under a dome of pitted indigo crust quills split by molten seams, a comet crest on its brow",
  batch,
});

const tektiflare = form({
  id: "tektiflare",
  family,
  plan: "round",
  cls: "m",
  palette,
  surface: "stone",
  pieces: [
    pc(
      "legsF",
      "legBN",
      1,
      ...leg([-56, -48], [-78, -12], 15),
      ...leg([80, -46], [104, -12], 14),
    ),
    px("body", "body", 2, {}, el("base", 14, -62, 86, 40, 0)),
    px(
      "quills",
      "body",
      3,
      { role: "hook" },
      ...mantle([-6, -80], 88, 70, 30, 190, 6, 2, 30, 14),
    ),
    px(
      "crest",
      "crest",
      4,
      { role: "feature" },
      ...crest([74, -112], [-6, -172], 40),
    ),
    px(
      "head",
      "head",
      5,
      {},
      ...ear(88, -92, 1.15),
      ...face([104, -70], 32, 26, [150, -60], 10),
    ),
    pc(
      "legs",
      "legFN",
      6,
      ...leg([-36, -44], [-28, -12], 16),
      ...leg([62, -44], [52, -12], 15),
    ),
  ],
  eyes: {
    style: "keen",
    at: [
      [112, -84],
      [126, -86],
    ],
    size: 24,
  },
  head: [104, -74],
  mouth: [146, -54],
  center: [-10, -74],
  k: 0.78,
  dx: -6,
  motion: motion("bob", "pounce", 0.5, 0.04),
  anatomy: ["legs", "claws", "tail"],
  hook: "charging low on four legs, its crust quills swept back like a comet trail and the molten crest streaming off its brow",
  batch,
});

const tektiforge = form({
  id: "tektiforge",
  family,
  plan: "round",
  cls: "m",
  palette,
  surface: "metal",
  pieces: [
    pc(
      "legsF",
      "legBN",
      1,
      ...leg([-50, -60], [-70, -12], 17),
      ...leg([40, -60], [58, -12], 16),
    ),
    px("body", "body", 2, {}, el("base", 4, -84, 70, 44)),
    px(
      "quills",
      "body",
      3,
      { role: "hook" },
      ...mantle([-10, -116], 80, 70, -6, 246, 8, 2, 42, 0, 7, false, "base"),
    ),
    px(
      "crest",
      "crest",
      4,
      { role: "feature" },
      ...crest([40, -158], [70, -214], 36),
    ),
    px("head", "head", 5, {}, ...face([66, -62], 30, 26, [102, -38], 9)),
    pc(
      "legs",
      "legFN",
      6,
      ...leg([-26, -56], [-40, -12], 18),
      ...leg([56, -50], [80, -12], 17),
    ),
  ],
  eyes: {
    style: "stern",
    at: [
      [70, -72],
      [84, -70],
    ],
    size: 22,
    iris: "accent",
  },
  head: [66, -62],
  mouth: [98, -34],
  center: [-10, -116],
  k: 0.86,
  motion: motion("bob", "slam", 0.4, 0.03),
  anatomy: ["legs", "claws", "tail"],
  hook: "braced on its feet, head tucked under an iron brow, every forged quill bristling out into a spiked star, ember tips on its brow quills",
  batch,
});

export default {
  provenance: provenance("content/families/tektibun/brief.ts", "T23d", 2),
  arts: [tektibun, tektiflare, tektiforge],
} satisfies FormArtModule;
