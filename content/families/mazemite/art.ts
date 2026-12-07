import type { FormArtModule, Prim, SizeClass } from '../../../src/contracts/art';
import { ca, ci, el, form, lw, mk, motion, pa, pc, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'mazemite';
/** Velvet maroon, pale slime, amber papillae, tubercles and maze, dark plum far legs and claws. */
const palette = { base: '#9E3B5B', second: '#F1E9DA', accent: '#E0A24A', extra: '#4A1C30' };
type P3 = [number, number, number];
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;
const velvet = { surface: 'fur' } as const;

/** A point on the body centre line at t (0 tail .. 1 head), with its radius and underside normal. */
function at(pts: P3[], t: number) {
  const f = t * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(f));
  const a = pts[i] as P3;
  const b = pts[i + 1] as P3;
  const u = f - i;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const ux = (b[0] - a[0]) / l;
  const uy = (b[1] - a[1]) / l;
  return {
    x: a[0] + (b[0] - a[0]) * u,
    y: a[1] + (b[1] - a[1]) * u,
    r: a[2] + (b[2] - a[2]) * u,
    ux,
    uy,
    nx: -uy,
    ny: ux,
  };
}

/** Fine annulation: soft ring creases across the velvet body. */
const annuli = (pts: P3[], n: number) =>
  Array.from({ length: n }, (_, i) => {
    const p = at(pts, 0.1 + (0.82 * i) / (n - 1));
    const r = p.r * 0.86;
    return lw(
      `M${r1(p.x - p.nx * r)} ${r1(p.y - p.ny * r)}Q${r1(p.x + p.ux * 4)} ${r1(p.y + p.uy * 4)} ${r1(p.x + p.nx * r)} ${r1(p.y + p.ny * r)}`,
      0.5,
    );
  });

/**
 * Stubby conical lobopods along the underside: wide at the body, tapering to a small pad; legs
 * under the low body stand on the ground, those under the raised front hang forward.
 */
function lobopods(pts: P3[], ts: number[], far: boolean): Prim[] {
  return ts.map((t) => {
    const p = at(pts, t);
    const hx = p.x + p.nx * p.r * 0.7 + (far ? 7 : 0);
    const hy = p.y + p.ny * p.r * 0.7 - (far ? 4 : 0);
    const low = p.ny > 0.8;
    const fx = low ? hx + 3 : hx + p.nx * 18 + 6;
    const fy = low ? -6 : hy + p.ny * 18 + 6;
    return ca(far ? 'extra' : 'base', r1(hx), r1(hy), r1(fx), r1(fy), far ? 8 : 9.5, 5.8);
  });
}

/** A long ringed antenna: tapering capsules through the given points. */
const antenna = (pts: XY[], r: number) =>
  pts.slice(0, -1).map((a, i) => {
    const b = pts[i + 1] as XY;
    const seg = ca('base', a[0], a[1], b[0], b[1], r1(Math.max(5.6, r - i * 1.2)), r1(Math.max(5.6, r - i * 1.2 - 1)));
    return i ? sub(seg, 0.45) : seg;
  });

/** A slime thread: a pale tube through the points. */
const thread = (pts: XY[], r = 5.8): Prim => pa('second', tube(pts.map(([x, y]): P3 => [x, y, r])));

/** A squirted glue jet from a to b: a gentle wave (the jet oscillates as it flies), `n` half-waves. */
const jet = (a: XY, b: XY, amp: number, n: number): XY[] => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [nx, ny] = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  return Array.from({ length: n * 2 + 1 }, (_, i) => {
    const t = i / (n * 2);
    const w = Math.sin((i * Math.PI) / 2) * amp * (0.4 + t);
    return [r1(a[0] + (b[0] - a[0]) * t + nx * w), r1(a[1] + (b[1] - a[1]) * t + ny * w)] as XY;
  });
};

/** The lace shawl: swags of dried glue hanging between points on the back, over the flank. */
const swags = (pts: P3[], ts: number[]): XY[] =>
  ts.flatMap((t, i) => {
    const p = at(pts, t);
    const top: XY = [r1(p.x - p.nx * p.r * 0.75), r1(p.y - p.ny * p.r * 0.75)];
    if (i === ts.length - 1) return [top];
    const q = at(pts, (t + (ts[i + 1] as number)) / 2);
    return [top, [r1(q.x + q.nx * q.r * 0.35), r1(q.y + q.ny * q.r * 0.35)] as XY];
  });

/** A stroked polyline as one polygon (mitred joins), `w` wide: the ruin maze on the back. */
function stroke(pts: XY[], w: number): number[] {
  const l: number[] = [];
  const r: number[] = [];
  pts.forEach(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)] as XY;
    const [bx, by] = pts[Math.min(pts.length - 1, i + 1)] as XY;
    const d = Math.hypot(bx - ax, by - ay) || 1;
    const turn = i > 0 && i < pts.length - 1 ? Math.SQRT2 : 1;
    const nx = (-(by - ay) / d) * (w / 2) * turn;
    const ny = ((bx - ax) / d) * (w / 2) * turn;
    l.push(r1(x + nx), r1(y + ny));
    r.unshift(r1(y - ny));
    r.unshift(r1(x - nx));
  });
  return [...l, ...r];
}
const maze = (x0: number, x1: number, y: number) => {
  const pts: XY[] = [[x0, y + 16]];
  for (let x = x0; x + 30 <= x1; x += 30) pts.push([x, y], [x + 16, y], [x + 16, y + 16], [x + 30, y + 16]);
  return mk(po('accent', ...stroke(pts, 9)));
};

interface Worm {
  id: string;
  cls: SizeClass;
  body: P3[];
  /** Head centre, radius. */
  head: [number, number, number];
  ant: XY[][];
  legs: number[];
  far: number[];
  /** Slime threads squirted from the papillae (each a zigzag), plus cross threads joining them. */
  jets: XY[][];
  maze?: [number, number, number];
  /** The lace shawl over the back: swags hung between these body positions. */
  lace?: number[][];
  k?: number;
  dx?: number;
  hook: string;
}

function worm(o: Worm) {
  const [hx, hy, hr] = o.head;
  return form({
    id: o.id,
    family,
    plan: 'myriapod',
    surface: 'fur',
    cls: o.cls,
    palette,
    pieces: [
      pc('antennaF', 'earF', 0, ...antenna(o.ant[1] as XY[], 7)),
      pc('legsF', 'legBF', 1, ...lobopods(o.body, o.far, true)),
      pc('legs', 'legFN', 2, ...lobopods(o.body, o.legs, false)),
      px(
        'body',
        'body',
        3,
        o.maze
          ? velvet
          : {
              ...velvet,
              marking: { kind: 'spots', fill: 'accent', n: 9, size: 0.09, seed: 3, area: [0.05, 0, 0.85, 0.35] },
            },
        pa('base', tube(o.body)),
        ...annuli(o.body, 11),
        ...(o.maze ? [maze(...o.maze)] : []),
      ),
      ...(o.lace
        ? [px('lace', 'tail1', 4, { surface: 'gel', role: 'feature' }, ...o.lace.map((l, i) => sub(thread(swags(o.body, l)), i ? 0.5 : 0.6)))]
        : []),
      px(
        'head',
        'head',
        5,
        velvet,
        el('base', hx, hy, hr * 1.1, hr, 10),
        lw(`M${r1(hx + hr * 0.5)} ${r1(hy + hr * 0.75)}Q${r1(hx + hr * 0.8)} ${r1(hy + hr * 0.9)} ${r1(hx + hr * 1.05)} ${r1(hy + hr * 0.55)}`, 0.7),
        ...antenna(o.ant[0] as XY[], 7.5),
      ),
      px(
        'jets',
        'jaw',
        6,
        { surface: 'gel', role: 'hook' },
        ...o.jets.map((j, i) => (i ? sub(thread(j), 0.5) : thread(j))),
        sub(ci('accent', r1(hx + hr * 0.95), r1(hy + hr * 0.35), 7), 0.5),
        sub(ci('accent', r1(hx + hr * 0.7), r1(hy + hr * 0.85), 7), 0.5),
      ),
    ],
    eyes: {
      style: 'bead',
      at: [
        [r1(hx + hr * 0.1), r1(hy - hr * 0.35)],
        [r1(hx + hr * 0.6), r1(hy - hr * 0.3)],
      ],
      size: 20,
      lid: 0.25,
    },
    head: [hx, hy],
    mouth: [r1(hx + hr), r1(hy + hr * 0.5)],
    center: [0, -40],
    k: o.k,
    dx: o.dx,
    motion: motion('slither', 'strike', 0.5, 0.025),
    anatomy: ['legs', 'jaws', 'claws'],
    hook: o.hook,
  });
}

export default {
  provenance: provenance('content/families/mazemite/brief.ts', 'T23d', 2),
  arts: [
    /* Stage 1: a long, low velvet worm squirting two zigzag glue threads forward from its papillae. */
    worm({
      id: 'mazemite',
      cls: 's',
      body: [
        [-100, -22, 8],
        [-86, -28, 15],
        [-62, -32, 20],
        [-36, -36, 23],
        [-4, -37, 24],
        [28, -38, 23],
        [54, -44, 21],
        [72, -54, 18],
      ],
      head: [84, -62, 20],
      ant: [
        [
          [90, -78],
          [108, -98],
          [132, -106],
          [148, -96],
        ],
        [
          [80, -80],
          [88, -104],
          [108, -122],
          [126, -124],
        ],
      ],
      legs: [0.14, 0.24, 0.34, 0.44, 0.54, 0.64, 0.74, 0.84],
      far: [0.19, 0.29, 0.39, 0.49, 0.59, 0.69],
      jets: [jet([104, -56], [150, -60], 6, 3), jet([100, -42], [140, -12], 6, 3)],
      k: 0.92,
      dx: -8,
      hook: 'a long, low velvet worm on stubby cone legs, squirting two zigzag glue threads forward from amber papillae beside its head',
    }),
    /* Stage 2: the front third raised to hunt, a glue net cast ahead and a lace shawl of dried threads over the maze back. */
    worm({
      id: 'mazeweaver',
      cls: 'm',
      body: [
        [-118, -20, 8],
        [-100, -28, 16],
        [-70, -34, 22],
        [-38, -38, 26],
        [-6, -42, 27],
        [20, -52, 26],
        [36, -74, 24],
        [44, -100, 22],
        [52, -122, 20],
      ],
      head: [66, -138, 21],
      ant: [
        [
          [74, -154],
          [92, -168],
          [116, -170],
          [134, -158],
        ],
        [
          [64, -158],
          [72, -178],
          [90, -192],
          [110, -194],
        ],
      ],
      legs: [0.14, 0.26, 0.38, 0.5, 0.62, 0.76, 0.88],
      far: [0.2, 0.32, 0.44, 0.56],
      jets: [
        jet([88, -132], [150, -112], 7, 4),
        jet([84, -118], [132, -60], 7, 4),
        [
          [119, -126],
          [110, -86],
        ],
        [
          [142, -112],
          [124, -70],
        ],
      ],
      maze: [-80, 16, -58],
      lace: [[0.2, 0.36, 0.52, 0.66, 0.78]],
      k: 0.9,
      dx: 0,
      hook: 'a velvet worm rearing its front third with a glue net cast ahead, a lace shawl of dried threads draped over its maze-patterned back',
    }),
  ],
} satisfies FormArtModule;
