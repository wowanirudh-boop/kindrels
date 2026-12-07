import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  jointLeg,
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
  /** Segments, first x, step, plate half length and height, leg height, rise of the front. */
  n: number;
  x0: number;
  step: number;
  rx: number;
  ry: number;
  legH: number;
  rise: number;
  venom?: boolean;
  spines?: boolean;
  k: number;
  dx?: number;
  hook: string;
}

/** A crackling antenna: beaded segments rising forward, tipped with a forked spark. */
const antenna = (pts: XY[], r: number): Prim[] => {
  const out: Prim[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i] as XY;
    const b = pts[i + 1] as XY;
    out.push(i ? sub(ca('second', a[0], a[1], b[0], b[1], r, r), 0.45) : ca('second', ...a, ...b, r, r));
  }
  const [x, y] = pts[pts.length - 1] as XY;
  out.push(sub(po('accent', x - 6, y + 4, x + 2, y - 14, x + 4, y - 4, x + 16, y - 10, x + 8, y + 6), 0.4));
  return out;
};

function mill(o: Mill) {
  const pts: [number, number, number][] = [];
  for (let i = 0; i < o.n; i++) {
    const t = i / (o.n - 1);
    const lift = o.rise * Math.max(0, (t - 0.45) / 0.55) ** 1.6;
    // Plates grow from the tail to mid-body.
    const g = 0.7 + 0.3 * Math.min(1, t * 2.2);
    pts.push([o.x0 + i * o.step, -(o.legH + o.ry * 0.78 * g) - lift, g]);
  }
  const plates: Prim[] = [];
  const legsN: Prim[] = [];
  const legsF: Prim[] = [];
  const spines: Prim[] = [];
  let lines = 0;
  pts.forEach(([x, y, g], i) => {
    const rx = o.rx * g;
    const ry = o.ry * g;
    // A flat plate whose side lobe hangs back and down, its edge showing yellow underneath.
    const plate = (f: 'base' | 'accent', d: number) =>
      sub(
        pa(
          f,
          `M${r1(x - rx)} ${r1(y - ry * 0.1)}Q${r1(x - rx * 0.2)} ${r1(y - ry * 1.3)} ${r1(x + rx)} ${r1(y - ry * 0.2)}L${r1(x + rx * 0.8)} ${r1(y + ry * 0.5 + d)}Q${r1(x)} ${r1(y + ry * 0.7 + d)} ${r1(x - rx * 1.2 - d)} ${r1(y + ry * 0.95 + d)}Q${r1(x - rx * 1.05)} ${r1(y + ry * 0.4)} ${r1(x - rx)} ${r1(y - ry * 0.1)}Z`,
        ),
        0.5,
      );
    plates.push(plate('accent', 9), plate('base', 0));
    if (lines < 4 && i > 1) {
      lines++;
      plates.push(
        lw(
          `M${r1(x - rx * 0.7)} ${r1(y - ry * 0.35)}Q${r1(x)} ${r1(y - ry * 0.85)} ${r1(x + rx * 0.7)} ${r1(y - ry * 0.4)}`,
          0.6,
        ),
      );
    }
    const fy = y + ry * 0.55;
    if (-fy < o.legH + 40 && i < o.n - 1) {
      legsN.push(
        ...jointLeg(
          'second',
          [
            [x, fy],
            [x + 14, r1(fy * 0.45)],
            [x + 8, -6],
          ],
          7.8,
        ),
      );
      legsF.push(ca('second', x - 8, fy - 2, x - 14, -7, 7, 7));
    } else if (i < o.n - 1) {
      // Raised front segments hold their legs forward like grasping hooks.
      legsN.push(
        ...jointLeg(
          'second',
          [
            [x + 2, fy],
            [x + 16, fy + 16],
            [x + 26, fy + 6],
          ],
          7.8,
        ),
      );
    }
    if (o.spines && i > 0 && i < o.n - 1 && i % 2 === 1) {
      spines.push(lf('accent', x - 4, y - ry * 0.7, r1(x - 16), r1(y - ry * 0.8 - 42 * g), 17, -3));
      spines.push(sub(lf('extra', x - 4, y - ry * 0.7, r1(x - 10), r1(y - ry * 0.7 - 14 * g), 14, -2), 0.4));
    }
  });
  const [hx0, hy0] = pts[o.n - 1] as [number, number, number];
  const hx = hx0 + o.rx * 0.9;
  const hy = hy0 + 2;
  const hr = o.ry * 0.96;
  const pieces = [
    pc('legsF', 'legBF', 1, ...legsF),
    ...(o.spines ? [px('spines', 'crest', 2, { surface: 'gel', role: 'feature' as const }, ...spines)] : []),
    px(
      'body',
      'body',
      3,
      { marking: { kind: 'spots', fill: 'extra', n: o.n, size: 0.07, seed: 3, area: [0, 0.35, 0.9, 0.6] } },
      pa('base', tube(pts.map(([x, y, g]) => [x, y, o.ry * g * 0.7]))),
      ...plates,
    ),
    pc('legs', 'legFN', 3.5, ...legsN),
    px(
      'head',
      'head',
      5,
      {},
      el('base', hx, hy, hr * 1.1, hr * 0.9, -10),
      sub(el('second', hx + hr * 0.7, hy + hr * 0.55, hr * 0.5, hr * 0.32, 20), 0.45),
      lw(
        `M${r1(hx - hr * 0.3)} ${r1(hy - hr * 0.88)}Q${r1(hx - hr * 0.5)} ${r1(hy)} ${r1(hx - hr * 0.2)} ${r1(hy + hr * 0.8)}`,
        0.6,
      ),
    ),
    px(
      'antennae',
      'crest',
      4,
      { role: 'hook' },
      ...antenna(
        [
          [hx + hr * 0.3, hy - hr * 0.7],
          [hx + 14, hy - 38],
          [hx + 34, hy - 54],
          [hx + 54, hy - 58],
        ],
        7,
      ),
      ...antenna(
        [
          [hx - hr * 0.1, hy - hr * 0.8],
          [hx - 8, hy - 42],
          [hx + 2, hy - 64],
        ],
        7,
      ),
    ),
    ...(o.venom
      ? [
          px(
            'fangs',
            'jaw',
            7,
            { surface: 'glossy', role: 'feature' as const },
            ...claws(
              'extra',
              [
                [hx + hr * 0.9, hy + hr * 0.5],
                [hx + hr * 0.5, hy + hr * 0.8],
              ],
              16,
              60,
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
      style: 'bead',
      at: [
        [hx + hr * 0.2, hy - hr * 0.2],
        [hx + hr * 0.66, hy - hr * 0.26],
      ],
      size: 24,
    },
    head: [hx, hy],
    mouth: [hx + hr, hy + hr * 0.6],
    center: [(o.x0 + hx0) / 2, -(o.legH + o.ry)],
    k: o.k,
    dx: o.dx ?? 0,
    motion: motion('slither', 'strike', 0.6, 0.025),
    anatomy: ['legs', 'jaws'],
    hook: o.hook,
  });
}

const voltmite = mill({
  id: 'voltmite',
  cls: 's',
  n: 6,
  x0: -96,
  step: 30,
  rx: 22,
  ry: 26,
  legH: 26,
  rise: 14,
  k: 0.88,
  dx: -12,
  hook: 'crackling beaded antennae over a flat body of plates edged in acid yellow',
});

const voltcrawl = mill({
  id: 'voltcrawl',
  cls: 'm',
  n: 8,
  x0: -112,
  step: 26,
  rx: 20,
  ry: 30,
  legH: 26,
  rise: 36,
  venom: true,
  k: 0.8,
  dx: -12,
  hook: 'rears its front on grasping legs under crackling antennae, purple venom fangs bared',
});

const voltmorass = mill({
  id: 'voltmorass',
  cls: 'l',
  n: 8,
  x0: -112,
  step: 24,
  rx: 20,
  ry: 36,
  legH: 26,
  rise: 56,
  venom: true,
  spines: true,
  k: 0.82,
  hook: 'a huge swamp millipede with paired spark spines down its back and crackling antennae',
});

export default {
  provenance: provenance('content/families/voltmite/brief.ts', 'p15', 1),
  arts: [voltmite, voltcrawl, voltmorass],
} satisfies FormArtModule;
