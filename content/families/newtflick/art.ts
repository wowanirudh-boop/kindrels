import type { FormArtModule } from '../../../src/contracts/art';
import { el, form, limb, lw, motion, pa, pc, provenance, px, tube } from '../../art/plans/kit';

const family = 'newtflick';
/** Pale periwinkle skin, dusk-periwinkle fins and speckles, mist-cyan gill fronds, moon-white belly. */
const palette = { base: '#C9D4F6', second: '#6E76C2', accent: '#5CCFE6', extra: '#F4F3FF' };
type XY = [number, number];
type T = [number, number, number][];
type Plume = [XY, XY, XY, number];
const r = Math.round;
const mat = { surface: 'matte' } as const;

/**
 * A gill frond: a feathery plume along a curve from `a` (root) through `c` to `b`, half-width `w`
 * tapering to the tip, its edges combed into `n` filaments a side that sweep back like mist.
 */
function plume([a, c, b, w]: Plume, n = 5, rachis = true) {
  const at = (t: number) => {
    const m = 1 - t;
    const tx = 2 * m * (c[0] - a[0]) + 2 * t * (b[0] - c[0]);
    const ty = 2 * m * (c[1] - a[1]) + 2 * t * (b[1] - c[1]);
    const l = Math.hypot(tx, ty) || 1;
    return {
      x: m * m * a[0] + 2 * m * t * c[0] + t * t * b[0],
      y: m * m * a[1] + 2 * m * t * c[1] + t * t * b[1],
      ux: tx / l,
      uy: ty / l,
    };
  };
  const P = (x: number, y: number) => `${r(x)} ${r(y)}`;
  // Per filament: its notch, the bulge control of its outer edge and its swept-back tip.
  const side = (sg: number) => {
    const f: { n: string; c: string; t: string }[] = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const p = at(t);
      const hw = w * (1 - 0.55 * t);
      const q = at(Math.max(0, t - 0.5 / n));
      const qw = hw * 0.4 * sg;
      const tx = p.x - p.uy * hw * sg - p.ux * hw * 0.7;
      const ty = p.y + p.ux * hw * sg - p.uy * hw * 0.7;
      const nx = q.x - q.uy * qw;
      const ny = q.y + q.ux * qw;
      f.push({
        n: P(nx, ny),
        c: P(
          (tx + nx) / 2 - p.uy * hw * 0.5 * sg + p.ux * hw * 0.3,
          (ty + ny) / 2 + p.ux * hw * 0.5 * sg + p.uy * hw * 0.3,
        ),
        t: P(tx, ty),
      });
    }
    return f;
  };
  const up = side(1);
  const dn = side(-1);
  const tip = at(1);
  let d = `M${P(...a)}`;
  for (const f of up) d += `L${f.n}Q${f.c} ${f.t}`;
  d += `L${P(tip.x + tip.ux * w * 0.9, tip.y + tip.uy * w * 0.9)}`;
  for (const f of dn.reverse()) d += `L${f.t}Q${f.c} ${f.n}`;
  const out = [pa('accent', `${d}Z`)];
  const m = at(0.8);
  if (rachis) out.push(lw(`M${P(...a)}Q${P(...c)} ${P(m.x, m.y)}`, 0.6));
  return out;
}

/** A sprawling newt leg ending in a soft four-fingered hand. */
const leg = ([hip, knee, ankle, t]: [XY, XY, XY, number], fill: 'base' | 'second' = 'base') =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: Math.max(11.5, t * 0.7),
    fill,
    foot: 'paw',
    toes: 4,
    footLen: t * 2.6,
  });

/** Ray seams across the fin, above and below the tail, at the given tail points. */
const rays = (tail: T, fin: T, idx: number[]) =>
  idx.flatMap((i) => {
    const [x, y, rt] = tail[i] as [number, number, number];
    const rf = (fin[i] as [number, number, number])[2];
    return [
      lw(`M${x} ${r(y - rt)}L${x - 6} ${r(y - rf + 5)}`, 0.6),
      lw(`M${x} ${r(y + rt)}L${x - 6} ${r(y + rf - 5)}`, 0.6),
    ];
  });

interface NewtSpec {
  id: string;
  cls: 'xs' | 'm' | 'l';
  body: [number, number, number, number, number];
  head: [number, number, number, number, number];
  tail: T;
  fin: T;
  finRays: number[];
  gills: Plume[];
  gillsFar: Plume[];
  legsN: [XY, XY, XY, number][];
  legsF: [XY, XY, XY, number][];
  mouth: string;
  eyes: XY[];
  eye: number;
  crest?: string;
  wisps?: string;
  hook: string;
  k: number;
  dx: number;
  idle: 'breathe' | 'sway';
  attack: 'lunge' | 'strike';
}

function newt(s: NewtSpec) {
  const [hx, hy, hr, hh] = s.head;
  return form({
    id: s.id,
    family,
    plan: 'saurian',
    cls: s.cls,
    palette,
    surface: 'gel',
    pieces: [
      px('legsF', 'legFF', 1, mat, ...s.legsF.flatMap((l) => leg(l, 'second'))),
      px('gillsF', 'earF', 1, mat, ...s.gillsFar.flatMap((g) => plume(g, 4, false))),
      ...(s.wisps ? [px('wisps', 'tail2', 1, { ...mat, role: 'feature' }, pa('extra', s.wisps))] : []),
      px('fin', 'tail1', 2, mat, pa('second', tube(s.fin)), ...rays(s.tail, s.fin, s.finRays)),
      ...(s.crest ? [px('crest', 'crest', 2, { ...mat, role: 'feature' }, pa('second', s.crest))] : []),
      pc('tail', 'tail1', 3, pa('base', tube(s.tail))),
      px(
        'body',
        'body',
        4,
        {
          belly: { fill: 'extra', depth: 0.24 },
          marking: { kind: 'spots', fill: 'second', n: 6, size: 0.12, seed: 3 },
        },
        el('base', ...s.body),
      ),
      px('legs', 'legFN', 5, mat, ...s.legsN.flatMap((l) => leg(l))),
      pc(
        'head',
        'head',
        6,
        el('base', ...s.head),
        lw(s.mouth, 0.9),
        lw(
          `M${r(hx - hr * 0.5)} ${r(hy + hh * 0.2)}Q${r(hx - hr * 0.3)} ${r(hy + hh * 0.55)} ${r(hx - hr * 0.05)} ${r(hy + hh * 0.66)}`,
          0.6,
        ),
      ),
      px('gills', 'crest', 7, { ...mat, role: 'hook' }, ...s.gills.flatMap((g) => plume(g))),
    ],
    eyes: { style: 'round', at: s.eyes, size: s.eye, iris: 'second' },
    head: [hx, hy],
    mouth: [r(hx + hr * 0.9), hy + 6],
    center: [s.body[0], s.body[1]],
    motion: motion(s.idle, s.attack, 0.35, 0.025),
    anatomy: ['legs', 'tail', 'jaws', 'fins'],
    hook: s.hook,
    batch: 'P10',
    k: s.k,
    dx: s.dx,
  });
}

const newtflick = newt({
  id: 'newtflick',
  cls: 'xs',
  body: [-14, -42, 56, 32, -4],
  head: [60, -64, 50, 40, -6],
  tail: [
    [-50, -46, 24],
    [-90, -50, 16],
    [-124, -62, 10],
    [-146, -82, 6],
  ],
  fin: [
    [-50, -50, 26],
    [-92, -54, 30],
    [-128, -66, 20],
    [-156, -92, 3],
  ],
  finRays: [1, 2],
  gills: [
    [[28, -90], [16, -132], [-18, -142], 13],
    [[20, -72], [-6, -104], [-44, -110], 12],
    [[18, -54], [-10, -70], [-42, -70], 11],
  ],
  gillsFar: [[[46, -100], [48, -136], [26, -150], 11]],
  legsN: [
    [[30, -34], [48, -26], [56, -12], 13],
    [[-44, -32], [-62, -24], [-58, -12], 14],
  ],
  legsF: [
    [[16, -38], [28, -28], [32, -12], 12],
    [[-58, -36], [-76, -28], [-74, -12], 12],
  ],
  mouth: 'M108 -56Q88 -40 58 -48',
  eyes: [
    [76, -78],
    [98, -80],
  ],
  eye: 23,
  hook: 'three short mist-cyan gill fronds a side streaming back from a big smiling head',
  k: 0.86,
  dx: 24,
  idle: 'breathe',
  attack: 'lunge',
});

const newtshade = newt({
  id: 'newtshade',
  cls: 'm',
  body: [-22, -60, 68, 30, -8],
  head: [72, -98, 44, 33, -14],
  tail: [
    [-74, -58, 22],
    [-110, -52, 15],
    [-140, -60, 10],
    [-160, -80, 6],
  ],
  fin: [
    [-74, -62, 24],
    [-112, -54, 28],
    [-144, -62, 18],
    [-170, -92, 3],
  ],
  finRays: [1, 2],
  gills: [
    [[40, -122], [20, -170], [-26, -180], 14],
    [[32, -104], [-4, -138], [-58, -142], 14],
    [[32, -86], [-6, -100], [-56, -98], 13],
  ],
  gillsFar: [[[60, -128], [60, -168], [34, -184], 13]],
  legsN: [
    [[34, -52], [56, -36], [62, -12], 13],
    [[-56, -50], [-80, -34], [-74, -12], 15],
  ],
  legsF: [
    [[16, -56], [32, -36], [38, -12], 12],
    [[-74, -54], [-98, -36], [-94, -12], 12],
  ],
  mouth: 'M114 -90Q96 -76 70 -84',
  eyes: [
    [88, -110],
    [109, -114],
  ],
  eye: 23,
  crest:
    'M28 -80Q20 -110 2 -96Q-12 -122 -32 -100Q-48 -122 -68 -96Q-86 -114 -104 -84Q-124 -96 -138 -70L-60 -60Z',
  hook: 'longer mist-cyan gill fronds streaming back past the shoulders',
  k: 0.8,
  dx: 22,
  idle: 'breathe',
  attack: 'lunge',
});

const newtwraith = newt({
  id: 'newtwraith',
  cls: 'l',
  body: [-18, -78, 70, 32, -18],
  head: [80, -134, 44, 33, -10],
  tail: [
    [-70, -64, 22],
    [-104, -60, 16],
    [-132, -70, 11],
    [-150, -84, 7],
  ],
  fin: [
    [-70, -66, 24],
    [-106, -60, 30],
    [-138, -72, 22],
    [-158, -88, 8],
  ],
  finRays: [1, 2],
  gills: [
    [[48, -158], [28, -206], [-28, -214], 14],
    [[40, -140], [4, -168], [-52, -168], 14],
    [[40, -122], [6, -132], [-46, -126], 15],
  ],
  gillsFar: [[[68, -164], [70, -206], [36, -222], 14]],
  legsN: [
    [[44, -78], [58, -44], [64, -12], 14],
    [[-56, -58], [-82, -38], [-76, -12], 16],
  ],
  legsF: [
    [[24, -82], [34, -46], [36, -12], 12],
    [[-74, -62], [-100, -40], [-96, -12], 13],
  ],
  mouth: 'M122 -126Q104 -112 78 -120',
  eyes: [
    [96, -146],
    [118, -150],
  ],
  eye: 25,
  crest: 'M34 -112Q28 -142 8 -122Q-6 -148 -30 -112Q-46 -134 -68 -94Q-86 -112 -104 -72L-40 -70Z',
  wisps:
    'M-128 -98Q-150 -128 -182 -130Q-196 -128 -194 -116Q-186 -122 -176 -116Q-160 -104 -166 -94Q-180 -92 -194 -80Q-184 -84 -176 -74Q-168 -64 -182 -52Q-160 -54 -150 -66Q-136 -64 -128 -62Z',
  hook: 'long mist-cyan gill fronds streaming past the back over a raised, wisp-trailing tail',
  k: 0.73,
  dx: 24,
  idle: 'sway',
  attack: 'strike',
});

export default {
  provenance: provenance('content/families/newtflick/brief.ts', 'P10', 1),
  arts: [newtflick, newtshade, newtwraith],
} satisfies FormArtModule;
