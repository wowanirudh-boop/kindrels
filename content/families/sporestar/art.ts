import type { FormArtModule, Prim } from "../../../src/contracts/art";
import {
  ca,
  el,
  form,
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
} from "../../art/plans/kit";

type XY = [number, number];
const family = "sporestar";
const batch = "T23d";
/** Warm ochre hide, cream star spots and belly, moss-green spine fringe, slate-blue display throat. */
const palette = {
  base: "#B98A4E",
  second: "#EFDDBC",
  accent: "#6E9B3A",
  extra: "#56688F",
};
const r = (v: number) => Math.round(v * 10) / 10;

/** A sprawling lizard leg: upper limb to the elbow or knee, forearm to the foot, splayed toes. */
function leg(
  hip: XY,
  knee: XY,
  foot: XY,
  t: number,
  dir: 1 | -1,
  tr = 5.5,
): Prim[] {
  const [fx, fy] = foot;
  const toe = (dx: number, dy: number) =>
    sub(ca("base", fx, fy, r(fx + (dx * tr) / 5.5), r(fy + dy), tr, tr), 0.45);
  return [
    ca("base", hip[0], hip[1], knee[0], knee[1], t, r(t * 0.85)),
    ca("base", knee[0], knee[1], fx, fy, r(t * 0.85), r(t * 0.7)),
    toe(dir * 17, 0),
    toe(dir * 12, 3),
    toe(dir * -5, 3),
  ];
}

/** A pale star spot (the starred agama's mark): `n` blunt points round (x, y). */
function star(x: number, y: number, R: number, n = 5, rot = -90): Prim {
  const pts: number[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = ((rot + (180 / n) * i) * Math.PI) / 180;
    const rr = i % 2 ? R * 0.52 : R;
    pts.push(r(x + Math.cos(a) * rr), r(y + Math.sin(a) * rr));
  }
  return mk(po("second", ...pts));
}

/** Rough-tail spines: small keeled points standing off the tail's upper edge. */
const spines = (pts: [number, number, number][], h: number): Prim[] =>
  pts.map(([x, y, a]) => {
    const t = (a * Math.PI) / 180;
    const [ux, uy] = [Math.cos(t), Math.sin(t)];
    return sub(
      po(
        "base",
        r(x - uy * 7),
        r(y + ux * 7),
        r(x + ux * h),
        r(y + uy * h),
        r(x + uy * 7),
        r(y - ux * 7),
      ),
      0.45,
    );
  });

/** Moss and lichen fringe along the spine: green tufts rooted in the skin. */
const moss = (specs: [XY, XY, number][]): Prim[] =>
  specs.map(([b, t, w]) => tuft("accent", b, t, 3, w));

const sporestar = form({
  id: "sporestar",
  family,
  plan: "saurian",
  cls: "xs",
  palette,
  pieces: [
    pc(
      "legsF",
      "legFF",
      1,
      ...leg([36, -28], [58, -36], [66, -9], 10, 1, 6),
      ...leg([-36, -28], [-60, -36], [-56, -9], 11, -1, 6),
    ),
    px(
      "crest",
      "crest",
      2,
      { role: "hook" },
      ...moss([
        [[34, -46], [26, -66], 22],
        [[8, -48], [0, -70], 24],
        [[-20, -46], [-28, -68], 24],
        [[-48, -38], [-60, -58], 20],
      ]),
    ),
    pc(
      "tail",
      "tail1",
      2,
      pa(
        "base",
        tube([
          [-52, -28, 16],
          [-86, -22, 12],
          [-112, -38, 9.5],
          [-118, -70, 8],
          [-102, -98, 7],
          [-82, -106, 6.5],
        ]),
      ),
      ...spines(
        [
          [-78, -35, -100],
          [-100, -38, -125],
          [-116, -58, -170],
        ],
        12,
      ),
    ),
    px(
      "body",
      "body",
      3,
      { belly: { fill: "second", depth: 0.3 } },
      el("base", -4, -30, 62, 21, -2),
      star(-32, -36, 10),
      star(-6, -40, 11, 6),
      star(20, -36, 10),
      star(-18, -24, 8, 4),
      star(8, -24, 8, 4),
    ),
    pc(
      "legs",
      "legFN",
      4,
      ...leg([30, -22], [50, -30], [56, -9], 11, 1, 6),
      ...leg([-32, -22], [-54, -32], [-46, -9], 12, -1, 6),
    ),
    px(
      "head",
      "head",
      5,
      {},
      ca("base", 40, -32, 58, -38, 18, 16),
      el("base", 76, -40, 32, 18, -4),
      sub(el("base", 98, -37, 15, 10, 4), 0.5),
      lw("M110 -34Q94 -28 74 -32", 0.8),
    ),
  ],
  eyes: {
    style: "keen",
    at: [
      [82, -48],
      [95, -49],
    ],
    size: 20,
  },
  head: [76, -40],
  mouth: [112, -34],
  center: [-4, -30],
  k: 0.9,
  dx: 10,
  motion: motion("breathe", "lunge", 0.4, 0.025),
  anatomy: ["legs"],
  hook: "a flat ochre rock agama basking, its back spotted with pale stars and fringed with moss",
  batch,
});

const sporegrove = form({
  id: "sporegrove",
  family,
  plan: "saurian",
  cls: "s",
  palette,
  pieces: [
    pc(
      "legsF",
      "legFF",
      1,
      ...leg([52, -74], [80, -50], [92, -10], 12, 1, 7),
      ...leg([-40, -40], [-66, -32], [-62, -10], 13, -1, 7),
    ),
    px(
      "crest",
      "crest",
      2,
      { role: "hook" },
      ...moss([
        [[52, -96], [40, -126], 26],
        [[28, -84], [16, -116], 30],
        [[2, -70], [-10, -102], 30],
        [[-24, -56], [-38, -86], 28],
        [[-50, -44], [-66, -66], 24],
      ]),
    ),
    pc(
      "tail",
      "tail1",
      2,
      pa(
        "base",
        tube([
          [-48, -40, 17],
          [-90, -24, 13],
          [-122, -36, 10.5],
          [-132, -66, 9],
          [-118, -96, 8],
          [-96, -106, 7.5],
        ]),
      ),
      ...spines(
        [
          [-76, -38, -100],
          [-104, -38, -120],
          [-128, -54, -165],
        ],
        14,
      ),
    ),
    px(
      "body",
      "body",
      3,
      { belly: { fill: "second", depth: 0.3 } },
      el("base", 2, -58, 64, 25, -22),
      star(-26, -54, 11),
      star(0, -66, 12, 6),
      star(26, -78, 10),
      star(-6, -46, 8, 4),
      star(18, -60, 8, 4),
    ),
    pc(
      "legs",
      "legFN",
      4,
      ...leg([40, -78], [52, -46], [58, -10], 13, 1, 7),
      ...leg([-32, -34], [-56, -24], [-46, -10], 14, -1, 7),
    ),
    px(
      "head",
      "head",
      5,
      {},
      ca("base", 46, -84, 66, -102, 21, 19),
      sub(el("extra", 80, -98, 19, 10, -40), 0.5),
      el("base", 90, -114, 33, 19, -16),
      sub(el("base", 116, -124, 15, 10, -12), 0.5),
      lw("M128 -122Q110 -108 88 -104", 0.8),
    ),
  ],
  eyes: {
    style: "keen",
    at: [
      [94, -126],
      [107, -130],
    ],
    size: 23,
  },
  head: [90, -114],
  mouth: [126, -120],
  center: [2, -58],
  k: 0.82,
  dx: 4,
  motion: motion("breathe", "lunge", 0.45, 0.03),
  anatomy: ["legs"],
  hook: "reared up on straight forelegs mid head-bob, slate-blue throat flushed, a thick moss crest along its star-spotted back",
  batch,
});

export default {
  provenance: provenance("content/families/sporestar/brief.ts", "T23d", 3),
  arts: [sporestar, sporegrove],
} satisfies FormArtModule;
