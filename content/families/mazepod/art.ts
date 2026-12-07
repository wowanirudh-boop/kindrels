import type { FormArtModule, SizeClass } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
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

const family = 'mazepod';
/** Velvet maroon, pale slime, amber tubercles and maze, dark plum claws. */
const palette = { base: '#9E3B5B', second: '#F1E9DA', accent: '#E0A24A', extra: '#4A1C30' };
type P3 = [number, number, number];
type XY = [number, number];
const r1 = (v: number) => Math.round(v);
const velvet = { surface: 'fur' } as const;

/** Ring seams across the body tube at every other centre point. */
const rings = (pts: P3[]) =>
  pts.slice(1, -1).map((p, i) => {
    const a = pts[i] as P3;
    const b = pts[i + 2] as P3;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const nx = -(b[1] - a[1]) / l;
    const ny = (b[0] - a[0]) / l;
    const r = p[2] * 0.88;
    return lw(
      `M${r1(p[0] - nx * r)} ${r1(p[1] - ny * r)}Q${r1(p[0] + (b[0] - a[0]) * 0.08)} ${r1(p[1])} ${r1(p[0] + nx * r)} ${r1(p[1] + ny * r)}`,
      0.6,
    );
  });

/** Stubby cone legs (lobopods); the near ones end in two small dark claws. */
const lobopods = (xs: number[], top: number, near: boolean) =>
  xs.flatMap((x) => [
    ca('base', x, top, x + 6, near ? -6 : -12, near ? 10 : 8.5, 6.5),
    ...(near ? claws('extra', [[x + 9, -5]], 11, 4, 0.25) : []),
  ]);

/** An antenna: two ringed segments curving forward. */
const antenna = (a: XY, b: XY, c: XY) => {
  const m: XY = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const n: XY = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2];
  return [
    ca('base', a[0], a[1], b[0], b[1], 7.5, 7),
    sub(ca('base', b[0], b[1], c[0], c[1], 7, 6.5), 0.45),
    lw(`M${r1(m[0] - 6)} ${r1(m[1] - 3)}L${r1(m[0] + 6)} ${r1(m[1] + 3)}`, 0.6),
    lw(`M${r1(n[0] - 3)} ${r1(n[1] - 6)}L${r1(n[0] + 3)} ${r1(n[1] + 6)}`, 0.6),
  ];
};

/** The slime-net jets: three sticky jets fanning from a gland papilla, crossed by a thread into a net. */
const jets = (x: number, y: number, len: number) => {
  const at = (deg: number, l: number): P3 => {
    const t = (deg * Math.PI) / 180;
    return [r1(x + Math.cos(t) * l), r1(y + Math.sin(t) * l), 6.5];
  };
  const fan = [-16, 30, 76];
  return [
    ...fan.map((d) => pa('second', tube([at(d, 4), at(d + 6, len * 0.5), at(d - 4, len)]))),
    pa('second', tube([at(-22, len * 0.58), at(8, len * 0.66), at(42, len * 0.66), at(82, len * 0.56)])),
    ...fan.map((d) => {
      const e = at(d - 4, len);
      return sub(ci('second', e[0], e[1], 8.5), 0.5);
    }),
    sub(ci('accent', x - 2, y, 10), 0.5),
  ];
};

/** A stroked polyline as one polygon (mitred joins), `w` wide. */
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

/** The ruin maze on the back: a meander (Greek-key) band of square hooks. */
const maze = (x0: number, x1: number, y: number) => {
  const pts: XY[] = [[x0, y + 24]];
  for (let x = x0; x + 40 <= x1; x += 40) pts.push([x, y], [x + 22, y], [x + 22, y + 24], [x + 40, y + 24]);
  return mk(po('accent', ...stroke(pts, 10)));
};

/** Lace: a pale slime thread trailing back from the glands in loose sags, with drips hanging from it. */
const lace = (thread: XY[], drips: [number, number, number][]) => [
  sub(pa('second', tube(thread.map(([x, y]): P3 => [x, y, 6.5]))), 0.5),
  ...drips.flatMap(([x, y, l]) => [
    sub(
      pa(
        'second',
        tube([
          [x, y, 6.5],
          [x + 1, y + l, 6.5],
        ]),
      ),
      0.5,
    ),
    sub(el('second', x + 1, y + l + 4, 8, 10), 0.45),
  ]),
];

interface Worm {
  id: string;
  cls: SizeClass;
  body: P3[];
  head: [number, number, number];
  near: number[];
  far: number[];
  lace?: [XY[], [number, number, number][]];
  maze?: [number, number, number];
  k?: number;
  dx?: number;
}

function worm(o: Worm) {
  const [hx, hy, hr] = o.head;
  return form({
    batch: 'P09',
    id: o.id,
    family,
    plan: 'myriapod',
    surface: 'fur',
    cls: o.cls,
    palette,
    pieces: [
      pc(
        'antennaF',
        'earF',
        0,
        ...antenna(
          [hx - hr * 0.1, hy - hr * 0.8],
          [hx + hr * 0.1, hy - hr * 2],
          [hx + hr * 0.9, hy - hr * 2.9],
        ),
      ),
      pc('legsF', 'legBF', 1, ...lobopods(o.far, o.body[2]?.[1] ?? -50, false)),
      px(
        'body',
        'body',
        2,
        o.lace
          ? velvet
          : {
              ...velvet,
              marking: {
                kind: 'spots',
                fill: 'accent',
                n: 9,
                size: 0.12,
                seed: 3,
                area: [0.05, 0, 0.9, 0.45],
              },
            },
        pa('base', tube(o.body)),
        ...rings(o.body),
        ...(o.maze ? [maze(...o.maze)] : []),
      ),
      pc('legs', 'legFN', 3, ...lobopods(o.near, (o.body[2]?.[1] ?? -50) + 8, true)),
      ...(o.lace ? [px('lace', 'tail1', 3, { surface: 'gel', role: 'feature' }, ...lace(...o.lace))] : []),
      px(
        'head',
        'head',
        4,
        velvet,
        el('base', hx, hy, hr * 1.1, hr, -20),
        sub(el('base', hx + hr * 0.55, hy + hr * 0.45, hr * 0.5, hr * 0.36, -10), 0.5),
        ...antenna(
          [hx + hr * 0.5, hy - hr * 0.7],
          [hx + hr * 1.3, hy - hr * 1.8],
          [hx + hr * 2.3, hy - hr * 2.2],
        ),
      ),
      px(
        'jets',
        'jaw',
        5,
        { surface: 'gel', role: 'hook' },
        ...jets(hx + hr * 0.95, hy + hr * 0.45, hr * 2.5),
      ),
    ],
    eyes: {
      style: 'bead',
      at: [
        [r1(hx + hr * 0.15), r1(hy - hr * 0.3)],
        [r1(hx + hr * 0.6), r1(hy - hr * 0.28)],
      ],
      size: 23,
      lid: 0.25,
    },
    head: [hx, hy],
    mouth: [hx + hr, hy + hr * 0.5],
    center: [o.body[3]?.[0] ?? 0, o.body[3]?.[1] ?? -50],
    motion: motion('slither', 'strike', 0.5, 0.025),
    anatomy: ['legs', 'jaws', 'claws'],
    hook: o.lace
      ? 'slime-net jets beside the head, and lace threads draped on a maze back'
      : 'two slime-net jets spraying from glands beside the head',
    k: o.k ?? 1,
    dx: o.dx ?? 0,
  });
}

export default {
  provenance: provenance('content/families/mazepod/brief.ts', 'P09', 1),
  arts: [
    worm({
      id: 'mazepod',
      cls: 's',
      body: [
        [-110, -34, 12],
        [-86, -44, 19],
        [-52, -50, 24],
        [-16, -50, 25],
        [18, -52, 25],
        [44, -60, 24],
        [62, -76, 22],
      ],
      head: [64, -92, 29],
      near: [-86, -56, -26, 4, 32],
      far: [-70, -40, -10, 18],
      k: 0.84,
      dx: -14,
    }),
    worm({
      id: 'mazeweaver',
      cls: 'm',
      body: [
        [-122, -50, 13],
        [-94, -50, 22],
        [-58, -56, 27],
        [-22, -58, 28],
        [12, -60, 28],
        [40, -72, 27],
        [56, -94, 25],
        [62, -108, 23],
      ],
      head: [68, -124, 29],
      near: [-96, -68, -40, -12, 16],
      far: [-82, -54, -26, 2, 30],
      maze: [-94, 34, -84],
      lace: [
        [
          [52, -88],
          [32, -50],
          [6, -42],
          [-18, -58],
          [-46, -38],
          [-74, -36],
          [-98, -54],
        ],
        [
          [6, -42, 14],
          [-60, -36, 20],
        ],
      ],
      k: 0.8,
      dx: -10,
    }),
  ],
} satisfies FormArtModule;
