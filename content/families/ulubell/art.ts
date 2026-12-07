import type { FormArtModule, Prim } from "../../../src/contracts/art";
import {
  ci,
  el,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from "../../art/plans/kit";

const family = "ulubell";
/** Lavender bell, frost-white rim and oral arms, rose psychic rings, deep violet inner seams. */
const palette = {
  base: "#B9A7E0",
  second: "#EEE8FA",
  accent: "#D86AB4",
  extra: "#6A5A9E",
};
const gel = { surface: "gel" } as const;
const R = Math.round;
type XY = [number, number];
type T = (x: number, y: number) => XY;

/** Local frame: origin at the rim centre (ox, oy), rotated `deg` clockwise (the crown leans right). */
const frame =
  (ox: number, oy: number, deg: number): T =>
  (x, y) => {
    const a = (deg * Math.PI) / 180;
    return [
      R(ox + x * Math.cos(a) - y * Math.sin(a)),
      R(oy + x * Math.sin(a) + y * Math.cos(a)),
    ];
  };
const P = (t: T, x: number, y: number) => t(x, y).join(" ");

/**
 * The bell: a dome of half-width w and height h over `n` scalloped rim lobes `depth` deep with a
 * seam between lobes, a frost-white inner bell (`frost` slot, or none), four rose ring organs in a
 * clover (the moon-jelly cross) and radial canal seams.
 */
function bell(
  t: T,
  w: number,
  h: number,
  n: number,
  depth: number,
  frost: "second" | "extra" | null = "second",
): Prim[] {
  let d = `M${P(t, -w, 0)}C${P(t, -w * 1.04, -h * 0.72)} ${P(t, -w * 0.62, -h)} ${P(t, 0, -h)}C${P(t, w * 0.62, -h)} ${P(t, w * 1.04, -h * 0.72)} ${P(t, w, 0)}`;
  const seams: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const x0 = w - (2 * w * i) / n;
    const x1 = w - (2 * w * (i + 1)) / n;
    d += `C${P(t, x0, depth * 1.3)} ${P(t, x1, depth * 1.3)} ${P(t, x1, 0)}`;
    if (i < n - 1) seams.push(lw(`M${P(t, x1, -h * 0.1)}L${P(t, x1, 2)}`, 0.6));
  }
  const [gx, gy] = t(-w * 0.12, -h * 0.6);
  const organs: Prim[] = [0, 90, 180, 270].map((a) => {
    const r = (a * Math.PI) / 180;
    return mk(
      lf(
        "accent",
        R(gx + Math.cos(r) * 4),
        R(gy + Math.sin(r) * 3),
        R(gx + Math.cos(r) * w * 0.3),
        R(gy + Math.sin(r) * h * 0.22),
        R(w * 0.16),
      ),
    );
  });
  const canals: Prim[] = [];
  for (const x of [-0.8, -0.35, 0.35, 0.8])
    canals.push(
      lw(
        `M${P(t, x * w * 0.25, -h * 0.88)}Q${P(t, x * w * 0.9, -h * 0.55)} ${P(t, x * w * 0.98, -h * 0.12)}`,
        0.5,
      ),
    );
  const out: Prim[] = [pa("base", `${d}Z`)];
  if (frost)
    out.push(
      mk(
        pa(
          frost,
          `M${P(t, -w * 0.8, -h * 0.16)}C${P(t, -w * 0.82, -h * 0.7)} ${P(t, -w * 0.4, -h * 0.88)} ${P(t, 0, -h * 0.88)}C${P(t, w * 0.4, -h * 0.88)} ${P(t, w * 0.82, -h * 0.7)} ${P(t, w * 0.8, -h * 0.16)}Q${P(t, 0, -h * 0.3)} ${P(t, -w * 0.8, -h * 0.16)}Z`,
        ),
      ),
    );
  return [...out, ...organs, ...canals, ...seams];
}

/**
 * A lock of the lion's-mane curtain: a wavy lavender tress from (x, y) on the rim down to (ex, ey),
 * `w` thick at the root and tapering, swinging `amp` side to side, with hair strands along it and a
 * tip that curls into a ghostly wisp.
 */
function lock(
  x: number,
  y: number,
  ex: number,
  ey: number,
  w: number,
  amp: number,
): Prim[] {
  const n = 6;
  const len = Math.hypot(ex - x, ey - y) || 1;
  const nx = (ey - y) / len;
  const ny = -(ex - x) / len;
  const pts: [number, number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const s = Math.sin(t * Math.PI * 2.2) * amp * t;
    pts.push([
      R(x + (ex - x) * t + nx * s),
      R(y + (ey - y) * t + ny * s),
      Math.max(5.6, w * (1 - 0.6 * t)),
    ]);
  }
  const [cx, cy] = pts[n] as [number, number, number];
  const strand = (k: number) =>
    lw(
      `M${pts
        .slice(0, n)
        .map(
          ([px0, py0, pr]) => `${R(px0 + nx * pr * k)} ${R(py0 + ny * pr * k)}`,
        )
        .join("L")}`,
      0.45,
    );
  return [
    pa("base", tube(pts)),
    ci("base", R(cx - nx * 6), R(cy - ny * 6), 7),
    strand(0.1),
  ];
}

/** A rose ring round each eye (the eyes are drawn over it). */
const eyeRings = (at: XY[], r: number) =>
  at.map(([x, y]) => sub(ci("accent", x, y, r), 0.45));

/** A tentacle through local points [x, y, radius]: it tapers and curls into a round-tipped wisp. */
function wisp(t: T, pts: [number, number, number][]): Prim[] {
  const w = pts.map(
    ([x, y, r]) => [...t(x, y), Math.max(5.9, r)] as [number, number, number],
  );
  const [ex, ey, er] = w[w.length - 1] as [number, number, number];
  return [pa("base", tube(w)), ci("base", ex, ey, er)];
}

/**
 * A ruffled oral arm: a frost-white tapering ribbon down local points, with frill lobes on
 * alternate sides (sub-parts) and a centre seam.
 */
function ruffle(t: T, pts: [number, number][], r0: number): Prim[] {
  const n = pts.length;
  const tp = pts.map(
    ([x, y], i) =>
      [...t(x, y), R(r0 * (1 - (0.45 * i) / (n - 1)))] as [
        number,
        number,
        number,
      ],
  );
  const [ex, ey, er] = tp[n - 1] as [number, number, number];
  const out: Prim[] = [pa("second", tube(tp)), ci("second", ex, ey, er)];
  for (let i = 1; i < n - 1; i++) {
    const [x, y, r] = tp[i] as [number, number, number];
    const s = i % 2 ? 1 : -1;
    out.push(
      sub(
        lf("second", x, y - 2, R(x + s * (r + 12)), R(y + 10), R(r + 4), s * 4),
        0.45,
      ),
    );
  }
  out.push(lw(`M${tp.map(([x, y]) => `${x} ${y}`).join("L")}`, 0.5));
  return out;
}

const tB = frame(0, -124, 7);
const bellEyes: XY[] = [tB(-50, 0), tB(50, 2)];
const ulubell = form({
  id: "ulubell",
  family,
  plan: "tentacled",
  cls: "s",
  palette,
  pieces: [
    px(
      "tentF",
      "tail1",
      1,
      gel,
      ...wisp(tB, [
        [-74, -4, 7],
        [-86, 34, 6],
        [-70, 70, 5.5],
        [-92, 98, 5],
        [-108, 90, 5],
        [-104, 74, 5],
      ]),
      ...wisp(tB, [
        [-44, -4, 7],
        [-54, 40, 6],
        [-38, 76, 5.5],
        [-52, 106, 5],
        [-72, 104, 5],
      ]),
      ...wisp(tB, [
        [-12, -4, 7],
        [-8, 50, 6],
        [6, 84, 5.5],
        [-6, 114, 5],
      ]),
    ),
    pc(
      "oralF",
      "armF",
      1,
      ...ruffle(
        tB,
        [
          [-16, -20],
          [-26, 24],
          [-18, 50],
          [-32, 76],
        ],
        15,
      ),
    ),
    px(
      "bell",
      "body",
      4,
      gel,
      ...bell(tB, 84, 104, 8, 10),
      ...eyeRings(bellEyes, 13),
    ),
    pc(
      "oralN",
      "armN",
      2,
      ...ruffle(
        tB,
        [
          [18, -20],
          [12, 26],
          [26, 54],
          [16, 86],
        ],
        16,
      ),
    ),
    px(
      "tentN",
      "tail2",
      2,
      { ...gel, role: "hook" },
      ...wisp(tB, [
        [40, -14, 7],
        [56, 36, 6],
        [42, 74, 5.5],
        [58, 104, 5],
        [78, 98, 5],
        [80, 80, 5],
      ]),
      ...wisp(tB, [
        [66, -16, 7],
        [96, 28, 6],
        [90, 60, 5.5],
        [110, 80, 5],
        [118, 64, 5],
      ]),
    ),
  ],
  eyes: { style: "bead", at: bellEyes, size: 20 },
  head: tB(30, -50),
  mouth: tB(0, 20),
  center: tB(0, -50),
  k: 0.96,
  motion: motion("hover", "strike", 0.35, 0.05),
  anatomy: ["tentacles", "noLegs", "floating"],
  hook: "a frosted bell with rose eye-rings, trailing tentacles that curl into wisps",
});

/*
 * Ulushroud: grown into a lion's-mane jelly. The bell flattens into a wide saucer with deep rim
 * lobes, and a dense curtain of hair-fine tentacles in locks streams down and back as it drifts,
 * framing long frost-white oral curtains; every lock ends in a curled wisp.
 */
/** World points (identity frame). */
const I: T = (x, y) => [x, y];
const tS = frame(14, -170, 10);
const shroudEyes: XY[] = [tS(-56, 2), tS(52, 4)];
const mane = (list: [number, number, number, number, number, number][]) =>
  list.flatMap(([x, y, ex, ey, w, a]) => {
    const [sx, sy] = tS(x, y);
    return lock(sx, sy, ex, ey, w, a);
  });
const ulushroud = form({
  id: "ulushroud",
  family,
  plan: "tentacled",
  cls: "m",
  palette,
  pieces: [
    px(
      "maneF",
      "tail1",
      1,
      gel,
      ...mane([
        [-84, 0, -118, -46, 9, 10],
        [-50, 4, -108, -8, 9, 12],
        [-14, 6, -76, 0, 9, 12],
        [24, 6, -40, -4, 9, 12],
      ]),
    ),
    pc(
      "oral",
      "armF",
      2,
      ...ruffle(
        I,
        [
          [8, -150],
          [-6, -110],
          [-24, -74],
          [-36, -38],
          [-56, -14],
        ],
        17,
      ),
    ),
    px(
      "bell",
      "body",
      4,
      gel,
      ...bell(tS, 104, 62, 10, 12),
      ...eyeRings(shroudEyes, 12),
    ),
    px(
      "maneN",
      "tail2",
      5,
      { ...gel, role: "hook" },
      ...mane([
        [-72, 8, -122, -84, 8, 8],
        [-34, 10, -96, -34, 9, 12],
        [6, 12, -54, -14, 9, 12],
        [48, 10, -14, -22, 9, 12],
        [86, 4, 34, -50, 8, 10],
      ]),
    ),
  ],
  eyes: { style: "bead", at: shroudEyes, size: 20 },
  head: tS(0, -30),
  mouth: tS(0, 30),
  center: tS(0, -20),
  k: 0.94,
  dx: 8,
  dy: -10,
  motion: motion("hover", "strike", 0.28, 0.05),
  anatomy: ["tentacles", "noLegs", "floating"],
  hook: "a wide saucer bell over a lion's-mane curtain of hair-fine tentacles streaming back, each lock curling into a wisp",
});

/** Ulucairn: lavender pad, frost-white fronds, rose rings, ochre pebbles and soil. */
const cairnPalette = {
  base: "#B4A0DC",
  second: "#EEE8FA",
  accent: "#D86AB4",
  extra: "#B39A72",
};
const stone = { surface: "stone" } as const;
/** A pebble or soil grain caught in a frond (sub-part). */
const pebble = (x: number, y: number, r: number) =>
  sub(ci("extra", x, y, r), 0.45);

/**
 * A raised oral arm (frond): a wavy lavender stem tapering up through world points, frost-white
 * frill lobes on alternate sides, and a tip that curls over into a ghostly wisp.
 */
function frond(pts: [number, number][], r0: number): Prim[] {
  const n = pts.length;
  const tp = pts.map(
    ([x, y], i) =>
      [x, y, R(r0 * (1 - (0.5 * i) / (n - 1)))] as [number, number, number],
  );
  const [ex, ey, er] = tp[n - 1] as [number, number, number];
  const out: Prim[] = [pa("base", tube(tp)), ci("base", ex, ey, er)];
  for (let i = 1; i < n - 1; i++) {
    const [x, y, r] = tp[i] as [number, number, number];
    const s = i % 2 ? 1 : -1;
    out.push(
      sub(
        lf("second", x, y, R(x + s * (r + 14)), R(y - 8), R(r + 5), s * 4),
        0.45,
      ),
    );
  }
  return out;
}

/**
 * The settled bell: an upside-down jelly lying flat on the soil like a pad, its exumbrella face
 * down. The upper (subumbrella) face shows as a pale ellipse with four rose ring organs and radial
 * canals; the rim lobes are pressed out over the ground like small feet that grip the soil.
 */
function pad(w: number, h: number, feet: number): Prim[] {
  const out: Prim[] = [
    pa(
      "base",
      `M${-w} -10C${-w} ${-h * 0.9} ${-w * 0.5} ${-h * 1.2} 0 ${-h * 1.2}C${w * 0.5} ${-h * 1.2} ${w} ${-h * 0.9} ${w} -10Q${w * 0.6} 0 0 0Q${-w * 0.6} 0 ${-w} -10Z`,
    ),
    mk(el("second", 0, -h * 0.82, w * 0.78, h * 0.36)),
  ];
  for (const [x, y, r] of [
    [-w * 0.3, -h * 0.84, -18],
    [w * 0.3, -h * 0.84, 18],
  ] as [number, number, number][])
    out.push(mk(el("accent", R(x), R(y), 10, 6.5, r)));
  for (const x of [-0.7, -0.35, 0.35, 0.7])
    out.push(
      lw(
        `M${R(x * w * 0.5)} ${R(-h * 0.5)}Q${R(x * w * 0.9)} ${R(-h * 0.3)} ${R(x * w * 1.02)} -8`,
        0.5,
      ),
    );
  for (let i = 0; i < feet; i++) {
    const t = -1 + (2 * i) / (feet - 1);
    const x = t * w * 0.98;
    out.push(sub(el("base", R(x + t * 10), -9, 17, 8, R(t * 14)), 0.5));
    out.push(lw(`M${R(x + t * 10 - 6)} -10L${R(x + t * 10 + 6)} -3`, 0.5));
  }
  return out;
}

const cairnEyes: XY[] = [
  [-62, -24],
  [62, -24],
];
const ulucairn = form({
  id: "ulucairn",
  family,
  plan: "tentacled",
  cls: "m",
  palette: cairnPalette,
  pieces: [
    px(
      "soil",
      "tail1",
      0,
      stone,
      pa("extra", "M-120 0C-110 -12 -66 -16 0 -16C66 -16 110 -12 120 0Z"),
      sub(el("extra", -98, -9, 12, 7, -10), 0.5),
      sub(el("extra", 100, -9, 11, 7, 12), 0.5),
    ),
    px(
      "frondsF",
      "armF",
      1,
      gel,
      ...frond(
        [
          [-30, -50],
          [-62, -82],
          [-80, -112],
          [-106, -130],
          [-118, -112],
        ],
        14,
      ),
      ...frond(
        [
          [6, -54],
          [18, -100],
          [8, -140],
          [22, -178],
          [42, -184],
        ],
        14,
      ),
      ...frond(
        [
          [32, -50],
          [64, -86],
          [76, -124],
          [102, -142],
          [114, -124],
        ],
        14,
      ),
      pebble(-80, -112, 7),
      pebble(76, -124, 7),
    ),
    px("pad", "body", 3, gel, ...pad(100, 52, 6), ...eyeRings(cairnEyes, 13)),
    px(
      "frondsN",
      "armN",
      5,
      { ...gel, role: "hook" },
      ...frond(
        [
          [-14, -52],
          [-36, -94],
          [-40, -136],
          [-64, -160],
          [-82, -148],
        ],
        15,
      ),
      ...frond(
        [
          [18, -52],
          [36, -94],
          [32, -134],
          [52, -164],
          [70, -158],
        ],
        15,
      ),
      pebble(-38, -122, 7.5),
      pebble(34, -120, 7),
      pebble(10, -150, 6),
    ),
  ],
  eyes: { style: "bead", at: cairnEyes, size: 21 },
  head: [14, -40],
  mouth: [4, -64],
  center: [0, -60],
  motion: motion("sway", "slam", 0.3, 0.02),
  anatomy: ["tentacles", "noLegs", "roots"],
  k: 0.88,
  hook: "an upside-down jelly settled flat on the soil like a pad, its frilled oral arms raised as ghostly fronds with pebbles caught in them",
});

export default {
  provenance: provenance("content/families/ulubell/brief.ts", "T23d", 3),
  arts: [ulubell, ulushroud, ulucairn],
} satisfies FormArtModule;
