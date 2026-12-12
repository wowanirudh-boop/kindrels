import type { FormArtModule, PaletteSlot, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  glowRim,
  hemBand,
  hollowEyes,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  spadeClaws,
  strata,
  sub,
  tube,
  wispTrail,
} from '../../art/plans/kit';

const family = 'axomere';
type XY = [number, number];
const R = (v: number) => Math.round(v);
const P = (p: XY) => `${R(p[0])} ${R(p[1])}`;
const skin = { surface: 'glossy' } as const;

/**
 * A feathery gill stalk (the family hook): a frond curving from `root` to `tip` (bend pushes the
 * middle sideways), tapering from `w` wide, with `n` filament teeth on each side pointing tipwards.
 */
function gill(root: XY, tip: XY, w: number, n = 4, bend = 0, fill: PaletteSlot = 'accent'): Prim {
  const [x0, y0] = root;
  const [x1, y1] = tip;
  const len = Math.hypot(x1 - x0, y1 - y0) || 1;
  const cx = (x0 + x1) / 2 + (-(y1 - y0) / len) * bend;
  const cy = (y0 + y1) / 2 + ((x1 - x0) / len) * bend;
  const at = (t: number, off: number): XY => {
    const m = 1 - t;
    const qx = m * m * x0 + 2 * m * t * cx + t * t * x1;
    const qy = m * m * y0 + 2 * m * t * cy + t * t * y1;
    const tx = 2 * m * (cx - x0) + 2 * t * (x1 - cx);
    const ty = 2 * m * (cy - y0) + 2 * t * (y1 - cy);
    const tl = Math.hypot(tx, ty) || 1;
    return [qx + (-ty / tl) * off, qy + (tx / tl) * off];
  };
  const half = (t: number) => 5.8 + w * 0.6 * (1 - 0.5 * t);
  const side = (s: number) => {
    const pts: XY[] = [at(0.02, s * 6)];
    for (let i = 0; i < n; i++) {
      const t = (u: number) => (i + u) / (n + 0.5);
      pts.push(at(t(0.4), s * 5.8), at(t(0.95), s * half(t(0.95))), at(t(1), s * 5.8));
    }
    return pts;
  };
  const left = side(1);
  const right = side(-1).reverse();
  return pa(fill, `M${left.map(P).join('L')}L${P(tip)}L${right.map(P).join('L')}Z`);
}

/** The gill rachis: a fine line down the middle of a frond. */
const rachis = (root: XY, tip: XY, bend = 0) => {
  const len = Math.hypot(tip[0] - root[0], tip[1] - root[1]) || 1;
  const c: XY = [
    (root[0] + tip[0]) / 2 + (-(tip[1] - root[1]) / len) * bend,
    (root[1] + tip[1]) / 2 + ((tip[0] - root[0]) / len) * bend,
  ];
  const e: XY = [root[0] + (tip[0] - root[0]) * 0.8, root[1] + (tip[1] - root[1]) * 0.8];
  return lw(`M${P(root)}Q${P(c)} ${P(e)}`, 0.6);
};

/** Six gill stalks: three far (`far`, peeking above the head) and three near, with rachis lines. */
function crown(
  near: [XY, XY, number][],
  far: [XY, XY, number][],
  w: number,
  n = 4,
  f = 1,
  fill: PaletteSlot = 'accent',
): Prim[] {
  const sc = (g: [XY, XY, number][]) =>
    g.map(
      ([a, b, bend]) => [a, [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], bend] as [XY, XY, number],
    );
  near = sc(near);
  far = sc(far);
  return [
    ...far.map(([a, b, bend]) => gill(a, b, w, n, bend, fill)),
    ...near.map(([a, b, bend]) => sub(gill(a, b, w, n, bend, fill), 0.5)),
    ...near.map(([a, b, bend]) => rachis(a, b, bend)),
  ];
}

/**
 * A salamander leg: upper arm, forearm and a splayed hand of three digits on the ground (`dir` 1
 * faces right); `clawFill` adds digging claws.
 */
function leg(
  fill: PaletteSlot,
  hip: XY,
  knee: XY,
  ankle: XY,
  r: number,
  dir: 1 | -1 = 1,
  clawFill?: PaletteSlot,
  dl = 1,
): Prim[] {
  const [ax, ay] = ankle;
  const g = ay > -20 ? -5 : ay + 4;
  const out: Prim[] = [
    ca(fill, hip[0], hip[1], knee[0], knee[1], r, r * 0.85),
    sub(ca(fill, knee[0], knee[1], ax, ay, r * 0.85, Math.max(6, r * 0.7)), 0.5),
  ];
  const tips: XY[] = [
    [ax + dir * 20 * dl, g - 6],
    [ax + dir * 22 * dl, g + 1],
    [ax - dir * 9 * dl, g + 1],
  ];
  for (const t of tips) out.push(sub(ca(fill, ax, g - 1, t[0], Math.min(t[1], -6 * dl), 6 * dl, 6), 0.45));
  if (clawFill)
    out.push(
      ...claws(
        clawFill,
        tips.slice(0, 2).map(([x, y]) => [x, y - 1] as XY),
        12,
        dir === 1 ? 20 : 160,
        dir === 1 ? 0.3 : -0.3,
      ),
    );
  return out;
}

/** An axolotl head: broad skull, pale throat, wide smile and a nostril. */
function head(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rot = 0,
  throat: PaletteSlot = 'second',
): Prim[] {
  const s = Math.sin((rot * Math.PI) / 180);
  return [
    el('base', cx, cy, rx, ry, rot),
    sub(
      el(throat, R(cx + rx * 0.12), R(cy + ry * 0.58 + s * rx * 0.1), R(rx * 0.74), R(ry * 0.36), rot),
      0.45,
    ),
    lw(
      `M${R(cx + rx * 0.93)} ${R(cy + ry * 0.12 + s * rx)}Q${R(cx + rx * 0.55)} ${R(cy + ry * 0.62 + s * rx * 0.5)} ${R(cx + rx * 0.02)} ${R(cy + ry * 0.3)}`,
      0.9,
    ),
    ci('extra', R(cx + rx * 0.84), R(cy - ry * 0.22 + s * rx * 0.8), 6),
  ];
}

/**
 * A finned tail: the tail tube, and behind it the fin, a wider tube of the same line (`fin` units
 * of membrane above and below) whose margin carries fin rays.
 */
function finTail(pts: [number, number, number][], fin: number, top = 1.4): { tail: Prim[]; fin: Prim[] } {
  const n = pts.length;
  const [lx, ly] = pts[n - 1] as [number, number, number];
  const [px0, py0] = pts[n - 2] as [number, number, number];
  const l = Math.hypot(lx - px0, ly - py0) || 1;
  const wide = pts.map(
    ([x, y, r], i) =>
      [x, y - (fin * (top - 1) * (1 - i / n)) / 2, i === 0 ? r : r + fin * (1 - (0.35 * i) / n)] as [
        number,
        number,
        number,
      ],
  );
  const lr = (wide[n - 1] as [number, number, number])[2];
  for (const [f, rr] of [
    [1, 0.75],
    [1.6, 0.45],
    [2.1, 0],
  ] as const)
    wide.push([R(lx + ((lx - px0) / l) * fin * f), R(ly + ((ly - py0) / l) * fin * f), Math.max(3, lr * rr)]);
  const rays: Prim[] = [];
  for (let i = 1; i < n; i++) {
    const [x, y, r] = wide[i] as [number, number, number];
    rays.push(lw(`M${R(x + 3)} ${R(y - r + 2)}L${R(x + 2)} ${R(y - r + fin)}`, 0.55));
    rays.push(lw(`M${R(x - 2)} ${R(y + r - 2)}L${R(x - 2)} ${R(y + r - fin * 0.8)}`, 0.55));
  }
  return { tail: [pa('base', tube(pts))], fin: [pa('second', tube(wide)), ...rays] };
}

/* --------------------------------------------------------------------------------------------- */

const axomereTail = finTail(
  [
    [-36, -38, 20],
    [-74, -26, 14],
    [-106, -18, 9],
    [-128, -20, 6],
  ],
  12,
);

/** Shift a gill crown up into the raised head. */
const up = (g: [XY, XY, number][], dy: number) =>
  g.map(([a, b, bend]) => [[a[0], a[1] + dy], [b[0], b[1] + dy], bend] as [XY, XY, number]);

/**
 * The base: a pale, leucistic axolotl sitting up on straight forelegs with its chest and head
 * raised, alert (a psychic listener), the deep-magenta gill crown standing above it.
 */
const axomere = form({
  id: 'axomere',
  family,
  plan: 'saurian',
  cls: 's',
  palette: { base: '#F5D7E5', second: '#B9A2E4', accent: '#B42D6E', extra: '#7E4FB8' },
  surface: 'glossy',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg('base', [22, -62], [30, -36], [30, -8], 8),
      ...leg('base', [-46, -36], [-62, -24], [-58, -8], 8),
    ),
    px('fin', 'tail2', 2, { role: 'feature' }, ...axomereTail.fin),
    px('tail', 'tail1', 3, skin, ...axomereTail.tail),
    px(
      'body',
      'body',
      4,
      { ...skin, belly: { fill: 'second', depth: 0.35 } },
      el('base', -4, -50, 50, 28, -24),
    ),
    px(
      'legs',
      'legFN',
      5,
      skin,
      ...leg('base', [30, -66], [40, -38], [42, -8], 10),
      ...leg('base', [-32, -34], [-50, -22], [-44, -8], 10),
    ),
    px(
      'gills',
      'crest',
      6,
      { surface: 'gel', role: 'hook' },
      ...crown(
        up(
          [
            [[34, -92], [0, -132], 6],
            [[28, -76], [-14, -96], 4],
            [[30, -60], [-10, -58], -4],
          ],
          -30,
        ),
        up(
          [
            [[50, -100], [34, -142], 6],
            [[60, -102], [62, -146], 4],
            [[70, -100], [90, -138], -4],
          ],
          -30,
        ),
        14,
        5,
      ),
    ),
    px(
      'head',
      'head',
      7,
      {
        ...skin,
        marking: { kind: 'spots', fill: 'extra', n: 5, size: 0.08, seed: 3, area: [0, 0, 0.6, 0.45] },
      },
      ...head(62, -96, 46, 36, -3),
      sub(ci('extra', 50, -124, 7), 0.4),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [78, -108],
      [100, -110],
    ],
    size: 22,
  },
  head: [62, -96],
  mouth: [100, -86],
  center: [-6, -50],
  k: 0.86,
  dx: 19,
  motion: motion('breathe', 'pounce', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'fins'],
  hook: 'a pale axolotl sitting up alert under a crown of six deep-magenta gill stalks',
});

/** A flat-topped hexagon plate (ice facet), as a sub-part. */
const hex = (cx: number, cy: number, r: number, fill: PaletteSlot = 'second') =>
  sub(
    po(
      fill,
      ...[0, 60, 120, 180, 240, 300].flatMap((a) => [
        R(cx + r * Math.cos((a * Math.PI) / 180)),
        R(cy + r * 0.86 * Math.sin((a * Math.PI) / 180)),
      ]),
    ),
    0.5,
  );

/** A radial star of `n` points around (cx, cy). */
const star = (cx: number, cy: number, ro: number, ri: number, n: number, fill: PaletteSlot = 'second') =>
  po(
    fill,
    ...Array.from({ length: n * 2 }, (_, i) => {
      const a = (i * Math.PI) / n - Math.PI / 2;
      const rr = i % 2 ? ri : ro;
      return [R(cx + rr * Math.cos(a)), R(cy + rr * Math.sin(a))];
    }).flat(),
  );

/** Six gill stalks radiating from (cx, cy): near angles and far angles in degrees (0 right, -90 up). */
const radial = (cx: number, cy: number, r0: number, r1: number, near: number[], far: number[], bend = 4) => {
  const at = (a: number, r: number): XY => [
    cx + r * Math.cos((a * Math.PI) / 180),
    cy + r * Math.sin((a * Math.PI) / 180),
  ];
  const mk3 = (as: number[]) => as.map((a) => [at(a, r0), at(a, r1), bend] as [XY, XY, number]);
  return { near: mk3(near), far: mk3(far) };
};

/* ---- Axotarn: frost-crusted, stone-plated cave newt (ice/terra) ---------------------------- */

const tundraTail = finTail(
  [
    [-56, -56, 20],
    [-90, -38, 15],
    [-114, -32, 10],
    [-128, -42, 6],
  ],
  9,
);

const axotarn = form({
  id: 'axotarn',
  family,
  plan: 'saurian',
  cls: 'm',
  palette: { base: '#B98A9E', second: '#DDEFF5', accent: '#E0719C', extra: '#5F4E58' },
  surface: 'stone',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg('base', [30, -88], [48, -58], [46, -8], 10, 1, 'extra'),
      ...leg('base', [-50, -64], [-74, -42], [-70, -8], 10, -1, 'extra'),
    ),
    px('fin', 'tail2', 2, { role: 'feature' }, ...tundraTail.fin),
    px('tail', 'tail1', 3, {}, ...tundraTail.tail),
    px('body', 'body', 4, { belly: { fill: 'second', depth: 0.3 } }, el('base', -12, -70, 64, 30, -14)),
    px(
      'frost',
      'crest',
      5,
      { role: 'feature', surface: 'gel' },
      hex(-48, -88, 14),
      hex(-22, -98, 16),
      hex(6, -106, 16),
      hex(32, -114, 13),
      sub(po('second', -36, -50, -28, -50, -32, -30), 0.45),
      sub(po('second', -12, -46, -2, -46, -7, -24), 0.45),
      sub(po('second', 12, -52, 22, -54, 18, -34), 0.45),
    ),
    px(
      'legs',
      'legFN',
      6,
      {},
      ...leg('base', [46, -82], [68, -54], [64, -8], 12, 1, 'extra', 1.2),
      ...leg('base', [-38, -58], [-62, -36], [-54, -8], 13, -1, 'extra', 1.2),
    ),
    px(
      'gills',
      'crest',
      7,
      { surface: 'gel', role: 'hook' },
      ...crown(
        [
          [[44, -130], [8, -164], 6],
          [[40, -116], [-2, -132], 4],
          [[42, -102], [2, -98], -4],
        ],
        [
          [[58, -138], [44, -172], 6],
          [[68, -142], [72, -178], 4],
          [[78, -140], [100, -168], -4],
        ],
        14,
        5,
      ),
    ),
    px('head', 'head', 8, {}, ...head(76, -114, 42, 30, -10)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [90, -124],
      [108, -128],
    ],
    size: 21,
  },
  head: [76, -114],
  mouth: [112, -104],
  center: [-12, -70],
  k: 0.88,
  dx: 14,
  dy: -2,
  motion: motion('breathe', 'slam', 0.3, 0.02),
  anatomy: ['legs', 'tail', 'jaws', 'fins', 'claws'],
  hook: 'the gill crown, stiffened and frosted, above a stone-grey newt crusted with hexagon frost plates',
});

/* ---- Axobrawl: toad-stocky brawler with knuckle pads (fighting) ------------------------------ */

const brawlTail = finTail(
  [
    [-46, -52, 22],
    [-82, -34, 15],
    [-114, -26, 8],
  ],
  9,
);

const axobrawl = form({
  id: 'axobrawl',
  family,
  plan: 'saurian',
  cls: 'm',
  palette: { base: '#CF7389', second: '#F3D9B8', accent: '#F7A9C9', extra: '#7A2A3C' },
  surface: 'glossy',
  pieces: [
    px(
      'armF',
      'armF',
      1,
      {},
      ca('base', 26, -112, 50, -78, 15, 14),
      sub(ca('base', 50, -78, 58, -40, 17, 19), 0.5),
      sub(el('second', 62, -24, 18, 18), 0.5),
    ),
    pc('legsF', 'legFF', 1, ...leg('base', [-46, -56], [-26, -36], [-40, -8], 12, 1)),
    px('fin', 'tail2', 2, { role: 'feature' }, ...brawlTail.fin),
    px('tail', 'tail1', 3, skin, ...brawlTail.tail),
    px(
      'body',
      'body',
      4,
      {
        belly: { fill: 'second', depth: 0.32 },
        marking: { kind: 'stripes', fill: 'extra', n: 3, size: 0.1, angle: 20 },
      },
      el('base', -10, -78, 56, 44, -24),
    ),
    px('legs', 'legFN', 5, skin, ...leg('base', [-28, -52], [-6, -30], [-18, -8], 15, 1, undefined, 1.2)),
    px(
      'gills',
      'crest',
      6,
      { surface: 'gel', role: 'hook' },
      ...crown(
        [
          [[30, -150], [-18, -168], 4],
          [[26, -136], [-24, -140], 2],
          [[28, -122], [-16, -112], -4],
        ],
        [
          [[44, -164], [12, -194], 4],
          [[54, -168], [36, -202], 2],
          [[64, -168], [62, -204], -2],
        ],
        14,
        5,
      ),
    ),
    px('head', 'head', 7, skin, ...head(58, -138, 40, 30, -6)),
    px(
      'fist',
      'armN',
      8,
      { role: 'feature' },
      ca('base', 40, -106, 78, -80, 17, 15),
      sub(ca('base', 78, -80, 92, -44, 19, 24), 0.5),
      sub(el('base', 98, -24, 24, 22), 0.5),
      sub(po('second', 104, -42, 118, -36, 122, -12, 106, -4), 0.45),
      sub(ci('second', 116, -34, 6), 0.4),
      sub(ci('second', 119, -22, 6), 0.4),
      sub(ci('second', 118, -10, 6), 0.4),
      lw('M88 -20Q96 -14 104 -18', 0.7),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [72, -146],
      [92, -148],
    ],
    size: 21,
  },
  head: [58, -138],
  mouth: [96, -128],
  center: [-10, -78],
  k: 0.9,
  dx: 6,
  dy: -2,
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'fins', 'hands'],
  hook: 'the gill crown swept back like slicked hair over a stocky rose brawler with huge knuckle-padded fists',
});

/* ---- Axofen: low swamp newt with a dark leaf-blade crest and moss dapples (dark/grass) ------- */

const fenTail = finTail(
  [
    [-62, -42, 18],
    [-96, -34, 13],
    [-120, -48, 9],
    [-118, -72, 7],
    [-102, -80, 6],
  ],
  10,
);

const axofen = form({
  id: 'axofen',
  family,
  plan: 'saurian',
  cls: 'm',
  palette: { base: '#8E5A78', second: '#46663A', accent: '#EE93BA', extra: '#1F1C26' },
  surface: 'glossy',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg('base', [28, -50], [50, -64], [58, -8], 9),
      ...leg('base', [-54, -48], [-76, -60], [-82, -8], 9),
    ),
    px('fin', 'tail2', 2, { role: 'feature' }, ...fenTail.fin),
    px('tail', 'tail1', 3, skin, ...fenTail.tail),
    px(
      'body',
      'body',
      4,
      { marking: { kind: 'dapples', fill: 'second', n: 6, size: 0.2, seed: 5, area: [0, 0, 1, 0.6] } },
      el('base', -10, -46, 68, 24, 0),
    ),
    px(
      'legs',
      'legFN',
      5,
      skin,
      ...leg('base', [40, -46], [62, -62], [70, -8], 10, 1, 'extra'),
      ...leg('base', [-42, -44], [-64, -58], [-70, -8], 11, 1, 'extra'),
    ),
    px(
      'gills',
      'crest',
      6,
      { surface: 'gel', role: 'hook' },
      ...crown(
        [
          [[54, -74], [16, -102], 4],
          [[52, -62], [10, -70], 2],
          [[54, -50], [18, -40], -4],
        ],
        [
          [[66, -86], [50, -118], 4],
          [[76, -88], [80, -122], 2],
          [[86, -86], [106, -112], -4],
        ],
        14,
        5,
        0.85,
      ),
    ),
    px('head', 'head', 7, skin, ...head(84, -62, 36, 24, 6, 'accent')),
    px(
      'crest',
      'crest',
      2,
      { role: 'feature', surface: 'matte' },
      lf('second', -24, -60, -70, -96, 22, -12),
      sub(lf('second', 10, -62, -28, -112, 26, -14), 0.5),
      sub(lf('second', 44, -62, 14, -120, 28, -14), 0.5),
      lw('M40 -68Q34 -96 18 -112', 0.6),
      lw('M6 -68Q0 -94 -22 -106', 0.6),
      lw('M-26 -66Q-40 -86 -64 -92', 0.6),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [92, -68],
      [108, -68],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [84, -62],
  mouth: [114, -54],
  center: [-10, -46],
  k: 0.92,
  dx: 8,
  dy: -2,
  motion: motion('breathe', 'lunge', 0.35, 0.02),
  anatomy: ['legs', 'tail', 'jaws', 'fins'],
  hook: 'the pink gill crown on a low plum swamp newt with a dark leaf crest of hooked leaves along its spine, dappled with moss',
});

/* ---- Axoglow: floating light newt with a radial sun-halo of gills (light/psychic) ------------ */

const haloTail = finTail(
  [
    [-40, -90, 18],
    [-74, -80, 13],
    [-100, -84, 9],
    [-116, -102, 6],
  ],
  14,
  1.1,
);
const haloGills = radial(44, -142, 26, 70, [145, 180, -145], [-120, -90, -60]);

const axoglow = form({
  id: 'axoglow',
  family,
  plan: 'saurian',
  cls: 'm',
  palette: { base: '#F2B6CB', second: '#F6D27A', accent: '#D24B8E', extra: '#FFF3D2' },
  surface: 'glossy',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg('base', [20, -88], [34, -72], [26, -54], 7),
      ...leg('base', [-46, -90], [-60, -74], [-68, -60], 7),
    ),
    px('fin', 'tail2', 2, { role: 'feature' }, ...haloTail.fin),
    px('tail', 'tail1', 3, skin, ...haloTail.tail),
    px(
      'body',
      'body',
      4,
      { ...skin, belly: { fill: 'extra', depth: 0.3 } },
      el('base', -4, -98, 56, 25, -14),
      // Light: a gold lit rim along the back.
      glowRim('second', -4, -98, 56, 25, 7, 200, 325),
    ),
    px(
      'legs',
      'legFN',
      5,
      skin,
      ...leg('base', [28, -86], [42, -70], [36, -52], 8),
      ...leg('base', [-34, -88], [-48, -72], [-56, -58], 8),
    ),
    px(
      'gills',
      'crest',
      6,
      { surface: 'gel', role: 'hook' },
      star(44, -142, 54, 44, 18),
      ...crown(haloGills.near, haloGills.far, 13, 5),
    ),
    px('head', 'head', 7, skin, ...head(66, -132, 36, 27, -10)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [80, -140],
      [98, -144],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [66, -132],
  mouth: [100, -124],
  center: [-4, -98],
  k: 0.96,
  dx: 14,
  motion: motion('hover', 'swoop', 0.35, 0.04),
  anatomy: ['legs', 'tail', 'jaws', 'fins', 'floating'],
  hook: 'the gill crown spread into a full radial halo before a gold star of light points; it floats on a veil fin',
});

/* ---- Axowraith: pale ghost olm, wisp tail, no hind feet (ghost) ------------------------------ */

const wraithBody: [number, number, number][] = [
  [46, -94, 17],
  [12, -80, 20],
  [-26, -84, 19],
  [-60, -102, 15],
  [-86, -124, 11],
];

const axowraith = form({
  id: 'axowraith',
  family,
  plan: 'saurian',
  cls: 'm',
  palette: { base: '#E3C6D6', second: '#9F8DBE', accent: '#E77FA8', extra: '#6E5F8C' },
  surface: 'gel',
  pieces: [
    pc('legsF', 'legFF', 1, ...leg('base', [24, -86], [34, -72], [28, -58], 7)),
    px(
      'fin',
      'tail2',
      2,
      { role: 'feature' },
      // Ghost: the tail end and the belly fray into broad curling wisp lobes.
      wispTrail('second', [-64, -138], [-98, -108], 62, { angle: 212, lobes: 3, curl: 0.35 }),
      wispTrail('second', [-46, -94], [14, -86], 64, { angle: 100, lobes: 3, curl: -0.5 }),
    ),
    px(
      'body',
      'body',
      3,
      {},
      pa('base', tube(wraithBody)),
      // Ghost: a faded lavender hem along the underside, where the body thins into wisps.
      hemBand('second', -70, 40, -76, 30, { n: 4, h: 6 }),
      lw('M14 -96Q20 -80 12 -64', 0.6),
      lw('M-6 -98Q0 -82 -8 -66', 0.6),
      lw('M-26 -100Q-20 -84 -28 -68', 0.6),
      lw('M-46 -110Q-38 -96 -46 -82', 0.6),
    ),
    pc('legs', 'legFN', 4, ...leg('base', [36, -84], [48, -70], [44, -54], 8)),
    px(
      'gills',
      'crest',
      5,
      { role: 'hook' },
      ...crown(
        [
          [[50, -112], [16, -152], 8],
          [[46, -102], [4, -120], 6],
          [[48, -92], [8, -84], -4],
        ],
        [
          [[62, -118], [50, -160], 8],
          [[70, -120], [78, -162], 4],
          [[78, -118], [102, -152], -4],
        ],
        12,
        5,
        0.72,
      ),
    ),
    px('head', 'head', 6, {}, ...head(78, -102, 42, 20, -8)),
  ],
  eyes: hollowEyes({
    style: 'glow',
    at: [
      [92, -110],
      [108, -114],
    ],
    size: 21,
  }),
  head: [78, -102],
  mouth: [114, -96],
  center: [0, -86],
  k: 0.95,
  motion: motion('hover', 'swoop', 0.3, 0.05),
  anatomy: ['legs', 'tail', 'jaws', 'fins', 'floating'],
  hook: 'pale pink gill stalks streaming up from a long translucent olm whose tail frays into lavender wisps',
});

/* ---- Axodelve: spade-snouted burrowing mud salamander with a mud mound back (terra) ---------- */

const delveTail = finTail(
  [
    [-62, -36, 18],
    [-86, -28, 12],
    [-100, -22, 7],
  ],
  6,
);

const axodelve = form({
  id: 'axodelve',
  family,
  plan: 'saurian',
  cls: 'm',
  palette: { base: '#C8828A', second: '#D2A04E', accent: '#F4A6C6', extra: '#5A4030' },
  surface: 'glossy',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg('base', [28, -44], [46, -30], [46, -8], 10, 1, 'extra'),
      ...leg('base', [-54, -42], [-72, -30], [-70, -8], 10, -1, 'extra'),
    ),
    px('fin', 'tail2', 2, { role: 'feature' }, ...delveTail.fin),
    px('tail', 'tail1', 3, skin, ...delveTail.tail),
    px(
      'body',
      'body',
      4,
      { ...skin, belly: { fill: 'second', depth: 0.25 } },
      el('base', -8, -40, 70, 26, 0),
      // Terra: a dark soil crust caked along the belly.
      hemBand('extra', -80, 64, -24, 14, { n: 5, h: 9, jag: true }),
    ),
    px(
      'mound',
      'crest',
      5,
      { role: 'feature', surface: 'stone' },
      pa(
        'second',
        'M-74 -50Q-80 -80 -58 -86Q-54 -108 -30 -106Q-16 -126 6 -112Q34 -112 36 -88Q50 -80 44 -54Q-14 -62 -74 -50Z',
      ),
      sub(el('second', -8, -102, 18, 10, -10), 0.45),
      // Terra: packed soil strata through the mud mound.
      ...strata('extra', -70, 40, [-92, -70], 10, 6),
      lw('M-30 -96L-24 -80L-34 -66', 0.8),
      lw('M10 -100L14 -86', 0.7),
      lw('M30 -82L22 -70', 0.7),
    ),
    px(
      'legs',
      'legFN',
      6,
      skin,
      ...leg('base', [40, -40], [62, -26], [62, -8], 13, 1, undefined, 1.25),
      // Terra: broad spade claws on the digging fore-foot.
      ...spadeClaws('extra', [80, -16], 28, { n: 3, angle: 8, spread: 26 }),
      ...leg('base', [-42, -36], [-62, -24], [-56, -8], 13, -1, 'extra', 1.1),
    ),
    px(
      'gills',
      'crest',
      7,
      { surface: 'gel', role: 'hook' },
      ...crown(
        [
          [[54, -60], [24, -86], 4],
          [[50, -48], [16, -58], 2],
          [[52, -36], [20, -28], -4],
        ],
        [
          [[64, -68], [54, -98], 4],
          [[72, -70], [76, -100], 2],
          [[80, -68], [98, -92], -4],
        ],
        14,
        5,
      ),
    ),
    px(
      'head',
      'head',
      8,
      skin,
      sub(pa('base', 'M96 -64Q118 -64 130 -52Q132 -38 120 -32L98 -34Z'), 0.5),
      ...head(82, -46, 36, 22, 4),
      sub(pa('second', 'M118 -62Q128 -56 131 -48Q131 -40 124 -36Q126 -50 116 -58Z'), 0.45),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [90, -56],
      [106, -60],
    ],
    size: 21,
  },
  head: [84, -46],
  mouth: [116, -40],
  center: [-8, -40],
  k: 0.94,
  dy: -2,
  motion: motion('breathe', 'slam', 0.3, 0.02),
  anatomy: ['legs', 'tail', 'jaws', 'fins', 'claws'],
  hook: 'the gill crown, short and stiff, on a flat rose-mud salamander with a spade snout and an ochre mud mound',
});

export default {
  provenance: provenance('content/families/axomere/brief.ts', 'p16', 1),
  arts: growingStages(
    [axomere, axotarn, axobrawl, axofen, axoglow, axowraith, axodelve],
    ['axowave', 0, 1, -1, 0, 'm'],
  ),
} satisfies FormArtModule;
