import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  jointLeg,
  lf,
  mk,
  motion,
  pc,
  po,
  provenance,
  px,
  scarBrow,
  sub,
  wraps,
} from '../../art/plans/kit';

const family = 'pugstilt';
/** Brick-red chitin, sand-tan wraps and mouthparts, sea-teal gill paddles, deep maroon spines and fingers. */
const palette = {
  base: '#C8453A',
  second: '#F2D0A4',
  accent: '#2FA39B',
  extra: '#6E2236',
};
const shell = { surface: 'chitin' } as const;
type XY = [number, number];
const r = (v: number) => Math.round(v * 10) / 10;
const deg = (a: XY, b: XY) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;

/**
 * The body: one thick segment per pair of joints (an ellipse along the segment, `w` half-thick),
 * each later one overlapping the one before with a seam, so the joints read as a few broad bands.
 */
function segments(pts: XY[], w: number[]): Prim[] {
  const out: Prim[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i] as XY;
    const [bx, by] = pts[i + 1] as XY;
    const len = Math.hypot(bx - ax, by - ay);
    const s = el(
      'base',
      r((ax + bx) / 2),
      r((ay + by) / 2),
      r(len / 2 + 6),
      w[i] ?? 14,
      r(deg([ax, ay], [bx, by])),
    );
    out.push(i === 0 ? s : sub(s, 0.5));
  }
  return out;
}

/** A row of maroon dorsal spines: each a leaf from a point on the back, `len` long along `ang`. */
const spines = (pts: [XY, number, number][], w = 20) =>
  pts.map(([[x, y], len, ang]) => {
    const a = (ang * Math.PI) / 180;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    return sub(
      po(
        'base',
        r(x + s * w * 0.5),
        r(y - c * w * 0.5),
        r(x + c * len),
        r(y + s * len),
        r(x - s * w * 0.5),
        r(y + c * w * 0.5),
      ),
      0.45,
    );
  });

/**
 * The great grasping claw (gnathopod) held up in a boxer's guard: an upper arm from the shoulder
 * down to the elbow, a broad red palm rising from the elbow to the wrist, a maroon hooked finger
 * folded back down along its front edge (a jack-knife claw), and tan wraps around the palm base.
 * `club` swells the palm head into a heavy knob (the last stage).
 */
function gnathopod(
  sh: XY,
  elb: XY,
  wr: XY,
  armR: number,
  palm: number,
  o: { wrap?: number; club?: boolean } = {},
) {
  const len = Math.hypot(wr[0] - elb[0], wr[1] - elb[1]);
  const u: XY = [(wr[0] - elb[0]) / len, (wr[1] - elb[1]) / len];
  // The grasping edge faces forward (+x side of the rising palm).
  const n: XY = u[1] < 0 ? [-u[1], u[0]] : [u[1], -u[0]];
  const at = (f: number, off: number): XY => [
    r(elb[0] + u[0] * len * f + n[0] * off),
    r(elb[1] + u[1] * len * f + n[1] * off),
  ];
  const mid = at(0.55, 0);
  const tip = at(0.26, palm * 0.72);
  const out: Prim[] = [
    ca('base', sh[0], sh[1], elb[0], elb[1], armR, r(armR * 0.9)),
    sub(ci('base', elb[0], elb[1], r(armR * 1.1)), 0.45),
    sub(el('base', mid[0], mid[1], r(len * 0.55 + 4), r(palm / 2), r(deg(elb, wr))), 0.55),
  ];
  if (o.club) {
    const k = at(0.88, -palm * 0.05);
    out.push(sub(ci('base', k[0], k[1], r(palm * 0.5)), 0.5));
  }
  if (o.wrap)
    out.push(...wraps('second', elb, wr, r(palm * 0.45), { n: o.wrap, from: 0.12, to: 0.4, band: 12 }));
  out.push(sub(lf('extra', wr[0], wr[1], tip[0], tip[1], Math.max(14, palm * 0.36), -palm * 0.2), 0.45));
  return out;
}

/** A hooked hind leg planted on the ground: hip, knee, foot, with a maroon hook. */
const grip = (pts: XY[], rad: number) => jointLeg('base', pts, rad, { hook: 'extra', knees: true });

interface Shrimp {
  id: 'pugstilt' | 'pugstrike' | 'pugmauler';
  cls: 's' | 'm' | 'l';
  /** Body joints from the hips up to the neck, and each segment's half-thickness. */
  body: XY[];
  w: number[];
  head: XY;
  hrx: number;
  hry: number;
  eye: XY;
  eyeF: XY;
  eyeSize: number;
  /** Antennae: upper pair (red, long) and lower pair (tan) points after the base. */
  ant: [XY[], XY[]];
  near: [XY, XY, XY, number, number];
  far: [XY, XY, XY, number, number];
  wrap: number;
  club?: boolean;
  legsF: XY[][];
  legsN: XY[][];
  legR: number;
  gills: [number, number, number, number][];
  dorsal?: [XY, number, number][];
  crest?: [XY, XY, number];
  plates?: number[][];
  eyes: 'round' | 'keen' | 'stern';
  lid?: number;
  tilt?: number;
  scar: boolean;
  motion: ReturnType<typeof motion>;
  hook: string;
  k?: number;
  dx?: number;
  dy?: number;
}

function shrimp(o: Shrimp) {
  const [hx, hy] = o.head;
  const ab: XY = [r(hx + o.hrx * 0.25), r(hy - o.hry * 0.8)];
  const ab2: XY = [r(hx + o.hrx * 0.7), r(hy - o.hry * 0.35)];
  const eR = o.eyeSize / 2;
  return form({
    id: o.id,
    family,
    plan: 'crustacean',
    cls: o.cls,
    palette,
    surface: 'chitin',
    pieces: [
      pc('legsF', 'legBF', 1, ...o.legsF.flatMap((l) => grip(l, o.legR * 0.9))),
      pc('clawF', 'armF', 2, ...gnathopod(...o.far, { wrap: Math.max(1, o.wrap - 1), club: o.club })),
      ...(o.crest
        ? [pc('crest', 'crest', 3, sub(lf('extra', ...o.crest[0], ...o.crest[1], o.crest[2], -6), 0.45))]
        : []),
      ...(o.dorsal ? [px('spines', 'body', 3, shell, ...spines(o.dorsal))] : []),
      px(
        'body',
        'body',
        4,
        shell,
        ...segments(o.body, o.w),
        ...o.gills.map(([x, y, s, rot]) => sub(el('accent', x, y, r(s * 0.62), s, rot), 0.45)),
      ),
      ...(o.plates ? [pc('plates', 'body', 4.5, ...o.plates.map((p) => sub(po('extra', ...p), 0.45)))] : []),
      pc('legs', 'legBN', 5, ...o.legsN.flatMap((l) => grip(l, o.legR))),
      px(
        'head',
        'head',
        6,
        shell,
        ...jointLeg('base', [ab, ...o.ant[0]], 8),
        ...jointLeg('second', [ab2, ...o.ant[1]], 8),
        el('base', hx, hy, o.hrx, o.hry, -12),
        mk(el('second', r(hx + o.hrx * 0.5), r(hy + o.hry * 0.75), r(o.hrx * 0.62), r(o.hry * 0.45), -12)),
        sub(
          lf(
            'second',
            r(hx + o.hrx * 0.7),
            r(hy + o.hry * 0.6),
            r(hx + o.hrx * 1.12),
            r(hy + o.hry * 1.05),
            14,
            3,
          ),
          0.45,
        ),
        sub(
          ca(
            'base',
            r(o.eye[0] - eR * 1.1),
            r(o.eye[1] - eR * 1.25),
            r(o.eye[0] + eR * 1.3),
            r(o.eye[1] - eR * 0.75),
            8,
            6.5,
          ),
          0.45,
        ),
        ...(o.scar ? scarBrow('extra', o.eye, eR * 0.85).slice(1) : []),
      ),
      px('claw', 'armN', 7, { role: 'hook' }, ...gnathopod(...o.near, { wrap: o.wrap, club: o.club })),
    ],
    eyes: {
      style: o.eyes,
      at: [o.eyeF, o.eye],
      size: o.eyeSize,
      iris: 'extra',
      ...(o.lid ? { lid: o.lid, tilt: o.tilt ?? 0 } : {}),
    },
    head: o.head,
    mouth: [r(hx + o.hrx), r(hy + o.hry * 0.6)],
    center: o.body[1] as XY,
    k: o.k ?? 1,
    dx: o.dx ?? 0,
    dy: o.dy ?? 0,
    motion: o.motion,
    anatomy: ['claws', 'legs', 'shell'],
    hook: o.hook,
    batch: 'ART2-C',
  });
}

/**
 * Pugstilt: a squat young skeleton shrimp standing hunched on its hooked hind legs, a big round
 * head with large eyes, three thick segments curled forward and both claws up in a boxer's guard.
 */
const pugstilt = shrimp({
  id: 'pugstilt',
  cls: 's',
  body: [
    [-30, -46],
    [-30, -80],
    [-14, -106],
    [8, -118],
  ],
  w: [20, 18, 16],
  head: [32, -132],
  hrx: 30,
  hry: 26,
  eye: [36, -138],
  eyeF: [54, -142],
  eyeSize: 30,
  ant: [
    [
      [62, -172],
      [106, -184],
    ],
    [
      [84, -150],
      [116, -144],
    ],
  ],
  near: [[12, -104], [30, -62], [66, -92], 10, 32],
  far: [[20, -110], [64, -84], [108, -100], 9, 27],
  wrap: 2,
  legsF: [
    [
      [-26, -48],
      [-56, -40],
      [-60, -7],
    ],
    [
      [-16, -46],
      [4, -36],
      [10, -7],
    ],
  ],
  legsN: [
    [
      [-28, -44],
      [-48, -30],
      [-44, -7],
    ],
    [
      [-18, -42],
      [-6, -28],
      [-12, -7],
    ],
  ],
  legR: 9,
  gills: [[-10, -90, 15, -15]],
  eyes: 'round',
  scar: false,
  k: 1.05,
  dx: -6,
  motion: motion('sway', 'strike', 0.5, 0.04),
  hook: 'a squat upright skeleton shrimp with a big round head and two jack-knife claws up in a guard',
});

/**
 * Pugstrike: tall and upright, a row of maroon dorsal spines and a swept head crest, the claws
 * grown long with taped palms, one held high and one forward in a full guard.
 */
const pugstrike = shrimp({
  id: 'pugstrike',
  cls: 'm',
  body: [
    [-20, -50],
    [-16, -96],
    [-8, -140],
    [8, -172],
  ],
  w: [18, 17, 15],
  head: [30, -188],
  hrx: 30,
  hry: 25,
  eye: [32, -194],
  eyeF: [51, -198],
  eyeSize: 34,
  ant: [
    [
      [46, -232],
      [84, -248],
    ],
    [
      [78, -214],
      [106, -208],
    ],
  ],
  near: [[12, -160], [28, -106], [62, -152], 11, 38],
  far: [[20, -166], [82, -146], [112, -198], 10, 32],
  wrap: 3,
  legsF: [
    [
      [-24, -48],
      [-58, -40],
      [-66, -7],
    ],
    [
      [-14, -46],
      [8, -36],
      [16, -7],
    ],
  ],
  legsN: [
    [
      [-26, -44],
      [-48, -30],
      [-46, -7],
    ],
    [
      [-16, -42],
      [-2, -28],
      [-6, -7],
    ],
  ],
  legR: 9.5,
  gills: [
    [-6, -98, 16, -10],
    [2, -136, 14, -20],
  ],
  dorsal: [
    [[-26, -82], 34, -165],
    [[-20, -120], 34, -155],
    [[-8, -152], 30, -140],
  ],
  crest: [[16, -204], [-30, -222], 22],
  eyes: 'round',
  lid: 0.2,
  tilt: 0.3,
  scar: true,
  k: 0.92,
  dx: -6,
  motion: motion('sway', 'strike', 0.45, 0.04),
  hook: 'a tall upright skeleton shrimp with a spined back and head crest, two big taped jack-knife claws in a full guard',
});

/**
 * Pugmauler: lunges low and wide on splayed hind legs, the body slanting forward under maroon
 * armour plates and spines, the claws grown into huge club-palmed forearms with heavy wraps.
 */
const pugmauler = shrimp({
  id: 'pugmauler',
  cls: 'l',
  body: [
    [-50, -54],
    [-26, -90],
    [6, -114],
    [38, -126],
  ],
  w: [24, 22, 19],
  head: [62, -132],
  hrx: 33,
  hry: 27,
  eye: [64, -138],
  eyeF: [84, -142],
  eyeSize: 36,
  ant: [
    [
      [80, -174],
      [112, -186],
    ],
    [
      [104, -156],
      [130, -150],
    ],
  ],
  near: [[30, -100], [64, -50], [110, -76], 15, 52],
  far: [[48, -118], [104, -104], [136, -140], 13, 44],
  wrap: 3,
  club: true,
  legsF: [
    [
      [-58, -52],
      [-104, -50],
      [-116, -7],
    ],
    [
      [-40, -52],
      [-4, -46],
      [14, -7],
    ],
  ],
  legsN: [
    [
      [-60, -48],
      [-88, -34],
      [-90, -7],
    ],
    [
      [-46, -44],
      [-24, -30],
      [-20, -7],
    ],
  ],
  legR: 11,
  gills: [[-30, -82, 17, 30]],
  dorsal: [
    [[-56, -78], 40, -145],
    [[-30, -108], 40, -125],
    [[2, -128], 36, -110],
  ],
  crest: [[52, -152], [10, -178], 24],
  plates: [
    [-62, -70, -46, -100, -24, -108, -20, -84],
    [-26, -104, -2, -128, 22, -134, 18, -110],
    [20, -128, 40, -146, 58, -150, 50, -126],
  ],
  eyes: 'round',
  lid: 0.35,
  tilt: 0.5,
  scar: true,
  k: 0.84,
  dx: -8,
  dy: -3,
  motion: motion('sway', 'slam', 0.4, 0.04),
  hook: 'huge club-palmed jack-knife forearms on an armour-plated skeleton shrimp lunging low and wide',
});

export default {
  provenance: provenance('content/families/pugstilt/brief.ts', 'ART2-C', 4),
  arts: [pugstilt, pugstrike, pugmauler],
} satisfies FormArtModule;
