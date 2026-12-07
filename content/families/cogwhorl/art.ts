import type { ArtPiece, FormArtModule, Prim } from '../../../src/contracts/art';
import { ci, el, form, lw, mk, motion, pa, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'cogwhorl';
/** Brass gear-toothed shell, pale glassy teal snail body, violet glow at the coil and in the eyes, dark bronze boss. */
const palette = { base: '#C9A04C', second: '#BFE4DC', accent: '#9A5FD8', extra: '#6B4A2C' };

const r1 = (v: number) => Math.round(v * 10) / 10;
type XY = [number, number];
type T = [number, number, number];
const rad = (d: number) => (d * Math.PI) / 180;

interface ShellSpec {
  /** Coil centre of the outer whorl. */
  c: XY;
  /** Outer whorl radius. */
  r: number;
  /** Gear teeth on the outer whorl rim (count over a full turn) and their height. */
  n: number;
  h: number;
  /** Tilt in degrees (negative tips the shell back, to the left). */
  tilt: number;
  /** Inner whorls drawn inside the outer one. */
  whorls: number;
}

/**
 * A coiled land-snail shell seen from the side. The outer whorl's rim is toothed like a gear over
 * the back and top only (the aperture side, low and to the front, stays smooth); the inner whorls
 * are nested circles drawn toward the apex, and a bronze cog boss with a violet glow caps the coil.
 */
function shell(p: ShellSpec): Prim[] {
  const [cx, cy] = p.c;
  const d: number[] = [];
  const st = 360 / p.n;
  // The toothed arc runs from the lower back, over the top, to the upper front (screen angles, y down).
  const from = 150 + p.tilt;
  const to = 390 + p.tilt;
  for (let a = 0; a < 360; a += st) {
    const ang = from + a;
    const toothed = ang + st <= to;
    const pts: [number, number][] = toothed
      ? [
          [0.1, p.r],
          [0.28, p.r + p.h],
          [0.62, p.r + p.h],
          [0.8, p.r],
        ]
      : [
          [0, p.r],
          [0.5, p.r],
        ];
    for (const [f, rr] of pts)
      d.push(r1(cx + Math.cos(rad(ang + st * f)) * rr), r1(cy + Math.sin(rad(ang + st * f)) * rr));
  }
  const out: Prim[] = [po('base', ...d)];
  // Nested whorls drift toward the apex (up and back from the aperture).
  const dir = rad(-130 + p.tilt);
  let r = p.r;
  let x = cx;
  let y = cy;
  for (let i = 0; i < p.whorls; i++) {
    const nr = r * (i === 0 ? 0.66 : 0.62);
    x += Math.cos(dir) * (r - nr) * 0.82;
    y += Math.sin(dir) * (r - nr) * 0.82;
    r = nr;
    out.push(sub(ci('base', r1(x), r1(y), r1(r)), 0.55));
  }
  // The bronze cog boss at the apex, its violet core glowing through.
  const br = Math.max(10, r * 0.55);
  const bd: number[] = [];
  for (let i = 0; i < 8; i++) {
    const a0 = rad(i * 45 + 10);
    for (const [f, rr] of [
      [-0.32, br],
      [-0.14, br + 6],
      [0.14, br + 6],
      [0.32, br],
    ] as const)
      bd.push(r1(x + Math.cos(a0 + f) * rr), r1(y + Math.sin(a0 + f) * rr));
  }
  out.push(sub(po('extra', ...bd), 0.5), sub(ci('accent', r1(x), r1(y), r1(Math.max(6, br * 0.5))), 0.45));
  // Growth lines across the body whorl, near the aperture.
  for (const k of [0.25, 0.55]) {
    const a = rad(70 + p.tilt + k * 50);
    const o: XY = [cx + Math.cos(a) * (p.r - 6), cy + Math.sin(a) * (p.r - 6)];
    const i2: XY = [cx + Math.cos(a) * (p.r * 0.5), cy + Math.sin(a) * (p.r * 0.5)];
    out.push(lw(`M${r1(o[0])} ${r1(o[1])}L${r1(i2[0])} ${r1(i2[1])}`, 0.6));
  }
  return out;
}

interface Spec {
  /** Foot centre line, tail first, ending at the neck. */
  foot: T[];
  /** Head centre and radii, and its tilt. */
  head: [number, number, number, number, number];
  /** Upper (eye) tentacles: base and tip of the near and far stalk. */
  stalkN: [XY, XY, XY];
  stalkF: [XY, XY, XY];
  /** Lower feeler tentacles (near, far): base, tip. */
  feelN: [XY, XY];
  feelF: [XY, XY];
  /** Mouth line endpoints (inside the head). */
  mouth: [XY, XY, XY];
  /** Two violet spots along the foot. */
  spots: XY[];
  /** The mantle collar where the body leaves the shell. */
  mantle: [number, number, number, number, number];
  shell: ShellSpec;
  bulb: number;
}

function stalk(s: [XY, XY, XY], bulb: number, r0: number): Prim[] {
  const [a, m, b] = s;
  return [
    pa(
      'second',
      tube([
        [a[0], a[1], r0],
        [m[0], m[1], r0 - 1.5],
        [b[0], b[1], 6],
      ]),
    ),
    ci('second', b[0], b[1], bulb),
  ];
}

/** A short lower feeler: a gently drooping tapered tube with a rounded tip. */
function feeler(f: [XY, XY]): Prim[] {
  const [a, b] = f;
  const m: XY = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 3];
  return [
    pa(
      'second',
      tube([
        [a[0], a[1], 8],
        [m[0], m[1], 6.5],
        [b[0], b[1], 6],
      ]),
    ),
    ci('second', b[0], b[1], 7),
  ];
}

function snail(p: Spec): ArtPiece[] {
  const [hx, hy, hrx, hry, ha] = p.head;
  const f0 = p.foot[0] as T;
  const f1 = p.foot[1] as T;
  return [
    px('stalkF', 'armF', 1, { surface: 'gel' }, ...stalk(p.stalkF, p.bulb - 1, 8)),
    px('feelF', 'armF', 1, { surface: 'gel' }, ...feeler(p.feelF)),
    px(
      'foot',
      'body',
      2,
      { surface: 'gel' },
      pa('second', tube(p.foot)),
      lw(
        `M${r1(f0[0] + 10)} ${r1(f0[1] + 2)}Q${r1(f1[0])} ${r1(f1[1] + f1[2] * 0.45)} ${r1((p.foot[2] as T)[0])} ${r1((p.foot[2] as T)[1] + (p.foot[2] as T)[2] * 0.5)}`,
        0.6,
      ),
      ...p.spots.map((s) => mk(el('accent', s[0], s[1], 8, 6))),
      sub(el('second', ...p.mantle), 0.5),
    ),
    px('shell', 'body', 3, { surface: 'metal', role: 'hook' }, ...shell(p.shell)),
    px('stalkN', 'armN', 4, { surface: 'gel' }, ...stalk(p.stalkN, p.bulb, 9)),
    px(
      'head',
      'head',
      5,
      { surface: 'gel', role: 'feature' },
      el('second', hx, hy, hrx, hry, ha),
      lw(
        `M${r1(p.mouth[0][0])} ${r1(p.mouth[0][1])}Q${r1(p.mouth[1][0])} ${r1(p.mouth[1][1])} ${r1(p.mouth[2][0])} ${r1(p.mouth[2][1])}`,
        0.8,
      ),
    ),
    px('feelN', 'armN', 6, { surface: 'gel' }, ...feeler(p.feelN)),
  ];
}

const eyes = (p: Spec, size: number) => ({
  style: 'gentle' as const,
  at: [p.stalkF[2], p.stalkN[2]] as XY[],
  size,
  iris: 'accent' as const,
});

/** Stage 1: a small snail creeping low, its round shell upright on its back, feelers forward. */
const s1: Spec = {
  foot: [
    [-108, -9, 8],
    [-60, -14, 14],
    [-4, -20, 20],
    [48, -24, 21],
    [72, -46, 20],
  ],
  head: [80, -66, 28, 25, -10],
  stalkN: [
    [92, -80],
    [104, -108],
    [112, -130],
  ],
  stalkF: [
    [76, -84],
    [82, -112],
    [88, -134],
  ],
  feelN: [
    [100, -58],
    [120, -46],
  ],
  feelF: [
    [94, -62],
    [116, -60],
  ],
  mouth: [
    [94, -50],
    [100, -46],
    [106, -52],
  ],
  spots: [
    [-58, -16],
    [-18, -18],
  ],
  mantle: [-8, -40, 44, 14, -4],
  shell: { c: [-28, -102], r: 60, n: 16, h: 10, tilt: 0, whorls: 2 },
  bulb: 18,
};

/** Stage 2: stretched far out of the shell, the foot long, tentacles raised high, the shell tipped back. */
const s2: Spec = {
  foot: [
    [-120, -9, 8],
    [-80, -14, 14],
    [-20, -20, 20],
    [40, -24, 21],
    [80, -40, 19],
    [94, -84, 17],
  ],
  head: [96, -106, 26, 22, -40],
  stalkN: [
    [104, -122],
    [116, -170],
    [116, -208],
  ],
  stalkF: [
    [88, -124],
    [86, -172],
    [76, -200],
  ],
  feelN: [
    [112, -102],
    [124, -84],
  ],
  feelF: [
    [108, -108],
    [124, -104],
  ],
  mouth: [
    [106, -90],
    [112, -88],
    [116, -96],
  ],
  spots: [
    [10, -20],
    [50, -26],
  ],
  mantle: [-34, -36, 40, 13, -14],
  shell: { c: [-60, -92], r: 60, n: 15, h: 10, tilt: -32, whorls: 2 },
  bulb: 18,
};

/** Stage 3: a big snail reared up, the front of the foot lifted, under a large multi-whorl gear shell. */
const s3: Spec = {
  foot: [
    [-96, -10, 9],
    [-50, -17, 16],
    [-4, -23, 22],
    [30, -46, 22],
    [46, -96, 21],
    [46, -136, 20],
  ],
  head: [52, -156, 28, 25, -80],
  stalkN: [
    [64, -172],
    [90, -204],
    [108, -224],
  ],
  stalkF: [
    [46, -176],
    [42, -208],
    [30, -230],
  ],
  feelN: [
    [70, -150],
    [94, -138],
  ],
  feelF: [
    [66, -158],
    [90, -160],
  ],
  mouth: [
    [68, -140],
    [74, -136],
    [78, -144],
  ],
  spots: [
    [28, -50],
    [44, -100],
  ],
  mantle: [-4, -58, 40, 16, -30],
  shell: { c: [-36, -110], r: 70, n: 20, h: 11, tilt: -8, whorls: 3 },
  bulb: 18,
};

const cogwhorl = form({
  id: 'cogwhorl',
  family,
  k: 0.95,
  plan: 'plant',
  cls: 'xs',
  palette,
  pieces: snail(s1),
  eyes: eyes(s1, 30),
  head: [s1.head[0], s1.head[1]],
  mouth: s1.mouth[1],
  center: [-10, -70],
  motion: motion('sway', 'strike', 0.5, 0.04),
  anatomy: ['jaws', 'shell', 'noLegs', 'tentacles'],
  hook: 'a coiled brass snail shell whose outer whorl is toothed like a gear, capped by a cog boss',
});

const cogchamber = form({
  id: 'cogchamber',
  family,
  k: 0.9,
  plan: 'plant',
  cls: 's',
  palette,
  pieces: snail(s2),
  eyes: eyes(s2, 30),
  head: [s2.head[0], s2.head[1]],
  mouth: s2.mouth[1],
  center: [-10, -70],
  motion: motion('sway', 'strike', 0.45, 0.035),
  anatomy: ['jaws', 'shell', 'noLegs', 'tentacles'],
  hook: 'a gear-toothed brass snail shell tipped back while the long body stretches out and up',
});

const cogsage = form({
  id: 'cogsage',
  family,
  k: 0.9,
  plan: 'plant',
  cls: 'm',
  palette,
  pieces: snail(s3),
  eyes: eyes(s3, 30),
  head: [s3.head[0], s3.head[1]],
  mouth: s3.mouth[1],
  center: [-20, -90],
  motion: motion('sway', 'strike', 0.3, 0.025),
  anatomy: ['jaws', 'shell', 'noLegs', 'tentacles'],
  hook: 'a large multi-whorl brass snail shell with a geared rim and a glowing cog boss, over a reared-up body',
});

export default {
  provenance: provenance('content/families/cogwhorl/brief.ts', 'P02', 3),
  arts: [cogwhorl, cogchamber, cogsage],
} satisfies FormArtModule;
