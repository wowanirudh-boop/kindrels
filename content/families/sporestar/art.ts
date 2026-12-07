import type { FormArtModule, Prim } from "../../../src/contracts/art";
import {
  ca,
  ci,
  el,
  form,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from "../../art/plans/kit";

type XY = [number, number];
const family = "sporestar";
const batch = "T23d";
/** Ochre body and legs, pale cream dapples and belly, moss-green tubercles, umber saddle and knees. */
const palette = {
  base: "#B98A4E",
  second: "#EFDDBC",
  accent: "#6E9B3A",
  extra: "#5E3D26",
};

/**
 * A harvestman leg: from the body (`a`) up to a high knee (`k`), down to the foot (`f`), with a
 * dark knee joint and a short tarsus lying along the ground (or curling, when the leg is raised).
 * `t` is the femur radius; the leg tapers to the tip.
 */
function leg(a: XY, k: XY, f: XY, t: number, tarsus: XY): Prim[] {
  return [
    ca("base", a[0], a[1], k[0], k[1], t, t * 0.9),
    ca("base", k[0], k[1], f[0], f[1], t * 0.9, t * 0.8),
    ca("base", f[0], f[1], tarsus[0], tarsus[1], t * 0.8, t * 0.8),
    sub(ci("extra", k[0], k[1], t), 0.45),
  ];
}

/** A moss tubercle cluster on the back: a green tuft (grass) rooted in the hide. */
const moss = (base: XY, tip: XY, n: number, w: number) =>
  sub(tuft("accent", base, tip, n, w), 0.45);

/**
 * The body: one fused, flat-bottomed dome (a harvestman has no waist) with a seam above the belly.
 */
function body(cx: number, cy: number, rx: number, ry: number): Prim[] {
  const R = (v: number) => Math.round(v * 10) / 10;
  return [
    pa(
      "base",
      `M${R(cx - rx)} ${R(cy + ry * 0.35)}C${R(cx - rx)} ${R(cy - ry * 1.1)} ${R(cx + rx)} ${R(cy - ry * 1.1)} ${R(cx + rx)} ${R(cy + ry * 0.35)}Q${R(cx)} ${R(cy + ry * 0.75)} ${R(cx - rx)} ${R(cy + ry * 0.35)}Z`,
    ),
    lw(
      `M${R(cx - rx * 0.7)} ${R(cy - ry * 0.05)}Q${R(cx)} ${R(cy + ry * 0.15)} ${R(cx + rx * 0.7)} ${R(cy - ry * 0.05)}`,
      0.6,
    ),
  ];
}

const sporestar = form({
  id: "sporestar",
  family,
  plan: "arachnid",
  cls: "xs",
  palette,
  surface: "chitin",
  pieces: [
    pc(
      "legsF",
      "legBF",
      1,
      ...leg([30, -64], [44, -40], [54, -12], 7.5, [66, -8]),
      ...leg([-30, -64], [-44, -40], [-54, -12], 7.5, [-66, -8]),
    ),
    px(
      "body",
      "body",
      3,
      {
        belly: { fill: "second", depth: 0.3 },
        marking: { kind: "dapples", fill: "second", n: 5, size: 0.14, seed: 2 },
      },
      ...body(0, -70, 66, 44),
      moss([-34, -100], [-44, -128], 3, 26),
      moss([-4, -108], [-6, -134], 3, 24),
    ),
    pc(
      "palps",
      "head",
      4,
      ca("base", 52, -62, 68, -44, 7, 6.5),
      sub(ca("extra", 68, -44, 72, -30, 6.5, 6), 0.45),
    ),
    px(
      "legs",
      "legBN",
      5,
      { role: "hook" },
      ...leg([56, -60], [100, -140], [110, -12], 7.5, [120, -7]),
      ...leg([46, -84], [66, -156], [74, -12], 7.5, [88, -7]),
      ...leg([-46, -84], [-66, -156], [-74, -12], 7.5, [-88, -7]),
      ...leg([-56, -60], [-100, -140], [-110, -12], 7.5, [-120, -7]),
    ),
    pc(
      "turret",
      "head",
      6,
      el("base", 26, -114, 23, 18),
      sub(el("extra", 26, -100, 21, 6.5), 0.4),
    ),
  ],
  eyes: {
    style: "bead",
    at: [
      [17, -118],
      [36, -118],
    ],
    size: 22,
    iris: "extra",
  },
  head: [26, -114],
  mouth: [72, -30],
  center: [0, -70],
  k: 0.84,
  motion: motion("bob", "pounce", 0.6, 0.03),
  anatomy: ["legs"],
  hook: "a round ochre body slung low between legs arched high like the split rays of an earthstar, eyes on a turret",
  batch,
});

const sporegrove = form({
  id: "sporegrove",
  family,
  plan: "arachnid",
  cls: "s",
  palette,
  surface: "chitin",
  pieces: [
    pc(
      "legsF",
      "legBF",
      1,
      ...leg([24, -110], [40, -70], [52, -12], 9.5, [66, -8]),
      ...leg([-24, -110], [-38, -70], [-46, -12], 9.5, [-60, -8]),
    ),
    px(
      "body",
      "body",
      3,
      {
        belly: { fill: "second", depth: 0.3 },
        marking: { kind: "dapples", fill: "second", n: 6, size: 0.14, seed: 5 },
      },
      ...body(0, -132, 70, 46),
      moss([-38, -164], [-52, -200], 3, 32),
      moss([-4, -172], [-6, -206], 3, 30),
      moss([-64, -142], [-92, -156], 3, 24),
    ),
    pc(
      "palps",
      "head",
      4,
      ca("base", 56, -120, 78, -100, 9, 8.5),
      sub(ca("extra", 78, -100, 84, -84, 8.5, 8), 0.45),
    ),
    px(
      "legs",
      "legBN",
      5,
      { role: "hook" },
      ...leg([62, -124], [118, -206], [160, -176], 9.5, [168, -156]),
      ...leg([50, -146], [80, -234], [98, -12], 9.5, [114, -7]),
      ...leg([-50, -146], [-82, -234], [-94, -12], 9.5, [-110, -7]),
      ...leg([-62, -124], [-118, -200], [-140, -42], 9.5, [-152, -30]),
    ),
    pc(
      "turret",
      "head",
      6,
      el("base", 28, -178, 28, 22),
      sub(el("extra", 28, -161, 26, 8), 0.4),
    ),
  ],
  eyes: {
    style: "bead",
    at: [
      [17, -183],
      [40, -183],
    ],
    size: 27,
    iris: "extra",
  },
  head: [28, -178],
  mouth: [84, -84],
  center: [0, -132],
  k: 0.69,
  dx: -6,
  motion: motion("bob", "pounce", 0.5, 0.035),
  anatomy: ["legs"],
  hook: "raised high on stilt legs mid-stride, a long feeler leg lifted forward, moss tufts thick on its back",
  batch,
});

export default {
  provenance: provenance("content/families/sporestar/brief.ts", "T23d", 2),
  arts: [sporestar, sporegrove],
} satisfies FormArtModule;
