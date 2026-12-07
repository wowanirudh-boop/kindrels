import type { FormArtModule, Prim } from "../../../src/contracts/art";
import {
  ca,
  ci,
  el,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from "../../art/plans/kit";

const family = "marblenip";
/** Cobalt shell, cream marble claw, navy leg tips and veins; moss green on the adult. */
const pal1 = {
  base: "#3F72B8",
  second: "#E8E0CE",
  accent: "#1F2A4A",
  extra: "#7FA6D8",
};
const pal2 = {
  base: "#3F72B8",
  second: "#E8E0CE",
  accent: "#1F2A4A",
  extra: "#6E9A4A",
};
const r = Math.round;
type XY = [number, number];

/** Legs on tiptoe: a high knee, then a long shin to a sharp navy tip. */
const legs = (list: XY[][], rad: number, far: boolean) =>
  list.flatMap(([h, k, f]: XY[]) => [
    ...jointLeg("base", [h, k, f] as XY[], rad, { knees: true }),
    sub(
      lf(
        "accent",
        r(k[0] + (f[0] - k[0]) * 0.72),
        r(k[1] + (f[1] - k[1]) * 0.72),
        f[0],
        f[1],
        far ? 10 : 11,
        0,
      ),
      0.45,
    ),
  ]);

/** The high, rounded land-crab dome (side view, facing right) with a front rim and a seam. */
const dome = (cx: number, cy: number, w: number, h: number): Prim[] => [
  el("base", cx, cy, w, h),
  lw(
    `M${r(cx - w * 0.75)} ${r(cy + h * 0.35)}Q${cx} ${r(cy - h * 0.15)} ${r(cx + w * 0.8)} ${r(cy + h * 0.2)}`,
    0.6,
  ),
  lw(
    `M${r(cx + w * 0.2)} ${r(cy - h * 0.95)}Q${r(cx + w * 0.55)} ${r(cy - h * 0.55)} ${r(cx + w * 0.62)} ${r(cy + h * 0.25)}`,
    0.5,
  ),
];

/**
 * The crusher: arm from the shoulder, a marbled cream palm centred at `p` (size `z`, tilt `a`),
 * fixed and hinged fingers with navy tips, marble veins; `block` cuts it square with step seams.
 */
function crusher(s: XY, p: XY, z: number, a: number, block = false): Prim[] {
  const t = (a * Math.PI) / 180;
  const [c, n] = [Math.cos(t), Math.sin(t)];
  const L = (u: number, v: number): XY => [
    r(p[0] + (c * u - n * v) * z),
    r(p[1] + (n * u + c * v) * z),
  ];
  const palm = block
    ? [
        L(-1, -0.5),
        L(-0.6, -0.9),
        L(0.8, -0.85),
        L(1.05, -0.1),
        L(0.85, 0.75),
        L(-0.8, 0.85),
      ]
    : [
        L(-1, -0.4),
        L(-0.4, -0.85),
        L(0.7, -0.8),
        L(1.05, -0.1),
        L(0.8, 0.7),
        L(-0.5, 0.8),
      ];
  return [
    ca(
      "base",
      s[0],
      s[1],
      ...L(-0.7, 0),
      Math.max(8, r(z * 0.26)),
      Math.max(8, r(z * 0.24)),
    ),
    lf("second", ...L(0.6, 0.4), ...L(1.75, 0.4), Math.max(12, r(z * 0.55)), 4),
    sub(
      lf(
        "accent",
        ...L(1.3, 0.4),
        ...L(1.8, 0.4),
        Math.max(10, r(z * 0.34)),
        3,
      ),
      0.45,
    ),
    lf(
      "second",
      ...L(0.6, -0.4),
      ...L(1.65, -0.6),
      Math.max(12, r(z * 0.52)),
      -5,
    ),
    sub(
      lf(
        "accent",
        ...L(1.22, -0.57),
        ...L(1.7, -0.62),
        Math.max(10, r(z * 0.32)),
        -4,
      ),
      0.45,
    ),
    po("second", ...palm.flat()),
    lw(
      block
        ? `M${L(-0.9, -0.2).join(" ")}L${L(-0.3, -0.2).join(" ")}L${L(-0.3, 0.3).join(" ")}L${L(0.4, 0.3).join(" ")}M${L(0.2, -0.8).join(" ")}L${L(0.2, -0.3).join(" ")}L${L(0.9, -0.3).join(" ")}`
        : `M${L(-0.7, -0.5).join(" ")}Q${L(-0.1, -0.1).join(" ")} ${L(0.1, 0.6).join(" ")}M${L(0.2, -0.75).join(" ")}Q${L(0.5, -0.2).join(" ")} ${L(0.9, 0)}`.replace(
            /,/g,
            " ",
          ),
      0.6,
    ),
  ];
}

/** Eye stalks rising from the front of the dome. */
const stalks = (x: number, y: number, h: number): Prim[] => [
  ca("base", x, y, x - 2, y - h, 6, 5.5),
  ca("base", x + 20, y + 4, x + 22, y - h + 4, 6, 5.5),
];

const moss = (x: number, y: number, w: number) =>
  sub(tuft("extra", [x, y + 6], [x, y - 14], 4, w), 0.45);

/* Stage 1: a blue land crab, high-domed, standing tall on its leg tips; one big marbled crusher. */
const F1: XY[][] = [
  [
    [-50, -96],
    [-82, -128],
    [-98, -6],
  ],
  [
    [-26, -92],
    [-54, -132],
    [-70, -6],
  ],
];
const N1: XY[][] = [
  [
    [-40, -88],
    [-70, -116],
    [-84, -6],
  ],
  [
    [-12, -84],
    [-30, -118],
    [-40, -6],
  ],
  [
    [16, -84],
    [40, -116],
    [50, -6],
  ],
];
const marblenip = form({
  id: "marblenip",
  family,
  plan: "crustacean",
  cls: "s",
  palette: pal1,
  surface: "chitin",
  pieces: [
    pc("legsF", "legBF", 1, ...legs(F1, 6.5, true)),
    pc("clawF", "armF", 2, ...crusher([40, -96], [70, -80], 14, 20)),
    px(
      "body",
      "body",
      3,
      { surface: "stone", belly: { fill: "extra", depth: 0.22 } },
      ...dome(-6, -122, 70, 44),
    ),
    pc("eyes", "head", 4, ...stalks(36, -150, 20)),
    pc("legs", "legBN", 5, ...legs(N1, 7, false)),
    px(
      "claw",
      "armN",
      6,
      { surface: "stone", role: "hook" },
      ...crusher([40, -100], [78, -98], 30, 10),
    ),
  ],
  eyes: {
    style: "bead",
    at: [
      [34, -172],
      [58, -168],
    ],
    size: 20,
  },
  head: [44, -140],
  mouth: [56, -104],
  center: [-6, -122],
  motion: motion("breathe", "strike", 0.5, 0.03),
  anatomy: ["claws", "legs", "shell"],
  dx: -14,
  hook: "a high cobalt dome on tiptoe legs with one oversized cream-marbled crusher claw held forward",
});

/* Stage 2: heavier and lower-set; the crusher is a carved marble block resting forward, the dome grows a mossy stone ridge. */
const F2: XY[][] = [
  [
    [-56, -88],
    [-90, -118],
    [-100, -8],
  ],
  [
    [-30, -84],
    [-60, -122],
    [-72, -8],
  ],
];
const N2: XY[][] = [
  [
    [-44, -80],
    [-80, -104],
    [-92, -8],
  ],
  [
    [-14, -76],
    [-36, -108],
    [-46, -8],
  ],
  [
    [14, -76],
    [40, -106],
    [50, -8],
  ],
];
const marbleclaw = form({
  id: "marbleclaw",
  family,
  plan: "crustacean",
  cls: "l",
  palette: pal2,
  surface: "chitin",
  pieces: [
    pc("legsF", "legBF", 1, ...legs(F2, 7.5, true)),
    pc("clawF", "armF", 2, ...crusher([40, -86], [72, -72], 16, 26)),
    px(
      "ridge",
      "crest",
      3,
      { surface: "stone", role: "feature" },
      po(
        "base",
        -64,
        -146,
        -58,
        -166,
        -30,
        -166,
        -26,
        -184,
        14,
        -184,
        18,
        -166,
        40,
        -164,
        46,
        -146,
      ),
      lw("M-58 -166L-30 -166M-26 -184L14 -184", 0.6),
      moss(-44, -170, 22),
      moss(-6, -188, 26),
      moss(30, -168, 18),
    ),
    px(
      "body",
      "body",
      4,
      { surface: "stone", belly: { fill: "second", depth: 0.2 } },
      ...dome(-10, -114, 78, 44),
    ),
    pc("eyes", "head", 5, ...stalks(38, -142, 18)),
    pc("legs", "legBN", 6, ...legs(N2, 8, false)),
    px(
      "claw",
      "armN",
      7,
      { surface: "stone", role: "hook" },
      ...crusher([34, -90], [70, -66], 33, 6, true),
    ),
  ],
  eyes: {
    style: "stern",
    at: [
      [36, -162],
      [60, -158],
    ],
    size: 21,
  },
  head: [46, -134],
  mouth: [60, -96],
  center: [-10, -114],
  motion: motion("breathe", "slam", 0.4, 0.03),
  anatomy: ["claws", "legs", "shell"],
  dx: -14,
  hook: "a huge carved marble block of a crusher claw held forward, under a cobalt dome with a mossy stepped stone ridge",
});

export default {
  provenance: provenance("content/families/marblenip/brief.ts", "T23d", 2),
  arts: [marblenip, marbleclaw],
} satisfies FormArtModule;
