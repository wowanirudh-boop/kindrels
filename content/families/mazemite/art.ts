import type { FormArtModule, Prim, SizeClass } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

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
 * Stubby conical lobopods along the underside: wide at the body, tapering to a pad with a tiny
 * dark claw pair; legs under the low body stand on the ground, those under the raised front hang.
 */
function lobopods(pts: P3[], ts: number[], far: boolean): Prim[] {
  return ts.flatMap((t) => {
    const p = at(pts, t);
    const hx = p.x + p.nx * p.r * 0.6 + (far ? 8 : 0);
    const hy = p.y + p.ny * p.r * 0.6 - (far ? 4 : 0);
    const low = p.ny > 0.8;
    const fx = low ? hx + 4 : hx + p.nx * 16 + 6;
    const fy = low ? -8 : hy + p.ny * 16 + 4;
    const leg = ca(far ? 'extra' : 'base', r1(hx), r1(hy), r1(fx), r1(fy), far ? 9 : 11, 6);
    return far
      ? [leg]
      : [leg, sub(lf('extra', r1(fx - 2), r1(fy + 1), r1(fx + 13), r1(fy + 4), 12, 0), 0.45)];
  });
}

/** A long ringed antenna: tapering capsules through the given points. */
const antenna = (pts: XY[], r: number) =>
  pts.slice(0, -1).map((a, i) => {
    const b = pts[i + 1] as XY;
    const seg = ca(
      'base',
      a[0],
      a[1],
      b[0],
      b[1],
      r1(Math.max(6, r - i * 1.2)),
      r1(Math.max(6, r - i * 1.2 - 1)),
    );
    return i ? sub(seg, 0.45) : seg;
  });

/**
 * A squirted slime jet: a stream of pale droplets along a smooth arc through `pts`, shrinking as
 * they fly. With `net`, fine cross threads join each droplet to the matching one of the next jet.
 */
const drops = (pts: XY[], n: number): XY[] =>
  Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / n;
    const f = t * (pts.length - 1);
    const j = Math.min(pts.length - 2, Math.floor(f));
    const a = pts[j] as XY;
    const b = pts[j + 1] as XY;
    const u = f - j;
    return [r1(a[0] + (b[0] - a[0]) * u), r1(a[1] + (b[1] - a[1]) * u)] as XY;
  });
function jets(list: XY[][], n: number): Prim[] {
  return list.flatMap((p) => drops(p, n).map(([x, y], i) => ci('second', x, y, r1(8 - i * 0.8))));
}

/**
 * The slime net (stage 2): a pale sheet of glue threads strung under the reared front, from the
 * body's underside (t0..t1) down to the ground, with hanging threads and two sagging cross threads.
 */
function web(pts: P3[], t0: number, t1: number, g0: number, g1: number): Prim[] {
  const ts = [0, 1, 2, 3].map((i) => t0 + ((t1 - t0) * i) / 3);
  const top = ts.map((t) => {
    const q = at(pts, t);
    return [r1(q.x + q.nx * q.r * 0.5), r1(q.y + q.ny * q.r * 0.5)] as XY;
  });
  const gx = (i: number) => r1(g0 + ((g1 - g0) * i) / 3);
  const mix = (i: number, u: number): XY => {
    const a = top[i] as XY;
    return [r1(a[0] + (gx(i) - a[0]) * u), r1(a[1] + (-6 - a[1]) * u)];
  };
  const hang = top.map((a, i) => `M${a.join(' ')}L${gx(i)} -6`).join('');
  const cross = [0.3, 0.62].map((u) => `M${[0, 1, 2, 3].map((i) => mix(i, u).join(' ')).join('L')}`);
  const diag = [0, 1, 2].map((i) => `M${mix(i, 0.3).join(' ')}L${mix(i + 1, 0.62).join(' ')}`);
  const a = top[3] as XY;
  const b = top[0] as XY;
  // the sheet: along the body, a front edge sagging inward to the ground, the ground line, and
  // a rear edge sagging back up to the body
  const d = `M${top.map((p) => p.join(' ')).join('L')}Q${r1((a[0] + g1) / 2 - 14)} ${r1(a[1] / 2)} ${g1 + 8} -2L${g0 - 8} -2Q${r1((b[0] + g0) / 2 + 12)} ${r1(b[1] / 2)} ${b.join(' ')}Z`;
  return [pa('second', d), lw(hang + cross.join('') + diag.join(''), 0.6)];
}

/**
 * The lace shawl: a pale sheet of dried glue draped over the back from t0 to t1, its lower edge
 * hanging in scallops, with a few fine threads across it.
 */
function shawl(pts: P3[], t0: number, t1: number, n: number): Prim[] {
  const P = (t: number, d: number): XY => {
    const q = at(pts, t);
    return [r1(q.x + q.nx * q.r * d), r1(q.y + q.ny * q.r * d)];
  };
  const T = (i: number) => t0 + ((t1 - t0) * i) / n;
  const f = (p: XY) => `${p[0]} ${p[1]}`;
  let d = `M${f(P(t0, -1.08))}`;
  for (let i = 1; i <= n; i++) d += `Q${f(P(T(i - 0.5), -1.18))} ${f(P(T(i), -1.08))}`;
  for (let i = n; i > 0; i--) d += `L${f(P(T(i), 0.05))}Q${f(P(T(i - 0.5), 0.75))} ${f(P(T(i - 1), 0.05))}`;
  const mesh = Array.from(
    { length: n - 1 },
    (_, i) => `M${f(P(T(i + 1), -1.0))}L${f(P(T(i + 1), 0.1))}`,
  ).join('');
  return [
    pa('second', `${d}Z`),
    lw(`${mesh}M${f(P(t0, -0.4))}Q${f(P((t0 + t1) / 2, -0.2))} ${f(P(t1, -0.4))}`, 0.5),
  ];
}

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
  /** Slime jets squirted from the papillae. */
  jets: XY[][];
  /** The slime net strung under the reared front (stage 2): body t0, t1, ground x0, x1. */
  net?: [number, number, number, number];
  /** Raised amber papillae ridges along the back, at these body positions. */
  ridges?: number[];
  maze?: [number, number, number];
  /** The lace shawl over the back: from t0 to t1 along the body, in n scallops. */
  lace?: [number, number, number];
  k?: number;
  dx?: number;
  hook: string;
}

function worm(o: Worm) {
  const [hx, hy, hr] = o.head;
  const ridge = (o.ridges ?? []).map((t) => {
    const p = at(o.body, t);
    return ci(
      'accent',
      r1(p.x - p.nx * p.r * 1.08),
      r1(p.y - p.ny * p.r * 1.08),
      r1(Math.max(8, p.r * 0.42)),
    );
  });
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
      ...(ridge.length ? [px('ridges', 'tail2', 2, { surface: 'chitin' }, ...ridge)] : []),
      pc('legs', 'legFN', 2, ...lobopods(o.body, o.legs, false)),
      ...(o.net
        ? [px('net', 'tail3', 2, { surface: 'gel', role: 'feature' }, ...web(o.body, ...o.net))]
        : []),
      px(
        'body',
        'body',
        3,
        o.maze
          ? velvet
          : {
              ...velvet,
              marking: {
                kind: 'spots',
                fill: 'accent',
                n: 7,
                size: 0.09,
                seed: 3,
                area: [0.05, 0, 0.85, 0.35],
              },
            },
        pa('base', tube(o.body)),
        ...annuli(o.body, 6),
        ...(o.maze ? [maze(...o.maze)] : []),
      ),
      ...(o.lace
        ? [px('lace', 'tail1', 4, { surface: 'gel', role: 'feature' }, ...shawl(o.body, ...o.lace))]
        : []),
      px(
        'head',
        'head',
        5,
        velvet,
        ci('base', hx, hy, hr),
        // simple mouth: a dark round jaw opening with a soft lip under the front of the head
        sub(el('extra', r1(hx + hr * 0.78), r1(hy + hr * 0.62), 7, 6, 20), 0.5),
        ...antenna(o.ant[0] as XY[], 7.5),
      ),
      px(
        'jets',
        'jaw',
        6,
        { surface: 'gel', role: 'hook' },
        ...jets(o.jets, 3),
        sub(ci('accent', r1(hx + hr * 0.42), r1(hy + hr * 0.82), 7), 0.5),
      ),
    ],
    eyes: {
      style: 'bead',
      at: [
        [r1(hx + hr * 0.05), r1(hy - hr * 0.3)],
        [r1(hx + hr * 0.6), r1(hy - hr * 0.22)],
      ],
      size: 22,
      lid: 0.2,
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
  provenance: provenance('content/families/mazemite/brief.ts', 'ART2-C', 2),
  arts: growingStages(
    [
      /* Stage 1: a long, low velvet worm with a round head, squirting two slime jets forward. */
      worm({
        id: 'mazemite',
        cls: 's',
        body: [
          [-104, -28, 9],
          [-88, -36, 16],
          [-62, -42, 20],
          [-34, -44, 22],
          [-4, -45, 22],
          [26, -46, 22],
          [50, -50, 21],
          [66, -58, 20],
        ],
        head: [78, -68, 24],
        ant: [
          [
            [88, -86],
            [104, -108],
            [126, -116],
            [140, -108],
          ],
          [
            [74, -90],
            [80, -114],
            [96, -132],
            [114, -136],
          ],
        ],
        legs: [0.16, 0.3, 0.44, 0.58, 0.72, 0.86],
        far: [0.23, 0.37, 0.51, 0.65, 0.79],
        jets: [
          [
            [92, -56],
            [124, -70],
            [148, -64],
          ],
        ],
        k: 0.88,
        dx: -10,
        hook: 'a long, low velvet worm on stubby cone legs, squirting a pale slime jet forward from an amber papilla beside its head',
      }),
      /* Stage 2: longer, the front third reared high in an arc; a pale slime net cast wide ahead,
       * a row of raised amber papillae ridges along the back, a maze pattern and a lace shawl. */
      worm({
        id: 'mazeweaver',
        cls: 'm',
        body: [
          [-124, -18, 9],
          [-106, -26, 17],
          [-76, -32, 22],
          [-44, -36, 25],
          [-12, -40, 26],
          [14, -50, 25],
          [30, -68, 24],
          [40, -90, 22],
          [44, -112, 21],
        ],
        head: [56, -134, 25],
        ant: [
          [
            [68, -152],
            [88, -170],
            [114, -174],
            [132, -162],
          ],
          [
            [52, -158],
            [58, -184],
            [76, -202],
            [98, -206],
          ],
        ],
        legs: [0.14, 0.27, 0.4, 0.53, 0.66, 0.8],
        far: [0.2, 0.33, 0.46, 0.6],
        jets: [
          [
            [74, -114],
            [102, -126],
            [128, -118],
          ],
        ],
        net: [0.46, 0.97, -10, 100],
        ridges: [0.12, 0.24, 0.36, 0.48, 0.6],
        maze: [-96, -34, -52],
        k: 0.84,
        dx: -2,
        hook: 'a velvet worm rearing its front high and casting a wide pale slime net ahead, amber papillae ridges along its maze-patterned back',
      }),
    ],
    ['mazerun', 0, 1, -10, -1, 'm'],
  ),
} satisfies FormArtModule;
