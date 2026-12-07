import type { FormArtModule, SizeClass } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  jointLeg,
  lw,
  motion,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'mulchip';
/** Rust chitin, leaf green, pale fungus, dark brown bands, mandibles and hooks. */
const palette = { base: '#C2502C', second: '#8CC152', accent: '#F1E6C8', extra: '#4A2218' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v);

/**
 * The cut leaf: a toothed half-moon whose straight cut edge runs from the mandibles (b) back to
 * p, bulging upward by `lift`, with a midrib and side veins.
 */
function leaf(b: XY, p: XY, lift: number) {
  const m: XY = [(b[0] + p[0]) / 2, (b[1] + p[1]) / 2];
  const r = Math.hypot(p[0] - b[0], p[1] - b[1]) / 2;
  const u: XY = [(p[0] - b[0]) / (2 * r), (p[1] - b[1]) / (2 * r)];
  const n: XY = [-u[1], u[0]];
  const at = (t: number, s = 1): XY => [
    m[0] - u[0] * r * Math.cos(t) * s + n[0] * r * lift * Math.sin(t) * s,
    m[1] - u[1] * r * Math.cos(t) * s + n[1] * r * lift * Math.sin(t) * s,
  ];
  const pts: number[] = [];
  for (let i = 0; i <= 14; i++) {
    const q = at((i / 14) * Math.PI, i % 2 ? 0.94 : 1);
    pts.push(r1(q[0]), r1(q[1]));
  }
  const top = at(Math.PI * 0.5, 0.9);
  const v = (t: number) => {
    const a = at(t, 0.35);
    const z = at(t, 0.8);
    return lw(`M${r1(a[0])} ${r1(a[1])}L${r1(z[0])} ${r1(z[1])}`, 0.6);
  };
  return [
    po('second', ...pts),
    lw(`M${r1(b[0])} ${r1(b[1])}Q${r1(m[0])} ${r1(m[1])} ${r1(top[0])} ${r1(top[1])}`, 0.8),
    v(0.25 * Math.PI),
    v(0.75 * Math.PI),
  ];
}

/** An elbowed antenna: a long scape, then the funiculus bending forward to a club. */
const antenna = (a: XY, e: XY, t: XY, r: number) => [
  ca('base', a[0], a[1], e[0], e[1], r, r * 0.9),
  sub(ca('base', e[0], e[1], t[0], t[1], r * 0.85, r * 1.1), 0.45),
];

/** Three legs on one side: each a femur and tibia with a tarsal hook. */
const legs = (fill: 'base' | 'extra', hips: XY[], knees: XY[], feet: XY[], r: number, hook = true) =>
  hips.flatMap((h, i) =>
    jointLeg(fill, [h, knees[i] as XY, feet[i] as XY], r, hook ? { hook: 'extra' } : {}),
  );

interface Ant {
  id: string;
  cls: SizeClass;
  head: [number, number, number];
  gaster: [number, number, number, number];
  leaf: [XY, XY, number];
  spines?: boolean;
  fungus?: boolean;
  k?: number;
  dx?: number;
}

function ant(o: Ant) {
  const [hx, hy, hr] = o.head;
  const [gx, gy, grx, gry] = o.gaster;
  const mx = hx + hr * 0.9;
  const my = hy + hr * 0.55;
  return form({
    batch: 'P09',
    id: o.id,
    family,
    plan: 'insect',
    surface: 'chitin',
    cls: o.cls,
    palette,
    pieces: [
      px('leaf', 'crest', 0, { surface: 'matte', role: 'hook' }, ...leaf(...o.leaf)),
      pc(
        'legsF',
        'legFF',
        1,
        ...legs(
          'base',
          [
            [-12, -58],
            [0, -60],
            [12, -62],
          ],
          [
            [-40, -64],
            [-14, -70],
            [34, -70],
          ],
          [
            [-52, -6],
            [-6, -6],
            [44, -6],
          ],
          7,
          false,
        ),
      ),
      px(
        'gaster',
        'tail1',
        2,
        { marking: { kind: 'bands', fill: 'extra', n: 3, size: 0.12, angle: 20 } },
        el('base', gx, gy, grx, gry, -14),
        ...(o.fungus
          ? [
              tuft('accent', [gx + grx * 0.2, gy - gry * 0.8], [gx + grx * 0.25, gy - gry * 1.4], 3, 30),
              sub(ci('accent', gx - grx * 0.05, gy - gry * 0.95, 17), 0.5),
              sub(ci('accent', gx - grx * 0.45, gy - gry * 0.82, 15), 0.5),
              sub(ci('accent', gx - grx * 0.78, gy - gry * 0.45, 12), 0.5),
              lw(`M${r1(gx - grx * 0.12)} ${r1(gy - gry * 0.98)}l8 -4`, 0.6),
            ]
          : []),
      ),
      pc(
        'body',
        'body',
        3,
        sub(ci('base', gx + grx * 0.92, gy + 2, 9), 0.5),
        sub(ci('base', gx + grx * 0.92 + 14, gy - 2, 9), 0.5),
        ca('base', -10, -62, 16, -70, 15, 13),
        sub(el('base', 18, -74, 14, 12), 0.5),
      ),
      pc(
        'head',
        'head',
        4,
        ...antenna(
          [hx + hr * 0.3, hy - hr * 0.8],
          [hx + hr * 0.1, hy - hr * 1.9],
          [hx + hr * 1.4, hy - hr * 1.6],
          6.5,
        ),
        ...(o.spines
          ? [
              sub(
                po(
                  'base',
                  hx - hr * 0.7,
                  hy - hr * 0.5,
                  hx - hr * 1.5,
                  hy - hr * 1.25,
                  hx - hr * 0.3,
                  hy - hr * 0.9,
                ),
                0.5,
              ),
              sub(
                po(
                  'base',
                  hx - hr * 0.3,
                  hy - hr * 0.85,
                  hx - hr * 0.9,
                  hy - hr * 1.6,
                  hx + hr * 0.1,
                  hy - hr * 1.0,
                ),
                0.5,
              ),
            ]
          : []),
        el('base', hx, hy, hr * 1.05, hr),
        lw(
          `M${r1(hx - hr * 0.2)} ${r1(hy - hr * 0.95)}Q${r1(hx - hr * 0.05)} ${r1(hy - hr * 0.3)} ${r1(hx - hr * 0.3)} ${r1(hy + hr * 0.4)}`,
          0.6,
        ),
        sub(el('base', mx - 6, my - 2, hr * 0.42, hr * 0.3), 0.5),
        ...claws(
          'extra',
          [
            [mx, my - 6],
            [mx - 4, my + 6],
          ],
          Math.max(12, hr * 0.5),
          -30,
          0.5,
        ),
      ),
      pc(
        'legs',
        'legFN',
        5,
        ...legs(
          'base',
          [
            [-14, -56],
            [-2, -56],
            [10, -58],
          ],
          [
            [-44, -58],
            [-16, -64],
            [40, -62],
          ],
          [
            [-66, -6],
            [-20, -6],
            [56, -6],
          ],
          8,
        ),
      ),
    ],
    eyes: {
      style: 'bead',
      at: [
        [r1(hx + hr * 0.25), r1(hy - hr * 0.25)],
        [r1(hx + hr * 0.6), r1(hy - hr * 0.28)],
      ],
      size: Math.max(21, hr * 0.5),
    },
    head: [hx, hy],
    mouth: [mx + 10, my],
    center: [gx + 30, gy],
    motion: motion(o.fungus ? 'breathe' : 'bob', o.fungus ? 'slam' : 'pounce', 0.55, 0.03),
    anatomy: ['legs', 'jaws'],
    hook: o.fungus
      ? 'the largest cut leaf held up over a fungus-garden gaster'
      : 'a toothed cut leaf held upright over the back like a sail',
    k: o.k ?? 1,
    dx: o.dx ?? 0,
  });
}

export default {
  provenance: provenance('content/families/mulchip/brief.ts', 'P09', 1),
  arts: [
    ant({
      id: 'mulchip',
      cls: 'xs',
      head: [52, -86, 32],
      gaster: [-66, -64, 40, 32],
      leaf: [[78, -80], [-52, -146], 1.35],
    }),
    ant({
      id: 'mulchant',
      cls: 's',
      head: [58, -94, 44],
      gaster: [-70, -62, 40, 32],
      leaf: [[88, -96], [-60, -168], 1.3],
      spines: true,
      k: 0.94,
    }),
    ant({
      id: 'mulcharch',
      cls: 'm',
      head: [62, -90, 36],
      gaster: [-62, -78, 56, 46],
      leaf: [[90, -88], [-76, -178], 1.4],
      fungus: true,
      k: 0.9,
    }),
  ],
} satisfies FormArtModule;
