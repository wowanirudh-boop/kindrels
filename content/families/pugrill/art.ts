import type { FormArtModule, Prim } from "../../../src/contracts/art";
import {
  ca,
  claws,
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
} from "../../art/plans/kit";

const family = "pugrill";
/** Brick-red chitin, sand-tan joints and fingers, sea-teal gill paddles, deep maroon spines. */
const palette = {
  base: "#C8453A",
  second: "#F2D0A4",
  accent: "#2FA39B",
  extra: "#6E2236",
};
const shell = { surface: "chitin" } as const;
type XY = [number, number];
type P3 = [number, number, number];
const r = (v: number) => Math.round(v * 10) / 10;

/**
 * The stick body: one capsule per segment between the listed joints (x, y, radius), each later
 * segment a sub-part so every joint shows a seam, with a tan joint knob between segments.
 */
function stick(pts: P3[]): Prim[] {
  const out: Prim[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay, ar] = pts[i] as P3;
    const [bx, by, br] = pts[i + 1] as P3;
    const seg = ca("base", ax, ay, bx, by, ar, br);
    out.push(i === 0 ? seg : sub(seg, 0.5));
  }
  return out;
}

/** Dorsal spines along the back of the segments (towards -x of the body line). */
const spines = (pts: [XY, number, number][]) =>
  pts.map(([[x, y], len, ang]) => {
    const a = (ang * Math.PI) / 180;
    const tx = r(x + Math.cos(a) * len);
    const ty = r(y + Math.sin(a) * len);
    return sub(lf("extra", x, y, tx, ty, Math.max(13, len * 0.55)), 0.45);
  });

/** A gill paddle: a small teal oval hanging from a segment. */
const gill = (x: number, y: number, s: number, rot = 0) =>
  sub(el("accent", x, y, r(s * 0.7), s, rot), 0.45);

/**
 * The great grasping claw (gnathopod): an upper arm from the shoulder to the elbow, a broad palm
 * from the elbow to the wrist, maroon spines along its grasping edge and a tan hooked finger folded
 * back along that edge from the wrist (a jack-knife claw, never a club or a pincer).
 */
function gnathopod(
  shoulder: XY,
  elbow: XY,
  wrist: XY,
  armR: number,
  palm: number,
  side: 1 | -1 = 1,
): Prim[] {
  const [ex, ey] = elbow;
  const [wx, wy] = wrist;
  const len = Math.hypot(wx - ex, wy - ey);
  const ux = (wx - ex) / len;
  const uy = (wy - ey) / len;
  // The grasping edge: the side of the palm the finger folds onto.
  const nx = -uy * side;
  const ny = ux * side;
  const edge = (f: number, off: number): XY => [
    r(ex + ux * len * f + nx * off),
    r(ey + uy * len * f + ny * off),
  ];
  const fingerEnd = edge(0.12, palm * 0.5);
  const spineAt = [edge(0.36, palm * 0.3), edge(0.6, palm * 0.3)];
  const spAng = (Math.atan2(ny, nx) * 180) / Math.PI;
  return [
    ca("base", shoulder[0], shoulder[1], ex, ey, armR, r(armR * 0.9)),
    sub(lf("base", ex, ey, wx, wy, palm, -side * palm * 0.12), 0.55),
    ...claws("extra", spineAt, Math.max(11, palm * 0.32), spAng, -0.2 * side),
    sub(
      lf(
        "second",
        wx,
        wy,
        fingerEnd[0],
        fingerEnd[1],
        Math.max(12, palm * 0.3),
        side * palm * 0.3,
      ),
      0.45,
    ),
  ];
}

/** A small first claw near the mouth: a short arm and a little palm. */
const smallClaw = (s: XY, e: XY, w: XY, k: number): Prim[] => [
  ca("second", s[0], s[1], e[0], e[1], r(7 * k), r(6.5 * k)),
  sub(lf("second", e[0], e[1], w[0], w[1], r(13 * k)), 0.45),
];

/** Antennae: a long upper pair and a shorter lower pair, each a jointed whip. */
const antennae = (base: XY, a1: XY[], a2: XY[], k: number): Prim[] => [
  ...jointLeg("base", [base, ...a1], r(7.5 * k)),
  ...jointLeg("second", [[base[0] + 4, base[1] + 6], ...a2], r(7 * k)),
];

/** A short hooked hind leg clutching the foothold: jointed, ending in a maroon hook. */
const grip = (pts: XY[], rad: number) =>
  jointLeg("base", pts, rad, { hook: "extra", knees: true });

/** The foothold: a small flat pebble the hind hooks clutch, no wider than the shrimp's stance. */
const pebble = (cx: number, rx: number): Prim[] => [
  po(
    "second",
    cx - rx,
    0,
    cx - rx * 0.8,
    -12,
    cx - rx * 0.2,
    -18,
    cx + rx * 0.6,
    -15,
    cx + rx,
    0,
  ),
  lw(`M${cx - rx * 0.3} -14L${cx - rx * 0.1} -5`, 0.6),
];

/** Three short hooked hind legs clustered at the base of the body, clutching the pebble top. */
const clutch = (x: number, y: number, rad: number, spread = 1): Prim[] => [
  ...grip(
    [
      [x - 2, y],
      [x - 24 * spread, y + 2],
      [x - 30 * spread, -16],
    ],
    rad,
  ),
  ...grip(
    [
      [x + 4, y + 2],
      [x + 24 * spread, y + 4],
      [x + 30 * spread, -16],
    ],
    rad,
  ),
];

/**
 * Pugrill: a squat young skeleton shrimp hunched over its pebble, three thick segments curled
 * forward, both claws tucked up in front of its face.
 */
const pugrill = form({
  id: "pugrill",
  family,
  plan: "crustacean",
  cls: "s",
  palette,
  surface: "chitin",
  pieces: [
    px("pebble", "root", 0, { surface: "stone" }, ...pebble(-8, 46)),
    pc(
      "legsF",
      "legBF",
      1,
      ...grip(
        [
          [-14, -44],
          [-36, -52],
          [-40, -16],
        ],
        8,
      ),
    ),
    pc(
      "clawF",
      "armF",
      2,
      ...gnathopod([8, -104], [34, -80], [56, -128], 10, 40),
    ),
    px(
      "body",
      "body",
      3,
      shell,
      ...stick([
        [-10, -38, 22],
        [-8, -70, 22],
        [6, -98, 20],
        [26, -114, 18],
      ]),
      gill(6, -66, 15, -10),
      gill(18, -88, 14, -30),
      el("base", 48, -122, 26, 21, -10),
    ),
    pc("legs", "legBN", 4, ...clutch(-8, -36, 8.5)),
    px(
      "head",
      "head",
      5,
      shell,
      ...antennae(
        [60, -136],
        [
          [70, -160],
          [88, -176],
        ],
        [
          [82, -146],
          [104, -150],
        ],
        1,
      ),
      ...smallClaw([62, -110], [74, -100], [86, -112], 1),
    ),
    px(
      "claw",
      "armN",
      6,
      { role: "hook" },
      ...gnathopod([18, -100], [54, -72], [78, -126], 11, 50),
    ),
  ],
  eyes: {
    style: "round",
    at: [
      [44, -128],
      [58, -130],
    ],
    size: 20,
    iris: "extra",
  },
  head: [48, -122],
  mouth: [70, -110],
  center: [0, -80],
  k: 1.12,
  dx: -8,
  motion: motion("sway", "strike", 0.5, 0.04),
  anatomy: ["claws", "legs", "shell"],
  hook: "a squat hunched skeleton shrimp with a big hinged jack-knife claw tucked up before its face",
  batch: "T23d",
});

/**
 * Pugstrike: tall and upright on its pebble, five long segments and three gill paddles, one claw
 * raised high behind the head and the other forward in a full guard.
 */
const pugstrike = form({
  id: "pugstrike",
  family,
  plan: "crustacean",
  cls: "m",
  palette,
  surface: "chitin",
  pieces: [
    px("pebble", "root", 0, { surface: "stone" }, ...pebble(-6, 50)),
    pc(
      "legsF",
      "legBF",
      1,
      ...grip(
        [
          [-10, -46],
          [-34, -56],
          [-40, -16],
        ],
        9,
      ),
    ),
    pc(
      "clawF",
      "armF",
      2,
      ...gnathopod([0, -170], [-40, -172], [-50, -222], 12, 46, -1),
    ),
    px(
      "body",
      "body",
      3,
      shell,
      ...stick([
        [-6, -38, 21],
        [-6, -76, 19],
        [-4, -110, 18],
        [0, -142, 18],
        [8, -172, 17],
        [18, -192, 15],
      ]),
      gill(10, -90, 15, -16),
      gill(14, -122, 16, -16),
      gill(18, -152, 15, -16),
      el("base", 34, -202, 28, 21, -16),
    ),
    pc("legs", "legBN", 4, ...clutch(-6, -38, 9.5, 1.15)),
    px(
      "head",
      "head",
      5,
      shell,
      ...antennae(
        [48, -214],
        [
          [64, -226],
          [90, -230],
        ],
        [
          [74, -222],
          [102, -218],
        ],
        1.1,
      ),
      ...smallClaw([48, -190], [64, -182], [76, -198], 1.1),
    ),
    px(
      "claw",
      "armN",
      6,
      { role: "hook" },
      ...gnathopod([16, -166], [68, -150], [96, -212], 12, 54),
    ),
  ],
  eyes: {
    style: "keen",
    at: [
      [32, -208],
      [48, -210],
    ],
    size: 22,
    iris: "extra",
  },
  head: [34, -202],
  mouth: [56, -190],
  center: [0, -120],
  dx: -4,
  motion: motion("sway", "strike", 0.45, 0.04),
  anatomy: ["claws", "legs", "shell"],
  hook: "a tall upright skeleton shrimp on its pebble, two big jack-knife claws raised in a full guard",
  batch: "T23d",
});

/**
 * Pugmauler: lunges off its pebble, the body slanting low towards the foe, maroon dorsal spines
 * and a trapezoid shoulder plate, the claws grown into massive forearms.
 */
const pugmauler = form({
  id: "pugmauler",
  family,
  plan: "crustacean",
  cls: "l",
  palette,
  surface: "chitin",
  pieces: [
    px("pebble", "root", 0, { surface: "stone" }, ...pebble(-78, 46)),
    pc(
      "legsF",
      "legBF",
      1,
      ...grip(
        [
          [-84, -50],
          [-108, -58],
          [-112, -16],
        ],
        10,
      ),
    ),
    pc(
      "clawF",
      "armF",
      2,
      ...gnathopod([10, -132], [48, -140], [84, -190], 13, 50),
    ),
    px(
      "body",
      "body",
      3,
      shell,
      ...stick([
        [-80, -40, 21],
        [-66, -72, 21],
        [-44, -96, 20],
        [-18, -114, 19],
        [8, -126, 18],
        [30, -136, 17],
      ]),
      ...spines([
        [[-76, -76], 24, -160],
        [[-56, -102], 26, -135],
        [[-30, -122], 26, -115],
        [[-4, -136], 24, -100],
      ]),
      gill(-40, -80, 15, 30),
      gill(-14, -98, 15, 30),
      el("base", 52, -148, 30, 22, -6),
    ),
    pc("legs", "legBN", 4, ...clutch(-78, -38, 10.5, 1.2)),
    px(
      "head",
      "head",
      5,
      shell,
      ...antennae(
        [72, -160],
        [
          [90, -182],
          [112, -194],
        ],
        [
          [94, -168],
          [116, -162],
        ],
        1.2,
      ),
      ...smallClaw([72, -136], [88, -128], [100, -142], 1.2),
    ),
    px(
      "claw",
      "armN",
      6,
      { role: "hook" },
      ...gnathopod([28, -128], [74, -92], [118, -156], 16, 64),
    ),
    pc(
      "plates",
      "body",
      7,
      sub(po("extra", 14, -120, 32, -148, 46, -124), 0.45),
      lw("M-60 -60Q-50 -50 -40 -56", 0.7),
    ),
  ],
  eyes: {
    style: "stern",
    at: [
      [44, -156],
      [62, -158],
    ],
    size: 24,
    iris: "extra",
  },
  head: [52, -148],
  mouth: [78, -134],
  center: [-20, -100],
  k: 0.9,
  dx: 2,
  motion: motion("sway", "slam", 0.4, 0.04),
  anatomy: ["claws", "legs", "shell"],
  hook: "massive hinged jack-knife forearms on a spiked, armoured stick body lunging low off its pebble",
  batch: "T23d",
});

export default {
  provenance: provenance("content/families/pugrill/brief.ts", "T23d", 3),
  arts: [pugrill, pugstrike, pugmauler],
} satisfies FormArtModule;
