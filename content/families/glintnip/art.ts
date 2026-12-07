import type { FormArtModule } from '../../../src/contracts/art';
import { ca, el, form, jointLeg, lf, ln, lw, motion, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'glintnip';
/** Steel blue-silver shell, deep navy underside and far legs, aqua claw tips, white salt crust. */
const palette = { base: '#8EA7BF', second: '#27385E', accent: '#3FD2C8', extra: '#F3F5EF' };
const shell = { surface: 'chitin', belly: { fill: 'second', depth: 0.24 } } as const;
type S = 'base' | 'second';
type XY = [number, number];
const R = (v: number) => Math.round(v);

/** Three walking legs on one side (`side` 1 near/right, -1 far/left): high knees, splayed tips. */
function legs(fill: S, side: 1 | -1, cy: number, rx: number, ry: number, r: number) {
  const out = [];
  for (let i = 0; i < 3; i++) {
    const pts: XY[] = [
      [R(side * (rx * 0.5 + i * 6)), R(cy + ry * 0.2)],
      [R(side * (rx * 1.0 + 26 - i * 12)), R(cy - ry * 0.55 + i * 14)],
      [R(side * (rx * 1.16 + 32 - i * 18)), R(cy + ry * 0.7 + i * 8)],
      [R(side * (rx * 1.1 + 34 - i * 26)), -R(r * 0.8) - 1],
    ];
    out.push(...jointLeg(fill, pts, R(r * (1 - i * 0.08))));
  }
  return out;
}

/** A chela: arm segments from the shoulder, a palm, a fixed finger and a hinged finger with an aqua tip. */
function chela(fill: S, sh: XY, elb: XY, p: XY, s: number, ang: number, side: 1 | -1) {
  const a = (ang * Math.PI) / 180;
  const u: XY = [Math.cos(a), Math.sin(a)];
  const n: XY = [-u[1] * side, u[0] * side];
  const at = (l: number, o: number): XY => [R(p[0] + u[0] * l + n[0] * o), R(p[1] + u[1] * l + n[1] * o)];
  const f0 = at(18 * s, 7 * s);
  const f1 = at(62 * s, 4 * s);
  const m0 = at(16 * s, -8 * s);
  const m1 = at(54 * s, -24 * s);
  const t0 = at(46 * s, 6 * s);
  return [
    ca(fill, sh[0], sh[1], elb[0], elb[1], R(9 * s), R(8 * s)),
    sub(ca(fill, elb[0], elb[1], ...at(-14 * s, 0), R(9 * s), R(10 * s)), 0.45),
    lf(fill, ...f0, ...f1, R(19 * s), side * 3),
    sub(lf('accent', ...t0, ...f1, 13, 0), 0.4),
    lf(fill, ...m0, ...m1, R(17 * s), -side * 6),
    sub(el(fill, ...at(2 * s, 0), R(24 * s), R(17 * s), ang), 0.5),
    lw(`M${at(4 * s, 14 * s).join(' ')}Q${at(-4 * s, 0).join(' ')} ${at(4 * s, -14 * s).join(' ')}`, 0.6),
  ];
}

/** A mirror plate standing on the carapace: a bevelled steel slab with a salt glint band. */
const plate = (x: number, y: number, w: number, h: number, lean = 0) => [
  sub(
    po(
      'base',
      x - w / 2,
      y,
      x - w / 2 + lean,
      y - h + 6,
      x + lean,
      y - h,
      x + w / 2 + lean,
      y - h + 6,
      x + w / 2,
      y,
    ),
    0.5,
  ),
  sub(
    po(
      'extra',
      R(x - w * 0.22),
      R(y - h * 0.3),
      R(x - w * 0.22 + lean),
      R(y - h * 0.82),
      R(x + 3 + lean),
      R(y - h * 0.92),
      R(x + 3),
      R(y - h * 0.4),
    ),
    0.35,
  ),
  lw(`M${R(x + lean * 0.5)} ${y - 4}L${R(x + lean)} ${y - h + 4}`, 0.6),
];

/** Eye stalks rising from the front of the carapace. */
const stalks = (a: XY, b: XY, y: number) => [
  ca('base', a[0], y, a[0] - 2, a[1], 7, 7),
  ca('base', b[0], y, b[0] + 2, b[1], 7, 7),
];

/** The carapace: a wide oval with the H-shaped groove of a crab shell and small mouthparts. */
const carapace = (cx: number, cy: number, rx: number, ry: number) => [
  el('base', cx, cy, rx, ry),
  lw(
    `M${R(cx - rx * 0.6)} ${R(cy - ry * 0.2)}Q${R(cx - rx * 0.25)} ${R(cy + ry * 0.05)} ${R(cx - rx * 0.1)} ${R(cy - ry * 0.45)}`,
    0.7,
  ),
  lw(
    `M${R(cx + rx * 0.6)} ${R(cy - ry * 0.2)}Q${R(cx + rx * 0.25)} ${R(cy + ry * 0.05)} ${R(cx + rx * 0.1)} ${R(cy - ry * 0.45)}`,
    0.7,
  ),
  lw(`M${R(cx - rx * 0.15)} ${R(cy + ry * 0.05)}L${R(cx + rx * 0.15)} ${R(cy + ry * 0.05)}`, 0.7),
  ln(`M${R(cx - 8)} ${R(cy + ry * 0.72)}L${R(cx)} ${R(cy + ry * 0.82)}L${R(cx + 8)} ${R(cy + ry * 0.72)}`),
];

/** A rampart footing joining the mirror plates into one wall. */
const wall = (x0: number, x1: number, y: number) => [
  sub(po('base', x0, y + 6, x0 + 6, y - 14, x1 - 6, y - 14, x1, y + 6), 0.5),
  lw(`M${x0 + 10} ${y - 4}L${x1 - 10} ${y - 4}`, 0.6),
];

type Plate = [number, number, number, number, number];
interface Crab {
  id: string;
  cls: 's' | 'm' | 'l';
  cy: number;
  rx: number;
  ry: number;
  leg: number;
  near: [XY, number, number];
  far: [XY, number, number];
  plates: Plate[];
  k: number;
  hook: string;
  eye: number;
}

function crab(c: Crab) {
  const { cy, rx, ry } = c;
  const top = cy - ry;
  const ex: XY = [R(-rx * 0.2), R(rx * 0.32)];
  const [np, ns, na] = c.near;
  const [fp, fs, fa] = c.far;
  return form({
    id: c.id,
    family,
    plan: 'crustacean',
    cls: c.cls,
    palette,
    batch: 'P05',
    surface: 'chitin',
    pieces: [
      pc('legsF', 'legBF', 1, ...legs('base', -1, cy, rx, ry, c.leg)),
      pc(
        'clawF',
        'armF',
        2,
        ...chela('base', [R(-rx * 0.9), cy], [R(fp[0] * 1.02), R(cy - ry * 0.3)], fp, fs, fa, -1),
      ),
      px(
        'plates',
        'crest',
        3,
        { surface: 'metal', role: 'hook' },
        ...c.plates.flatMap((p) => plate(...p)),
        ...(c.plates.length > 4 ? wall(-74, 74, top + 14) : []),
      ),
      px('body', 'body', 4, shell, ...carapace(0, cy, rx, ry)),
      pc('legs', 'legBN', 5, ...legs('base', 1, cy, rx, ry, c.leg + 1)),
      pc(
        'claw',
        'armN',
        6,
        ...chela('base', [R(rx * 0.9), cy + 4], [R(np[0] * 1.02), R(cy - ry * 0.2)], np, ns, na, 1),
      ),
      pc('head', 'head', 7, ...stalks([ex[0], top - 22], [ex[1], top - 20], R(cy - ry * 0.4))),
    ],
    eyes: {
      style: 'bead',
      at: [
        [ex[0] - 2, top - 26],
        [ex[1] + 2, top - 24],
      ],
      size: c.eye,
      iris: 'accent',
    },
    head: [R((ex[0] + ex[1]) / 2), top - 10],
    mouth: [0, R(cy + ry * 0.7)],
    center: [0, cy],
    motion: motion('breathe', 'strike', 0.5, 0.03),
    anatomy: ['claws', 'legs', 'shell'],
    hook: c.hook,
    k: c.k,
  });
}

const glintnip = crab({
  id: 'glintnip',
  cls: 's',
  cy: -66,
  rx: 58,
  ry: 32,
  leg: 8,
  near: [[86, -120], 0.85, -100],
  far: [[-84, -116], 0.75, -80],
  plates: [
    [-22, -90, 30, 46, -4],
    [14, -92, 26, 38, 4],
  ],
  k: 1,
  eye: 20,
  hook: 'two small mirror-bright salt plates standing up on the carapace',
});

const glintclaw = crab({
  id: 'glintclaw',
  cls: 'm',
  cy: -76,
  rx: 64,
  ry: 36,
  leg: 9,
  near: [[96, -140], 1.5, -104],
  far: [[-90, -128], 0.75, -80],
  plates: [
    [-40, -100, 28, 50, -6],
    [-6, -108, 32, 64, 0],
    [28, -104, 26, 48, 6],
  ],
  k: 0.9,
  eye: 21,
  hook: 'three taller mirror plates and one oversized shear claw held high',
});

const glintbastion = crab({
  id: 'glintbastion',
  cls: 'l',
  cy: -86,
  rx: 74,
  ry: 42,
  leg: 11,
  near: [[106, -148], 1.25, -104],
  far: [[-104, -146], 1.2, -76],
  plates: [
    [-62, -104, 28, 46, -4],
    [-32, -114, 30, 70, -2],
    [0, -118, 32, 54, 0],
    [32, -114, 30, 70, 2],
    [62, -104, 28, 46, 4],
  ],
  k: 0.8,
  eye: 24,
  hook: 'a crenellated rampart of mirror plates and two great shear claws',
});

export default {
  provenance: provenance('content/families/glintnip/brief.ts', 'P05', 1),
  arts: [glintnip, glintclaw, glintbastion],
} satisfies FormArtModule;
