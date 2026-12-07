import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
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
} from '../../art/plans/kit';

const family = 'vigilpod';
/** Deep indigo-blue shell, star-white dots and underside, violet glow, a pale gold comet. */
const palette = { base: '#4A4FA0', second: '#ECEAFB', accent: '#B07AE8', extra: '#FFE29A' };
const r1 = (v: number) => Math.round(v * 10) / 10;

interface Crab {
  id: string;
  cls: 's' | 'l';
  /** Dome: rear x, front x, top y; rim height. */
  x0: number;
  x1: number;
  top: number;
  rim: number;
  /** Tail spine tip. */
  tip: [number, number];
  comet?: boolean;
  k: number;
  dx?: number;
  eye: number;
  hook: string;
}

/** A walking leg under the rim: three segments to a small pincer foot. */
const walker = (x: number, y: number, lean: number, r: number): Prim[] =>
  jointLeg(
    'base',
    [
      [x, y],
      [x + lean, r1(y * 0.45)],
      [x + lean * 0.4, -6],
    ],
    r,
    { knees: false },
  );

function crab(o: Crab) {
  const { x0, x1, top, rim } = o;
  const w = x1 - x0;
  const mx = x0 + w * 0.52;
  const base = -rim - 14;
  const dome = `M${x0} ${base}C${r1(x0 + w * 0.02)} ${r1(top - 8)} ${r1(x1 - w * 0.12)} ${r1(top - 14)} ${x1} ${base}Z`;
  const ax = x0 - w * 0.22;
  const ay = r1(top * 0.42);
  // The hinged abdomen: a raised plate with movable spines along its lower edge.
  const abd = po(
    'base',
    x0 + 12,
    base - 4,
    x0 + 8,
    r1(top * 0.66),
    r1(ax + 8),
    ay,
    r1(ax - 4),
    base - 2,
    x0 + 10,
    base + 4,
  );
  // A point on the dome's top curve (cubic, t 0..1).
  const bez = (t: number): [number, number] => {
    const u = 1 - t;
    const xs = [x0, x0 + w * 0.02, x1 - w * 0.12, x1];
    const ys = [base, top - 8, top - 14, base];
    const c = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    const sum = (v: number[]) => v.reduce((acc, q, i) => acc + q * (c[i] ?? 0), 0);
    return [r1(sum(xs)), r1(sum(ys))];
  };
  const keel = [0.3, 0.42, 0.54].map((t) => {
    const [x, y] = bez(t);
    return sub(po('accent', x - 8, y + 4, x - 6, y - 12, x + 8, y + 2), 0.45);
  });
  const ridge = (t: number) => {
    const [x, y] = bez(t);
    return sub(el('base', x, y + 18, 16, 12, -20), 0.45);
  };
  const [tx, ty] = o.tip;
  const sx = ax + 6;
  const sy = base - 8;
  const pieces = [
    pc(
      'legsF',
      'legBF',
      1,
      ...walker(x0 + w * 0.24, base, -10, 6.5),
      ...walker(x0 + w * 0.5, base, -8, 6.5),
      ...walker(x0 + w * 0.76, base, -4, 6.5),
    ),
    px(
      'spine',
      'tail1',
      2,
      { role: 'hook', surface: 'glossy' },
      ca('base', sx + 8, sy, tx, ty, 12, 6),
      lw(`M${r1(sx + 4)} ${r1(sy - 4)}L${r1(tx + (sx - tx) * 0.15)} ${r1(ty + (sy - ty) * 0.15)}`, 0.6),
      ...(o.comet
        ? [
            ...[
              [0.62, 16, 'extra', 14],
              [0.5, -20, 'accent', 15],
              [0.8, -2, 'second', 11],
            ].map(([f, off, c, wd]) => {
              const [fx, fy] = [Number(f), Number(off)];
              const dxs = sx - tx;
              const dys = sy - ty;
              const l = Math.hypot(dxs, dys);
              return sub(
                lf(
                  c as 'extra' | 'accent' | 'second',
                  tx,
                  ty,
                  r1(tx + dxs * fx - (dys / l) * fy),
                  r1(ty + dys * fx + (dxs / l) * fy),
                  Number(wd),
                  4,
                ),
                0.4,
              );
            }),
            sub(ci('extra', tx, ty, 12), 0.4),
          ]
        : []),
    ),
    px(
      'abdomen',
      'body',
      3,
      {},
      abd,
      lw(
        `M${x0 + 4} ${r1(top * 0.56)}Q${r1((x0 + ax) / 2)} ${r1(top * 0.52)} ${r1(ax + 6)} ${r1(ay + 10)}`,
        0.6,
      ),
      ...claws(
        'base',
        [
          [r1(ax + 4), base - 8],
          [r1((ax + x0) / 2), base - 2],
          [x0 + 2, base + 2],
        ],
        14,
        120,
        0.2,
      ),
    ),
    px(
      'shell',
      'body',
      4,
      {
        surface: 'glossy',
        marking: {
          kind: 'spots',
          fill: 'second',
          n: o.comet ? 9 : 6,
          size: 0.06,
          seed: 7,
          area: [0.05, 0.08, 0.7, 0.7],
        },
      },
      el('second', r1(mx + 2), base - 2, r1(w * 0.54), rim),
      pa('base', dome),
      ...keel,
      ridge(0.68),
      ridge(0.85),
      lw(
        `M${r1(x0 + w * 0.12)} ${r1(top * 0.4)}Q${r1(mx)} ${r1(top * 1.04)} ${r1(x1 - w * 0.08)} ${r1(top * 0.35)}`,
        0.8,
      ),
      lw(
        `M${r1(x0 + w * 0.2)} ${base - 4}Q${r1(mx - w * 0.04)} ${r1(top * 0.68)} ${r1(x1 - w * 0.22)} ${base - 6}`,
        0.6,
      ),
      ...(o.comet
        ? [
            lw(
              `M${r1(x0 + w * 0.2)} ${r1(top * 0.6)}L${r1(x0 + w * 0.34)} ${r1(top * 0.76)}L${r1(x0 + w * 0.5)} ${r1(top * 0.7)}`,
              0.7,
            ),
            sub(
              po(
                'accent',
                r1(mx - 9),
                r1(top * 0.8),
                r1(mx),
                r1(top * 0.8 - 16),
                r1(mx + 9),
                r1(top * 0.8),
                r1(mx),
                r1(top * 0.8 + 12),
              ),
              0.4,
            ),
          ]
        : []),
    ),
    pc(
      'legs',
      'legBN',
      5,
      ...walker(x0 + w * 0.3, base + 4, -12, 7),
      ...walker(x0 + w * 0.56, base + 4, -4, 7),
      ...walker(x0 + w * 0.8, base + 4, 8, 7),
    ),
    px(
      'claws',
      'armN',
      6,
      { role: 'feature' },
      ...jointLeg(
        'base',
        [
          [x1 - w * 0.14, base + 2],
          [x1 + 2, base + 10],
          [x1 + 12, base - 6],
        ],
        6.5,
      ),
      sub(lf('second', x1 + 10, base - 4, x1 + 26, base - 20, 12, -3), 0.4),
      sub(lf('second', x1 + 12, base, x1 + 30, base - 8, 12, 2), 0.4),
    ),
  ];
  return form({
    id: o.id,
    family,
    plan: 'crustacean',
    batch: 'p15',
    cls: o.cls,
    palette,
    surface: 'chitin',
    pieces,
    eyes: {
      style: 'compound',
      at: [
        [bez(0.68)[0], r1(bez(0.68)[1] + 18)],
        [bez(0.85)[0], r1(bez(0.85)[1] + 16)],
      ],
      size: o.eye,
      iris: 'accent',
    },
    head: [r1(x1 - w * 0.25), r1(top * 0.6)],
    mouth: [x1, base],
    center: [mx, r1(top * 0.5)],
    k: o.k,
    dx: o.dx ?? 0,
    motion: motion('breathe', 'strike', o.comet ? 0.35 : 0.5, 0.03),
    anatomy: ['claws', 'legs', 'shell', 'tail'],
    hook: o.hook,
  });
}

const vigilpod = crab({
  id: 'vigilpod',
  cls: 's',
  x0: -44,
  x1: 84,
  top: -126,
  rim: 12,
  tip: [-112, -150],
  k: 1,
  dx: 0,
  eye: 26,
  hook: 'a smooth star-dotted horseshoe dome trailing a long raised tail spine',
});

const vigilstar = crab({
  id: 'vigilstar',
  cls: 'l',
  x0: -40,
  x1: 96,
  top: -156,
  rim: 14,
  tip: [-100, -200],
  comet: true,
  k: 1,
  dx: 0,
  eye: 26,
  hook: 'a constellation-lit horseshoe dome whose raised tail spine streams a comet glow',
});

export default {
  provenance: provenance('content/families/vigilpod/brief.ts', 'p15', 1),
  arts: [vigilpod, vigilstar],
} satisfies FormArtModule;
