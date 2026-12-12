import type { FormArt, FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import type { PieceOpts } from '../../art/plans/kit';
import {
  ca,
  ci,
  el,
  form,
  jointLeg,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'nacrab';
/**
 * Deep slate-olive river-stone shell and legs, pale mother-of-pearl rim, spots and pearls, a
 * nacre-teal sheen band (the water cue), red claw tips and palm bands.
 */
const palette = { base: '#55705F', second: '#EEE8F2', accent: '#8FD3C6', extra: '#C9573F' };
const R = Math.round;
type XY = [number, number];

/** A compact walking leg: hip under the shell, a low knee just outside the rim, a pointed foot. */
function leg(h: XY, k: XY, f: XY, r: number): Prim[] {
  const a: XY = [R(k[0] + (f[0] - k[0]) * 0.6), R(k[1] + (f[1] - k[1]) * 0.6)];
  return [
    ...jointLeg('base', [h, k, a], r, { knees: true }),
    sub(lf('base', ...a, ...f, Math.max(13, r * 1.6), f[0] > k[0] ? -2 : 2), 0.45),
  ];
}

/** The last leg: a flattened paddle-like dactyl with a pearl edge. */
const paddle = (h: XY, k: XY, t: XY, r: number): Prim[] => [
  ...jointLeg('base', [h, k], r),
  sub(lf('base', ...k, ...t, r * 3, 5), 0.45),
  sub(lf('second', R((k[0] + t[0] * 2) / 3), R((k[1] + t[1] * 2) / 3), ...t, 13, 3), 0.4),
];

interface Shell {
  c: XY;
  rx: number;
  ry: number;
  rot?: number;
  /** Mother-of-pearl spots on the dome (x, y, r). */
  spots: [number, number, number][];
}

/**
 * The carapace: a pale mother-of-pearl rim under a nacre-teal sheen band under the smooth stone
 * dome, then large pearl spots and a polish line on the dome.
 */
function carapace(o: Shell): Prim[] {
  const [cx, cy] = o.c;
  const rot = o.rot ?? 0;
  const out: Prim[] = [];
  out.push(
    el('second', cx + 3, cy + 12, o.rx + 8, o.ry - 4, rot),
    sub(el('accent', cx + 1, cy + 3, o.rx + 5, o.ry - 4, rot), 0.4),
    sub(el('base', cx - 1, cy - 9, o.rx, o.ry - 8, rot), 0.5),
    ...o.spots.map(([x, y, r]) => sub(ci('second', x, y, r), 0.4)),
    lw(
      `M${R(cx - o.rx * 0.62)} ${R(cy - o.ry * 0.2)}Q${R(cx - o.rx * 0.3)} ${R(cy - o.ry * 0.78)} ${R(cx + o.rx * 0.2)} ${R(cy - o.ry * 0.72)}`,
      0.6,
    ),
  );
  return out;
}

/** Stone lumps grown along the top of the dome (x, y, r); `pearl` sets a pearl in the lump. */
const crust = (lumps: [number, number, number, boolean?][]): Prim[] =>
  lumps.flatMap(([x, y, r, pearl]) => [
    sub(ci('base', x, y, r), 0.45),
    ...(pearl ? [sub(ci('second', x + 2, y - 1, R(r * 0.55)), 0.4)] : []),
  ]);

/** Pale battle-scar slashes across the dome (from, to, width). */
const scars = (cuts: [XY, XY, number][]): Prim[] =>
  cuts.map(([a, b, w]) => sub(lf('second', ...a, ...b, w, 2), 0.4));

/** Tall eye stalks rising from the front of the shell, each ending just under its eye. */
const stalks = (a: XY, ea: XY, b: XY, eb: XY, r = 7): Prim[] => [
  ca('base', ...a, ...ea, r, r - 1),
  ca('base', ...b, ...eb, r, r - 1),
];

/** The face under the stalks: a pale mouth plate with a smile seam between the claws. */
const face = (x: number, y: number, s = 1): Prim[] => [
  sub(el('second', x, y, R(14 * s), R(10 * s), -10), 0.45),
  lw(`M${R(x - 9 * s)} ${R(y - 1 * s)}Q${x} ${R(y + 6 * s)} ${R(x + 9 * s)} ${R(y - 3 * s)}`, 0.8),
];

/** A small open cheliped: arm to wrist, a palm along angle `a`, two red-tipped fingers. */
function nipper(sh: XY, wr: XY, s: number, a: number): Prim[] {
  const t = (a * Math.PI) / 180;
  const u: XY = [Math.cos(t), Math.sin(t)];
  const at = (f: number, g: number): XY => [
    R(wr[0] + (u[0] * f - u[1] * g) * s),
    R(wr[1] + (u[1] * f + u[0] * g) * s),
  ];
  const fin = (b: XY, e: XY, w: number, bend: number) =>
    sub(lf('base', ...b, ...e, Math.max(12, w * s), bend), 0.5);
  const tip = (b: XY, e: XY) => sub(lf('extra', ...b, ...e, 12, 0), 0.4);
  return [
    ca('base', ...sh, ...wr, Math.max(7, 8 * s), Math.max(6.5, 7 * s)),
    el('base', ...at(20, 0), 22 * s, 16 * s, a),
    fin(at(30, 8), at(62, 4), 14, -3),
    fin(at(28, -9), at(58, -16), 13, 3),
    tip(at(50, 5), at(64, 4)),
    tip(at(47, -14), at(60, -17)),
  ];
}

/** Stone surface (the generated dapples stay off: the pearl spots are drawn). */
const stone = (role: 'hook' | 'feature'): PieceOpts => ({ surface: 'stone', role });

/**
 * Rig frame fix: a small cap behind the top of each eye when the eyes are the form's highest
 * point (the frame counts an eye as `size / 2` while its outline reaches a little further).
 */
function eyeCap(a: FormArt): FormArt {
  const h = a.eyes.size / 2;
  const caps = a.eyes.at.map(([x, y]) => ci('base', x, y - h + 1, 6));
  const i = Math.max(
    0,
    a.pieces.findIndex((p) => p.bone === 'head'),
  );
  return { ...a, pieces: a.pieces.map((p, j) => (j === i ? { ...p, prims: [...p.prims, ...caps] } : p)) };
}

/**
 * Nacrab: a round juvenile river crab, a high pearl-spotted dome on short legs, big eyes on
 * raised stalks and two small claws held up.
 */
const nacrab = form({
  id: 'nacrab',
  family,
  plan: 'crustacean',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg([-24, -48], [-62, -52], [-72, -1], 8.5),
      ...leg([16, -48], [52, -52], [62, -1], 8.5),
    ),
    pc('clawF', 'armF', 2, ...nipper([42, -58], [64, -88], 0.8, -70)),
    pc('stalks', 'head', 2, ...stalks([22, -108], [22, -150], [42, -104], [47, -144])),
    px(
      'body',
      'body',
      3,
      stone('hook'),
      ...carapace({
        c: [0, -80],
        rx: 60,
        ry: 52,
        spots: [
          [-30, -104, 9],
          [-4, -118, 8],
          [-40, -78, 6],
          [18, -106, 6],
        ],
      }),
      ...face(50, -88, 0.9),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...paddle([-44, -46], [-76, -50], [-98, -28], 8),
      ...leg([-22, -40], [-48, -42], [-54, -1], 9),
      ...leg([6, -38], [26, -40], [30, -1], 9),
    ),
    pc('claw', 'armN', 5, ...nipper([50, -46], [80, -68], 0.95, -62)),
  ],
  eyes: {
    style: 'round',
    at: [
      [22, -164],
      [47, -158],
    ],
    size: 34,
    iris: 'accent',
  },
  head: [36, -138],
  mouth: [56, -86],
  center: [0, -76],
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a round slate-olive river-pebble shell with pearl spots and an iridescent pearl rim, big eyes on raised stalks',
  batch: 'ART2-C',
  dx: -8,
  k: 1.05,
});

/**
 * The boulder claw along angle `a`: a round stone palm, a worn seam, two blunt red-tipped fingers
 * with a clear gape between them.
 */
function boulder(sh: XY, wr: XY, c: XY, r: number, a: number): Prim[] {
  const t = (a * Math.PI) / 180;
  const u: XY = [Math.cos(t), Math.sin(t)];
  const at = (f: number, g: number): XY => [
    R(c[0] + (u[0] * f - u[1] * g) * r),
    R(c[1] + (u[1] * f + u[0] * g) * r),
  ];
  return [
    ca('base', ...sh, ...wr, 12, 11),
    sub(ci('base', ...wr, 14), 0.45),
    el('base', ...c, r * 1.1, r * 0.9, a),
    mk(ci('second', ...at(-0.3, -0.35), R(r * 0.2))),
    sub(lf('base', ...at(0.6, 0.42), ...at(1.8, 0.4), r * 0.6, 5), 0.5),
    sub(lf('base', ...at(0.55, -0.46), ...at(1.72, -0.5), r * 0.54, -6), 0.5),
    sub(lf('extra', ...at(1.36, 0.42), ...at(1.82, 0.4), 13, 0), 0.4),
    sub(lf('extra', ...at(1.28, -0.5), ...at(1.74, -0.5), 13, 0), 0.4),
  ];
}

/**
 * Nacrestone: a heavy, wide dome encrusted along its crown with stone lumps set with pearls,
 * low on its legs, the near claw grown into a massive boulder claw planted forward on the ground.
 */
const nacrestone = form({
  id: 'nacrestone',
  family,
  plan: 'crustacean',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg([-44, -56], [-86, -60], [-98, -2], 10),
      ...leg([10, -56], [48, -60], [58, -2], 10),
    ),
    pc('clawF', 'armF', 2, ...nipper([44, -70], [70, -86], 0.85, -30)),
    pc('stalks', 'head', 2, ...stalks([30, -126], [34, -150], [50, -120], [58, -144], 8)),
    px(
      'crust',
      'body',
      3.5,
      { surface: 'stone' },
      ...crust([
        [-70, -124, 17, true],
        [-44, -148, 19],
        [-12, -158, 21, true],
        [20, -148, 17],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      stone('hook'),
      ...carapace({
        c: [-14, -94],
        rx: 74,
        ry: 58,
        spots: [
          [-56, -100, 9],
          [20, -112, 7],
          [-30, -84, 6],
        ],
      }),
      ...face(56, -100, 0.95),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...paddle([-64, -54], [-96, -60], [-114, -38], 9.5),
      ...leg([-40, -48], [-72, -50], [-80, -2], 10.5),
      ...leg([-12, -46], [-32, -48], [-36, -2], 10.5),
    ),
    px('boulder', 'armN', 5, stone('feature'), ...boulder([30, -64], [60, -62], [84, -52], 36, -28)),
  ],
  eyes: {
    style: 'round',
    at: [
      [34, -164],
      [58, -158],
    ],
    size: 30,
    iris: 'accent',
    lid: 0.3,
    tilt: 0.2,
  },
  head: [44, -130],
  mouth: [62, -98],
  center: [-14, -90],
  motion: motion('breathe', 'slam', 0.4, 0.025),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a heavy pearl-rimmed river-stone dome crusted with pearl-set lumps, beside one massive boulder claw planted forward',
  batch: 'ART2-C',
  k: 0.87,
  dx: -10,
});

/**
 * A closed brawling chela at (x, y), fingers along angle `a`: a rounded palm with a mottled red
 * band grown into the shell, and the two fingers shut on a notched seam.
 */
function chela(x: number, y: number, r: number, a: number): Prim[] {
  const t = (a * Math.PI) / 180;
  const u: XY = [Math.cos(t), Math.sin(t)];
  const at = (f: number, g: number): XY => [x + (u[0] * f - u[1] * g) * r, y + (u[1] * f + u[0] * g) * r];
  const S = (q: XY) => `${R(q[0])} ${R(q[1])}`;
  const band: XY[] = [
    [-0.5, -0.62],
    [-0.36, -0.3],
    [-0.5, 0.05],
    [-0.4, 0.62],
    [0.02, 0.66],
    [-0.08, 0.3],
    [0.06, -0.1],
    [-0.04, -0.66],
  ];
  const L = (b: XY, e: XY, w: number, f: 'base' | 'extra' = 'base') =>
    sub(lf(f, ...b, ...e, Math.max(12, w * r), 0), 0.5);
  return [
    el('base', x, y, r * 1.05, r * 0.8, a),
    mk(pa('extra', `M${band.map((p) => S(at(...p))).join('L')}Z`)),
    L(at(0.5, 0.34), at(1.8, 0.06), 0.56),
    L(at(0.42, -0.4), at(1.74, -0.08), 0.52),
    L(at(1.4, 0.12), at(1.82, 0.05), 0.3, 'extra'),
    L(at(1.32, -0.15), at(1.76, -0.07), 0.3, 'extra'),
    lw(
      `M${S(at(0.7, -0.02))}L${S(at(1.05, -0.02))}L${S(at(1.15, 0.08))}L${S(at(1.25, -0.04))}L${S(at(1.6, -0.02))}`,
      0.7,
    ),
  ];
}

/**
 * Nacrebrawl: rears up on long braced legs, the shell tilted back and slashed with pale battle
 * scars, eyes high on long stalks; one giant red-banded fist raised high, the small claw jabbing
 * forward in guard.
 */
const nacrebrawl = form({
  id: 'nacrebrawl',
  family,
  plan: 'crustacean',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg([-34, -98], [-74, -110], [-92, -2], 9),
      ...leg([6, -98], [42, -110], [54, -2], 9),
    ),
    pc('jab', 'armF', 2, ...nipper([36, -120], [72, -126], 0.85, -20)),
    pc('stalks', 'head', 2, ...stalks([10, -164], [12, -208], [26, -160], [33, -202], 7.5)),
    px(
      'body',
      'body',
      3,
      stone('hook'),
      ...carapace({
        c: [-10, -130],
        rx: 62,
        ry: 46,
        rot: -22,
        spots: [
          [-50, -132, 8],
          [-40, -110, 6],
        ],
      }),
      ...face(40, -110, 0.9),
    ),
    px(
      'scars',
      'body',
      3.5,
      { surface: 'chitin' },
      ...scars([
        [[-34, -164], [-2, -134], 13],
        [[-20, -170], [10, -142], 13],
        [[-6, -174], [22, -148], 12],
      ]),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...paddle([-48, -94], [-86, -102], [-112, -78], 8.5),
      ...leg([-28, -90], [-62, -102], [-74, -2], 9.5),
      ...leg([-2, -88], [18, -100], [22, -2], 9.5),
      ...leg([20, -92], [52, -102], [72, -2], 9.5),
    ),
    px(
      'fist',
      'armN',
      5,
      { surface: 'chitin', role: 'feature' },
      ca('base', 34, -108, 80, -136, 12, 11),
      sub(ci('base', 80, -136, 14), 0.45),
      ...chela(96, -186, 42, -70),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [11, -222],
      [33, -216],
    ],
    size: 28,
    iris: 'accent',
  },
  head: [24, -194],
  mouth: [46, -110],
  center: [-8, -130],
  motion: motion('bob', 'lunge', 0.6, 0.035),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a pearl-rimmed river-stone shell reared up and slashed with pale battle scars, behind one giant red-banded fist raised high',
  batch: 'ART2-C',
  k: 0.88,
  dx: -2,
});

export default {
  provenance: provenance('content/families/nacrab/brief.ts', 'ART2-C', 2),
  arts: growingStages([eyeCap(nacrab), eyeCap(nacrestone), nacrebrawl], ['naclamp', 14, 0.9762, 1, 0, 'm']),
} satisfies FormArtModule;
