import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tubeBelly,
  tuft,
} from '../../art/plans/kit';

const family = 'torchkin';
/** Rust coat, cream muzzle and throat, flame-gold mane, soot hooves and vent rings. */
const palette = { base: '#D8642C', second: '#F5E1C0', accent: '#FFC23A', extra: '#3E3230' };
const mo = motion('sway', 'strike', 0.3, 0.025);
const fur = { surface: 'fur' } as const;
type P3 = [number, number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A flame tongue from (x, y), `len` long towards `ang` degrees, with a pale hot core. */
const flame = (x: number, y: number, len: number, ang: number, w: number): Prim[] => {
  const a = (ang * Math.PI) / 180;
  const tx = r1(x + Math.cos(a) * len);
  const ty = r1(y + Math.sin(a) * len);
  return [
    lf('accent', x, y, tx, ty, w, w * 0.45),
    sub(lf('second', x, y, r1(x + Math.cos(a) * len * 0.62), r1(y + Math.sin(a) * len * 0.62), w * 0.6), 0.4),
  ];
};
const mane = (f: [number, number, number, number, number][]) => f.flatMap((v) => flame(...v));

const hoofLeg = (
  hip: [number, number],
  knee: [number, number],
  ankle: [number, number],
  t: number,
  s: number,
) => limb({ hip, knee, ankle, thigh: t, shin: s, fill: 'base', foot: 'hoof', footFill: 'extra' });

/** Neck tube with a cream throat band; `glow` adds the glowing vent down the throat. */
const neck = (pts: P3[], glow = false): Prim[] => {
  const t = tubeBelly(pts, 0.42, 1);
  const out: Prim[] = [pa('base', tube(pts)), mk(pa('second', tube(t.band)))];
  if (glow) {
    const g = tubeBelly(pts, 0.3, 1);
    out.push(mk(pa('accent', tube(g.band.slice(1, -1).map(([x, y, r]): P3 => [x, y, Math.max(r, 10)])))));
    out.push(...g.scutes.slice(0, 3).map((d) => lw(d, 0.6)));
  }
  return out;
};

/** Fur flicks across the coat: short arcs over an ellipse body (cx, cy, rx, ry). */
const coat = (cx: number, cy: number, rx: number, ry: number): Prim[] =>
  [
    [-0.55, -0.35],
    [-0.15, -0.5],
    [0.25, -0.4],
    [-0.35, 0.05],
  ].map(([u = 0, v = 0]) => {
    const x = r1(cx + u * rx);
    const y = r1(cy + v * ry);
    return lw(`M${x - 9} ${y}Q${x} ${r1(y - 7)} ${x + 9} ${y + 2}`, 0.6);
  });

/** A camelid head: far ear, skull, near ear, a cream muzzle with a soot nose (`t` thickens for scale). */
const ear = (b: [number, number], e: [number, number], w: number, bend: number): Prim[] => [
  lf('base', b[0], b[1], e[0], e[1], w, bend),
  mk(lf('second', r1(b[0] + (e[0] - b[0]) * 0.2), r1(b[1] + (e[1] - b[1]) * 0.2), e[0], e[1], w * 0.6, bend)),
];
const head = (x: number, y: number, s: number, rot: number, t = 1): Prim[] => [
  ...ear([x - 4 * s, y - 14 * s], [x + 4 * s, y - 48 * s], 20 * s, 3),
  el('base', x, y, 28 * s, 18 * s, rot),
  ...muzzle('second', r1(x + 22 * s), r1(y + 8 * s), 16 * s, 12 * s, { rot }),
  sub(el('extra', r1(x + 33 * s), r1(y + 2 * s), 7 * t, 5.5 * t, rot), 0.4),
  ...ear([x - 12 * s, y - 12 * s], [x - 20 * s, y - 50 * s], 21 * s, -4),
];

/** Soot-dark armoured vent rings around the neck, with glowing slits between them. */
const vents = (rows: [number, number, number][]): Prim[] =>
  rows.flatMap(([x, y, r], i) => [
    sub(ca('extra', x - r - 3, y + 7, x + r + 3, y - 7, 9.6, 9.6), 0.5),
    ...(i < rows.length - 1
      ? [sub(ca('accent', r1(x + r * 0.1), y - 18, r1(x + r * 0.75), y - 23, 9.6, 9.6), 0.4)]
      : []),
  ]);

const torchkin = form({
  id: 'torchkin',
  family,
  plan: 'longneck',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...hoofLeg([18, -82], [22, -48], [22, -16], 10, 9),
      ...hoofLeg([-58, -84], [-64, -50], [-62, -16], 12, 9),
    ),
    px(
      'mane',
      'crest',
      2,
      { surface: 'glossy', role: 'hook' },
      ...mane([
        [16, -110, 47, -136, 19],
        [28, -136, 47, -126, 19],
        [38, -160, 47, -118, 18],
        [50, -184, 52, -106, 18],
        [62, -198, 44, -84, 18],
      ]),
    ),
    pc('tail', 'tail1', 2, lf('base', -60, -104, -84, -126, 16, 3), ...flame(-80, -122, 34, -124, 18)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.32 } },
      el('base', -12, -92, 58, 36, -4),
      ...coat(-12, -92, 58, 36),
      sub(tuft('second', [34, -96], [40, -64], 3, 26), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...hoofLeg([30, -80], [34, -48], [32, -16], 10, 10),
      ...hoofLeg([-44, -84], [-52, -48], [-46, -16], 13, 10),
    ),
    px(
      'head',
      'head',
      5,
      fur,
      ...neck([
        [28, -100, 24],
        [42, -140, 18],
        [54, -170, 16],
      ]),
      ...head(70, -184, 1.1, 18),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [70, -193],
      [84, -191],
    ],
    size: 20,
    iris: 'extra',
  },
  head: [70, -184],
  mouth: [100, -168],
  center: [-12, -92],
  motion: mo,
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a small ember mane down the back of a short neck',
  k: 0.98,
});

const LK = 0.64;
const torchlope = form({
  id: 'torchlope',
  family,
  plan: 'longneck',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...hoofLeg([24, -140], [30, -80], [26, -16], 14, 11),
      ...hoofLeg([-62, -142], [-74, -86], [-84, -16], 19, 11),
    ),
    px(
      'mane',
      'crest',
      2,
      { surface: 'glossy', role: 'hook' },
      ...mane([
        [16, -168, 70, -144, 28],
        [26, -200, 75, -134, 28],
        [36, -232, 75, -126, 28],
        [46, -262, 73, -118, 28],
        [54, -290, 68, -108, 28],
      ]),
    ),
    pc('tail', 'tail1', 2, lf('base', -72, -166, -100, -192, 20, 3), ...flame(-94, -188, 52, -128, 28)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.3 } },
      el('base', -14, -150, 72, 38, -6),
      ...coat(-14, -150, 72, 38),
      sub(tuft('second', [44, -156], [56, -112], 3, 34), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...hoofLeg([36, -138], [62, -100], [56, -56], 15, 11),
      ...hoofLeg([-48, -142], [-66, -90], [-56, -16], 20, 11),
    ),
    px(
      'head',
      'head',
      5,
      fur,
      ...neck(
        [
          [32, -160, 28],
          [46, -214, 21],
          [56, -262, 19],
          [62, -292, 19],
        ],
        true,
      ),
      ...head(80, -304, 1.4, 16, 1 / LK),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [80, -315],
      [98, -312],
    ],
    size: 29,
    iris: 'extra',
  },
  head: [80, -304],
  mouth: [118, -288],
  center: [-14, -150],
  motion: mo,
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a tall ember mane down a long neck with a glowing throat vent',
  k: LK,
  dx: 4,
});

const SK = 0.545;
const torchstack = form({
  id: 'torchstack',
  family,
  plan: 'longneck',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...hoofLeg([22, -150], [26, -84], [24, -18], 17, 12.5),
      ...hoofLeg([-72, -150], [-80, -88], [-76, -18], 22, 12.5),
    ),
    px(
      'mane',
      'crest',
      2,
      { surface: 'glossy', role: 'hook' },
      ...mane([
        [10, -176, 78, -146, 32],
        [18, -214, 81, -138, 32],
        [28, -252, 81, -130, 32],
        [38, -290, 78, -122, 32],
        [62, -352, 75, -122, 32],
        [76, -356, 83, -96, 32],
        [90, -350, 75, -66, 32],
      ]),
    ),
    pc('tail', 'tail1', 2, lf('base', -84, -168, -112, -192, 22, 3), ...flame(-106, -188, 58, -132, 32)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.3 } },
      el('base', -16, -150, 82, 46, -4),
      ...coat(-16, -150, 82, 46),
      sub(tuft('second', [52, -160], [64, -108], 4, 44), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...hoofLeg([38, -150], [44, -84], [40, -18], 18, 13),
      ...hoofLeg([-54, -152], [-64, -88], [-58, -18], 23, 13),
    ),
    px(
      'head',
      'head',
      5,
      fur,
      ...neck(
        [
          [34, -168, 34],
          [44, -236, 28],
          [54, -300, 25],
          [58, -322, 24],
        ],
        true,
      ),
      ...vents([
        [38, -206, 31],
        [43, -244, 28],
        [48, -282, 26],
        [53, -318, 25],
      ]),
      ...head(80, -336, 1.6, 14, 1 / SK),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [80, -348],
      [101, -345],
    ],
    size: 34,
    iris: 'extra',
    lid: 0.2,
  },
  head: [80, -336],
  mouth: [124, -318],
  center: [-16, -150],
  motion: motion('sway', 'strike', 0.25, 0.025),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a chimney neck in soot vent rings with a flame mane climbing into a crest',
  k: SK,
  dx: 6,
});

export default {
  provenance: provenance('content/families/torchkin/brief.ts', 'P14', 1),
  arts: [torchkin, torchlope, torchstack],
} satisfies FormArtModule;
