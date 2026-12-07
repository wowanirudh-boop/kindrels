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

const family = 'mudlid';
/** Ochre clay, dark umber soil and far legs, grey sandstone seal, moss green. */
const palette = { base: '#B07A45', second: '#5C3D26', accent: '#C9BDA4', extra: '#7FA046' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v);
const fur = { surface: 'fur' } as const;

/** A point on the disc face, local (u, v), squashed to a 3/4 view and tilted back. */
const face = (cx: number, cy: number, u: number, v: number): XY => {
  const x = u * 0.6;
  const c = Math.cos(0.2);
  const s = Math.sin(0.2);
  return [r1(cx + x * c - v * s), r1(cy + x * s + v * c)];
};
const polar = (cx: number, cy: number, a: number, r: number) =>
  face(cx, cy, Math.cos((a * Math.PI) / 180) * r, Math.sin((a * Math.PI) / 180) * r);

/** A carved stepped square (each corner cut in a step), half-size h, step st. */
const stepSq = (fill: 'accent' | 'second', cx: number, cy: number, h: number, st: number) => {
  const q = h - st;
  const uv = [
    [-q, -h],
    [q, -h],
    [q, -q],
    [h, -q],
    [h, q],
    [q, q],
    [q, h],
    [-q, h],
    [-q, q],
    [-h, q],
    [-h, -q],
    [-q, -q],
  ];
  return sub(po(fill, ...uv.flatMap(([u, v]) => face(cx, cy, u as number, v as number))), 0.55);
};

/**
 * The seal disc: the cut-off end of the abdomen, a sandstone plug carved with stepped squares;
 * a second stepped square and glyph notches (2); a stepped rim grown over with moss (3).
 */
function seal(cx: number, cy: number, R: number, lvl: number) {
  const rim: number[] = [];
  const n = lvl === 3 ? 24 : 18;
  for (let i = 0; i < n; i++) rim.push(...polar(cx, cy, (i * 360) / n, lvl === 3 && i % 2 ? R * 0.9 : R));
  const out = [po('accent', ...rim), stepSq('accent', cx, cy, R * 0.62, R * 0.18)];
  if (lvl >= 2) {
    out.push(stepSq('accent', cx, cy, R * 0.38, R * 0.12));
    for (const a of [0, 90, 180, 270]) {
      const p = polar(cx, cy, a + 45, R * 0.66);
      const q = polar(cx, cy, a + 45, R * 0.9);
      out.push(lw(`M${p[0]} ${p[1]}L${q[0]} ${q[1]}`, 0.8));
    }
  }
  out.push(stepSq('second', cx, cy, R * 0.16, R * 0.06));
  if (lvl === 3) {
    const [mx, my] = polar(cx, cy, -100, R * 0.92);
    out.push(
      tuft('extra', [mx + 6, my + 8], [mx + 2, my - 18], 4, 40),
      tuft('extra', polar(cx, cy, 160, R * 0.8), polar(cx, cy, 160, R * 1.2), 3, 28),
    );
  }
  return out;
}

/** Four jointed legs on one side: femur up to a knee cap, tibia down to a hooked foot. */
const legs = (fill: 'base' | 'second', hips: XY[], knees: XY[], feet: XY[], r: number) =>
  hips.flatMap((h, i) =>
    jointLeg(fill, [h, knees[i] as XY, feet[i] as XY], r, { knees: true, hook: 'second' }),
  );

interface Spider {
  id: string;
  cls: SizeClass;
  lvl: number;
  /** Abdomen centre and radii; the disc sits at its rear. */
  ab: [number, number, number, number];
  disc: number;
  k?: number;
  dx?: number;
}

function spider(o: Spider) {
  const [ax, ay, arx, ary] = o.ab;
  const dx = ax - arx * 1.08;
  const dy = ay - 4;
  return form({
    batch: 'P09',
    id: o.id,
    family,
    plan: 'arachnid',
    surface: 'chitin',
    cls: o.cls,
    palette,
    pieces: [
      px(
        'legsF',
        'legBF',
        1,
        fur,
        ...legs(
          'second',
          [
            [42, -58],
            [30, -56],
            [16, -56],
            [2, -58],
          ],
          [
            [96, -88],
            [74, -94],
            [-2, -86],
            [-34, -80],
          ],
          [
            [108, -12],
            [88, -12],
            [-10, -12],
            [-58, -12],
          ],
          8,
        ),
      ),
      px(
        'abdomen',
        'body',
        2,
        { ...fur, belly: { fill: 'second', depth: 0.25 } },
        el('base', ax, ay, arx, ary, -8),
        ca('base', ax - arx * 0.3, ay - 2, dx + 4, dy, ary * 0.86, o.disc * 0.66),
        tuft('base', polar(dx, dy, -80, o.disc * 0.9), polar(dx, dy, -80, o.disc * 1.18), 3, 24),
        tuft('base', polar(dx, dy, 95, o.disc * 0.9), polar(dx, dy, 95, o.disc * 1.16), 3, 24),
        sub(el('second', ax + 6, ay - ary * 0.78, arx * 0.62, ary * 0.3, -8), 0.5),
        sub(ci('second', ax + arx * 0.5, ay - ary * 0.92, 9), 0.5),
        sub(ci('second', ax - arx * 0.15, ay - ary * 1.04, 8), 0.5),
      ),
      px('disc', 'tail1', 3, { surface: 'stone', role: 'hook' }, ...seal(dx, dy, o.disc, o.lvl)),
      px(
        'head',
        'head',
        5,
        { surface: 'chitin' },
        el('base', 34, -64, 40, 30, -6),
        sub(el('second', 18, -76, 22, 13, -12), 0.5),
        lw('M8 -82Q30 -92 56 -86', 0.6),
      ),
      px(
        'legs',
        'legBN',
        4,
        fur,
        ...legs(
          'base',
          [
            [44, -52],
            [30, -50],
            [16, -50],
            [2, -52],
          ],
          [
            [90, -78],
            [62, -76],
            [-14, -72],
            [-48, -64],
          ],
          [
            [112, -8],
            [80, -8],
            [-28, -8],
            [-80, -8],
          ],
          9,
        ),
      ),
      pc(
        'fangs',
        'jaw',
        6,
        ca('base', 66, -62, 76, -30, 12, 10),
        ...claws(
          'second',
          [
            [74, -54],
            [80, -42],
          ],
          11,
          10,
          0.3,
        ),
        ...claws('second', [[72, -26]], 16, 150, -0.4),
      ),
    ],
    eyes: {
      style: 'bead',
      at: [
        [44, -82],
        [60, -80],
        [40, -68],
        [58, -66],
      ],
      size: 20,
    },
    head: [34, -64],
    mouth: [76, -28],
    center: [ax, ay],
    motion: motion('breathe', 'pounce', 0.55, 0.025),
    anatomy: ['legs', 'jaws', 'shell'],
    hook:
      o.lvl === 3
        ? 'a huge stepped seal grown with moss closing the abdomen'
        : 'a hard ridged disc closing the back of the abdomen',
    k: o.k ?? 1,
    dx: o.dx ?? 0,
  });
}

export default {
  provenance: provenance('content/families/mudlid/brief.ts', 'P09', 1),
  arts: [
    spider({ id: 'mudlid', cls: 'xs', lvl: 1, ab: [-28, -100, 50, 44], disc: 40 }),
    spider({ id: 'mudlatch', cls: 'm', lvl: 2, ab: [-24, -110, 56, 50], disc: 56, k: 0.96, dx: 6 }),
    spider({ id: 'mudvault', cls: 'l', lvl: 3, ab: [-18, -118, 60, 54], disc: 76, k: 0.9, dx: 12 }),
  ],
} satisfies FormArtModule;
