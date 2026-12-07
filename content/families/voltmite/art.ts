import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'voltmite';
/** Acid-green plates edged in electric yellow, dark olive legs, toxic purple venom. */
const palette = { base: '#9CC23C', second: '#33402A', accent: '#FFE23A', extra: '#8E3FA8' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

interface Mill {
  id: string;
  cls: 's' | 'm' | 'l';
  /** Segments, spacing, plate half length and height, leg height. */
  n: number;
  step: number;
  rx: number;
  ry: number;
  legH: number;
  /** The front rears from body fraction `t0`, up to `rear` degrees; `curl` bends the head forward again (an S). */
  t0: number;
  rear: number;
  curl?: number;
  ant: number;
  venom?: boolean;
  spines?: boolean;
  hook: string;
  shift?: number;
}

/** A crackling antenna: two beaded segments tipped with a forked spark. */
const antenna = (a: XY, b: XY, c: XY, s: number): Prim[] => [
  ca('second', a[0], a[1], b[0], b[1], 6, 5.5),
  sub(ca('second', b[0], b[1], c[0], c[1], 5.5, 5.2), 0.45),
  sub(
    po(
      'accent',
      c[0] - 5 * s,
      c[1] + 4 * s,
      c[0] - 2 * s,
      c[1] - 14 * s,
      c[0] + 4 * s,
      c[1] - 4 * s,
      c[0] + 16 * s,
      c[1] - 10 * s,
      c[0] + 8 * s,
      c[1] + 6 * s,
    ),
    0.4,
  ),
];

function mill(o: Mill) {
  // Walk the body from the tail: level, then rearing, then (Voltmorass) the head bends forward.
  const pts: [number, number, number, number][] = [];
  let x = 0;
  let y = -(o.legH + o.ry * 0.7);
  for (let i = 0; i < o.n; i++) {
    const t = i / (o.n - 1);
    const s = Math.max(0, Math.min(1, (t - o.t0) / (1 - o.t0)));
    let a = -o.rear * s * s * (3 - 2 * s);
    if (o.curl && i === o.n - 1) a += o.curl;
    const g = 0.72 + 0.28 * Math.min(1, t * 2.5);
    if (i) {
      const p = pts[i - 1] as [number, number, number, number];
      const am = ((a + p[3]) / 2) * (Math.PI / 180);
      x = p[0] + Math.cos(am) * o.step;
      y = p[1] + Math.sin(am) * o.step;
    }
    pts.push([r1(x), r1(y), g, a]);
  }
  const plates: Prim[] = [];
  const legsN: Prim[] = [];
  const legsF: Prim[] = [];
  const spines: Prim[] = [];
  pts.forEach(([cx, cy, g, a], i) => {
    const rx = o.rx * g;
    const ry = o.ry * g;
    const c = Math.cos((a * Math.PI) / 180);
    const s = Math.sin((a * Math.PI) / 180);
    // Local frame: u forward along the body, v down across it.
    const L = (u: number, v: number) => `${r1(cx + u * c - v * s)} ${r1(cy + u * s + v * c)}`;
    // A flat-topped plate: a rear corner tipped up and back (a serrated back line) and a sharp
    // side spine (paranotum) sticking out back and down, its underside edged in yellow.
    const plate = (f: 'base' | 'accent', d: number) =>
      sub(
        pa(
          f,
          `M${L(-rx * 1.2, -ry * 1.15)}L${L(rx * 0.8, -ry * 0.92)}Q${L(rx * 1.08, -ry * 0.86)} ${L(rx * 0.92, -ry * 0.55)}L${L(rx * 0.8, ry * 0.42 + d)}L${L(-rx * 1.95 - d, ry * 0.8 + d)}L${L(-rx * 0.95, ry * 0.22)}Z`,
        ),
        0.5,
      );
    plates.push(plate('accent', 6), plate('base', 0));
    if (i === o.n - 1) return;
    const hip: XY = [r1(cx - ry * 0.4 * s), r1(cy + ry * 0.4 * c)];
    if (hip[1] > -(o.legH + o.ry + 30)) {
      // A pair of thin legs under every plate.
      legsN.push(
        ca('second', hip[0] + 6, hip[1], hip[0] + 20, -5.5, 5.4, 5.3),
        ca('second', hip[0] - 6, hip[1], hip[0] - 14, -5.5, 5.4, 5.3),
      );
      if (i % 2 === 0) legsF.push(ca('second', hip[0], hip[1] - 4, hip[0] + 4, -5.5, 5.3, 5.3));
    } else {
      // Raised front segments hold their legs forward like grasping hooks.
      legsN.push(
        ca('second', hip[0], hip[1], hip[0] + 20, hip[1] + 10, 5.4, 5.3),
        ca('second', hip[0] - 8, hip[1] + 2, hip[0] + 8, hip[1] + 18, 5.4, 5.3),
      );
    }
    if (o.spines && i > 0 && i % 2 === 1) {
      const p = L(-rx * 0.3, -ry * 0.75)
        .split(' ')
        .map(Number) as XY;
      const q = L(-rx * 1.4, -ry * 0.8 - 66 * g)
        .split(' ')
        .map(Number) as XY;
      const m = L(-rx * 0.6, -ry * 0.8 - 14 * g)
        .split(' ')
        .map(Number) as XY;
      spines.push(
        lf('accent', p[0], p[1], q[0], q[1], 16, -4),
        sub(lf('extra', p[0], p[1], m[0], m[1], 13, -2), 0.4),
      );
    }
  });
  const [lx, ly, , la] = pts[o.n - 1] as [number, number, number, number];
  const c = Math.cos((la * Math.PI) / 180);
  const s = Math.sin((la * Math.PI) / 180);
  const hr = o.ry * 1.05;
  const hx = r1(lx + c * o.rx * 1.1);
  const hy = r1(ly + s * o.rx * 1.1 + 2);
  const A = o.ant;
  const minX = (pts[0] as [number, number, number, number])[0] - o.rx * 1.6;
  const maxX = hx + hr * 1.2 + 46 * A;
  const pieces = [
    pc('legsF', 'legBF', 1, ...legsF),
    ...(o.spines ? [px('spines', 'crest', 2, { surface: 'gel', role: 'feature' as const }, ...spines)] : []),
    px(
      'body',
      'body',
      3,
      { marking: { kind: 'spots', fill: 'extra', n: o.n, size: 0.1, seed: 3, area: [0, 0.35, 0.9, 0.6] } },
      pa('second', tube(pts.map(([px0, py0, g]) => [px0, py0, o.ry * g * 0.6]))),
      ...plates,
    ),
    pc('legs', 'legFN', 2.5, ...legsN),
    px(
      'antennae',
      'crest',
      4,
      { role: 'hook' },
      ...antenna([hx + hr * 0.3, hy - hr * 0.6], [hx + 20 * A, hy - 34 * A], [hx + 46 * A, hy - 44 * A], A),
      ...antenna([hx - hr * 0.2, hy - hr * 0.7], [hx - 4, hy - 40 * A], [hx + 12 * A, hy - 66 * A], A),
    ),
    px(
      'head',
      'head',
      5,
      { surface: 'glossy' },
      el('second', hx, hy, hr * 1.0, hr * 0.8, la * 0.5 - 6),
      // A hard green head shield over the crown, and two forward mandibles.
      sub(el('base', hx - hr * 0.3, hy - hr * 0.42, hr * 0.72, hr * 0.36, la * 0.5 - 12), 0.5),
      ...claws(
        'base',
        [
          [hx + hr * 0.8, hy + hr * 0.2],
          [hx + hr * 0.7, hy + hr * 0.5],
        ],
        16,
        8,
        0.45,
      ),
    ),
    ...(o.venom
      ? [
          px(
            'fangs',
            'jaw',
            6,
            { surface: 'glossy', role: 'feature' as const },
            ...claws(
              'extra',
              [
                [hx + hr * 0.2, hy + hr * 0.8],
                [hx - hr * 0.15, hy + hr * 0.85],
              ],
              18,
              70,
              0.45,
            ),
          ),
        ]
      : []),
  ];
  return form({
    id: o.id,
    family,
    plan: 'myriapod',
    batch: 'p15',
    cls: o.cls,
    palette,
    surface: 'chitin',
    pieces,
    eyes: {
      style: 'compound',
      iris: 'accent',
      at: [
        [r1(hx + hr * 0.15), r1(hy - hr * 0.05)],
        [r1(hx + hr * 0.6), r1(hy - hr * 0.12)],
      ],
      size: 20,
    },
    head: [hx, hy],
    mouth: [r1(hx + hr), r1(hy + hr * 0.5)],
    center: [r1((minX + lx) / 2), -(o.legH + o.ry)],
    k: 1,
    dx: r1(-(minX + maxX) / 2 + (o.shift ?? 0)),
    motion: motion('slither', 'strike', 0.6, 0.025),
    anatomy: ['legs', 'jaws'],
    hook: o.hook,
  });
}

const voltmite = mill({
  id: 'voltmite',
  cls: 's',
  n: 5,
  step: 32,
  rx: 23,
  ry: 28,
  legH: 32,
  t0: 0.6,
  rear: 12,
  ant: 0.7,
  shift: 6,
  hook: 'crackling beaded antennae over a short, flat body of plates edged in acid yellow',
});

const voltcrawl = mill({
  id: 'voltcrawl',
  cls: 'm',
  n: 7,
  step: 24,
  rx: 19,
  ry: 26,
  legH: 32,
  t0: 0.45,
  rear: 36,
  ant: 0.8,
  venom: true,
  shift: 9,
  hook: 'rears its front on grasping legs under crackling antennae, purple venom claws bared',
});

const voltmorass = mill({
  id: 'voltmorass',
  cls: 'l',
  n: 8,
  step: 20,
  rx: 18,
  ry: 28,
  legH: 32,
  t0: 0.4,
  rear: 88,
  curl: 75,
  ant: 1.05,
  venom: true,
  spines: true,
  shift: 8,
  hook: 'a huge swamp millipede reared high in an S, paired spark spines down its back and big forked antennae',
});

export default {
  provenance: provenance('content/families/voltmite/brief.ts', 'p15', 1),
  arts: [voltmite, voltcrawl, voltmorass],
} satisfies FormArtModule;
