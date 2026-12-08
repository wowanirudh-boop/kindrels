import type { ArtPiece, FormArt, FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, ln, lw, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'furlcoil';
/** Fern green coil, pale olive foot, deep green pinnae and coil hollows, rusty fiddlehead fuzz. */
const palette = { base: '#5FA34A', second: '#E3DCB8', accent: '#2F6B3A', extra: '#9A5A3A' };
type S = 'base' | 'second' | 'accent' | 'extra';
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

interface Coil {
  cx: number;
  cy: number;
  R: number;
  turns: number;
  w0: number;
  w1: number;
}

/** A point on the crozier spiral at t (0 = outer start at the back-bottom, 1 = the inner tip). */
function at(c: Coil, t: number, off = 0): XY {
  const th = (0.75 + 2 * c.turns * t) * Math.PI;
  const rad = c.R * (1 - 0.8 * t) + off;
  return [r1(c.cx + rad * Math.cos(th)), r1(c.cy + rad * Math.sin(th))];
}
const wid = (c: Coil, t: number) => c.w0 + (c.w1 - c.w0) * t;

/**
 * The crozier: a stem rising from the foot that curls inward over a dark hollow, a knob at the
 * tip, seams across the rolled leaflets, bumps and fuzz scales on the outer turn.
 */
function crozier(
  c: Coil,
  o: { hollow?: S; fill?: S; fuzz?: S; seams?: number[]; bumps?: number[]; fuzzAt?: number[] } = {},
): Prim[] {
  const fill = o.fill ?? 'base';
  const pts: [number, number, number][] = [[c.cx - c.R * 0.45, c.cy + c.R * 1.05, c.w0 + 2]];
  const n = Math.round(c.turns * 14);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push([...at(c, t), r1(wid(c, t))]);
  }
  const tip = at(c, 1);
  const out: Prim[] = [
    ci(o.hollow ?? 'accent', c.cx, c.cy, r1(c.R * 0.9)),
    pa(fill, tube(pts)),
    sub(ci(fill, tip[0], tip[1], r1(c.w1 * 1.35)), 0.5),
  ];
  for (const t of o.seams ?? []) {
    const a = at(c, t, -wid(c, t) * 0.9);
    const b = at(c, t, wid(c, t) * 0.9);
    out.push(
      lw(`M${a[0]} ${a[1]}Q${r1((a[0] + b[0]) / 2 + 3)} ${r1((a[1] + b[1]) / 2 - 3)} ${b[0]} ${b[1]}`, 0.7),
    );
  }
  for (const t of o.bumps ?? []) {
    const p = at(c, t, wid(c, t) * 0.8);
    out.push(sub(ci(fill, p[0], p[1], r1(Math.max(6.5, wid(c, t) * 0.5))), 0.45));
  }
  for (const t of o.fuzzAt ?? []) {
    const p = at(c, t, wid(c, t) * 0.7);
    const q = at(c, t + 0.02, wid(c, t) + 13);
    out.push(sub(lf(o.fuzz ?? 'extra', p[0], p[1], q[0], q[1], 12, 2), 0.4));
  }
  return out;
}

interface Snail {
  id: string;
  cls: 'xs' | 's' | 'm';
  pal?: typeof palette;
  coil: Coil;
  shell: Prim[];
  /** Foot: tail x, front x, back height. */
  foot: [number, number, number];
  frill: S;
  /** Head centre and radius. */
  head: [number, number, number];
  stalk: number;
  skin?: S;
  footFill?: S;
  extra?: ArtPiece[];
  hook: string;
  k?: number;
  dx?: number;
  surface?: 'glossy' | 'metal' | 'matte';
}

/** The snail: a long foot with a frilled skirt, a neck and head with eye stalks and feelers. */
function snail(s: Snail): FormArt {
  const [x0, x1, h] = s.foot;
  const [hx, hy, hr] = s.head;
  const skin = s.skin ?? 'second';
  const ff = s.footFill ?? skin;
  const st = s.stalk;
  const scal = Array.from({ length: 6 }, (_, i) => {
    const x = x0 + 14 + ((x1 - x0 - 30) * i) / 6;
    const w = (x1 - x0 - 30) / 6;
    return `Q${r1(x + w / 2)} ${-h * 0.42 - 8} ${r1(x + w)} ${r1(-h * 0.42)}`;
  }).join('');
  return form({
    id: s.id,
    family,
    plan: 'shelled',
    cls: s.cls,
    palette: s.pal ?? palette,
    surface: 'glossy',
    pieces: [
      pc(
        'stalkF',
        'head',
        1,
        ca(skin, hx - 8, hy - hr * 0.7, hx - 2, hy - hr - st * 0.8, 6.5, 6),
        sub(ci(skin, hx - 2, hy - hr - st * 0.8, 11), 0.5),
      ),
      px(
        'foot',
        'body',
        2,
        { surface: 'matte' },
        pa(
          ff,
          `M${x0} -2C${x0 + 10} ${-h * 0.6} ${x0 + 40} ${-h} ${x0 + 80} ${-h}L${x1 - 40} ${-h * 0.8}C${x1 - 14} ${-h * 0.7} ${x1} -20 ${x1} -8C${x1} 0 ${x1 - 10} 0 ${x1 - 20} 0L${x0 + 6} 0Z`,
        ),
        sub(pa(s.frill, `M${x0 + 8} 0L${x0 + 14} ${r1(-h * 0.42)}${scal}L${x1 - 12} 0Z`), 0.5),
      ),
      px('shell', 'crest', 3, { surface: s.surface ?? 'glossy', role: 'hook' }, ...s.shell),
      ...(s.extra ?? []),
      px(
        'head',
        'head',
        5,
        { surface: 'matte' },
        ca(skin, x1 - 34, -h * 0.7, hx - 4, hy + 4, h * 0.42, hr * 0.85),
        el(skin, hx, hy, hr, hr * 0.85, -10),
        ca(skin, hx + hr * 0.6, hy + hr * 0.3, hx + hr * 1.5, hy + hr * 0.7, 6.5, 6),
        ln(
          `M${hx + hr * 0.95} ${hy + hr * 0.6}Q${hx + hr * 0.6} ${hy + hr * 0.95} ${hx + hr * 0.2} ${hy + hr * 0.8}`,
        ),
        lw(`M${x1 - 30} ${r1(-h * 0.62)}Q${x1 - 18} ${r1(-h * 0.5)} ${x1 - 8} ${r1(-h * 0.56)}`, 0.6),
      ),
      pc(
        'stalk',
        'head',
        6,
        ca(skin, hx + 6, hy - hr * 0.6, hx + 18, hy - hr - st, 7, 6.5),
        sub(ci(skin, hx + 18, hy - hr - st, 12), 0.5),
      ),
    ],
    eyes: {
      style: 'round',
      at: [
        [hx - 2, hy - hr - st * 0.8],
        [hx + 19, hy - hr - st],
      ],
      size: 22,
      iris: 'accent',
    },
    head: [hx, hy],
    mouth: [hx + hr, hy + hr * 0.5],
    center: [s.coil.cx, s.coil.cy],
    motion: motion('breathe', 'slam', 0.3, 0.02),
    anatomy: ['shell', 'noLegs', 'tentacles'],
    hook: s.hook,
    batch: 'p04',
    k: s.k,
    dx: s.dx,
  });
}

/** An unfurling pinna: a leaflet from the coil's outer edge, with a midrib. */
function pinna(c: Coil, t: number, len: number, w: number, bend: number): Prim[] {
  const p = at(c, t, wid(c, t) * 0.6);
  const q = at(c, t - 0.03, wid(c, t) + len);
  return [
    sub(lf('accent', p[0], p[1], q[0], q[1], w, bend), 0.5),
    lw(`M${p[0]} ${p[1]}L${r1(p[0] + (q[0] - p[0]) * 0.8)} ${r1(p[1] + (q[1] - p[1]) * 0.8)}`, 0.6),
  ];
}

/** A pinnate frond: a tapering blade with alternate leaflet points and a midrib. */
function frond(r: XY, t: XY, w: number, n: number, bend: number): Prim[] {
  const L = Math.hypot(t[0] - r[0], t[1] - r[1]);
  const ux = (t[0] - r[0]) / L;
  const uy = (t[1] - r[1]) / L;
  const P = (u: number, v: number): XY => {
    const b = Math.sin(Math.PI * u) * bend;
    return [r1(r[0] + ux * u * L - uy * (v + b)), r1(r[1] + uy * u * L + ux * (v + b))];
  };
  const left: number[] = [];
  const right: number[] = [];
  for (let i = 0; i <= n; i++) {
    const u = 0.12 + (0.84 * i) / n;
    const hw = (w / 2) * (1 - u * 0.75);
    left.push(...P(u, -hw * 0.45), ...P(u + 0.42 / n, -hw * 1.15));
    right.unshift(...P(u + 0.42 / n + 0.21 / n, hw * 1.15), ...P(u + 0.21 / n, hw * 0.45));
  }
  const pts = [...P(0, -5), ...left, ...P(1, 0), ...right, ...P(0, 5)];
  const m = P(0.85, 0);
  const rib = `M${r[0]} ${r[1]}Q${P(0.45, 0).join(' ')} ${m[0]} ${m[1]}`;
  return [{ k: 'poly', d: pts, fill: 'base' }, lw(rib, 0.7)];
}

const c1: Coil = { cx: -24, cy: -96, R: 62, turns: 1.3, w0: 15, w1: 9.5 };
const furlcoil = snail({
  id: 'furlcoil',
  cls: 'xs',
  coil: c1,
  shell: crozier(c1, {
    seams: [0.14, 0.3, 0.46, 0.62, 0.78],
    bumps: [0.2, 0.28, 0.36],
    fuzzAt: [0.04, 0.12, 0.42, 0.52, 0.6],
  }),
  foot: [-104, 70, 34],
  frill: 'second',
  head: [78, -58, 25],
  stalk: 36,
  hook: 'a tight fuzzy fiddlehead coil for a shell',
});

const c2: Coil = { cx: -26, cy: -110, R: 72, turns: 1.35, w0: 17, w1: 10 };
const furlshell = snail({
  id: 'furlshell',
  cls: 's',
  coil: c2,
  shell: crozier(c2, {
    seams: [0.16, 0.3, 0.44, 0.58, 0.72, 0.86],
    bumps: [0.26, 0.34],
    fuzzAt: [0.05, 0.42, 0.52, 0.62],
  }),
  extra: [
    px(
      'pinnae',
      'tail1',
      4,
      { role: 'feature' },
      ...pinna(c2, 0.1, 34, 18, -4),
      ...pinna(c2, 0.17, 40, 18, -4),
      ...pinna(c2, 0.24, 30, 16, -3),
    ),
  ],
  foot: [-112, 84, 40],
  frill: 'second',
  head: [88, -68, 26],
  stalk: 44,
  hook: 'a big fiddlehead coil with its first pinnae unfurling',
  k: 0.86,
  dx: 4,
});

const c3: Coil = { cx: -30, cy: -84, R: 54, turns: 1.3, w0: 16, w1: 10 };
const furlfrond = snail({
  id: 'furlfrond',
  cls: 'm',
  coil: c3,
  shell: crozier(c3, { seams: [0.16, 0.32, 0.48, 0.64, 0.8], bumps: [0.24], fuzzAt: [0.44, 0.56] }),
  extra: [
    px(
      'fronds',
      'tail1',
      2,
      { role: 'feature' },
      ...frond([-56, -120], [-106, -226], 40, 6, 8),
      ...frond([-34, -136], [-30, -236], 42, 6, -6),
      ...frond([-12, -126], [44, -218], 40, 6, -8),
    ),
    pc(
      'moss',
      'body',
      4,
      sub(
        pa(
          'base',
          'M-116 -2C-120 -18 -108 -24 -98 -20C-96 -32 -80 -34 -74 -24C-68 -34 -52 -32 -50 -22C-46 -30 -30 -30 -28 -20L-24 -2Z',
        ),
        0.5,
      ),
    ),
  ],
  foot: [-120, 92, 44],
  frill: 'second',
  head: [96, -76, 28],
  stalk: 48,
  hook: 'the coil core stays curled while three fronds unfurl above it like a crown',
  k: 0.9,
  dx: -10,
});

/**
 * Furlspring: the Terrace branch; the same green fern coil winds tighter into a spring, clamped by
 * steel bands with rivets. Green stays the body colour so the line still reads as one species;
 * steel is only an accent on the shell.
 */
const steel = { base: '#5A9446', second: '#E0DAB8', accent: '#2C5E36', extra: '#9AA3AD' };
const c4: Coil = { cx: -34, cy: -118, R: 84, turns: 1.85, w0: 15, w1: 9 };
const bands = [0.08, 0.24, 0.4, 0.56, 0.72].flatMap((t) => {
  const a = at(c4, t, -wid(c4, t) * 1.05);
  const b = at(c4, t, wid(c4, t) * 1.05);
  return [ca('extra', a[0], a[1], b[0], b[1], 7.5, 7.5)];
});
const rivets = [0.16, 0.32, 0.48, 0.64].map((t) => {
  const p = at(c4, t);
  return sub(ci('extra', p[0], p[1], 6.5), 0.4);
});
const furlspring = snail({
  id: 'furlspring',
  cls: 'm',
  pal: steel,
  coil: c4,
  shell: [
    ...crozier(c4, { seams: [0.11, 0.31, 0.51, 0.66, 0.8, 0.9], bumps: [0.2, 0.36] }),
    ...bands,
    ...rivets,
  ],
  surface: 'metal',
  foot: [-110, 96, 38],
  frill: 'accent',
  head: [104, -84, 27],
  stalk: 52,
  hook: 'its green fern coil wound tight as a spring and clamped with riveted steel bands',
  k: 0.84,
  dx: -8,
});

export default {
  provenance: provenance('content/families/furlcoil/brief.ts', 'p04', 1),
  arts: [furlcoil, furlshell, furlfrond, furlspring],
} satisfies FormArtModule;
