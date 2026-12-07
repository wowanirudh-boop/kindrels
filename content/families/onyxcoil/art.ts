import type { FormArtModule, PaletteSlot } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, lw, motion, pa, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'onyxcoil';
/** Slate-grey stone and skin, cream bands and foot frill, onyx-black bands, moss green. */
const palette = { base: '#8C93A8', second: '#E2CFAE', accent: '#34364A', extra: '#7FA24A' };
type XY = [number, number];
const r = Math.round;
const stone = { surface: 'stone' } as const;
const skin = { surface: 'gel' } as const;

/**
 * A spiral ribbon on a whorl: the band f0 to f1 units inside a log spiral r = R q^(turns done),
 * from angle a0 (degrees, clockwise on screen) for `turns` turns, as smooth cubic segments.
 */
function ribbon(
  cx: number,
  cy: number,
  R: number,
  q: number,
  a0: number,
  turns: number,
  f0: number,
  f1: number,
) {
  const n = Math.round(turns * 4);
  const b = Math.log(q) / (2 * Math.PI);
  const pt = (i: number, f: number) => {
    const th = (a0 * Math.PI) / 180 + (i * Math.PI) / 2;
    const rad = R * Math.exp(b * (th - (a0 * Math.PI) / 180)) - f;
    const tx = b * Math.cos(th) - Math.sin(th);
    const ty = b * Math.sin(th) + Math.cos(th);
    const k = (0.5523 * rad) / Math.hypot(tx, ty);
    return { x: cx + rad * Math.cos(th), y: cy + rad * Math.sin(th), tx: tx * k, ty: ty * k };
  };
  const P = (x: number, y: number) => `${r(x)} ${r(y)}`;
  const run = (f: number, back: boolean) => {
    const idx = [...Array(n + 1).keys()];
    if (back) idx.reverse();
    const sg = back ? -1 : 1;
    let d = '';
    for (let j = 1; j < idx.length; j++) {
      const p0 = pt(idx[j - 1] as number, f);
      const p1 = pt(idx[j] as number, f);
      d += `C${P(p0.x + p0.tx * sg, p0.y + p0.ty * sg)} ${P(p1.x - p1.tx * sg, p1.y - p1.ty * sg)} ${P(p1.x, p1.y)}`;
    }
    return d;
  };
  const s0 = pt(0, f0);
  const e1 = pt(n, f1);
  return `M${P(s0.x, s0.y)}${run(f0, false)}L${P(e1.x, e1.y)}${run(f1, true)}Z`;
}

/** A banded onyx whorl: a stone disc with a cream band and a dark onyx band spiralling in. */
const whorl = (cx: number, cy: number, R: number, a0: number, w: number, turns = 1.4, q = 0.6) => [
  ci('base', cx, cy, R),
  sub(pa('second', ribbon(cx, cy, R, q, a0, turns, 2, 2 + w)), 0.4),
  sub(pa('accent', ribbon(cx, cy, R, q, a0, turns, 2 + w, 2 + 2 * w)), 0.4),
];

/** The snail's foot: a long soft body from tail tip to chest, with a scalloped onyx skirt. */
function foot(x0: number, x1: number, h: number, scallops: number) {
  const step = (x1 - x0) / scallops;
  let rim = `M${x1} -6`;
  for (let i = scallops - 1; i >= 0; i--) rim += `Q${r(x0 + (i + 0.5) * step)} 4 ${r(x0 + i * step)} -6`;
  return {
    body: pa(
      'base',
      `M${x0 - 16} -8Q${x0} ${-h} ${r(x0 + (x1 - x0) * 0.4)} ${-h}L${x1} ${-h - 6}L${x1 + 4} -8Z`,
    ),
    rim: sub(pa('second', `${rim}L${x0} -14L${x1} -16Z`), 0.5),
  };
}

/** An eye stalk from the head top to the eye, with a ring seam where it leaves the head. */
const stalk = (a: XY, b: XY, rad: number, fill: PaletteSlot = 'base') => [
  ca(fill, a[0], a[1], b[0], b[1], rad + 2, rad),
  ci(fill, b[0], b[1], rad + 5),
];

interface SnailSpec {
  id: string;
  cls: 's' | 'm' | 'l';
  /** Coil disc: centre, radius, spiral start angle, band width. */
  coil: [number, number, number, number, number];
  /** Spire whorls above the coil, apex first: [cx, cy, rx, ry, tilt]. */
  spire?: [number, number, number, number, number][];
  /** Masonry block seams on the spire (cut-stone look). */
  masonry?: string[];
  /** Band width on the spire, as a fraction of its smaller side. */
  bands?: number;
  /** Moss, vine and leaves over the spire. */
  overgrowth?: ReturnType<typeof pa>[];
  foot: [number, number, number, number];
  /** Head offset and the near stalk's tip. */
  hx: number;
  hook: string;
  k: number;
  dx: number;
}

function snail(s: SnailSpec) {
  const [cx, cy, R, a0, bw] = s.coil;
  const [x0, x1, fh, sc] = s.foot;
  const f = foot(x0, x1, fh, sc);
  const h = s.hx;
  const spire = s.spire ?? [];
  return form({
    id: s.id,
    family,
    plan: 'shelled',
    cls: s.cls,
    palette,
    surface: 'gel',
    pieces: [
      px('stalkF', 'head', 1, skin, ...stalk([h + 74, -70], [h + 70, -132], 7)),
      px(
        'tail',
        'tail1',
        1,
        skin,
        pa('base', `M${x0 + 50} -10Q${x0 + 6} -18 ${x0 - 14} -4Q${x0 + 6} 2 ${x0 + 50} 0Z`),
      ),
      px(
        'foot',
        'body',
        2,
        { ...skin, marking: { kind: 'dapples', fill: 'accent', n: 6, size: 0.16, seed: 4 } },
        f.body,
        f.rim,
        lw(`M${x0 + 60} -24Q${x0 + 80} -28 ${x0 + 100} -24`, 0.6),
      ),
      ...(spire.length
        ? [
            px(
              'spire',
              'body',
              3,
              {
                ...stone,
                marking: { kind: 'bands', fill: 'accent', n: spire.length, size: s.bands ?? 0.1, angle: 66 },
              },
              ...spire.map(([x, y, rx, ry, t]) => el('base', x, y, rx, ry, t)),
              ...spire.slice(1).map(([x, y, rx, ry, t]) => {
                const a = (t * Math.PI) / 180;
                const ux = Math.cos(a);
                const uy = Math.sin(a);
                const p = (u: number, v: number) => `${r(x + ux * u - uy * v)} ${r(y + uy * u + ux * v)}`;
                return lw(`M${p(-rx * 0.95, -ry * 0.3)}Q${p(0, -ry * 1.25)} ${p(rx * 0.95, -ry * 0.3)}`, 0.8);
              }),
              ...(s.masonry ?? []).map((d) => lw(d, 0.7)),
            ),
          ]
        : []),
      px(
        'shell',
        'body',
        4,
        { ...stone, role: 'hook' },
        ...whorl(cx, cy, R, a0, bw),
        ...[205, 240, 275, 310].map((d) => {
          const a = (d * Math.PI) / 180;
          const c = Math.cos(a);
          const n = Math.sin(a);
          return lw(
            `M${r(cx + c * (R - 5))} ${r(cy + n * (R - 5))}L${r(cx + c * (R - 26))} ${r(cy + n * (R - 26))}`,
            0.6,
          );
        }),
        sub(
          pa(
            'second',
            `M${r(cx + R * 0.56)} ${r(cy + R * 0.84)}Q${cx + R + 12} ${r(cy + R * 0.3)} ${r(cx + R * 0.9)} ${r(cy - R * 0.24)}Q${r(cx + R * 0.82)} ${r(cy + R * 0.36)} ${r(cx + R * 0.36)} ${r(cy + R * 0.96)}Z`,
          ),
          0.5,
        ),
      ),
      ...(s.overgrowth
        ? [px('moss', 'body', 5, { surface: 'matte', role: 'feature' }, ...s.overgrowth)]
        : []),
      px(
        'head',
        'head',
        6,
        skin,
        pa(
          'base',
          `M${h + 40} -20Q${h + 50} -76 ${h + 92} -74Q${h + 122} -70 ${h + 124} -40Q${h + 126} -16 ${h + 108} -10L${h + 40} -8Z`,
        ),
        ...stalk([h + 96, -70], [h + 104, -134], 7),
        ca('base', h + 112, -30, h + 134, -18, 7, 6.5),
        lw(`M${h + 48} -14Q${h + 44} -40 ${h + 56} -62`, 0.7),
        lw(`M${h + 70} -52Q${h + 82} -58 ${h + 96} -54`, 0.6),
        lw(`M${h + 66} -36Q${h + 76} -42 ${h + 88} -40`, 0.6),
        lw(`M${h + 100} -28Q${h + 110} -24 ${h + 120} -26`, 0.8),
      ),
    ],
    eyes: {
      style: 'round',
      at: [
        [h + 70, -132],
        [h + 104, -134],
      ],
      size: 24,
      iris: 'accent',
    },
    head: [h + 96, -56],
    mouth: [h + 122, -26],
    center: [cx, cy],
    motion: motion('breathe', 'slam', 0.3, 0.02),
    anatomy: ['shell', 'noLegs'],
    hook: s.hook,
    batch: 'P10',
    k: s.k,
    dx: s.dx,
  });
}

const onyxcoil = snail({
  id: 'onyxcoil',
  cls: 's',
  coil: [-18, -96, 74, 150, 12],
  foot: [-112, 64, 34, 7],
  hx: 0,
  hook: 'a round shell of banded onyx coiled into a spiral',
  k: 0.88,
  dx: -2,
});

const onyxwhorl = snail({
  id: 'onyxwhorl',
  cls: 'm',
  coil: [-14, -88, 68, 150, 12],
  spire: [
    [-64, -214, 17, 15, -30],
    [-54, -186, 32, 24, -30],
    [-40, -146, 48, 34, -30],
  ],
  foot: [-112, 70, 34, 7],
  hx: 6,
  hook: 'the banded onyx coil now rises into a short spire of rounded whorls',
  k: 0.86,
  dx: 0,
});

const onyxspire = snail({
  id: 'onyxspire',
  cls: 'l',
  coil: [-10, -84, 66, 150, 12],
  spire: [
    [-86, -290, 16, 14, -32],
    [-78, -262, 28, 21, -32],
    [-64, -226, 40, 29, -32],
    [-48, -184, 52, 36, -32],
    [-30, -140, 60, 40, -32],
  ],
  masonry: [
    'M-94 -196L-90 -176',
    'M-44 -222L-40 -204',
    'M-80 -238L-76 -220',
    'M-54 -258L-52 -244',
    'M-72 -150L-68 -128',
    'M6 -172L10 -150',
  ],
  overgrowth: [
    sub(
      pa('extra', 'M-104 -200Q-98 -222 -76 -218Q-68 -234 -48 -226Q-32 -228 -24 -212Q-56 -204 -104 -200Z'),
      0.5,
    ),
    sub(pa('extra', 'M-104 -268Q-96 -286 -78 -280Q-64 -284 -58 -270Q-80 -264 -104 -268Z'), 0.5),
    sub(
      pa(
        'extra',
        tube([
          [-86, -106, 6.5],
          [-71, -133, 6.5],
          [-49, -153, 6.5],
          [-21, -169, 6.5],
          [4, -174, 6.5],
          [18, -162, 6.5],
        ]),
      ),
      0.5,
    ),
    sub(lf('extra', -49, -153, -42, -178, 14, 4), 0.45),
    sub(lf('extra', -10, -172, 2, -194, 14, 4), 0.45),
    sub(lf('extra', 18, -162, 34, -144, 14, -4), 0.45),
  ],
  foot: [-108, 74, 36, 8],
  hx: 10,
  hook: 'a tall spiral tower of banded onyx whorls carved like ruin masonry, mossed and vine-wound',
  bands: 0.07,
  k: 0.77,
  dx: 12,
});

export default {
  provenance: provenance('content/families/onyxcoil/brief.ts', 'P10', 1),
  arts: [onyxcoil, onyxwhorl, onyxspire],
} satisfies FormArtModule;
