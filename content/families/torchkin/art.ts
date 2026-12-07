import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  el,
  form,
  jointLeg,
  lf,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  tubeBelly,
  tuft,
} from '../../art/plans/kit';

const family = 'torchkin';
/** Rust coat, cream muzzle and throat, flame-gold mane, soot hooves and neck plates. */
const palette = { base: '#D8642C', second: '#F5E1C0', accent: '#FFC23A', extra: '#3E3230' };
const mo = motion('sway', 'strike', 0.3, 0.025);
const fur = { surface: 'fur' } as const;
type P3 = [number, number, number];
type XY = [number, number];
type F = [number, number, number, number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A flame tongue from (x, y), `len` long towards `ang` degrees, with a pale hot core. */
const flame = (x: number, y: number, len: number, ang: number, w: number): Prim[] => {
  const a = (ang * Math.PI) / 180;
  const at = (t: number) => [r1(x + Math.cos(a) * len * t), r1(y + Math.sin(a) * len * t)] as const;
  return [lf('accent', x, y, ...at(1), w, w * 0.45), sub(lf('second', x, y, ...at(0.62), w * 0.6), 0.4)];
};
const mane = (f: F[]) => f.flatMap((v) => flame(...v));

/** A jointed hoofed leg (haunch or shoulder, gaskin or forearm, slim cannon) on a soot hoof; `t` thickens for scale. */
const leg = (pts: XY[], r: number, t: number, haunch = false): Prim[] => {
  const [hx, hy] = pts[0] as XY;
  const [sx, sy] = pts[1] as XY;
  const [fx, fy] = pts[pts.length - 1] as XY;
  const w = r * 0.85;
  const top = fy - 4 * t;
  return [
    ...jointLeg('base', pts, r),
    ...(haunch ? [sub(ca('base', hx, hy, sx, sy, r * 1.7, r * 1.15), 0.5)] : []),
    sub(po('extra', fx - w, fy + 12 * t, fx - w + 1, top, fx + w + 1, top, fx + w + 4, fy + 12 * t), 0.55),
    lw(`M${r1(fx + 1)} ${r1(top + 2)}L${r1(fx + 2)} ${r1(fy + 11 * t)}`, 0.7),
  ];
};

/** Neck tube with a cream throat band; `seam` adds a glowing vent slit down the throat. */
const neck = (pts: P3[], seam?: [XY, XY, number]): Prim[] => {
  const t = tubeBelly(pts, 0.42, 1);
  const out: Prim[] = [pa('base', tube(pts)), mk(pa('second', tube(t.band)))];
  if (seam) {
    const [a, b, w] = seam;
    out.push(sub(lf('accent', a[0], a[1], b[0], b[1], w, 2), 0.5));
    out.push(
      lw(`M${a[0]} ${a[1]}Q${r1((a[0] + b[0]) / 2 + 3)} ${r1((a[1] + b[1]) / 2)} ${b[0]} ${b[1]}`, 0.6),
    );
  }
  return out;
};

/** Fur flicks across the coat: short arcs over an ellipse body (cx, cy, rx, ry). */
const coat = (cx: number, cy: number, rx: number, ry: number, s = 1): Prim[] =>
  [
    [-0.55, -0.35],
    [-0.15, -0.5],
    [0.25, -0.4],
    [-0.35, 0.05],
  ].map(([u = 0, v = 0]) => {
    const x = r1(cx + u * rx);
    const y = r1(cy + v * ry);
    return lw(`M${x - 9 * s} ${y}Q${x} ${r1(y - 7 * s)} ${x + 9 * s} ${y + 2 * s}`, 0.6);
  });

/** A camelid head: far ear, skull, near ear, a cream muzzle with a soot nose (`t` thickens for scale). */
const ear = (b: XY, e: XY, w: number, bend: number): Prim[] => [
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

/** Armoured neck scutes: soot plates on the throat side, overlapping upwards, gold glowing in each seam. */
const plates = (rows: [number, number, number][], t: number): Prim[] =>
  rows.flatMap(([x, y, r], i) => [
    sub(el('extra', x, y, r, 24 * t, -8), 0.55),
    ...(i < rows.length - 1
      ? [sub(ca('accent', x - r * 0.75, y - 17 * t, x + r * 0.8, y - 21 * t, 5.5 * t, 5.5 * t), 0.4)]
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
      ...leg(
        [
          [18, -88],
          [20, -62],
          [22, -38],
          [20, -14],
        ],
        8.5,
        1,
      ),
      ...leg(
        [
          [-60, -94],
          [-48, -64],
          [-64, -38],
          [-60, -14],
        ],
        8.5,
        1,
        true,
      ),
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
    pc('tail', 'tail1', 2, lf('base', -60, -104, -84, -126, 16, 3), ...flame(-80, -122, 44, -124, 18)),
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
      ...leg(
        [
          [30, -84],
          [32, -60],
          [34, -38],
          [34, -14],
        ],
        9,
        1,
      ),
      ...leg(
        [
          [-44, -94],
          [-32, -62],
          [-48, -38],
          [-44, -14],
        ],
        9,
        1,
        true,
      ),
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

const LK = 0.6;
const LT = 1 / LK;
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
      ...leg(
        [
          [22, -142],
          [24, -98],
          [28, -56],
          [26, -16],
        ],
        11.8,
        LT,
      ),
      ...leg(
        [
          [-64, -150],
          [-48, -102],
          [-74, -58],
          [-72, -16],
        ],
        11.8,
        LT,
        true,
      ),
    ),
    px(
      'mane',
      'crest',
      2,
      { surface: 'glossy', role: 'hook' },
      ...mane([
        [14, -168, 74, -146, 30],
        [24, -200, 78, -136, 30],
        [34, -232, 78, -126, 30],
        [44, -262, 76, -116, 30],
        [56, -292, 74, -104, 30],
        [70, -316, 70, -86, 30],
      ]),
    ),
    pc('tail', 'tail1', 2, lf('base', -72, -166, -100, -192, 20, 3), ...flame(-94, -188, 68, -128, 28)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.3 } },
      el('base', -14, -150, 72, 38, -6),
      ...coat(-14, -150, 72, 38, 1.4),
      sub(tuft('second', [44, -156], [56, -112], 3, 34), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg(
        [
          [36, -140],
          [50, -104],
          [68, -80],
          [62, -50],
        ],
        12,
        LT,
      ),
      ...leg(
        [
          [-48, -150],
          [-32, -100],
          [-58, -56],
          [-54, -16],
        ],
        12,
        LT,
        true,
      ),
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
        [[56, -172], [76, -282], 18],
      ),
      ...head(80, -304, 1.4, 16, LT),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [80, -315],
      [98, -312],
    ],
    size: 31,
    iris: 'extra',
  },
  head: [80, -304],
  mouth: [118, -288],
  center: [-14, -150],
  motion: mo,
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a tall ember mane climbing onto the head, and a glowing throat seam',
  k: LK,
  dx: 4,
});

const SK = 0.41;
const ST = 1 / SK;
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
      ...leg(
        [
          [30, -176],
          [32, -118],
          [36, -64],
          [34, -20],
        ],
        17,
        ST,
      ),
      ...leg(
        [
          [-84, -186],
          [-62, -122],
          [-94, -68],
          [-90, -20],
        ],
        17,
        ST,
        true,
      ),
    ),
    px(
      'mane',
      'crest',
      2,
      { surface: 'glossy', role: 'hook' },
      ...mane([
        [22, -230, 100, -150, 42],
        [30, -280, 104, -142, 42],
        [38, -330, 104, -134, 42],
        [46, -380, 100, -126, 42],
        [54, -430, 96, -118, 42],
        [62, -500, 100, -110, 44],
        [84, -508, 104, -88, 44],
        [104, -500, 90, -62, 42],
      ]),
    ),
    pc('tail', 'tail1', 2, lf('base', -100, -210, -136, -238, 30, 3), ...flame(-128, -234, 84, -132, 42)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.3 } },
      el('base', -20, -196, 100, 60, -4),
      sub(el('base', 52, -190, 54, 64, -10), 0.5),
      ...coat(-30, -196, 90, 60, 2),
      sub(tuft('second', [70, -196], [84, -126], 4, 60), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg(
        [
          [52, -176],
          [54, -118],
          [58, -64],
          [56, -20],
        ],
        18,
        ST,
      ),
      ...leg(
        [
          [-62, -190],
          [-40, -124],
          [-72, -68],
          [-68, -20],
        ],
        18,
        ST,
        true,
      ),
    ),
    px(
      'head',
      'head',
      5,
      fur,
      ...neck([
        [44, -200, 48],
        [52, -300, 38],
        [60, -400, 34],
        [68, -470, 32],
      ]),
      ...plates(
        [
          [66, -236, 40],
          [70, -284, 36],
          [74, -332, 33],
          [78, -380, 31],
          [82, -428, 29],
        ],
        ST,
      ),
      ...head(92, -494, 2.0, 14, ST),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [92, -508],
      [118, -504],
    ],
    size: 44,
    iris: 'extra',
    lid: 0.2,
  },
  head: [92, -494],
  mouth: [148, -470],
  center: [-20, -196],
  motion: motion('sway', 'strike', 0.25, 0.025),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a chimney neck of soot scute plates with gold glowing seams, the mane climbing into a flame crest',
  k: SK,
  dx: 2,
});

export default {
  provenance: provenance('content/families/torchkin/brief.ts', 'P14', 1),
  arts: [torchkin, torchlope, torchstack],
} satisfies FormArtModule;
