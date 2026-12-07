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
/** Velvet maroon, pale slime, amber tubercles, glands and maze, dark plum far legs and claws. */
const palette = { base: '#9E3B5B', second: '#F1E9DA', accent: '#E0A24A', extra: '#4A1C30' };
type P3 = [number, number, number];
type XY = [number, number];
const r1 = (v: number) => Math.round(v);
const velvet = { surface: 'fur' } as const;

/** Velvety ring seams across the body tube, curving round its volume. */
const rings = (pts: P3[]) =>
  pts.slice(1, -1).map((p, i) => {
    const a = pts[i] as P3;
    const b = pts[i + 2] as P3;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const nx = -(b[1] - a[1]) / l;
    const ny = (b[0] - a[0]) / l;
    const r = p[2] * 0.8;
    return lw(
      `M${r1(p[0] - nx * r)} ${r1(p[1] - ny * r)}Q${r1(p[0] + (b[0] - a[0]) * 0.14)} ${r1(p[1] + (b[1] - a[1]) * 0.14)} ${r1(p[0] + nx * r)} ${r1(p[1] + ny * r)}`,
      0.6,
    );
  });

/** Short cone legs (lobopods) whose tops tuck under the belly fold; near ones end in dark claws. */
const lobopods = (xs: number[], near: boolean) =>
  xs.flatMap((x) => [
    ca(near ? 'base' : 'extra', x, -40, x + 5, near ? -7 : -13, near ? 10 : 9, 6),
    ...(near ? claws('extra', [[x + 8, -6]], 11, 4, 0.25) : []),
  ]);

/** A thick ringed antenna curving forward in three tapering segments. */
const antenna = (pts: XY[], r: number) =>
  pts.slice(0, -1).flatMap((a, i) => {
    const b = pts[i + 1] as XY;
    const r0 = r - i * 1.5;
    const seg = ca('base', a[0], a[1], b[0], b[1], r0, r0 - 1);
    return [
      i ? sub(seg, 0.45) : seg,
      lw(`M${r1(b[0] - r0 + 1)} ${r1(b[1] + 2)}L${r1(b[0] + r0 - 1)} ${r1(b[1] - 2)}`, 0.6),
    ];
  });

/** A thin wavy slime strand from (x, y) along `ang` degrees, tapering to a fine tip. */
const strand = (x: number, y: number, ang: number, len: number, wave: number) => {
  const t = (ang * Math.PI) / 180;
  const ux = Math.cos(t);
  const uy = Math.sin(t);
  const at = (f: number, off: number, r: number): P3 => [
    r1(x + ux * len * f - uy * off),
    r1(y + uy * len * f + ux * off),
    r,
  ];
  return pa(
    'second',
    tube([
      at(0, 0, 5.1),
      at(0.35, wave, 5.1),
      at(0.7, -wave, 5.1),
      at(0.92, 0, 5.05),
      at(1.08, wave * 0.5, 2.5),
    ]),
  );
};

/**
 * The slime-net jets: from two amber gland papillae beside the mouth, thin wavy strands spray
 * forward, crossed by a few threads into a loose net, with sticky droplets.
 */
function jets(a: XY, b: XY, len: number) {
  const fan: [XY, number, number][] = [
    [a, -18, 6],
    [a, 12, -6],
    [b, 38, 6],
    [b, 68, -5],
  ];
  const end = ([p, ang]: [XY, number, number], f: number): XY => [
    r1(p[0] + Math.cos((ang * Math.PI) / 180) * len * f),
    r1(p[1] + Math.sin((ang * Math.PI) / 180) * len * f),
  ];
  const c1 = [end(fan[0] as [XY, number, number], 0.62), end(fan[1] as [XY, number, number], 0.6)];
  return [
    ...fan.map(([p, ang, w]) => strand(p[0], p[1], ang, len, w)),
    ...[c1].map(([p, q]) => {
      const [px1, py1] = p as XY;
      const [qx, qy] = q as XY;
      return pa(
        'second',
        tube([
          [px1, py1, 5.05],
          [r1((px1 + qx) / 2 + 3), r1((py1 + qy) / 2), 5.05],
          [qx, qy, 5.05],
        ]),
      );
    }),
    ...[fan[0], fan[3]].map((f) => sub(ci('second', ...end(f as [XY, number, number], 0.92), 8.5), 0.45)),
    sub(ci('second', ...end(fan[1] as [XY, number, number], 0.35), 7.5), 0.45),
    sub(ci('accent', a[0], a[1], 11), 0.5),
    sub(ci('accent', b[0], b[1], 11), 0.5),
  ];
}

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

/** The ruin maze on the back: a stepped meander band. */
const maze = (x0: number, x1: number, y: number) => {
  const pts: XY[] = [[x0, y + 22]];
  for (let x = x0; x + 36 <= x1; x += 36) pts.push([x, y], [x + 20, y], [x + 20, y + 22], [x + 36, y + 22]);
  return mk(po('accent', ...stroke(pts, 10)));
};

/** Lace: a pale slime thread trailing back from the glands in loose sags, drips hanging from it. */
const lace = (thread: XY[], drips: [number, number, number][]) => [
  sub(pa('second', tube(thread.map(([x, y]): P3 => [x, y, 5.1]))), 0.5),
  ...drips.flatMap(([x, y, l]) => [
    sub(
      pa(
        'second',
        tube([
          [x, y, 5.1],
          [x + 1, y + l, 5.05],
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
  jet: number;
  maze?: [number, number, number];
  lace?: [XY[], [number, number, number][]];
}

function worm(o: Worm) {
  const [hx, hy, hr] = o.head;
  const b0 = o.body[1] as P3;
  const bn = o.body[o.body.length - 3] as P3;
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
          [
            [hx - hr * 0.2, hy - hr * 0.8],
            [hx - hr * 0.15, hy - hr * 1.75],
            [hx + hr * 0.35, hy - hr * 2.55],
          ],
          8,
        ),
      ),
      pc('legsF', 'legBF', 1, ...lobopods(o.far, false)),
      pc('legs', 'legFN', 2, ...lobopods(o.near, true)),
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
                n: 9,
                size: 0.1,
                seed: 3,
                area: [0.05, 0, 0.85, 0.4],
              },
            },
        pa('base', tube(o.body)),
        sub(ca('base', b0[0] + 8, -36, bn[0], -38, 11, 12), 0.5),
        ...rings(o.body),
        ...(o.maze ? [maze(...o.maze)] : []),
      ),
      ...(o.lace ? [px('lace', 'tail1', 4, { surface: 'gel', role: 'feature' }, ...lace(...o.lace))] : []),
      px(
        'head',
        'head',
        5,
        velvet,
        ci('base', hx, hy, hr),
        sub(el('base', hx + hr * 0.5, hy + hr * 0.5, hr * 0.55, hr * 0.42, -15), 0.5),
        lw(
          `M${r1(hx + hr * 0.55)} ${r1(hy + hr * 0.62)}Q${r1(hx + hr * 0.75)} ${r1(hy + hr * 0.8)} ${r1(hx + hr * 0.95)} ${r1(hy + hr * 0.6)}`,
          0.7,
        ),
        ...antenna(
          [
            [hx + hr * 0.45, hy - hr * 0.7],
            [hx + hr * 1.25, hy - hr * 1.45],
            [hx + hr * 2.35, hy - hr * 1.55],
          ],
          8.5,
        ),
      ),
      px(
        'jets',
        'jaw',
        6,
        { surface: 'gel', role: 'hook' },
        ...jets([hx + hr * 1.0, hy + hr * 0.15], [hx + hr * 0.75, hy + hr * 0.75], o.jet),
      ),
    ],
    eyes: {
      style: 'bead',
      at: [
        [r1(hx + hr * 0.05), r1(hy - hr * 0.3)],
        [r1(hx + hr * 0.5), r1(hy - hr * 0.3)],
      ],
      size: 20,
      lid: 0.25,
    },
    head: [hx, hy],
    mouth: [hx + hr, hy + hr * 0.5],
    center: [o.body[3]?.[0] ?? 0, o.body[3]?.[1] ?? -50],
    motion: motion('slither', 'strike', 0.5, 0.025),
    anatomy: ['legs', 'jaws', 'claws'],
    hook: o.lace
      ? 'slime-net jets beside the head, and a lace thread draped on a maze back'
      : 'thin slime-net strands spraying from two glands beside the head',
  });
}

export default {
  provenance: provenance('content/families/mazepod/brief.ts', 'P09', 1),
  arts: [
    worm({
      id: 'mazepod',
      cls: 's',
      body: [
        [-98, -28, 9],
        [-100, -40, 18],
        [-80, -52, 27],
        [-48, -60, 31],
        [-16, -60, 31],
        [10, -62, 29],
        [24, -78, 25],
        [30, -96, 21],
      ],
      head: [34, -112, 28],
      near: [-96, -70, -44, -18, 6],
      far: [-83, -57, -31, -5, 16],
      jet: 57,
    }),
    worm({
      id: 'mazeweaver',
      cls: 'm',
      body: [
        [-100, -26, 9],
        [-94, -40, 18],
        [-72, -56, 28],
        [-42, -64, 32],
        [-12, -64, 32],
        [12, -68, 30],
        [24, -88, 26],
        [28, -110, 22],
        [30, -128, 20],
      ],
      head: [34, -144, 28],
      near: [-84, -60, -36, -12, 10],
      far: [-72, -48, -24, 0, 20],
      jet: 57,
      maze: [-80, 12, -94],
      lace: [
        [
          [52, -124],
          [40, -100],
          [24, -62],
          [2, -46],
          [-24, -56],
          [-52, -42],
          [-80, -46],
        ],
        [
          [2, -46, 14],
          [-52, -42, 20],
        ],
      ],
    }),
  ],
} satisfies FormArtModule;
